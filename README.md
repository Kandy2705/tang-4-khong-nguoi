# Tầng 4 Không Người

Game kể chuyện 3D góc nhìn thứ nhất. An quay lại ký túc xá B4 trong đêm mưa cuối cùng trước khi tòa nhà bị tháo dỡ, để mở căn phòng 402 bị niêm phong nhiều năm.

Repo này hiện chứa **bản web** của game, nằm trong thư mục `web/`. Bản này viết bằng JavaScript và Three.js, không phải project Unity.

## Chơi ngay

https://kandy2705.github.io/tang-4-khong-nguoi/

Chơi trên PC, cần chuột và bàn phím. Mỗi lần đẩy code lên nhánh `main`, GitHub Pages tự cập nhật trang này. `index.html` ở thư mục gốc chỉ để chuyển hướng vào `web/`.

## Chạy trên máy

Tải repo về rồi mở `web/index.html` bằng trình duyệt trên PC. Không cần cài gì thêm, nhưng phải có mạng vì Three.js và phông chữ được tải từ ngoài.

## Phím

| Phím | Việc |
|---|---|
| W A S D | Đi lại, giữ Shift để chạy |
| Chuột | Nhìn quanh |
| E | Xem, nhặt, mở cửa |
| Q | Chuyển giữa hiện tại và ký ức của An (có chỗ An nhớ sai) |
| F | Đèn pin |
| J | Sổ ghi chép |
| H | Ẩn chữ để chụp màn hình |
| Esc | Tạm dừng |

## Trong game có gì

- Tám cảnh: cổng, sảnh, hành lang tầng 4, phòng 406, bếp chung, phòng 404, sân thượng, phòng 402. Mỗi cảnh có bản hiện tại và bản ký ức.
- Sáu câu đố, cửa mở dần theo tiến trình.
- Ký ức của An lúc đầu là phiên bản cô tin. Tìm được bằng chứng thì cảnh trong ký ức đổi theo.
- Cassette và cuộc gọi có giọng nói, chữ chạy khớp lời.
- Đêm trôi từ 22:05 tới sáng theo tiến trình: mưa nặng dần, nước dâng, máy xúc nổ máy. Không có giới hạn thời gian.
- Ba cái kết, có bảng các kết với ô khóa cho kết chưa mở.
- Tự lưu trong trình duyệt. "Chọn cảnh" không ghi đè bản lưu.
- Vài khoảnh khắc rợn nhẹ, tắt được trong Cài đặt.

## Mã nguồn

| File | Nội dung |
|---|---|
| `web/index.html` | Khung trang, giao diện, CSS |
| `web/js/core.js` | Chất liệu, ánh sáng, ghép hình khối, hậu kỳ, sàn phản chiếu |
| `web/js/tex.js` | Vẽ chất liệu, giấy tờ, ảnh chụp bằng canvas |
| `web/js/content.js` | Toàn bộ chữ trong game và danh sách cảnh |
| `web/js/mats.js` | Bảng chất liệu |
| `web/js/props.js` | Đồ đạc |
| `web/js/levels.js` | Cổng và sảnh |
| `web/js/floor4.js` | Tầng 4 và sân thượng |
| `web/js/fx.js` | Trời, mưa, bụi, giọt nước, âm thanh |
| `web/js/ui.js` | Menu, phụ đề, giấy tờ, sổ ghi chép |
| `web/js/puzzles.js` | Năm câu đố trên bàn |
| `web/js/story.js` | Tiến trình, lưu game, khoảnh khắc rợn |
| `web/js/night.js` | Giờ trong đêm, ký ức sai và đúng, ba cái kết |
| `web/js/main.js` | Người chơi, câu đố bảng điện, vòng lặp |
| `web/voice/` | Giọng cassette và cuộc gọi (mp3) |
| `web/thumbs/` | Ảnh thu nhỏ của màn hình chọn cảnh và bảng các kết |

Muốn sửa lời thoại hay nội dung thư, sửa trong `web/js/content.js`.

Object pool được dùng cho đèn (`slots` trong `main.js`) và giọt nước dột (`FX.pool`, `FX.rings` trong `fx.js`).

## Nguồn giọng nói

Giọng do máy tạo bằng [Piper](https://github.com/OHF-Voice/piper1-gpl), bộ giọng `vi_VN-vais1000-medium`, dựa trên dữ liệu [VAIS-1000](https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus) (giấy phép CC BY 4.0). Giọng gốc đã được biến đổi cao độ và chất giọng thành bốn nhân vật, rồi thêm tiếng mưa, tiếng cửa và tiếng băng cũ.
