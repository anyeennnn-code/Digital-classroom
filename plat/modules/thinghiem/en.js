/* Bản dịch tiếng Anh: khung Thí nghiệm ảo (bàn thí nghiệm, thư viện bài). Tên bàn, nhóm thiết bị của từng môn ở en.js của môn đó. */
I18N.add({
  'Chọn một bài trong thư viện để làm ngay, hoặc mở danh mục thiết bị để tự lắp thí nghiệm của riêng mình. Bài lắp trên bàn có thể chỉnh, thêm, bớt thiết bị tùy ý.':'Pick an experiment from the library to run it now, or open the equipment catalogue to build your own. Anything set up on the bench can be adjusted, and equipment can be added or removed freely.',
  'Loại bàn':'Bench type', 'Thư viện và danh mục':'Library and catalogue', 'Thư viện hoặc thiết bị':'Library or equipment',
  'Tìm bài thí nghiệm…':'Search experiments…', 'Bàn thí nghiệm':'Lab bench', 'Thí nghiệm tự lắp':'Custom experiment',
  'Tên để lưu':'Name to save', 'Tên thí nghiệm':'Experiment name', 'Xóa bàn':'Clear bench',
  'Kéo thiết bị từ tab Thiết bị vào bàn, hoặc bấm tên thiết bị.':'Drag equipment from the Equipment tab onto the bench, or click its name.',
  'Kéo trên bàn để di chuyển.':'Drag on the bench to move.', 'Phím Delete để xóa, R để xoay.':'Press Delete to remove, R to rotate.',
  'Mô phỏng hoàn chỉnh':'Full simulation', 'Về bàn thí nghiệm':'Back to the bench',
  'Bài thí nghiệm':'Experiments', 'Thiết bị':'Equipment', 'Lắp trên bàn':'Set up on the bench', 'Đã lưu':'Saved',
  'Muốn tự lắp thí nghiệm? Mở tab':'Want to build your own experiment? Open the', 'rồi kéo thiết bị vào bàn.':'tab and drag equipment onto the bench.',
  'Thiết bị đang chọn':'Selected equipment', 'Bảng số đo':'Measurements', 'Ghi số đo':'Record', 'Xóa bảng':'Clear table',
  'Bàn thí nghiệm đang trống':'The bench is empty', 'Chụp vào NoteMath':'Snap into NoteMath', 'Chưa có hình để chụp.':'There is nothing to snap yet.'
});
I18N.add({'Mục tiêu':'Objective','Yêu cầu cần đạt':'Learning outcomes','Chương trình GDPT 2018':'2018 national curriculum','Dừng':'Stop','Tiếp tục':'Resume','Đã dừng':'Stopped','Dừng hoặc chạy tiếp quá trình đang đo trên bàn':'Stop or resume the measurement running on the bench','Đã dừng: số liệu giữ nguyên tại thời điểm dừng. Bấm Tiếp tục để chạy tiếp.':'Stopped: readings are kept as at the moment of stopping. Click Resume to continue.'});

I18N.add({'Tiến trình bài thí nghiệm':'Lab progress','Chọn bài':'Choose a lesson','Đo và ghi số liệu':'Measure and record','Kết luận':'Conclusion','Chọn đề tài':'Choose a project','Lắp và chạy thử':'Build and test','Đánh giá, cải tiến':'Evaluate and improve',
  'Kết thúc và xem đáp án':'Finish and show answers','Mở khóa để làm tiếp':'Unlock to continue','Đã kết thúc':'Finished','Khóa số liệu đã đo rồi hiện đáp án, giá trị tham khảo để so sánh':'Lock the measured data, then show the answers and reference values to compare with',
  'Bài đã kết thúc nên không sửa được số liệu. Bấm “Mở khóa để làm tiếp” nếu cần đo thêm.':'This experiment is finished, so its data cannot be changed. Press Unlock to continue if you need more measurements.',
  'Đã kết thúc bài: số liệu khóa lại, đáp án và giá trị tham khảo hiện ở khung kết quả.':'Experiment finished: data are locked; answers and reference values are shown in the results panel.','Đã mở khóa bài để làm tiếp.':'Experiment unlocked to continue.'
});
/* giai đoạn 3: dụng cụ đo, sổ thí nghiệm */
I18N.add({'Hỏng':'Broken','Sổ thí nghiệm':'Lab notebook','Lần đo':'Trial','Xóa cột tính':'Remove calculated column','Chưa có lần đo nào. Bấm Ghi số đo sau mỗi lần đọc dụng cụ.':'No trials yet. Press Record after each reading.',
 'Độ lặp lại (lớn nhất − nhỏ nhất)':'Repeatability (max − min)','Trung bình':'Mean','Δ = sai số ngẫu nhiên trung bình + sai số dụng cụ. Viết kết quả dạng x̄ ± Δ.':'Δ = mean random error + instrument error. Write the result as x̄ ± Δ.',
 'Đọc đúng số chỉ của dụng cụ theo độ chia nhỏ nhất; lớp 6 không yêu cầu tính sai số.':'Read the instrument correctly to its smallest division; grade 6 does not require error calculation.',
 'Tên cột':'Column name','Tên cột tính':'Calculated column name','Công thức, ví dụ':'Formula, e.g.','Công thức của cột tính':'Formula of the calculated column','Thêm cột tính':'Add calculated column',
 'Xóa lần đo cuối':'Delete last trial','Sao chép bảng':'Copy table','Làm quen dụng cụ (tắt nhiễu)':'Practice mode (no noise)','Trục ngang':'Horizontal axis','Trục đứng':'Vertical axis','Đồ thị số đo':'Graph of measurements',
 'Khớp đường thẳng từ lần':'Fit a straight line from trial','đến lần':'to trial','Đường thẳng khớp':'Fitted line','Cần ít nhất hai điểm khác nhau trong vùng khớp.':'At least two distinct points are needed in the fit range.',
 'Tên cột chỉ gồm chữ và số, bắt đầu bằng chữ (ví dụ R, k1).':'Column names use letters and digits and start with a letter (e.g. R, k1).','Tên cột đã có, hãy chọn tên khác.':'That column name exists; choose another.',
 'Công thức dùng tên chưa có trong bảng':'The formula uses a name not in the table','Công thức chưa đúng. Dùng tên cột, số, + − * / ^, ngoặc và sqrt, ln, log, sin, cos, tan.':'The formula is not valid. Use column names, numbers, + − * / ^, brackets and sqrt, ln, log, sin, cos, tan.',
 'Đã sao chép bảng (dán vào Excel, Word hoặc NoteMath).':'Table copied (paste into Excel, Word or NoteMath).','Không sao chép được. Hãy chọn bảng rồi bấm Ctrl+C.':'Could not copy. Select the table and press Ctrl+C.',
 'Bài này không có nguồn sai số hệ thống ẩn.':'This experiment has no hidden systematic error.','Nguồn sai số hệ thống ẩn':'Hidden systematic error','chỉ lớn hơn giá trị thật':'reads higher than the true value','chỉ nhỏ hơn giá trị thật':'reads lower than the true value','độ chia nhỏ nhất (lệch vạch số 0)':'smallest division (zero offset)'});
