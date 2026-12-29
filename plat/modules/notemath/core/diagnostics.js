NM.def('core/diagnostics', function (__req, __exp) {
/**
 * Bảng "Kiểm tra hoạt động". Giáo viên chỉ thấy một dòng kết quả chung và nút khởi động lại phần đang lỗi.
 * Mục "Thông tin kĩ thuật" (thu gọn): bật / tắt từng phần, từng tính năng, tự kiểm tra, nhật ký, thử gây lỗi để kiểm chứng tính cách ly.
 */
const STATUS = {
  active: ['Hoạt động', 'ok'],
  degraded: ['Có lỗi', 'warn'],
  quarantined: ['Bị cách ly', 'bad'],
  failed: ['Khởi tạo lỗi', 'bad'],
  registered: ['Đang tải', 'warn'],
};

function setupDiagnostics({ ui, coreUI, registry, logger, bus, i18n }) {
  const { h } = coreUI;
  const t = (s, v) => i18n.t(s, v);
  let logFilter = '';

  const panel = coreUI.addPanel({ id: 'diagnostics', title: 'Kiểm tra hoạt động', side: 'right', width: 420, render, onOpen: () => update() });
  coreUI.addButton({ id: 'diagnostics', icon: '🩺', label: 'Kiểm tra hoạt động', onClick: () => panel.toggle() });

  let listEl, logEl, summaryEl, mainEl;

  function render(body) {
    summaryEl = h('div', { class: 'diag-summary' });
    listEl = h('div', { class: 'diag-list' });
    const filter = h('select', { class: 'input small', onchange: (e) => { logFilter = e.target.value; renderLog(); } });
    logEl = h('div', { class: 'diag-log' });
    mainEl = h('div', { class: 'diag-main', 'aria-live': 'polite' });
    body.append(
      mainEl,
      h('button', { class: 'btn small', type: 'button', text: t('Kiểm tra lại'), onclick: runAll }),
      h('details', { class: 'diag-kt' }, h('summary', { text: t('Thông tin kĩ thuật') }),
      summaryEl,
      h('div', { class: 'row gap' },
        h('button', { class: 'btn small', type: 'button', text: t('Xóa nhật ký'), onclick: () => { logger.clear(); renderLog(); } })),
      listEl,
      h('h4', { text: t('Nhật ký hệ thống') }),
      filter,
      logEl),
    );
    body._filter = filter;
  }

  async function runAll() {
    for (const m of registry.list()) await registry.runSelfTest(m.id);
    update();
    const all = registry.list();
    const failed = all.filter((m) => m.lastTest?.results.some((r) => !r.pass));
    ui.toast(failed.length ? t('{n} phần chưa đạt kiểm tra', { n: failed.length }) : t('Mọi phần của NoteMath hoạt động bình thường'), failed.length ? 'error' : 'success');
  }

  function moduleCard(m) {
    const [label, cls] = STATUS[m.status] || [m.status, 'warn'];
    const toggle = h('input', { type: 'checkbox', checked: m.enabled, title: t('Bật / tắt phần này'), 'aria-label': `${t('Bật / tắt phần này')}: ${t(m.name)}`,
      onchange: (e) => { registry.setModuleEnabled(m.id, e.target.checked); } });
    const features = h('ul', { class: 'diag-features' },
      m.features.map((f, i) => h('li', {},
        h('label', { class: 'check' },
          h('input', { type: 'checkbox', checked: f.enabled, disabled: !m.enabled,
            onchange: (e) => registry.setFeatureEnabled(m.id, f.id, e.target.checked) }),
          h('span', { text: `${i + 1}. ${t(f.name)}` })),
        f.description ? h('small', { text: t(f.description) }) : null)));
    const test = m.lastTest
      ? h('ul', { class: 'diag-tests' }, m.lastTest.results.map((r) => h('li', { class: r.pass ? 'pass' : 'fail' },
        `${r.pass ? '✔' : '✘'} ${t(r.name)}${r.detail && !r.pass ? ' — ' + r.detail : ''}`)))
      : null;
    const errs = m.errors.length
      ? h('details', { class: 'diag-errors' }, h('summary', { text: t('{n} lỗi gần đây', { n: m.errors.length }) }),
        h('ul', {}, m.errors.slice(-8).reverse().map((e) => h('li', { text: `${new Date(e.t).toLocaleTimeString()} · ${e.where}: ${e.message}` }))))
      : null;
    return h('article', { class: `diag-card ${m.enabled ? '' : 'off'}` },
      h('div', { class: 'diag-head' },
        h('label', { class: 'switch' }, toggle, h('span', {})),
        h('div', { class: 'diag-title' }, h('strong', { text: t(m.name) }), h('small', { text: `${m.id} · v${m.version} · ${m.initMs}ms` })),
        h('span', { class: `badge ${m.enabled ? cls : ''}`, text: m.enabled ? t(label) : t('Đã tắt') })),
      features, test, errs,
      h('div', { class: 'row gap' },
        h('button', { class: 'btn small', type: 'button', text: t('Tự kiểm tra'), onclick: async () => { await registry.runSelfTest(m.id); update(); } }),
        h('button', { class: 'btn small', type: 'button', text: t('Xem nhật ký'), onclick: () => { logFilter = m.id; if (panel.body._filter) panel.body._filter.value = m.id; renderLog(); } }),
        m.errors.length ? h('button', { class: 'btn small', type: 'button', text: t('Xóa lỗi'), onclick: () => registry.clearErrors(m.id) }) : null,
        h('button', { class: 'btn small ghost', type: 'button', text: t('Thử gây lỗi'), title: t('Giả lập một lỗi ở phần này để kiểm tra các phần khác không bị ảnh hưởng'),
          onclick: () => registry.guard(m.id, () => { throw new Error('Lỗi giả lập từ bảng kiểm tra'); }, 'thử gây lỗi')() })));
  }

  function update() {
    if (!panel.isOpen() || !listEl) return;
    const mods = registry.list();
    const bad = mods.filter((m) => m.enabled && (m.status !== 'active' || m.lastTest?.results.some((r) => !r.pass))), off = mods.filter((m) => !m.enabled);
    mainEl.replaceChildren(
      h('p', { class: `diag-kq ${bad.length ? 'bad' : 'ok'}`, text: bad.length ? t('{n} phần đang có vấn đề. Các phần khác vẫn dùng được, sổ đang mở không bị ảnh hưởng.', { n: bad.length }) : t('Mọi phần của NoteMath hoạt động bình thường') }),
      ...bad.map((m) => h('div', { class: 'row gap diag-hong' }, h('strong', { text: t(m.name) }),
        h('button', { class: 'btn small', type: 'button', text: t('Khởi động lại phần này'), onclick: () => { registry.setModuleEnabled(m.id, false); registry.setModuleEnabled(m.id, true); registry.clearErrors(m.id); } }))),
      off.length ? h('p', { class: 'muted', text: t('Đang tắt: {ds}', { ds: off.map((m) => t(m.name)).join(', ') }) }) : '');
    const n = (s) => mods.filter((m) => m.enabled && m.status === s).length;
    summaryEl.textContent = t('{total} phần · {ok} hoạt động · {warn} có lỗi · {bad} hỏng/cách ly · {off} tắt', {
      total: mods.length, ok: n('active'), warn: n('degraded'), bad: n('failed') + n('quarantined'), off: mods.filter((m) => !m.enabled).length,
    });
    listEl.replaceChildren(...mods.map(moduleCard));
    const f = panel.body._filter;
    if (f) {
      f.replaceChildren(h('option', { value: '', text: t('Tất cả nguồn') }), h('option', { value: 'core', text: t('Lõi NoteMath') }),
        ...mods.map((m) => h('option', { value: m.id, text: t(m.name) })));
      f.value = logFilter;
    }
    renderLog();
  }

  function renderLog() {
    if (!logEl) return;
    const items = logger.entries(logFilter ? { source: logFilter } : {}).slice(-80).reverse();
    logEl.replaceChildren(...(items.length ? items.map((e) => h('div', { class: `log-line ${e.level}` },
      h('time', { text: new Date(e.t).toLocaleTimeString() }), h('b', { text: e.source }), h('span', { text: e.msg })))
      : [h('div', { class: 'muted', text: t('Chưa có nhật ký') })]));
  }

  bus.on('modules:changed', () => update(), 'core');
  logger.subscribe(() => { if (panel.isOpen()) queueMicrotask(renderLog); });

  // Huy hiệu cảnh báo trên thanh trạng thái khi có module lỗi
  const badge = () => {
    const bad = registry.list().filter((m) => m.enabled && m.status !== 'active');
    coreUI.setStatus('health', {
      text: bad.length ? t('{n} phần có vấn đề', { n: bad.length }) : t('Hoạt động bình thường'),
      title: t('Mở bảng Kiểm tra hoạt động'),
      ok: !bad.length,
      onClick: () => panel.open(),
    });
  };
  bus.on('modules:changed', badge, 'core');
  bus.on('settings:changed', ({ key }) => { if (key === 'language' || key === '*') { badge(); update(); } }, 'core');
  badge();
  return panel;
}
Object.assign(__exp, { setupDiagnostics });
});
