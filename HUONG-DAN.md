# Futurebox Motion Toolkit 1.0

Giải nén và mở index.html bằng Chrome hoặc Edge. Giữ style.css và motion.js cùng thư mục. Ứng dụng chạy offline, không lưu dự án sau khi tải lại. Chuyển công cụ sẽ đặt lại nội dung.

## Thử nhanh

1. SVG Motion xoay, tạo nhịp thở hoặc lượn cho toàn bộ SVG. Thử sample.svg. Dùng SVG tĩnh tự chứa có viewBox, chuyển chữ thành đường vector.
2. Logo Rotation xoay tối đa 48 nhóm hoặc hình ở cấp đầu của SVG quanh tâm khung bao. Mở sample.svg và chọn Đối chiều. Nếu logo xoay thành một khối, bỏ nhóm ngoài cùng trong Illustrator rồi xuất lại. Chừa khoảng trống quanh các phần để tránh chồng lấn khi xoay.
3. Kinetic Type nhận một dòng tối đa 50 ký tự. Thử “Có thể tốt hơn”.
4. Image Carousel dùng 2–60 ảnh. Giữ Ctrl khi chọn nhiều ảnh trên Windows. Ảnh được cắt giữa theo tỉ lệ 4:5.
5. Photo Globe lặp 1–60 ảnh trên 96 vị trí. Kéo ngang hoặc dọc để đổi góc nhìn.

Chọn tỉ lệ khung, thời lượng và kích thước. Dừng rồi kéo thanh thời gian để lưu PNG. Xuất video ghi một vòng từ đầu, không âm thanh, mục tiêu 30 fps. Giữ tab mở và chờ tải xong. MP4 hoặc WebM tùy trình duyệt. Chất lượng và độ mượt phụ thuộc thiết bị.

## Đưa lên GitHub Pages

1. Tại https://github.com/nhintypy00028-svg/futurebox-motion-toolkit chọn Add file → Upload files.
2. Kéo cả 5 file đã giải nén vào trang. Kiểm tra index.html nằm ngang cấp README.md. Chọn Commit changes trên main. Giữ README.md và .gitignore cũ.
3. Settings → Pages → Build and deployment → Source → Deploy from a branch. Chọn main và / (root) → Save.
4. Khi triển khai xong, chọn Visit site. Nếu gặp 404, kiểm tra Actions và vị trí index.html.
5. Chỉ đưa mã nguồn và mẫu lên kho công khai. Ảnh khách hàng dùng trên giao diện sẽ được xử lý cục bộ.

Mã giao diện nằm trong index.html và style.css. Các hàm motion, logo, type, carousel, globe trong motion.js vẽ lên Canvas 2D. Không cần bước build. Chủ dự án có thể chọn giấy phép trước khi cho phép tái sử dụng mã nguồn.
