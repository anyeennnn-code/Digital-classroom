NM.def('modules/ruler/index', function (__req, __exp) {
/**
 * MODULE: Thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa (Phần D — mục 27)
 * Dụng cụ nằm trên trang (không lưu vào sổ, không in ra khi xuất), vẫn cầm Bút để vẽ: nét viết sát mép dụng cụ bám theo mép
 * (Bút gọi lệnh mềm 'ruler.snap'). Kéo thân để dời, kéo chấm tròn để xoay (thước tròn: thêm chấm đổi bán kính).
 * Compa: kéo kim để đặt tâm, kéo khớp để đổi bán kính, kéo đầu chì để vẽ cung tròn (thành nét bút trong sổ).
 */
const { objectFromPoints } = __req('core/objects');
const { MM, TYPES, DEFAULT_SIZE, toPage, toLocal, outline, snap, hitBody, handles, protractorAngle, arcPoints } = __req('modules/ruler/logic');

const EN = {
  'Thước – compa': 'Rulers', 'Dụng cụ': 'Instrument', 'Thước kẻ': 'Ruler', 'Thước đo độ': 'Protractor', 'Thước tròn': 'Circle template', 'Ê-ke': 'Set square',
  'Thước parabol': 'Parabola template', 'Compa': 'Compass', 'Cất dụng cụ': 'Put away', 'Chọn dụng cụ': 'Choose instrument',
  'Dụng cụ (thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa)': 'Instruments (ruler, set square, protractor, circle and parabola templates, compass)',
  'Bán kính': 'Radius',
};

__exp.default = {
  id: 'ruler',
  name: 'Thước – compa',
  version: '1.0.0',
  description: 'Thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa đặt trên trang; nét bút bám mép dụng cụ.',
  features: [
    { id: 'ruler', name: 'Dụng cụ trên trang', description: 'Đặt, dời, xoay, cất dụng cụ (phím R). Dụng cụ không lưu vào sổ, không in ra khi xuất.' },
    { id: 'snap', name: 'Nét bám mép', description: 'Viết bằng bút sát mép thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol: nét bám theo mép.' },
    { id: 'compass', name: 'Compa', description: 'Đặt kim, chỉnh bán kính, kéo đầu chì để vẽ cung tròn.' },
    { id: 'measure', name: 'Số đo', description: 'Vạch mm, cm trên thước kẻ, ê-ke; vạch độ trên thước đo độ; bán kính compa, thước tròn.' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, { inst: null, last: 'ruler', arc: null, reading: null });
    const zoom = () => ctx.canvas.getView().zoom;
    const avail = (type) => ctx.isFeatureEnabled(type === 'compass' ? 'compass' : 'ruler');

    function place(type) {
      const c = ctx.canvas.viewCenter();
      st.inst = { type, x: c.x, y: c.y, angle: type === 'compass' ? 0 : type === 'setsquare' ? 0 : 0, size: DEFAULT_SIZE[type] };
      st.last = type; ctx.canvas.invalidate();
    }
    function putAway() { st.inst = null; st.arc = null; ctx.canvas.invalidate(); }
    async function chooser() {
      const v = await ui.dialog({ title: 'Chọn dụng cụ', okText: 'Áp dụng',
        fields: [{ name: 'type', label: 'Dụng cụ', type: 'select', value: st.inst?.type || st.last, options: [...TYPES.filter((x) => avail(x.value)), { value: 'off', label: 'Cất dụng cụ' }] }] });
      if (!v) return;
      if (v.type === 'off') putAway(); else place(v.type);
    }
    const toggle = () => { if (st.inst) putAway(); else place(st.last); };
    ui.addButton({ id: 'ruler', icon: '📏', label: 'Dụng cụ', title: 'Dụng cụ (thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa)', feature: 'ruler', shortcut: 'R',
      onClick: () => (st.inst ? chooser() : place(st.last)) });
    ctx.keys.register('r', toggle, { feature: 'ruler', description: 'Hiện / cất dụng cụ' });
    ctx.commands.register('place', (type) => place(type), { feature: 'ruler' });
    ctx.commands.register('putAway', putAway, { feature: 'ruler' });
    ctx.commands.register('get', () => (st.inst ? { ...st.inst } : null), { feature: 'ruler' });
    ctx.commands.register('set', (patch) => { if (st.inst) { Object.assign(st.inst, patch); ctx.canvas.invalidate(); } }, { feature: 'ruler' });
    // lệnh mềm cho Bút: điểm sát mép → điểm trên mép
    ctx.commands.register('snap', (p) => (st.inst && st.inst.type !== 'compass' && ctx.isFeatureEnabled('snap') ? snap(st.inst, p, 9 / zoom()) : null), { feature: 'snap' });

    // ----- tay cầm: dời, xoay, đổi bán kính, compa -----
    const near = (a, p, r) => a && Math.hypot(a.x - p.x, a.y - p.y) <= r;
    ctx.canvas.addGrabber({
      hit: ctx.guard((p) => {
        const I = st.inst; if (!I || !avail(I.type)) return null;
        const R = 12 / zoom(), H = handles(I);
        if (I.type === 'compass') {
          if (near(H.pencil, p, R)) {
            const a0 = Math.atan2(H.pencil.y - I.y, H.pencil.x - I.x);
            return {
              onMove(q) { const a = Math.atan2(q.y - I.y, q.x - I.x); let d = a - (st.arc?.last ?? a0); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; st.arc = { a0, a1: (st.arc?.a1 ?? a0) + d, last: a }; I.angle = a; ctx.canvas.invalidate(); },
              onUp() { const A = st.arc; st.arc = null; if (A && Math.abs(A.a1 - A.a0) > 0.02) { const pts = arcPoints({ x: I.x, y: I.y }, I.size, A.a0, A.a1); const slots = ctx.settings.get('penSlots'); store.addObjects([objectFromPoints('stroke', pts, { color: slots?.[0]?.color || '#1d2b53', width: 2.5 }, { kind: 'compass' })], { label: 'Vẽ bằng compa' }); } ctx.canvas.invalidate(); },
              onCancel() { st.arc = null; },
            };
          }
          if (near(H.hinge, p, R)) return { onMove(q) { I.size = Math.max(5 * MM, Math.hypot(q.x - I.x, q.y - I.y) * 0.9); ctx.canvas.invalidate(); }, onUp() {} };
          if (near(H.center, p, R)) return { onMove(q) { I.x = q.x; I.y = q.y; ctx.canvas.invalidate(); }, onUp() {} };
          return null;
        }
        if (near(H.resize, p, R)) return { onMove(q) { I.size = Math.max(5 * MM, Math.hypot(q.x - I.x, q.y - I.y) - 4 * MM); ctx.canvas.invalidate(); }, onUp() {} };
        if (near(H.rotate, p, R)) {
          const off = Math.atan2(H.rotate.y - I.y, H.rotate.x - I.x) - I.angle;
          return { onMove(q, e) { let a = Math.atan2(q.y - I.y, q.x - I.x) - off; if (e?.shiftKey) a = Math.round(a / (Math.PI / 12)) * (Math.PI / 12); I.angle = a; ctx.canvas.invalidate(); }, onUp() {} };
        }
        if (hitBody(I, p, 9 / zoom())) {
          const dx = p.x - I.x, dy = p.y - I.y;
          return { onMove(q) { I.x = q.x - dx; I.y = q.y - dy; if (I.type === 'protractor') st.reading = null; ctx.canvas.invalidate(); }, onUp() {} };
        }
        return null;
      }, 'bấm dụng cụ', 'ruler'),
      cursor: (p) => {
        const I = st.inst; if (!I || !avail(I.type)) return null;
        const R = 12 / zoom(), H = handles(I);
        if (Object.values(H).some((x) => near(x, p, R))) return 'grab';
        return hitBody(I, p, 9 / zoom()) ? 'move' : null;
      },
    });
    ctx.bus.on('doc:replaced', () => { st.arc = null; });

    // ----- vẽ dụng cụ (lớp trên cùng, không xuất) -----
    ctx.renderers.registerLayer({
      id: 'instrument', order: 60, feature: 'ruler',
      draw(g, env) {
        const I = st.inst; if (!I || env.exporting || !avail(I.type)) return;
        const z = env.view.zoom, O = outline(I);
        g.save();
        g.translate(I.x, I.y); g.rotate(I.angle);
        g.lineWidth = 1 / z; g.strokeStyle = 'rgba(30,60,100,0.85)'; g.fillStyle = 'rgba(180,210,240,0.32)';
        const measure = ctx.isFeatureEnabled('measure');
        const label = (txt, x, y, al = 'center') => { g.save(); g.fillStyle = 'rgba(20,40,70,0.9)'; g.font = `${11 / Math.max(0.6, z)}px sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(txt, x, y); g.restore(); };
        if (O.body.length) { g.beginPath(); O.body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); }
        if (I.type === 'ruler' && measure) {
          const w = I.size, hh = 12 * MM, n = Math.floor(w / MM);
          g.beginPath();
          for (let k = 0; k <= n; k++) { const x = -w / 2 + k * MM, L = k % 10 === 0 ? 4.5 * MM : k % 5 === 0 ? 3 * MM : 1.8 * MM; g.moveTo(x, -hh / 2); g.lineTo(x, -hh / 2 + L); }
          g.stroke();
          for (let k = 0; k <= n; k += 10) label(String(k / 10), -w / 2 + k * MM, -hh / 2 + 6.5 * MM);
        }
        if (I.type === 'setsquare' && measure) {
          const P = O.body; const [ax, ay] = P[1], [bx] = P[2], n = Math.floor((bx - ax) / MM);
          g.beginPath(); for (let k = 0; k <= n; k++) { const L = k % 10 === 0 ? 4 * MM : 2 * MM; g.moveTo(ax + k * MM, ay); g.lineTo(ax + k * MM, ay - L); } g.stroke();
          for (let k = 10; k <= n - 5; k += 10) label(String(k / 10), ax + k * MM, ay - 6 * MM);
        }
        if (I.type === 'protractor' && measure) {
          const r = I.size;
          g.beginPath();
          for (let d = 0; d <= 180; d++) { const a = Math.PI + (d * Math.PI) / 180, L = d % 10 === 0 ? 5 * MM : d % 5 === 0 ? 3 * MM : 1.6 * MM; g.moveTo(r * Math.cos(a), r * Math.sin(a)); g.lineTo((r - L) * Math.cos(a), (r - L) * Math.sin(a)); }
          g.moveTo(0, 0); g.lineTo(0, -3 * MM); g.stroke();
          for (let d = 0; d <= 180; d += 10) { const a = Math.PI + (d * Math.PI) / 180; label(String(180 - d), (r - 8 * MM) * Math.cos(a), (r - 8 * MM) * Math.sin(a)); }
          g.beginPath(); g.arc(0, 0, 1.2 * MM, 0, Math.PI * 2); g.stroke();
        }
        if (I.type === 'circle') {
          g.beginPath(); g.arc(0, 0, I.size, 0, Math.PI * 2); g.lineWidth = 1.5 / z; g.stroke();
          g.beginPath(); g.moveTo(-2 * MM, 0); g.lineTo(2 * MM, 0); g.moveTo(0, -2 * MM); g.lineTo(0, 2 * MM); g.stroke();
          if (measure) label(`r = ${(I.size / MM / 10).toFixed(1).replace('.', ',')} cm`, 0, -I.size / 2);
        }
        if (I.type === 'parabola') { g.beginPath(); O.curve.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = 1.5 / z; g.stroke(); }
        g.restore();
        if (I.type === 'compass') {
          const H = handles(I);
          g.save(); g.lineCap = 'round';
          g.strokeStyle = 'rgba(60,70,90,0.9)'; g.lineWidth = 4 / z;
          g.beginPath(); g.moveTo(H.center.x, H.center.y); g.lineTo(H.hinge.x, H.hinge.y); g.lineTo(H.pencil.x, H.pencil.y); g.stroke();
          g.fillStyle = '#c0392b'; g.beginPath(); g.arc(H.center.x, H.center.y, 4 / z, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#2b5c8f'; g.beginPath(); g.arc(H.hinge.x, H.hinge.y, 7 / z, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1d2b53'; g.beginPath(); g.arc(H.pencil.x, H.pencil.y, 6 / z, 0, Math.PI * 2); g.fill();
          if (st.arc) { const pts = arcPoints({ x: I.x, y: I.y }, I.size, st.arc.a0, st.arc.a1); g.strokeStyle = '#1d2b53'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < pts.length; i += 2) (i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[i], pts[i + 1])); g.stroke(); }
          if (ctx.isFeatureEnabled('measure')) { g.fillStyle = 'rgba(20,40,70,0.9)'; g.font = `${12 / Math.max(0.6, z)}px sans-serif`; g.fillText(`${t('Bán kính')}: ${(I.size / MM / 10).toFixed(1).replace('.', ',')} cm`, H.hinge.x + 10 / z, H.hinge.y - 8 / z); }
          g.restore();
        } else {
          const H = handles(I);
          g.save(); g.fillStyle = 'rgba(43,92,143,0.9)'; g.strokeStyle = '#fff'; g.lineWidth = 1.5 / z;
          for (const p of Object.values(H)) { g.beginPath(); g.arc(p.x, p.y, 6 / z, 0, Math.PI * 2); g.fill(); g.stroke(); }
          g.restore();
        }
      },
    });
  },

  selfTest() {
    const I = { type: 'ruler', x: 500, y: 500, angle: 0, size: DEFAULT_SIZE.ruler };
    const s = snap(I, { x: 520, y: 500 - 6 * MM - 3 }, 9);
    return [
      { name: 'Có đủ 6 dụng cụ', pass: TYPES.length === 6 },
      { name: 'Nét sát mép thước bám vào mép', pass: !!s && Math.abs(s.y - (500 - 6 * MM)) < 1e-6 },
      { name: 'Xa mép thì không bám', pass: snap(I, { x: 520, y: 400 }, 9) === null },
      { name: 'Đổi toạ độ thuận nghịch', pass: (() => { const J = { ...I, angle: 0.7 }; const q = toPage(J, toLocal(J, { x: 12, y: 34 })); return Math.abs(q.x - 12) < 1e-9 && Math.abs(q.y - 34) < 1e-9; })() },
    ];
  },
};
});
