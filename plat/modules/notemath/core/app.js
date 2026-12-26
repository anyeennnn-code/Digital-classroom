NM.def('core/app', function (__req, __exp) {
/**
 * Khởi động hệ thống: tạo các dịch vụ lõi, tải từng module (độc lập, lỗi module nào chỉ module đó hỏng),
 * khởi tạo module, dựng bảng kiểm tra.
 */
const { createEventBus } = __req('core/eventBus');
const { createLogger } = __req('core/logger');
const { createStore } = __req('core/store');
const { createSettings, safeLocalStorage } = __req('core/settings');
const { createI18n } = __req('core/i18n');
const { createRegistry } = __req('core/registry');
const { createUI } = __req('core/ui');
const { createRenderers } = __req('core/renderers');
const { createTools } = __req('core/tools');
const { createKeys } = __req('core/keys');
const { createCanvas } = __req('core/canvas');
const { setupDiagnostics } = __req('core/diagnostics');
const { CORE_DICT } = __req('core/coreDict');

async function startApp(root = document, { moduleIds = [], isVisible = () => true } = {}) {
  const logger = createLogger();
  let registry = null;
  const bus = createEventBus({
    onError: (err, owner, where) => (registry ? registry.reportError(owner, err, where) : logger.child(owner).error(err.message)),
  });
  const settings = createSettings(bus, safeLocalStorage());
  const i18n = createI18n(() => settings.get('language'));
  i18n.add(CORE_DICT);
  const store = createStore(bus);

  const isActive = (owner, feature) => (registry ? registry.isActive(owner, feature) : true);
  const ui = createUI({
    root, bus, i18n, settings, isActive,
    moduleName: (id) => (id === 'core' ? 'Hệ thống' : registry?.get(id)?.name ?? id),
  });
  const renderers = createRenderers();
  const tools = createTools({ bus, store, ui });
  const keys = createKeys();
  const canvas = createCanvas({
    canvasEl: root.querySelector('#nm-canvas'), stageEl: root.querySelector('#nm-stage'), store, bus, renderers, tools, settings,
  });

  registry = createRegistry({ bus, store, logger, settings, i18n, ext: { ui, tools, renderers, keys, canvas } });

  // bấm nút bằng chuột, ngón tay xong thì trả tiêu điểm cho trang: phím Space kéo trang chứ không bấm lại nút vừa dùng (bấm bằng bàn phím: detail = 0, giữ nguyên)
  (root.addEventListener ? root : document).addEventListener('click', (e) => { const b = e.detail > 0 && e.target.closest?.('button'); if (b && !b.closest('.nm-dock,dialog')) b.blur(); }, true);
  document.addEventListener('keydown', (e) => { if (isVisible()) keys.handle(e); });
  window.addEventListener('error', (e) => logger.child('window').error(e.message || 'Lỗi không rõ'));
  window.addEventListener('unhandledrejection', (e) => logger.child('window').error(String(e.reason?.message ?? e.reason)));

  // Tải từng module riêng biệt: một file lỗi cú pháp không chặn các module khác.
  // Mỗi phân hệ con là một module BITEX EduHub riêng (nm_<id>); module nào lỗi khi tải thì chỉ phân hệ đó "Khởi tạo lỗi".
  for (const id of moduleIds) {
    try {
      if (!NM.added.includes(id)) throw new Error(`Module nm_${id} chưa tải được`);
      registry.register(NM.req(`modules/${id}/index`).default);
    } catch (err) {
      registry.registerBroken(id, err);
    }
  }
  await registry.initAll();
  // mở lại sổ đang viết dở (bản khôi phục của phân hệ Sổ) trước khi nơi khác chèn nội dung vào trang
  if (registry.commands.has('notebook.restore')) await Promise.race([registry.commands.execute('notebook.restore'), new Promise((r) => setTimeout(r, 8000))]);

  const coreUI = ui.forModule('core', registry.helpersFor('core'));
  setupDiagnostics({ ui, coreUI, registry, logger, bus, i18n });

  // Báo trạng thái mạng: app vẫn dùng được khi ngoại tuyến (nhờ service worker + IndexedDB)
  const net = () => coreUI.setStatus('network', { text: navigator.onLine === false ? '📴 Đang ngoại tuyến — vẫn dùng bình thường' : '' });
  window.addEventListener('online', net);
  window.addEventListener('offline', net);
  net();

  bus.on('modules:changed', () => { tools.ensureValid(); ui.refresh(); ui.setToolOptions(tools.getActive()); }, 'core');
  bus.on('settings:changed', ({ key }) => { if (['language', 'hiddenButtons', 'toolbarOrder', '*'].includes(key)) { ui.refresh(); ui.setToolOptions(tools.getActive()); } }, 'core');
  bus.on('tool:activated', ({ id }) => { ui.setActiveTool(id); ui.setToolOptions(tools.getActive()); }, 'core');
  bus.on('tool:options-refresh', () => ui.setToolOptions(tools.getActive()), 'core');

  tools.setDefault('pen.pen');
  ui.refresh();
  tools.ensureValid();
  canvas.invalidate();
  logger.child('core').info(`Đã khởi động ${registry.list().length} module`);

  const app = { registry, store, bus, logger, settings, tools, canvas, renderers, keys, ui, i18n };
  window.NoteMath = app; // hỗ trợ gỡ lỗi từ DevTools
  window.NoteRenderer = app; // tên cũ, giữ cho kịch bản kiểm thử
  return app;
}
Object.assign(__exp, { startApp });
});
