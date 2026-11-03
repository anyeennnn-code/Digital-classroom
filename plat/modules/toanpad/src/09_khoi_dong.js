/* ---------- Khởi động ---------- */
const map={'tinh-toan':'cas','do-thi':'graph','hinh-hoc':'geo','hinh-khong-gian':'solid','truc-so':'nl','day-so':'seq','thong-ke':'stat'};
show(map[(location.hash||'').slice(1)]||'cas');
})();
