// Tất cả nội dung cá nhân nằm ở đây. Đường dẫn tính từ thư mục public/.
const photos = [
  "1749916216779_266768289291765540_6159247231719184621_7d8b1b41cae4fa131c4ea4716edcc769.jpg",
  "1749916289916_266768289291765540_6159247231719184621_f8325a2c4a0d7ce79d6ded8e17c374dd.jpg",
  "1749916360760_266768289291765540_6159247231719184621_0e53bea103cf0c9f75728bc9e26c6ce9.jpg",
  "1749916361210_266768289291765540_6159247231719184621_efca017a07eedd2cf26dd229c5f0e527.jpg",
  "1749916361635_266768289291765540_6159247231719184621_3f2b6b3cfba775a9359e6f2823530e82.jpg",
];
export const CONFIG = {
  recipient: "Em",
  sender: "Người luôn thương em",
  signatureName: "Khoa",
  fullName: "Huỳnh Anh Khoa",
  birthday: { day: 14, month: 1 },
  hint: "Một ngày thật đặc biệt vào đầu năm mới ✨",
  letter:
    "Em Thảo,\n\nGiữa bao điều kỳ diệu của mùa đông, gặp được em vẫn là điều đẹp nhất. Cảm ơn em đã đến, đã khiến những ngày bình thường cũng trở nên đáng nhớ.\n\nAnh không xin ông già Noel một món quà nào nữa. Chỉ mong những mùa đông sau, người cùng anh ngắm ánh đèn, uống một cốc cacao nóng và kể những chuyện nhỏ xíu… vẫn là em.\n\nMong em luôn bình an, luôn được yêu thương, và luôn biết rằng có một người rất vui vì em có mặt trên đời.\n\nGiáng sinh an lành, tình yêu của anh. ♡",
  memories: [
    ["Lần đầu gặp nhau", "Ngày thế giới bỗng dịu dàng hơn."],
    ["Một buổi hẹn nhỏ", "Chỉ cần có em, nơi nào cũng đẹp."],
    ["Những chuyến đi", "Mình cùng đi qua những ngày xanh."],
    ["Một chiều bình yên", "Không vội vàng, chỉ có chúng mình."],
    ["Nụ cười của em", "Điều anh muốn giữ lại thật lâu."],
  ].map(([title, caption], i) => ({
    src: `photos/${photos[i]}`,
    title,
    caption,
  })),
  // Điền đường dẫn sau khi thêm model. Để trống dùng mô hình dựng sẵn.
  models: { santa: "", reindeer: "", sleigh: "", house: "" },
  hdri: "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/moonless_golf_1k.hdr",
  music: "audio/christmas-original.wav",
  volume: 0.28,
  memoryJourneySeconds: 20, // Thời gian tự đi qua đường hầm (không tính lúc dừng xem ảnh).
  chimneySceneSeconds: 12, // Tự chiếu từ mái nhà xuống phòng khách.
  quality: "auto", // auto | low | high
};
