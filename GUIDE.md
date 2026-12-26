# Một mùa đông có em

## Nội thất và đường hầm 3D — cập nhật mới

Phòng khách đã có sàn ván gỗ, tường/phào, thảm, sofa và chăn gối, bàn cacao/bánh quy, cửa sổ đêm tuyết có rèm, đồng hồ, nến, lò sưởi gạch với tất Noel, củi/lửa/tàn bay và ánh sáng vàng/xanh. Texture được tạo tại máy, không cần tải thêm asset.

Album chính đã chuyển sang đường hầm WebGL với 8 khung polaroid xen kẽ hai bên, vòng sáng, dải xoắn và hạt sáng. Camera tự bay sau khi mở quà. Chạm khung ảnh hoặc nút số để xem lớn, đóng để tiếp tục. Trên điện thoại khung ảnh được thu nhỏ và đưa gần tâm hơn. Nếu WebGL không chạy, album HTML vẫn là phương án thay thế. Đổi ảnh và chú thích tại `src/config.js` như trước.

Mã mới nằm ở `src/interior.js` và `src/tunnel.js`. Build và test logic chạy được; các ghi chú cũ về npm bị chặn hoặc album chỉ có HTML bên dưới không còn phản ánh phiên bản hiện tại. Có thể dùng Chrome cài sẵn để kiểm thử: PowerShell `$env:PLAYWRIGHT_CHANNEL='chrome'; npm run test:e2e`.

## Cảnh tự động xuống ống khói

Kéo tới cuối cảnh làng/mái nhà sẽ tự chiếu ông già Noel đi vào ống khói, camera theo xuống phòng khách, rồi dừng tại phần mở quà. Không cần cuộn trong đoạn này. Thời lượng mặc định 12 giây, sửa `chimneySceneSeconds` trong `src/config.js` (tối thiểu 5 giây). Có nút Bỏ qua; chuyển tab hoặc mở hộp thoại sẽ tạm dừng thời gian. Mỗi lượt xem tự chạy một lần; nút Xem lại ở cuối câu chuyện đặt lại cảnh. Ống khói dùng mặt cắt mở phía camera để nhìn thấy nhân vật bên trong.

## Đường hầm tự chạy

Nhập đúng ngày sinh sẽ tự bắt đầu hành trình: 2,5 giây chuyển vào ký ức, sau đó đi qua album và dừng ở thư tình. Sửa `memoryJourneySeconds` trong `src/config.js` để đổi thời gian đi qua đường hầm (mặc định 20 giây, tối thiểu 10 giây). Chạm ảnh để dừng và phóng to; đóng ảnh sẽ tiếp tục. Nút Tạm dừng/Tiếp tục hoạt động độc lập với việc mở ảnh. Chuyển tab tạm dừng thời gian hành trình. Chọn chấm điều hướng sẽ kết thúc chế độ tự chạy; nút Bước vào ký ức bắt đầu lại hành trình.

> **Cập nhật lần tiếp tục:** Đã bổ sung HDRI, GLB/Draco loader cho Santa/tuần lộc/nhà, AnimationMixer, bloom, DOF, giảm chất lượng tự động, cực quang, vân mặt trăng, khói bếp, vệt sáng, pháo hoa trái tim và chữ bằng hạt. Các ghi chú bên dưới về những tính năng này chưa có là trạng thái của bản trước. Model xe trượt vẫn chưa nối loader. Asset lỗi dùng hình thay thế; màn tải chờ tối đa 12 giây.
>
> npm bị môi trường từ chối với EACCES nên **chưa xác nhận build hoặc hình ảnh thực tế**. Kiểm tra cú pháp và hai test logic đã đạt. Đã thêm `playwright.config.js` cùng test desktop/mobile; sau khi cài dependency chạy `npx playwright install chromium` và `npm run test:e2e`. Những test trình duyệt này chưa được chạy.
>
> Workflow `.github/workflows/pages.yml` đã sẵn sàng: Settings → Pages → GitHub Actions, push nhánh main. Sau khi npm cài thành công, commit package-lock.json và đổi workflow từ npm install sang npm ci.
>
> Còn thiếu: hoạt cảnh Santa xuống ống khói/đặt quà/vẫy tay/biến mất, tuyết lún, mây, hiệu ứng âm thanh, polaroid 3D. Album hiện là HTML trên đường hầm 3D. Nhạc Sound chưa tải được. Chưa đạt toàn bộ brief điện ảnh.

## Chạy dự án

Cài Node.js 20.19+ hoặc 22.12+, sau đó:

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Mở địa chỉ Vite in ra. Không mở index.html trực tiếp bằng file://.

## Cá nhân hóa

Sửa `src/config.js`: recipient, sender, birthday, hint, letter và memories. Ngày mở quà mẫu: **25/12**. Đặt ảnh vào `public/photos/anh1.jpg` đến `anh8.jpg` (khuyến nghị JPEG dưới 300 KB, chiều dài khoảng 1200 px). Khi thiếu ảnh, giao diện tự dùng tranh minh họa SVG. Ngày sinh chỉ là trò chơi phía trình duyệt, không phải cơ chế bảo mật.

Nhạc được cấu hình ở `music`. Đặt file nhạc bạn có quyền sử dụng tại `public/audio/christmas-original.wav`. Nhạc chỉ phát sau thao tác người dùng. Phiên này đã tạo bản nhạc nguyên bản bằng Sound, nhưng môi trường không có công cụ tải file được hỗ trợ nên file nhạc chưa được đưa vào dự án. Nút âm thanh báo rõ khi thiếu file.

## GitHub Pages

Chạy `npm run build`. Đưa nội dung thư mục `dist` lên nhánh `gh-pages` của repository, rồi vào Settings → Pages → Deploy from a branch → gh-pages / root. `base: './'` hỗ trợ địa chỉ repository con. Không đưa node_modules lên GitHub. Có thể dùng GitHub Actions để chạy npm ci và npm run build rồi xuất bản dist bằng actions/upload-pages-artifact và actions/deploy-pages.

## Cấu trúc

- `src/main.js`: điều hướng, ScrollTrigger, mở quà, album, thư.
- `src/world.js`: cảnh Three.js, mô hình dựng bằng hình học, ánh sáng, tuyết.
- `src/story.js`: đường camera và xác thực ngày.
- `src/style.css`: giao diện responsive, dialog, reduced motion.
- `src/config.js`: nội dung riêng.
- `tests/story.test.js`: kiểm tra ngày và đường camera.

## Tình trạng so với brief

Đã dựng các địa điểm bầu trời, làng tuyết, phòng khách, hành lang ánh sáng; xe và 8 tuần lộc có chân chuyển động; khóa quà, album 8 ảnh, phóng ảnh, thư hiện chữ, xem lại. Dùng vật liệu Standard, ACES, bóng mềm và vignette CSS. Camera có đường nối liên tục.

Đây là bản nền chạy được, **chưa đạt đầy đủ chất lượng điện ảnh trong README**. Chưa có GLB/Draco loader, HDRI thực tế (trường hdri mới là cấu hình), bloom/DOF, cực quang, lòng ống khói chi tiết, tuyết lún, hoạt cảnh ông già Noel đặt quà/vẫy tay/biến mất, pháo hoa trái tim và chữ bằng đom đóm. Chưa có âm thanh hiệu ứng và tự điều chỉnh chất lượng theo FPS. Thanh tải hiện xác nhận khởi tạo ứng dụng, không đo tiến trình asset ngoài. Chưa kiểm thử hình ảnh trực tiếp trên điện thoại.

## Nguồn tài nguyên để bổ sung

- [Kenney Holiday Kit](https://kenney.nl/assets/holiday-kit): CC0, mô hình mùa đông. Kiểm tra tên và animation trong gói tải; không giả định mọi mô hình đều có animation.
- [Santa — MiniPoly](https://poly.pizza/m/DYuGfRWcOM): Creative Commons Attribution, ghi công MiniPoly và giữ điều khoản giấy phép khi tải. Có thể chuyển sang GLB và đặt tên santa.glb.
- [Moonless Golf — Poly Haven](https://polyhaven.com/a/moonless_golf): HDRI CC0. File đề xuất `public/environment/moonless_golf_1k.hdr`.

Model tùy chọn dự kiến: `public/models/santa.glb`, `reindeer.glb`, `sleigh.glb`, `house.glb`. Hiện renderer vẫn dùng mô hình hình học tự dựng; các trường models chưa được nối vào loader. Không có model bên thứ ba được đóng gói trong bản này.
