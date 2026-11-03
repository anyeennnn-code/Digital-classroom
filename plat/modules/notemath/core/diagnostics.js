NM.def('core/diagnostics', function (__req, __exp) {
/**
 * Bảng "Kiểm tra module": theo dõi trạng thái, bật/tắt module hoặc từng tính năng,
 * chạy self-test, xem nhật ký lỗi, thử gây lỗi để kiểm chứng tính cách ly.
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

  const panel = coreUI.addPanel({ id: 'diagnostics', title: 'Kiểm tra module', side: 'right', width: 420, render, onOpen: () => update() });
  coreUI.addButton({ id: 'diagnostics', icon: '🩺', label: 'Kiểm tra module', onClick: () => panel.toggle() });

  let listEl, logEl, summaryEl;

  function render(body) {
    summaryEl = h('div', { class: 'diag-summary' });
    listEl = h('div', { class: 'diag-list' });
    const filter = h('select', { class: 'input small', onchange: (e) => { logFilter = e.target.value; renderLog(); } });
    logEl = h('div', { class: 'diag-log' });
    body.append(
      summaryEl,
      h('div', { class: 'row gap' },
        h('button', { class: 'btn small', type: 'button', text: t('Chạy self-test tất cả'), onclick: runAll }),
        h('button', { class: 'btn small', type: 'button', text: t('Xóa nhật ký'), onclick: () => { logger.clear(); renderLog(); } })),
      listEl,
      h('h4', { text: t('Nhật ký hệ thống') }),
      filter,
      logEl,
    );
    body._filter = filter;
  }

  async function runAll() {
    for (const m of registry.list()) await registry.runSelfTest(m.id);
    update();
    const all = registry.list();
    const failed = all.filter((m) => m.lastTest?.results.some((r) => !r.pass));
    ui.toast(failed.length ? t('{n} module có kiểm tra thất bại', { n: failed.length }) : t('Tất cả module đạt kiểm tra'), failed.length ? 'error' : 'success');
  }

  function moduleCard(m) {
    const [label, cls] = STATUS[m.status] || [m.status, 'warn'];
    const toggle = h('input', { type: 'checkbox', checked: m.enabled, title: t('Bật / tắt module'),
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
        h('button', { class: 'btn small', type: 'button', text: t('Self-test'), onclick: async () => { await registry.runSelfTest(m.id); update(); } }),
        h('button', { class: 'btn small', type: 'button', text: t('Xem nhật ký'), onclick: () => { logFilter = m.id; if (panel.body._filter) panel.body._filter.value = m.id; renderLog(); } }),
        m.errors.length ? h('button', { class: 'btn small', type: 'button', text: t('Xóa lỗi'), onclick: () => registry.clearErrors(m.id) }) : null,
        h('button', { class: 'btn small ghost', type: 'button', text: t('Thử gây lỗi'), title: t('Giả lập một lỗi trong module này để kiểm tra các module khác không bị ảnh hưởng'),
          onclick: () => registry.guard(m.id, () => { throw new Error('Lỗi giả lập từ bảng kiểm tra'); }, 'thử gây lỗi')() })));
  }

  function update() {
    if (!panel.isOpen() || !listEl) return;
    const mods = registry.list();
    const n = (s) => mods.filter((m) => m.enabled && m.status === s).length;
    summaryEl.textContent = t('{total} module · {ok} hoạt động · {warn} có lỗi · {bad} hỏng/cách ly · {off} tắt', {
      total: mods.length, ok: n('active'), warn: n('degraded'), bad: n('failed') + n('quarantined'), off: mods.filter((m) => !m.enabled).length,
    });
    listEl.replaceChildren(...mods.map(moduleCard));
    const f = panel.body._filter;
    if (f) {
      f.replaceChildren(h('option', { value: '', text: t('Tất cả nguồn') }), h('option', { value: 'core', text: 'core' }),
        ...mods.map((m) => h('option', { value: m.id, text: m.id })));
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
      text: bad.length ? `⚠ ${bad.length} module có vấn đề` : '✓ Hệ thống ổn định',
      title: 'Mở bảng kiểm tra module',
      onClick: () => panel.open(),
    });
  };
  bus.on('modules:changed', badge, 'core');
  badge();
  return panel;
}
Object.assign(__exp, { setupDiagnostics });
});
