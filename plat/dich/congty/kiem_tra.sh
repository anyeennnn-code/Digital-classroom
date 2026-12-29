#!/usr/bin/env bash
# Kiểm tra nhanh sau khi cài: ./kiem_tra.sh https://ten-mien
# Chỉ đọc tệp và gửi MỘT lượt thử góp ý có ô bẫy (không ghi vào CSDL). Chạy trong thư mục gói đã giải nén.
set -u
U="${1:?Cách dùng: ./kiem_tra.sh https://ten-mien}"; U="${U%/}"; HERE="$(cd "$(dirname "$0")" && pwd)"; SAI=0
C=(curl -sS --max-time 30 ${CURL_THEM:-})
ket(){ if [ "$2" = 1 ]; then echo "ĐẠT   $1"; else echo "SAI   $1 ${3:-}"; SAI=$((SAI+1)); fi; }
dau(){ "${C[@]}" -o /dev/null -D - "$U/$1" | tr -d '\r'; }
co(){ grep -qi -- "$2" <<<"$1" && echo 1 || echo 0; }

H="$(dau '')"
ket "Trang chính trả 200" "$(co "$H" '^HTTP/[0-9.]* 200')" "$(head -1 <<<"$H")"
ket "Trang chính không bị lưu đệm lâu (no-cache)" "$(co "$H" '^cache-control:.*no-cache')"
ket "Chống nhúng (frame-ancestors 'self')" "$(co "$H" "^content-security-policy:.*frame-ancestors 'self'")"
ket "X-Content-Type-Options: nosniff" "$(co "$H" '^x-content-type-options: *nosniff')"
H="$(dau pdfjs/pdf.min.mjs)"; ket "Bộ đọc PDF .mjs đúng kiểu JavaScript" "$(co "$H" '^content-type: *\(text\|application\)/javascript')" "$(grep -i '^content-type' <<<"$H")"
H="$(dau khong-co-tep-nay.html)"; ket "Tệp không có trả 404" "$(co "$H" '^HTTP/[0-9.]* 404')" "$(head -1 <<<"$H")"

N=0; L=0
while read -r h f; do N=$((N+1)); g="$("${C[@]}" "$U/${f#public_html/}" | sha256sum | cut -d' ' -f1)"; [ "$g" = "$h" ] || { L=$((L+1)); echo "      khác: $f"; }
done < <(grep -E ' +public_html/([^/.][^/]*|emu/[^/]+/[^/]+|pdfjs/[^/]+|mathjax/[^/]+)$' "$HERE/SHA256SUMS.txt")
ket "$N tệp chính trên máy chủ trùng mã băm với gói" "$([ "$L" = 0 ] && [ "$N" -gt 0 ] && echo 1 || echo 0)" "($L tệp khác)"

M="$("${C[@]}" "$U/api/feedback.php")"; ket "Kết nối CSDL góp ý" "$([ "$M" = '{"ok":true}' ] && echo 1 || echo 0)" "$(head -c 120 <<<"$M")"
H="$(dau .htaccess)"; ket "Tệp ẩn không đọc được" "$(co "$H" '^HTTP/[0-9.]* 403')"
T='{"website":"kiem-tra","items":[]}'
M="$("${C[@]}" -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -H "Origin: $U" -d "$T" "$U/api/feedback.php")"
ket "Góp ý từ chính trang được nhận (201)" "$([ "$M" = 201 ] && echo 1 || echo 0)" "mã $M"
M="$("${C[@]}" -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -H 'Origin: https://trang-la.example' -d "$T" "$U/api/feedback.php")"
ket "Góp ý từ trang lạ bị chặn (403)" "$([ "$M" = 403 ] && echo 1 || echo 0)" "mã $M"
echo; [ "$SAI" = 0 ] && echo "Tất cả đạt." || echo "$SAI mục chưa đạt."; exit "$SAI"
