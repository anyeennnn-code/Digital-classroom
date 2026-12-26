NM.def('core/renderers', function (__req, __exp) {
/**
 * Đăng ký cách vẽ cho từng loại đối tượng và các lớp vẽ (giấy, nền, vùng chọn...).
 * Nếu module sở hữu loại đối tượng bị tắt / lỗi → vẽ khung giữ chỗ, các đối tượng khác vẫn hiển thị.
 */
const { scaleOf } = __req('core/objects');

function createRenderers() {
  const types = new Map();
  const layers = [];

  function placeholder(g, o, reason) {
    g.save();
    g.setLineDash([6, 4]);
    g.strokeStyle = '#a0a0a0';
    g.lineWidth = 1;
    g.strokeRect(o.x, o.y, o.w, o.h);
    g.fillStyle = '#888';
    g.font = '13px sans-serif';
    g.textBaseline = 'top';
    g.fillText(`[${o.type}] ${reason}`, o.x + 4, o.y + 4);
    g.restore();
  }

  const api = {
    registerType(owner, type, def, h) {
      const prev = types.get(type);
      if (prev && prev.owner !== owner) h.log.warn(`Loại đối tượng "${type}" đã thuộc module ${prev.owner}, bị ghi đè`);
      types.set(type, { owner, type, def, h });
    },
    registerLayer(owner, def, h) {
      layers.push({ id: `${owner}.${def.id}`, owner, order: def.order ?? 0, def, h });
      layers.sort((a, b) => a.order - b.order);
    },
    layers: () => layers,

    drawLayer(g, L, env) {
      if (!L.h.isActive(L.def.feature)) return;
      g.save();
      try { L.def.draw(g, env); } catch (err) { L.h.report(err, `vẽ lớp ${L.id}`); } finally { g.restore(); }
    },

    drawObject(g, o, env) {
      const t = types.get(o.type);
      if (!t) return placeholder(g, o, 'chưa có module hỗ trợ');
      if (!t.h.isActive(t.def.feature)) return placeholder(g, o, 'module đang tắt');
      const { sx, sy } = scaleOf(o);
      g.save();
      try {
        g.translate(o.x, o.y);
        g.scale(sx, sy);
        // độ mờ chung cho mọi loại; loại tự vẽ độ mờ (nét bút, ảnh) khai báo ownOpacity
        if (!t.def.ownOpacity && o.style?.opacity < 1) g.globalAlpha = o.style.opacity;
        t.def.draw(g, o, env);
      } catch (err) {
        g.restore();
        g.save();
        placeholder(g, o, 'lỗi khi vẽ');
        t.h.report(err, `vẽ ${o.type}`);
      } finally {
        g.restore();
      }
    },

    /** Kiểm tra điểm p (toạ độ trang) có trúng đối tượng không. */
    hitTest(o, p, r = 4) {
      const inBox = p.x >= o.x - r && p.x <= o.x + o.w + r && p.y >= o.y - r && p.y <= o.y + o.h + r;
      if (!inBox) return false;
      const t = types.get(o.type);
      if (t?.def.hitTest && t.h.isActive(t.def.feature)) {
        try {
          const { sx, sy } = scaleOf(o);
          return !!t.def.hitTest(o, { x: (p.x - o.x) / sx, y: (p.y - o.y) / sy }, r / ((sx + sy) / 2));
        } catch (err) {
          t.h.report(err, `hitTest ${o.type}`);
        }
      }
      return true;
    },

    list: () => [...types.values()].map((t) => ({ type: t.type, owner: t.owner })),

    forModule(owner, h) {
      return {
        registerType: (type, def) => api.registerType(owner, type, def, h),
        registerLayer: (def) => api.registerLayer(owner, def, h),
        hitTest: (o, p, r) => api.hitTest(o, p, r),
        /** Kiểu chỉnh được của loại đối tượng: 'color' | 'width' | 'dash' | 'opacity' (def.styles; không khai báo = tất cả). */
        styles: (type) => types.get(type)?.def.styles || ['color', 'width', 'dash', 'opacity'],
        /** Đổi màu: loại có hình dựng sẵn (công thức) khai báo setColor(o, màu). */
        setColor(o, c) { const f = types.get(o.type)?.def.setColor; if (f) f(o, c); o.style.color = c; },
        /** Đổi bề rộng để chữ xuống dòng lại: chỉ loại có setWidth(o, bề rộng). */
        widthSetter: (type) => types.get(type)?.def.setWidth || null,
        /** Đối tượng trên cùng tại điểm p (lọc tuỳ chọn). */
        topmostAt(objects, p, r = 4, filter = () => true) {
          for (let i = objects.length - 1; i >= 0; i--) {
            const o = objects[i];
            if (filter(o) && api.hitTest(o, p, r)) return o;
          }
          return null;
        },
      };
    },
  };
  return api;
}
Object.assign(__exp, { createRenderers });
});
