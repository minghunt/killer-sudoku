# Killer Sudoku Cùng Giải

Trò chơi Killer Sudoku bằng tiếng Việt, chạy hoàn toàn trên trình duyệt, không cần cài thêm thư viện.

- 4 độ khó: Dễ, Trung bình, Khó, Chuyên gia. Đề được tạo ngẫu nhiên và luôn có đúng một lời giải.
- **Hai kiểu chơi**: Killer (lồng nét đứt có tổng) và Cổ điển (sudoku thường, có số cho sẵn in đậm). Cổ điển Dễ và Trung bình giải được chỉ bằng loại trừ đơn giản (naked/hidden single); Khó và Chuyên gia cần kỹ thuật cao hơn.
- **Chế độ ác quỷ** (mục "Cài đặt ván" hoặc bảng lệnh `Ctrl+P`): bàn tự quay 90° theo chiều kim đồng hồ sau mỗi 30 giây, 1 phút hoặc 2 phút chơi. 3 giây trước khi quay, viền bàn nháy đỏ, còn thanh trạng thái thì luôn đếm ngược. Chữ số vẫn đứng thẳng, tổng của lồng luôn nằm ở ô trên cùng bên trái của lồng, phím mũi tên đi theo hướng trên màn hình. Cài đặt dùng chung cho cả nhóm như số mạng, và bàn của cả nhóm quay cùng lúc: số lần quay được tính theo giờ thực từ lúc ai đó đổi cài đặt (mốc này đi kèm cài đặt), nên tab để nền hay đang tạm dừng mở lại vẫn khớp với mọi người. Giải xong hoặc làm lại đề thì bàn về hướng cũ và đếm lại từ đầu.
- Ghi chú (bút chì), hoàn tác, xoá, 3 gợi ý mỗi ván, bấm giờ, tạm dừng.
- **Chú thích bằng chữ** (nút "Chú thích" hoặc phím `T`): viết một dòng ngắn (tối đa 80 ký tự) cho ô đang chọn. Ô có chú thích có dấu tam giác nhỏ ở góc trên bên phải, màu của người viết. Chạm hay bấm vào ô đó thì hiện bong bóng lời thoại có đuôi chỉ vào ô (nằm trên ô, hoặc dưới ô nếu phía trên không đủ chỗ), ghi nội dung, tên người viết và nút Sửa, Xoá (`Esc` hoặc nút × để đóng; trên máy tính rê chuột lên ô cũng thấy). Chú thích dùng chung cho cả nhóm đang giải cùng đề: ai viết, sửa hay xoá thì mọi người thấy ngay, kèm một dòng trong nhật ký. Chú thích được lưu cùng tiến độ, và "Làm lại đề" xoá hết chú thích cho cả nhóm.
- **Số đúng được khoá**: ô đã điền đúng (do mình, người giải chung hay gợi ý) thì không ai sửa, xoá hay hoàn tác được nữa, nên bấm nhầm vào ô đã đúng không bị mất mạng. Số nào đã đúng đủ 9 ô thì nút số đó mờ đi và không điền thêm được. Chỉ "Làm lại đề" mới xoá được các ô này.
- **Số mạng** (mục "Cài đặt ván", bảng lệnh `Ctrl+P`, hoặc bấm biểu tượng tim ở thanh trạng thái): 1, 2, 3, 5, 10 hoặc không giới hạn, mặc định 3. Mỗi lần điền sai mất 1 mạng. Hết mạng thì chỉ xem và chat, cả nhóm giải tiếp. Khi mọi người đang online đều hết mạng thì ván thua và có nút "Làm lại đề". Cài đặt dùng chung cho cả nhóm cùng đề: ai đổi thì cả nhóm theo.
- **Combo**: điền đúng ô mới liên tiếp, mỗi ô cách ô trước dưới 15 giây. Từ ô thứ 2 trong chuỗi, mỗi ô được thưởng thêm +1 điểm. Điền sai là mất combo. Thanh combo phía trên bàn phím số đếm ngược 15 giây, và điểm cộng hiện ngay trên ô vừa điền. Chặng cuối (bàn còn từ 20 ô chưa đúng trở xuống) không tính combo nữa, để khỏi tranh nhau điền nhanh.
- **Kiến tạo**: cả nhóm cứ 30 giây chưa có số đúng mới thì ô đúng tiếp theo được thêm +1 điểm (tối đa +10). Ai tìm ra ô đó thì người đó được cả phần thưởng. Thanh combo hiện phần thưởng đang chờ và thời gian cả nhóm chưa có số mới; thời gian chỉ tính lúc bạn đang mở bàn cờ và không tạm dừng.
- Khung "Tổ hợp của lồng" liệt kê các bộ số có thể điền vào lồng đang chọn.
- Tiến độ được lưu trong trình duyệt theo từng mã đề (12 đề gần nhất), cùng với kỷ lục thời gian.
- **Mã đề**: Killer dạng `C-482193` (chữ cái đầu là độ khó D/T/K/C), Cổ điển dạng `SD-123456` (S rồi đến độ khó), phòng vẽ dạng `VD-123456`, `VT-123456` hoặc `VM-123456`, đề từ ảnh dạng `I-…`. Cùng một mã thì luôn ra cùng một đề.
- **Đề riêng** (mã `R-1`, `R-2`…): đề nhập tay, khai báo trong `CUSTOM` của `engine.js` dưới dạng `[tổng, [chỉ số ô]]`, với chỉ số ô = hàng × 9 + cột. Lời giải được tính tự động khi mở đề.
- **Nhập đề từ ảnh** (mục "Đề riêng" → "Nhập đề từ ảnh…", hoặc bảng lệnh `Ctrl+P`): dán ảnh chụp đề Killer bằng `Ctrl+V` ở bất cứ đâu trên trang, kéo thả ảnh vào, hoặc chọn tệp ảnh. Máy tìm lưới 9×9, đọc nét lồng đứt và tổng ở góc mỗi lồng, rồi giải thử để chắc đề có đúng một lời giải. Tổng nào máy phải suy ra vì khác chữ nhìn thấy thì tô cam để xem lại. Ảnh lệch thì kéo 4 góc khung xanh cho khớp lưới. Đọc sai nét lồng thì bấm sát cạnh giữa hai ô để nối hay tách lồng. Đọc sai tổng thì chọn lồng rồi gõ số, hoặc gõ vào ô "Tổng lồng" bên dưới (trên điện thoại). Ảnh chỉ được đọc ngay trong trình duyệt, không gửi đi đâu. Đề nhận được có mã `I-…` chứa trọn đề, nên gửi mã hay liên kết là bạn bè mở được và giải chung như mọi đề khác (trên màn hình mã hiện gọn thành `I-` và 6 chữ số). Đọc tốt nhất với ảnh chụp màn hình rõ nét; ảnh phóng to bị nhoè hoặc quá nhỏ thì có thể phải sửa tay.

## Giải chung

Ai mở **cùng mã đề** sẽ dùng chung một bàn theo thời gian thực: số ai điền cũng hiện ngay cho cả nhóm, mỗi người có con trỏ là viền màu trên ô (rê chuột hoặc chạm vào ô đó để xem tên), và khung "Nhật ký" ghi lại ai điền gì vào ô nào. Khi có người đang giải đề khác, phía trên bàn cờ hiện thông báo kèm nút "Vào giải cùng" (danh sách đầy đủ ở mục "Đang giải đề khác").

- **Trên claude.ai**: dùng phòng chung của Claude. Chỉ người cùng tổ chức với chủ trang, hoặc được mời qua nút Share và đã đăng nhập, mới vào được. Người mở bằng liên kết công khai (chưa đăng nhập, hoặc không được mời) chỉ chơi một mình, và claude.ai chặn mọi kết nối ra ngoài nên trang không thể tự nối qua đường khác. Trang báo rõ việc này ngay trên bàn cờ.
- **Bản deploy riêng (host tĩnh)**: dùng MQTT qua WebSocket tới hai broker công khai (`broker.emqx.io`, `broker.hivemq.com`). Ai có liên kết cũng giải chung được, không cần đăng nhập. Lưu ý: tên hiển thị và bàn cờ đi qua broker công khai, nên đừng dùng thông tin nhạy cảm làm tên. Muốn đổi broker thì sửa `BROKERS` trong `index.html`.

**Bảng xếp hạng** (panel "Giải chung", cập nhật ngay khi có người điền): mỗi ô mới điền đúng được 1 điểm, mỗi lần điền sai bị trừ 1 điểm, cộng thêm điểm thưởng combo và kiến tạo; ô điền bằng gợi ý không tính. Bảng ghi rõ ai đúng nhiều nhất, ai sai nhiều nhất, ai có combo cao nhất, ai kiến tạo nhiều nhất, và ai đang trong combo. Người đã rời vẫn được giữ trong bảng. Khi giải xong, cả nhóm thấy **bảng tổng kết** (hạng, số đúng, số sai, điểm), và kết quả cũng được ghi vào Nhật ký. "Làm lại đề" xoá bàn và tính lại bảng xếp hạng từ đầu cho cả nhóm.

**Chat**: ô nhắn tin nằm dưới Nhật ký, chỉ người đang giải cùng đề thấy. Tin nhắn đi cùng trạng thái của từng người (3 tin gần nhất), nên trên claude.ai người chỉ có quyền xem vẫn chat được, và ai vào trong vòng 30 phút vẫn đọc được các tin gần đây.

Ai đang dùng bản cũ của trang (mở từ trước lần cập nhật gần nhất) thì phía trên bàn hiện thông báo nhờ họ tải lại trang, vì bản cũ không hiểu các cài đặt mới như chế độ ác quỷ.

Bàn chung được ghép theo từng ô: thay đổi mới hơn thắng (đồng hồ Lamport), nên ai vào sau sẽ nhận được bàn hiện tại từ những người đang chơi.

## Vẽ chung

Mục **Vẽ chung** trong explorer (hoặc bảng lệnh `Ctrl+P`) mở một phòng vẽ cho 2 người. Mỗi phòng có một đề vẽ ngẫu nhiên (vd "Con cú đội nón lá"); nút "Đề khác" đổi đề cho cả phòng và xoá tranh đang vẽ.

- **Vẽ đôi** (mã `VD-123456`): khung chia đôi theo chiều dọc. Người vào trước vẽ nửa trái, người sau vẽ nửa phải, mỗi nửa một kiểu bút khác nhau, chọn ngẫu nhiên theo đề trong 7 kiểu: Bút chì, Bút sáp, Màu nước, Đèn neon (nền tối), Pixel, Chấm bi, Mực tàu. Mỗi người chỉ vẽ được trong nửa của mình.
- **Vẽ và tô** (mã `VT-123456`): một người vẽ nét bằng bút mực, người kia tô màu bằng cọ hoặc xô sơn. Màu luôn nằm dưới nét. Xô sơn tô kín vùng được bao bởi nét vẽ; nét đổi thì vùng tô tự tính lại.
- **Vẽ mù** (mã `VM-123456`): mỗi ván có 3 bước, và trong lúc vẽ không ai thấy phần của người kia, nộp xong mới thấy.
  1. Một người vẽ khung ngoài của đề, không vẽ chi tiết. Hai người thay phiên vẽ khung theo ván.
  2. Khung hiện mờ trên khung vẽ của cả hai. Mỗi người đồ lại khung bằng bút mực và thêm chi tiết theo ý mình, rồi nộp.
  3. Hai người đổi tranh cho nhau và tô màu tranh của người kia bằng cọ hoặc xô sơn (xô sơn tô kín vùng trong nét của tranh đó), rồi nộp.

  Khi cả hai nộp màu xong, cả phòng thấy tranh 1, khung gốc ở giữa và tranh 2. Mỗi người chấm 1 đến 5 sao cho cả hai tranh, kể cả tranh của mình. Điểm được giấu cho tới khi hai người vẽ chấm xong, rồi hiện điểm trung bình kèm lời nhận xét, tranh nào thắng, câu "Tự tin hơi lố" hoặc "Khiêm tốn quá" khi điểm tự chấm lệch từ 2 sao trở lên so với người khác chấm, và **máy chấm**: phần trăm khung gốc có nét đồ nằm sát bên. Hai tranh bằng sao thì máy chấm phân thắng thua. "Tải ảnh" lưu cả ba tranh kèm kết quả vào một ảnh; "Ván mới" sang ván sau, đổi người vẽ khung.
- Mỗi người có bút, tẩy, bảng màu và 3 cỡ nét theo kiểu bút của mình, cùng hoàn tác (`Ctrl+Z`), xoá hết phần mình và tải tranh về (PNG). Phím tắt: `B` bút, `E` tẩy, `F` xô sơn, `[` `]` đổi cỡ.
- Ai vào thêm khi đủ 2 người thì xem và chat. Khi có chỗ trống thì bấm vào chỗ đó phía trên khung (hoặc bấm vào khung) để vẽ. Con trỏ của người kia hiện trên khung kèm tên (trừ Vẽ mù).
- Tranh được lưu trong trình duyệt theo mã phòng (6 phòng gần nhất), nên tải lại trang vẫn giữ tranh và chỗ ngồi. Người vào sau nhận đủ tranh từ người đang vẽ.

Nét vẽ đi cùng trạng thái của mỗi người: mỗi nét có số thứ tự chỉ tăng, ai cũng báo nét đầu tiên mình còn thiếu, và người giữ chỗ gửi các nét từ đó (trên claude.ai mỗi lần tối đa khoảng 3,8 KB, qua MQTT khoảng 14 KB).

## Chạy trên máy

Trong thư mục dự án:

```bash
python3 -m http.server 4173
```

Mở `http://localhost:4173`.

## Deploy

Đây là trang tĩnh. Mỗi lần push lên nhánh `main`, workflow `.github/workflows/deploy.yml` tự đưa `index.html`, `engine.js` và `solver/` lên GitHub Pages; khoảng một phút sau trang mới đã chạy. Tiến độ xem ở tab Actions của repo.

Cài đặt lần đầu (chỉ làm một lần):

1. Tạo repo trống trên GitHub, để Public (GitHub Pages miễn phí chỉ chạy với repo public).
2. Trong repo: Settings → Pages → Build and deployment → Source, chọn **GitHub Actions**.
3. Đẩy code lên:

   ```bash
   git remote add origin git@github.com:<tài-khoản>/<repo>.git
   git push -u origin main
   ```

Trang chạy ở `https://<tài-khoản>.github.io/<repo>/`. Điền địa chỉ này vào hằng `MIRROR` trong `index.html` rồi đăng lại bản claude.ai: liên kết mời sẽ trỏ về bản này, và người mở trang trên claude.ai thấy nút "Mở bản giải chung".

Không dùng GitHub thì deploy tay: chép `index.html` và `engine.js` vào thư mục `deploy/` (git bỏ qua thư mục này) rồi kéo nó vào https://app.netlify.com/drop.

## Cấu trúc

- `index.html`: giao diện kiểu trình soạn code (explorer, tab, thanh trạng thái, bảng lệnh `Ctrl+P`), điều khiển, phần giải chung và phòng vẽ chung.
- `engine.js`: bộ tạo đề có seed và bộ giải (kiểm tra đề có duy nhất một lời giải), cùng phần dò tổng cho đề từ ảnh (`findSums`: thử các bộ tổng từ cách đọc giống chữ nhất trở đi đến khi đề có đúng một lời giải) và mã hoá đề `I-…`. File này cũng chạy được như Web Worker để tạo đề hay dò tổng mà không làm giật giao diện.
- Phần đọc ảnh (trong `index.html`, khối `CV`): tìm 4 đường kẻ đậm cách đều mỗi chiều để ra khung lưới, nắn ảnh theo khung, đo nét đứt dọc hai bên mỗi cạnh ô, tách các dấu nhỏ ở góc ô rồi so với hình chữ số của nhiều phông chữ.
- `.github/workflows/deploy.yml`: tự deploy lên GitHub Pages mỗi lần push lên `main`.
- `deploy/` (chỉ có trên máy, không đưa lên git): bản sao `index.html` và `engine.js` để kéo thả tay lên Netlify Drop.
- `solver/`: công cụ cũ để tự nhập và giải đề Killer Sudoku, giữ nguyên như trước.
