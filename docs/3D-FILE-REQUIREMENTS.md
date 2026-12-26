# Yêu cầu định dạng file 3D — Showcase máy phát điện (production)

Tài liệu gửi cho người dựng/tải model (Sketchfab, Blender, …) để model gắn vào trang chạy đúng:
bấm chọn từng bộ phận, tách mở 3D, và chạy luồng hoạt động.

---

## 1. Định dạng bắt buộc

| Hạng mục | Yêu cầu |
|---|---|
| **Định dạng file** | **`.glb`** (glTF 2.0 Binary) — 1 file / 1 mẫu máy. Không dùng FBX/OBJ trực tiếp trên web. |
| **Kích thước file** | Ưu tiên **≤ 8 MB**/mẫu (tối đa ~15 MB). Trên mức này trang sẽ tải chậm, đặc biệt mobile. |
| **Số tam giác** | **≤ 150.000 tris** toàn máy (mục tiêu 50k–100k). Chi tiết nhỏ (ốc vít, lưới) nên dùng normal map thay vì dựng hình thật. |
| **Texture** | Tối đa **2048×2048**, nhúng trong file .glb. Ưu tiên nén: baseColor + metallicRoughness + normal. Hạn chế ảnh trong suốt alpha-heavy. |
| **Vật liệu** | **PBR** (MeshStandardMaterial): baseColor, metallic, roughness, normal. Tránh shader tuỳ biến, tránh vật liệu có hệ số phát sáng tự động. |
| **Đơn vị & tỷ lệ** | Model nên dài ~3–4 đơn vị (trang tự scale lại theo khung hình nên không bắt buộc mét chính xác, nhưng giữ đúng tỷ lệ dài/rộng/cao của máy thật để khi tách mở nhìn đúng). |
| **Gốc toạ độ** | Tâm ngang ở giữa máy, đế máy chạm đất (y = 0), máy nằm ngang theo trục X. Trang sẽ tự căn lại nếu lệch nhẹ. |
| **Animation trong file** | Không bắt buộc. Nếu có sẵn animation quay quạt/quay trục thì cho biết tên clip để nối vào nút "Nổ máy". |

### Cách tải .glb từ Sketchfab
1. Mở model → **Download 3D Model** → chọn **glTF (.glb)**.
2. Kiểm tra bản quyền model (mua licence / ghi nguồn tác giả nếu cần) trước khi dùng thương mại.
3. Nếu model trên Sketchfab **đã có từng bộ phận tách riêng** (động cơ, đầu phát…) thì giữ nguyên cấu trúc đó khi xuất — xem mục 2.

---

## 2. Cấu trúc group theo bộ phận — BẮT BUỘC để bấm chọn được

Trong file .glb, mỗi bộ phận phải là **1 Group/Node riêng, đặt tên đúng** như bảng dưới.
Trang dùng tên node để gắn: bấm chọn 3D, danh sách bộ phận bên phải, chế độ tách mở, và luồng hoạt động.

| Tên node (đặt đúng chữ này) | Bộ phận | Gồm những gì |
|---|---|---|
| `engine` | Động cơ | Khối động cơ, nắp máy, bình lọc dầu, hộp số nối |
| `alternator` | Đầu phát điện | Thân đầu phát, nắp sau, (lõi đồng đặt tên `copperCore` nếu muốn phát sáng khi nổ máy) |
| `panel` | Tủ điều khiển | Tủ điện, màn hình (đặt tên `screen` nếu muốn màn hình sáng khi nổ máy) |
| `tank` | Thùng nhiên liệu | Thùng dầu/nắp thùng/vạch mức |
| `exhaust` | Ống xả & giảm thanh | Pô giảm thanh, ống xả |
| `battery` | Ắc-quy | Bình ắc-quy, 2 cọc (+/−) |
| `frame` | Khung máy & đế | Khung skid, chân chống rung, bệ hứng dầu |
| `airfilter` | Lọc gió & két nước | Két nước, quạt (đặt tên `fan` nếu muốn quạt quay khi nổ máy), bầu lọc gió |

Quy tắc:
- **Một mesh chỉ thuộc về một bộ phận.** Ví dụ: không để một phần ống xả dính trong group `engine`.
- Không gộp tất cả vào một mesh duy nhất — khi đó chỉ chọn được cả máy, không chọn từng bộ phận.
- Nếu model gốc có tên khác (VD: `Engine_Block`), báo lại danh sách tên để trang map lại trong 1 lần sửa cấu hình (`public/genset-data.js`), không cần dựng lại model.

---

## 3. Tách mở 3D (exploded view)

Trang tự tách các group theo hướng quy định trong `genset-data.js` (`explode`), nên **không cần dựng sẵn bản tách mở**.
Chỉ cần mỗi bộ phận là group riêng (mục 2) để trang dịch chuyển chúng ra xa nhau.

Nếu model có sẵn animation tách mở, gửi thông tin để ưu tiên dùng animation đó thay cho cách dịch chuyển tự động.

---

## 4. Bàn giao kèm theo mỗi mẫu máy

Với mỗi mẫu, gửi kèm:
1. **File `.glb`** đặt tên theo mã mẫu, ví dụ: `diesel-30kva.glb`, `diesel-100kva.glb`.
2. **Thông số kỹ thuật thật** để điền vào trang (công suất, điện áp, động cơ, mức ồn, thùng dầu, kích thước, khối lượng, khởi động…) — mẫu điền trong `public/genset-data.js`.
3. **Giá tham khảo** (nếu hiển thị công khai) và màu vỏ mặc định.
4. **Ghi chú bản quyền** của model (nguồn Sketchfab, tác giả, loại licence) nếu dùng bản tải sẵn.

### Cách gắn file vào trang (phía phát triển)
Đặt file vào `public/assets/models/<tên>.glb` rồi điền đường dẫn vào trường `glb` của mẫu đó trong `public/genset-data.js`:

```js
{
  id: "diesel-30kva",
  // …
  glb: "assets/models/diesel-30kva.glb",
}
```

Trang sẽ ưu tiên tải file thật; nếu file lỗi/không có, tự rơi về model dựng sẵn để không bao giờ trắng trang.

---

## 5. Checklist nghiệm thu nhanh một file .glb

- [ ] Mở được bằng `GLTFLoader` (three.js r160) không lỗi console
- [ ] Đủ 8 group đúng tên: `engine, alternator, panel, tank, exhaust, battery, frame, airfilter`
- [ ] ≤ 150k tam giác, file ≤ ~8–15 MB, texture ≤ 2048px
- [ ] Nhìn đúng tỷ lệ máy thật, đế chạm đất, không bị ngược trục
- [ ] PBR trong suốt/ kim loại hiển thị đúng (không đen thui khi thiếu env-light)
- [ ] (Tuỳ chọn) Có node `fan` / `copperCore` / `screen` để nối hiệu ứng nổ máy

