NM.def('modules/notebook/phuc_hoi', function (__req, __exp) {
/**
 * Bản khôi phục: giữ các sổ đang mở (kể cả phần chưa lưu) để tải lại, đóng nhầm trang thì mở ra đúng chỗ đang viết.
 * - Bản chính ở IndexedDB (khóa draft.<phiên>), ghi trễ sau mỗi thay đổi; lúc rời trang ghi thêm bản đồng bộ ở localStorage cho phần chưa kịp ghi.
 * - Mỗi thẻ trình duyệt là một phiên (mã ở sessionStorage, giữ bằng navigator.locks). Thẻ mới nhận lại bản khôi phục của các phiên đã đóng, không đụng phiên đang mở.
 * Một bản: { at, active, tabs: [{ doc, dirty } | { id }] }; { id } là sổ đã lưu trong thư viện, không cần giữ nội dung.
 */
const { createIdbKV } = __req('core/kv');
const K = 'draft.', LSK = 'phs.notemath.draft.', LOCK = 'phs.notemath.';
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const docId = (tb) => tb.id || tb.doc?.id;

/** Gộp bản đồng bộ ở localStorage (b) với bản IndexedDB (a): bản mới hơn thắng; bản đồng bộ thiếu sổ (hết chỗ) thì lấy phần còn lại từ a. */
function pickDraft(a, b) {
  if (!a || !b) return a || b || null;
  if ((a.at || 0) >= (b.at || 0)) return a;
  if (!b.partial) return b;
  const have = new Map(b.tabs.map((tb) => [docId(tb), tb]));
  const tabs = a.tabs.map((tb) => { const x = have.get(docId(tb)); have.delete(docId(tb)); return x || tb; });
  return { at: b.at, active: Math.max(0, tabs.findIndex((tb) => docId(tb) === b.activeId)), tabs: [...tabs, ...have.values()] };
}
/** Nhiều phiên đã đóng: lấy cả phiên mới nhất, phiên cũ hơn chỉ lấy sổ còn phần chưa lưu; trùng sổ thì giữ bản của phiên mới hơn. */
function mergeSessions(list) {
  const L = list.filter((s) => s && Array.isArray(s.tabs)).sort((x, y) => (y.at || 0) - (x.at || 0));
  if (!L.length) return null;
  const out = { at: L[0].at, active: L[0].active || 0, tabs: L[0].tabs.slice() };
  for (const s of L.slice(1)) for (const tb of s.tabs) if (tb.dirty && !out.tabs.some((x) => docId(x) === docId(tb))) out.tabs.push(tb);
  return out;
}

function createDrafts({ ls = null, ss = null, locks = null, openKV = () => createIdbKV('notemath') } = {}) {
  let sid = null, kv = null;
  const lsGet = (k) => { try { return JSON.parse(ls.getItem(k) || 'null'); } catch { return null; } };
  const lsDel = (k) => { try { ls.removeItem(k); } catch { /* không có localStorage */ } };
  // giữ khóa của phiên; true = giữ được (hoặc trình duyệt không có khóa)
  const hold = (id) => new Promise((resolve) => {
    if (!locks) { resolve(true); return; }
    const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 500);
    try {
      locks.request(LOCK + id, { signal: ac.signal }, () => { clearTimeout(timer); resolve(true); return new Promise(() => {}); })
        .catch((e) => { clearTimeout(timer); resolve(e?.name !== 'AbortError'); });
    } catch { clearTimeout(timer); resolve(true); }
  });
  const free = async (id) => { if (!locks) return true; try { return await locks.request(LOCK + id, { ifAvailable: true }, (l) => !!l); } catch { return true; } };
  const read = async (id) => { let a = null; try { a = kv ? await kv.get(K + id) : null; } catch { a = null; } return pickDraft(a, lsGet(LSK + id)); };
  const drop = async (id) => { lsDel(LSK + id); try { await kv?.del(K + id); } catch { /* giữ lại, lần sau xóa */ } };

  return {
    /** Mở phiên, trả về bản khôi phục (hoặc null). */
    async open() {
      try { kv = await Promise.race([openKV(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]); } catch { kv = null; }
      try { sid = ss.getItem(LOCK + 'sid'); } catch { sid = null; }
      if (sid && !(await hold(sid))) sid = null;            // nhân đôi thẻ trình duyệt: phiên này đang có thẻ khác giữ
      if (!sid) { sid = newId(); try { ss.setItem(LOCK + 'sid', sid); } catch { /* không có sessionStorage */ } await hold(sid); }
      const own = await read(sid);
      if (own) return own;
      const ids = new Set();
      try { for (const k of (await kv?.keys(K)) || []) ids.add(k.slice(K.length)); } catch { /* chỉ còn localStorage */ }
      try { for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k?.startsWith(LSK)) ids.add(k.slice(LSK.length)); } } catch { /* không có localStorage */ }
      ids.delete(sid);
      const got = [];
      for (const id of ids) if (await free(id)) got.push([id, await read(id)]);
      const s = mergeSessions(got.map((x) => x[1]));
      if (s && !(await this.write(s))) return s;            // chưa ghi được sang phiên này thì giữ bản cũ
      for (const [id] of got) await drop(id);
      return s;
    },
    /** Ghi vào IndexedDB. true = đã giữ được. s = null: không còn gì cần giữ. */
    async write(s) {
      if (!sid) return false;
      if (!s) { await drop(sid); return true; }
      if (!kv) return this.flush(s);
      try { await kv.set(K + sid, s); } catch { return this.flush(s); }
      const b = lsGet(LSK + sid);
      if (!b || (b.at || 0) <= s.at) lsDel(LSK + sid);
      return true;
    },
    /** Ghi đồng bộ khi rời trang. Hết chỗ (sổ nhiều ảnh) thì thử chỉ sổ đang viết. */
    flush(s) {
      if (!sid || !ls || !s) return false;
      const cur = s.tabs[s.active];
      const tries = [s, cur && { at: s.at, partial: true, activeId: docId(cur), tabs: [cur] }];
      for (const x of tries) { if (!x) continue; try { ls.setItem(LSK + sid, JSON.stringify(x)); return x === s || s.tabs.every((tb) => tb === cur || !tb.dirty); } catch { /* hết dung lượng */ } }
      return false;
    },
  };
}
Object.assign(__exp, { pickDraft, mergeSessions, createDrafts });
});
