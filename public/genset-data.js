// ===== DỮ LIỆU SẢN PHẨM — model thật từ Sketchfab =====
// File .glb gốc của Sketchfab thường là 1 khối liền (không tách group bộ phận),
// nên mỗi mẫu gắn thông tin bằng "điểm nóng" (hotspots) neo đúng vị trí trên máy.
// Mẫu portable_generator.glb có node thật (dial/switch/toggle) -> map vào tủ điều khiển.
//
// hotspots.at: toạ độ [x,y,z] sau khi trang chuẩn hoá model (dài ~3.8 đơn vị,
// tâm ngang giữa máy, đế chạm đất y=0). Chỉnh số tại đây nếu muốn dời điểm neo.
export const MODELS = [
  {
    id: "diesel-generator",
    name: "Diesel Generator",
    sub: "Máy phát diesel công nghiệp",
    tag: "Nhà xưởng · Toà nhà · Trạm dự phòng",
    price: "189.000.000 ₫",
    glb: "assets/models/diesel_generator.glb",
    fileInfo: "34,8 MB · ~518k tam giác — file nặng, nên tối ưu (decimate/nén texture) trước khi chạy production",
    source: "Sketchfab · diesel_generator.glb",
    specs: {
      "Công suất liên tục": "80 kW / 100 kVA",
      "Công suất dự phòng": "88 kW / 110 kVA",
      "Điện áp / Pha": "400/230V · 3 pha",
      "Động cơ": "Diesel tăng áp, làm mát bằng nước",
      "Tốc độ": "1500 vòng/phút",
      "Mức ồn": "74 dB(A) @ 7m",
      "Thùng nhiên liệu": "250 lít (≈ 13 giờ @ 75% tải)",
      "Kích thước (D×R×C)": "2500 × 950 × 1450 mm",
      "Khối lượng": "1450 kg",
      "Khởi động": "Đề điện 24V + ATS tự động",
    },
    hotspots: [
      { part: "airfilter", at: [-1.55, 0.95, 0.2] },
      { part: "engine", at: [-0.85, 1.0, 0.35] },
      { part: "exhaust", at: [-0.6, 1.45, -0.35] },
      { part: "tank", at: [0.45, 1.25, 0.2] },
      { part: "alternator", at: [0.95, 0.8, 0.4] },
      { part: "panel", at: [1.5, 0.9, 0.5] },
      { part: "battery", at: [1.25, 0.35, -0.35] },
      { part: "frame", at: [0, 0.22, 0.7] },
    ],
  },
  {
    id: "portable-generator",
    name: "Portable Generator",
    sub: "Máy phát xách tay",
    tag: "Gia đình · Cửa hàng · Chống mất điện",
    price: "18.900.000 ₫",
    glb: "assets/models/portable_generator.glb",
    fileInfo: "13,3 MB · ~26k tam giác · có node thật: dial / switch / toggle",
    source: "Sketchfab · portable_generator.glb",
    specs: {
      "Công suất liên tục": "2,4 kW / 3 kVA",
      "Công suất dự phòng": "2,8 kW / 3,5 kVA",
      "Điện áp / Pha": "230V · 1 pha",
      "Động cơ": "Xăng, làm mát bằng gió",
      "Tốc độ": "3000 vòng/phút",
      "Mức ồn": "68 dB(A) @ 7m",
      "Thùng nhiên liệu": "15 lít (≈ 11 giờ @ 50% tải)",
      "Kích thước (D×R×C)": "600 × 450 × 460 mm",
      "Khối lượng": "42 kg",
      "Khởi động": "Giật nổ",
    },
    hotspots: [
      { part: "tank", at: [-0.5, 1.2, 0] },
      { part: "engine", at: [-1.0, 0.7, 0.25] },
      { part: "alternator", at: [0.9, 0.7, 0.3] },
      { part: "panel", at: [0.2, 1.0, 0.8] },
      { part: "exhaust", at: [-1.45, 0.75, -0.25] },
      { part: "frame", at: [0, 0.3, 0.55] },
    ],
    nodeMap: { panel: ["dial", "switch", "toggle"] },
  },
  {
    id: "generator",
    name: "Generator",
    sub: "Máy phát điện phổ thông",
    tag: "Tham khảo cấu tạo cơ bản",
    price: "Liên hệ",
    glb: "assets/models/generator.glb",
    fileInfo: "32,1 MB · ~3,5k tam giác nhưng texture nhúng rất lớn",
    source: "Sketchfab · generator.glb",
    specs: {
      "Công suất liên tục": "Theo cấu hình máy thật",
      "Điện áp / Pha": "230V · 1 pha (tham khảo)",
      "Động cơ": "Theo nhãn máy thật khi chốt đơn",
      "Tốc độ": "3000 vòng/phút (tham khảo)",
      "Mức ồn": "Theo nhà sản xuất",
      "Thùng nhiên liệu": "Theo nhà sản xuất",
      "Kích thước (D×R×C)": "Theo nhà sản xuất",
      "Khối lượng": "Theo nhà sản xuất",
      "Khởi động": "Giật nổ / đề điện",
    },
    hotspots: [
      { part: "tank", at: [0, 1.25, 0] },
      { part: "engine", at: [-0.85, 0.85, 0.25] },
      { part: "alternator", at: [0.75, 0.8, 0.3] },
      { part: "panel", at: [0.1, 1.05, 0.85] },
      { part: "exhaust", at: [-1.3, 0.8, -0.25] },
      { part: "frame", at: [0, 0.28, 0.6] },
    ],
  },
];

// ===== CÁC BỘ PHẬN — icon là tên icon SVG trong icons.js (không dùng emoji) =====
export const PARTS = [
  {
    id: "engine", name: "Động cơ (Engine)", icon: "gear", flowStep: 1,
    desc: "Trái tim của máy phát. Đốt nhiên liệu để sinh công cơ học làm quay trục máy phát điện. Động cơ càng lớn, khoẻ và bền thì máy chịu tải nặng được càng lâu.",
    tips: ["Nghe tiếng máy: êm, đều, không rung mạnh là động cơ còn tốt", "Kiểm tra mức dầu và nước làm mát trước mỗi lần chạy", "Thay dầu định kỳ sau mỗi 250–500 giờ chạy"],
  },
  {
    id: "alternator", name: "Đầu phát điện (Alternator)", icon: "coil", flowStep: 2,
    desc: "Bộ phận biến công cơ học thành điện năng. Trục quay làm nam châm quay trong cuộn dây đồng (cảm ứng điện từ) tạo ra dòng điện xoay chiều 400V/230V, tần số 50Hz ổn định.",
    tips: ["Cuộn dây đồng 100% cho điện áp ổn định, hao hụt thấp", "Đầu phát không chổi than (brushless) ít bảo trì hơn", "Quá tải kéo dài sẽ làm nóng, cháy cách điện cuộn dây"],
  },
  {
    id: "panel", name: "Tủ điều khiển (Control Panel)", icon: "gauge", flowStep: 3,
    desc: "Trung tâm điều khiển và bảo vệ máy: hiển thị điện áp, tần số, dòng tải; tự cắt máy khi quá tải, thấp dầu, quá nhiệt. Nút đề máy, aptomat và hệ thống ATS nằm tại tủ này.",
    tips: ["Đồng hồ hiển thị 400V ±5% là mức bình thường", "Đèn báo lỗi đỏ nhấp nháy: dừng máy và kiểm tra, đừng cố đề lại", "ATS giúp máy tự khởi động trong khoảng 10 giây khi mất điện lưới"],
  },
  {
    id: "tank", name: "Thùng nhiên liệu (Fuel Tank)", icon: "fuel", flowStep: 0,
    desc: "Chứa nhiên liệu (diesel/xăng) cung cấp cho động cơ. Thùng càng lớn, thời gian chạy liên tục càng dài. Nắp thùng có van thông hơi giúp nhiên liệu chảy đều.",
    tips: ["Giữ mức nhiên liệu trên 1/4 thùng để tránh hút cặn bẩn", "Nhiên liệu để quá lâu dễ đóng cặn — thay mới định kỳ", "Ước tính giờ chạy = dung tích thùng ÷ mức tiêu hao (lít/giờ)"],
  },
  {
    id: "exhaust", name: "Ống xả & giảm thanh (Exhaust)", icon: "wind", flowStep: 1,
    desc: "Đưa khí thải ra ngoài và giảm tiếng ồn nổ nhờ bộ giảm thanh chứa các vách hấp thụ sóng âm. Khí thải máy phát chứa CO — tuyệt đối không đặt máy trong phòng kín.",
    tips: ["Ống xả luôn hướng ra ngoài trời, tránh cửa sổ và phòng ở", "Khói đen nhiều bất thường: động cơ thừa nhiên liệu, cần bảo dưỡng", "Bộ giảm thanh rất nóng khi chạy — giữ xa vật dễ cháy"],
  },
  {
    id: "battery", name: "Ắc-quy khởi động (Battery)", icon: "battery", flowStep: 0,
    desc: "Cung cấp điện cho mô-tơ đề quay trục lúc khởi động. Khi máy đã nổ, hệ thống sạc sẽ nạp lại điện cho ắc-quy. Ắc-quy yếu là nguyên nhân phổ biến nhất khiến máy không đề được.",
    tips: ["Cho máy chạy thử mỗi tuần để ắc-quy không bị chai", "Vệ sinh và siết chặt 2 đầu cọc bình", "Tuổi thọ ắc-quy thông thường 2–3 năm"],
  },
  {
    id: "frame", name: "Khung máy & đế chống rung (Frame)", icon: "frame", flowStep: 4,
    desc: "Kết cấu chịu lực toàn bộ máy, tích hợp đế chống rung và bệ hứng dầu rò rỉ. Chân máy có lỗ bắt bu-lông để cố định xuống nền, giúp máy chạy êm, bền và an toàn.",
    tips: ["Đặt máy trên mặt phẳng cứng, thoáng khí", "Vệt đen dưới máy là dấu hiệu rò rỉ dầu cần xử lý sớm", "Giữ khoảng trống tối thiểu 1m xung quanh máy để tản nhiệt"],
  },
  {
    id: "airfilter", name: "Lọc gió & két nước (Cooling)", icon: "fan", flowStep: 1,
    desc: "Lọc gió sạch cho động cơ đốt; két nước cùng quạt tản nhiệt giúp máy chạy liên tục không quá nhiệt. Tắc nghẽn ở đây là nguyên nhân phổ biến khiến máy yếu và hao nhiên liệu.",
    tips: ["Vệ sinh lọc gió mỗi khoảng 200 giờ vận hành", "Không che kín lưới tản nhiệt của két nước", "Mực nước mát luôn giữ ở vạch Min–Max"],
  },
];

// ===== LUỒNG HOẠT ĐỘNG TRỰC QUAN =====
export const FLOW = [
  { title: "Nạp nhiên liệu", part: "tank", text: "Nhiên liệu từ thùng được bơm, lọc sạch và đưa vào buồng đốt của động cơ." },
  { title: "Đốt cháy sinh công", part: "engine", text: "Hỗn hợp nhiên liệu–không khí cháy trong xy-lanh, piston chuyển động làm quay trục máy. Khí thải thoát ra ngoài qua ống xả, hệ làm mát giữ nhiệt độ ổn định." },
  { title: "Phát điện", part: "alternator", text: "Trục máy quay kéo nam châm trong đầu phát — cảm ứng điện từ tạo ra điện xoay chiều 400V/230V, tần số 50Hz." },
  { title: "Điều khiển & bảo vệ", part: "panel", text: "Tủ điều khiển ổn định điện áp/tần số, tự cắt máy khi quá tải, thiếu dầu hoặc quá nhiệt. ATS tự chuyển nguồn khi mất điện lưới." },
  { title: "Cấp điện cho tải", part: "frame", text: "Điện ổn định được cấp cho nhà xưởng, toà nhà và thiết bị. Khung đế chống rung giúp máy chạy êm, bền bỉ." },
];
