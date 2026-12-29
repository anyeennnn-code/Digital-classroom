NM.def('core/fonts', function (__req, __exp) {
/** Cờ giao diện mới (GD.on). Tắt cờ thì sổ chạy như bản trước; sổ đã ghi kiểu chữ (trường font, f) vẫn vẽ đúng kiểu. */
const MOI = typeof window !== 'undefined' && !!(window.GD && window.GD.on);
/** Kiểu chữ trong sổ: viết tay (mặc định), chữ vở tập viết, chữ in. Vật cũ chưa ghi kiểu chữ thì giữ phông cũ. */
const FONTS = { tay: '"Playpen Sans","Segoe Print","Comic Sans MS",cursive', vo: '"Playwrite VN","Playpen Sans",cursive', in: '"IBM Plex Sans","So In","Segoe UI",Arial,sans-serif' };
const famOf = (k) => FONTS[k] || '"Segoe UI", Roboto, Arial, sans-serif';
const lhOf = (k) => (k === 'vo' ? 1.75 : k === 'tay' ? 1.42 : 1.3);
const fsOf = (k, s) => (k === 'vo' ? s * 0.8 : s);
const SAMPLE = 'Ăăâêôơưđ ẫệổợỹ Đ abcxyz 0123 ²³ ≥≤';
/** Nạp sẵn phông để đo và vẽ đúng ngay lần đầu. Tệp phông nằm cùng trang (phong-so/, khai báo ở view.html): Playpen Sans, Playwrite VN và "So In" (IBM Plex Sans, dùng khi không tải được bản của Google Fonts). */
let dang = null;
function loadFonts() { return dang ||= nap(); }
function nap() { if (typeof document === 'undefined' || !document.fonts || !document.fonts.load) return Promise.resolve(); return Promise.race([Promise.all(['24px "Playpen Sans"', 'bold 24px "Playpen Sans"', '24px "Playwrite VN"', '24px "So In"', 'bold 24px "So In"'].map((x) => document.fonts.load(x, SAMPLE).catch(() => null))), new Promise((k) => setTimeout(k, 2500))]); }
Object.assign(__exp, { MOI, FONTS, famOf, lhOf, fsOf, loadFonts });
});
