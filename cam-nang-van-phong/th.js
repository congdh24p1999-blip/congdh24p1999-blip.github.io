/* Dữ liệu tình huống mẫu cho Cẩm nang văn phòng. */
// Dàn ý mẫu cho slide
window._DECKS = {
baiGiang: `## Mở đầu
# Sau bài này, bạn làm được gì
- Giải thích: vì sao phải điều chế tín hiệu số trước khi truyền
- Phân biệt: ASK, FSK, PSK qua đại lượng thay đổi trên sóng mang
- Đọc: giản đồ chòm sao và suy ra số bit trên mỗi ký hiệu
- Tính: tốc độ ký hiệu và băng thông tối thiểu của một kiểu điều chế
> Nói rõ: bài kiểm tra giữa kỳ có 1 câu tính băng thông theo đúng dạng ở cuối bài.
# Điều chế nằm ở đâu trong hệ thống thông tin số [sơ đồ]
- Nguồn tin
-- Thoại, ảnh, dữ liệu
- Mã hóa nguồn
-- Bớt dư thừa
- Mã hóa kênh
-- Thêm bit sửa lỗi
- Điều chế số
-- Bit thành sóng
- Kênh truyền
-- Suy hao, nhiễu
> Hỏi lớp: khối nào ở phía thu làm việc ngược lại với điều chế?
# Vì sao không truyền thẳng chuỗi bit
- Dịch phổ: đưa tín hiệu lên dải tần mà kênh truyền cho phép
- Anten gọn hơn: kích thước anten tỷ lệ với bước sóng, tần số cao thì anten nhỏ
- Dùng chung kênh: mỗi người dùng một tần số sóng mang khác nhau
- Tăng tốc độ: một ký hiệu có thể mang nhiều bit
## Các kiểu điều chế cơ bản
# Ba cách đặt bit lên sóng mang [so sánh]
+ ASK
- Đổi biên độ sóng mang
- Mạch đơn giản
- Dễ sai khi có nhiễu biên độ
+ FSK
- Đổi tần số sóng mang
- Chịu nhiễu biên độ tốt
- Tốn băng thông hơn
+ PSK
- Đổi pha sóng mang
- Tiết kiệm băng thông
- Máy thu phải khôi phục pha
! Nhớ nhanh: A là biên độ, F là tần số, P là pha.
# Mỗi ký hiệu mang được bao nhiêu bit [biểu đồ]
- Đơn vị: bit trên ký hiệu
- BPSK: 1
- QPSK: 2
- 8PSK: 3
- 16QAM: 4
- 64QAM: 6
- 256QAM: 8
> M mức thì mỗi ký hiệu mang log2(M) bit.
# Chọn kiểu điều chế theo điều kiện kênh
| Kiểu | Bit/ký hiệu | Yêu cầu chất lượng kênh | Thường gặp ở |
| BPSK | 1 | Thấp nhất | Kênh điều khiển, vùng phủ xa |
| QPSK | 2 | Thấp | Vệ tinh, thông tin di động |
| 16QAM | 4 | Trung bình | Di động, Wi-Fi |
| 64QAM | 6 | Cao | Truyền hình cáp, Wi-Fi |
| 256QAM | 8 | Rất cao | Wi-Fi 5 trở lên, 5G gần trạm |
! Bậc điều chế càng cao thì càng nhanh, nhưng càng dễ sai khi kênh xấu.
## Tính toán và luyện tập
# Tốc độ ký hiệu và băng thông
= R_s = R_b / log_2 M
= B_{min} = R_s
- R_b là tốc độ bit, đơn vị bit/s; R_s là tốc độ ký hiệu, đơn vị baud
- M là số mức điều chế, ví dụ QPSK có M = 4
- B_{min} là băng thông lý thuyết khi dùng bộ lọc Nyquist lý tưởng, thực tế cộng thêm phần dốc của bộ lọc
# Ví dụ: truyền 80 kbit/s bằng QPSK
- Bước 1: QPSK có M = 4, mỗi ký hiệu mang 2 bit
- Bước 2: tốc độ ký hiệu bằng 80 chia 2, được 40 kbaud
- Bước 3: băng thông tối thiểu bằng 40 kHz
- So sánh: nếu dùng BPSK thì cần 80 kHz
! Tăng gấp đôi số bit trên ký hiệu thì băng thông giảm một nửa.
# Kiểm tra nhanh [câu hỏi]
- Truyền 120 kbit/s bằng 16QAM thì tốc độ ký hiệu là bao nhiêu?
- A. 15 kbaud
* B. 30 kbaud
- C. 60 kbaud
- D. 480 kbaud
> 16QAM mang 4 bit mỗi ký hiệu nên 120 / 4 = 30 kbaud.
# Giản đồ chòm sao đo trên máy [hình]
- Mỗi điểm là một ký hiệu
- Điểm càng tản rộng thì nhiễu càng lớn
- Chòm sao xoay là do lệch pha sóng mang
> Chèn ảnh chụp màn hình máy phân tích hoặc kết quả mô phỏng của lớp.
# Tóm tắt và việc về nhà
- Điều chế số gắn dữ liệu vào biên độ, tần số hoặc pha của sóng mang
- Bậc điều chế cao cho tốc độ cao nhưng cần kênh tốt
- Bài tập: tính băng thông tối thiểu khi truyền 1 Mbit/s bằng 8PSK và 64QAM
- Đọc trước: mục 4.1, mã hóa kênh`,
baoVe: `# Vấn đề cần giải quyết
- Hiện trạng: [mô tả ngắn thực trạng, có một con số cụ thể]
- Hạn chế: [điều mà giải pháp đang dùng chưa làm được]
- Nhu cầu: [ai cần kết quả này và dùng để làm gì]
> Mở đầu bằng một tình huống thật, không quá 1 phút.
# Mục tiêu và phạm vi
| Mục tiêu | Chỉ tiêu cần đạt | Cách kiểm chứng |
| [Mục tiêu 1] | [Con số, đơn vị] | [Đo, mô phỏng, khảo sát] |
| [Mục tiêu 2] | [Con số, đơn vị] | [Đo, mô phỏng, khảo sát] |
| [Mục tiêu 3] | [Con số, đơn vị] | [Đo, mô phỏng, khảo sát] |
- Phạm vi: [thiết bị, dải tần, số lượng mẫu, thời gian thực hiện]
# Quy trình thực hiện [sơ đồ]
- Khảo sát yêu cầu
-- [Nguồn số liệu]
- Thiết kế
-- [Công cụ]
- Mô phỏng
-- [Phần mềm]
- Chế tạo, lập trình
-- [Linh kiện, ngôn ngữ]
- Đo kiểm
-- [Thiết bị đo]
# Kiến trúc hệ thống [hình]
- [Khối 1]: nhiệm vụ
- [Khối 2]: nhiệm vụ
- [Khối 3]: nhiệm vụ
> Thay khung bên phải bằng sơ đồ khối của đề tài.
# Kết quả so với giải pháp cũ [biểu đồ]
+ Giải pháp cũ; Đề tài
- Đơn vị: [đơn vị đo]
- Trường hợp 1: 62; 81
- Trường hợp 2: 55; 78
- Trường hợp 3: 48; 74
! Thay các con số ví dụ này bằng số liệu đo thật trước khi báo cáo.
# Ba kết quả chính [số liệu]
- [số]%: [chỉ tiêu quan trọng nhất đã đạt]
- [số] ms: [chỉ tiêu thứ hai]
- [số]: [sản phẩm, bài báo, thiết bị đã hoàn thành]
# Đóng góp và hạn chế [so sánh]
+ Đóng góp
- [Điểm mới về giải pháp]
- [Sản phẩm dùng được ngay]
- [Tài liệu, mã nguồn để lại]
+ Hạn chế
- [Điều kiện thử nghiệm còn hẹp]
- [Chỉ tiêu chưa đạt và lý do]
- [Phần chưa kiểm chứng]
# Hướng phát triển
- Ngắn hạn: [việc làm được trong 3 đến 6 tháng]
- Dài hạn: [mở rộng quy mô, ứng dụng]
- Kiến nghị: [hỗ trợ cần có từ khoa, trường]`,
hocPhan: `# Học phần này giúp gì cho bạn
- Trong nghề: [vị trí việc làm dùng kiến thức này]
- Trong chương trình: nền cho các học phần [tên học phần sau]
- Sau khi học: [một sản phẩm hoặc kỹ năng cụ thể sinh viên làm được]
> Kể một tình huống thực tế có dùng kiến thức của học phần.
# Lộ trình 15 tuần
| Tuần | Nội dung | Việc phải nộp |
| 1-3 | Chương 1, 2: [tên chương] | Bài tập 1 |
| 4-6 | Chương 3: [tên chương] | Báo cáo thực hành 1 |
| 7-8 | Ôn tập, kiểm tra giữa kỳ | Bài kiểm tra |
| 9-12 | Chương 4, 5: [tên chương] | Báo cáo thực hành 2 |
| 13-14 | Bài tập lớn theo nhóm | Báo cáo và slide |
| 15 | Tổng kết, giải đáp | |
# Điểm học phần tính thế nào [biểu đồ]
- Đơn vị: %
- Chuyên cần: 10
- Giữa kỳ: 30
- Cuối kỳ: 60
- Vắng quá 20% số tiết thì không được dự thi
- Nộp bài muộn: trừ điểm theo quy định của lớp
# Quy định của lớp [so sánh]
+ Nên làm
- Đọc tài liệu trước buổi học
- Hỏi ngay khi chưa hiểu
- Ghi nguồn khi trích dẫn
+ Không chấp nhận
- Chép bài, nộp bài làm hộ
- Dùng AI làm thay mà không khai báo
- Vắng thực hành không phép
# Tài liệu và cách liên hệ
- Giáo trình chính: [tác giả, tên sách, năm]
- Tài liệu thêm: [đường dẫn trên hệ thống học trực tuyến]
- Hỏi bài: [thư điện tử, nhóm lớp], trả lời trong 2 ngày làm việc
- Giờ tiếp sinh viên: [thứ, giờ], phòng [số phòng]
# Việc làm ngay tuần này
- Tham gia nhóm lớp trước [ngày]
- Lập nhóm 4 đến 5 người, gửi danh sách cho lớp trưởng
- Cài phần mềm [tên phần mềm] và chạy thử bài mẫu
! Buổi sau mang máy tính, đã cài sẵn phần mềm.`,
thucHanh: `# Mục tiêu buổi thực hành
- Đo được: suy hao của tuyến cáp quang bằng nguồn quang và máy đo công suất
- Đọc được: kết quả trên máy đo OTDR và chỉ ra vị trí mối hàn, đầu nối
- Kết luận được: tuyến đạt hay không đạt so với quỹ suy hao tính trước
# An toàn trước khi bật máy
- Mắt: không nhìn thẳng vào đầu sợi quang, kể cả khi nghĩ là nguồn đã tắt
- Sợi vụn: bỏ vào hộp riêng, không để trên bàn hoặc sàn
- Đầu nối: luôn lau sạch trước khi cắm, đậy nắp khi không dùng
- Thiết bị: chỉ bật nguồn sau khi giảng viên kiểm tra
! Ánh sáng 1310 nm và 1550 nm mắt không nhìn thấy được.
# Thiết bị cho mỗi nhóm
| Thiết bị | Số lượng | Kiểm tra trước khi nhận |
| Nguồn quang 1310/1550 nm | 1 | Pin, nắp đầu nối |
| Máy đo công suất quang | 1 | Chọn đúng bước sóng |
| Máy đo OTDR | 1 | Pin, thẻ nhớ |
| Cuộn sợi quang 2 km | 1 | Đầu nối sạch, không gãy |
| Dây nhảy, bộ lau đầu nối | 2 | Đúng loại đầu nối |
# Trình tự đo [sơ đồ]
- Lau đầu nối
-- Cả hai đầu
- Đo mức chuẩn
-- Ghi P1
- Nối cuộn sợi
-- Kiểm tra độ cong
- Đo công suất thu
-- Ghi P2
- Tính suy hao
-- So với quỹ
# Công thức dùng trong bài
= A = P_1 - P_2 (dB)
= α = A / L (dB/km)
- P_1 là công suất chuẩn, P_2 là công suất sau cuộn sợi, đơn vị dBm
- L là chiều dài sợi, đơn vị km
- Đo ít nhất 3 lần ở mỗi bước sóng rồi lấy trung bình
# Lỗi hay gặp
- Suy hao âm: đo mức chuẩn sai hoặc đổi dây nhảy giữa hai lần đo
- Kết quả nhảy liên tục: đầu nối bẩn hoặc chưa khớp
- OTDR không thấy đoạn đầu: thiếu cuộn sợi đệm nên bị vùng mù
# Báo cáo phải có gì
- Bảng số liệu gốc, đủ các lần đo và đơn vị
- Giá trị trung bình, sai số, so sánh với giá trị lý thuyết
- Ảnh màn hình OTDR có ghi chú vị trí mối hàn, đầu nối
- Trả lời 3 câu hỏi cuối phiếu
! Nộp trước [giờ, ngày] trên hệ thống của lớp.`,
chuyenDe: `# Một buổi soạn bài mất bao lâu [số liệu]
- [số] giờ: soạn slide, đề và phiếu cho một buổi khi làm tay
- [số] giờ: cùng khối lượng khi có công cụ hỗ trợ
- 0 đồng: các công cụ dùng trong buổi hôm nay đều có bản miễn phí
! Trước buổi chia sẻ, hỏi 5 đồng nghiệp để lấy số thật của đơn vị.
# Việc nào nên giao cho máy [so sánh]
+ Nên giao
- Dàn ý slide
- Câu hỏi trắc nghiệm nháp
- Rút gọn, sửa câu chữ
- Viết công thức Excel
+ Phải tự làm
- Kiểm tra số liệu, công thức
- Quyết định điểm số
- Nội dung nội bộ, tài liệu mật
- Nhận xét từng sinh viên
# Quy trình 4 bước [sơ đồ]
- Nêu yêu cầu
-- Vai trò, đối tượng, độ dài
- Nhận bản nháp
-- Đọc hết một lượt
- Kiểm chứng
-- So với giáo trình
- Chỉnh theo mình
-- Ví dụ của lớp mình
# Làm thử tại chỗ
- Chọn: một bài sắp dạy trong tuần tới
- Chép: câu lệnh "Lập dàn ý slide" trên trang Cẩm nang
- Dán: kết quả vào công cụ tạo slide, tải file về
- Soát: ít nhất 3 chỗ có số liệu hoặc công thức
# Lưu ý về dữ liệu
- Không dán họ tên, điểm, số điện thoại của sinh viên
- Không đưa tài liệu nội bộ, đề thi chưa dùng lên công cụ công cộng
- Ghi rõ khi học liệu có phần do AI hỗ trợ, theo quy định của trường
# Trao đổi
- Bộ môn mình nên thử ở việc nào trước?
- Ai nhận làm mẫu cho một học phần trong tháng này?
- Hẹn gặp lại: [ngày] để chia sẻ kết quả`
};
/* Tình huống có sẵn cho từng loại văn bản. Phần trong [ngoặc vuông] là chỗ cần thay; tên, số liệu là ví dụ. */
(function (root) {
  const TK = 'TRƯỞNG KHOA', HT = '[Họ và tên]';
  const VB = {
    'CÔNG VĂN': [
      { ten: 'Đề nghị hỗ trợ phòng thí nghiệm, thiết bị', d: { kyHieu: 'K', trichYeu: 'đề nghị hỗ trợ phòng thí nghiệm cho sinh viên thực tập', kinhGui: 'Phòng Quản lý thiết bị', noiNhan: '- Như trên;\n- Bộ môn [tên bộ môn];\n- Lưu: VT, K.',
        noiDung: 'Thực hiện kế hoạch đào tạo học kỳ II năm học 2026-2027, Khoa [tên khoa] tổ chức thực tập học phần [tên học phần] cho [số] sinh viên lớp [tên lớp]. Để bảo đảm đủ thiết bị cho sinh viên thực hành theo nhóm, Khoa đề nghị Phòng Quản lý thiết bị hỗ trợ như sau:\n1. Bố trí phòng thí nghiệm [số phòng] theo lịch dưới đây.\n| TT | Thời gian | Lớp, nhóm | Nội dung thực hành |\n| 1 | [ngày, ca] | Nhóm 1, 2 | [Bài thực hành 1] |\n| 2 | [ngày, ca] | Nhóm 3, 4 | [Bài thực hành 1] |\n| 3 | [ngày, ca] | Cả lớp | [Bài thực hành 2] |\n2. Cho mượn [số] bộ [tên thiết bị], nhận trước ngày [ngày] và trả ngay sau buổi cuối.\n3. Cử 01 cán bộ kỹ thuật phối hợp kiểm tra thiết bị trước buổi đầu tiên.\nKhoa cử [họ tên], giảng viên Bộ môn [tên bộ môn], điện thoại [số điện thoại], làm đầu mối phối hợp và chịu trách nhiệm quản lý thiết bị trong thời gian sử dụng.\nRất mong nhận được sự phối hợp của Quý phòng.' } },
      { ten: 'Đề nghị doanh nghiệp tiếp nhận sinh viên thực tập', d: { kyHieu: 'K', trichYeu: 'đề nghị tiếp nhận sinh viên thực tập tốt nghiệp', kinhGui: '[Tên doanh nghiệp]', noiNhan: '- Như trên;\n- Phòng Đào tạo (để p/h);\n- Lưu: VT, K.',
        noiDung: 'Theo kế hoạch đào tạo năm học 2026-2027, sinh viên năm cuối ngành [tên ngành] thực tập tốt nghiệp trong [số] tuần, từ ngày [ngày] đến ngày [ngày]. Mục đích của đợt thực tập là giúp sinh viên tiếp cận thiết bị, quy trình khai thác thực tế và chuẩn bị đề tài đồ án tốt nghiệp.\nKhoa [tên khoa] trân trọng đề nghị Quý Công ty xem xét, tiếp nhận [số] sinh viên (danh sách kèm theo) và tạo điều kiện để sinh viên:\n1. Tìm hiểu tổ chức, quy trình vận hành khai thác [hệ thống, thiết bị] tại đơn vị.\n2. Tham gia một số công việc phù hợp dưới sự hướng dẫn của cán bộ kỹ thuật.\n3. Được nhận xét, đánh giá kết quả vào cuối đợt theo mẫu của nhà trường.\nTrong thời gian thực tập, sinh viên có trách nhiệm chấp hành nội quy, quy định về an toàn lao động và bảo mật thông tin của Quý Công ty. Khoa cử [họ tên], điện thoại [số điện thoại], phụ trách đoàn thực tập.\nKính mong Quý Công ty quan tâm và có văn bản trả lời trước ngày [ngày] để Khoa chủ động bố trí.\nPHỤ LỤC: Danh sách sinh viên thực tập\n| TT | Họ và tên | Mã sinh viên | Lớp | Ghi chú |\n| 1 | [Họ và tên] | [Mã SV] | [Lớp] | Nhóm trưởng |\n| 2 | [Họ và tên] | [Mã SV] | [Lớp] | |\n| 3 | [Họ và tên] | [Mã SV] | [Lớp] | |' } },
      { ten: 'Trả lời, phúc đáp công văn', d: { kyHieu: 'K', trichYeu: 'trả lời Công văn số [số, ký hiệu] về [nội dung]', kinhGui: '[Tên đơn vị gửi công văn]', noiNhan: '- Như trên;\n- [Đơn vị liên quan];\n- Lưu: VT, K.',
        noiDung: 'Khoa [tên khoa] nhận được Công văn số [số, ký hiệu] ngày [ngày] của [tên đơn vị] về việc [nội dung]. Sau khi nghiên cứu, Khoa có ý kiến như sau:\n1. Thống nhất với [nội dung đồng ý].\n2. Về [nội dung còn vướng], Khoa đề nghị điều chỉnh [phương án đề nghị], lý do: [lý do cụ thể].\n3. Về thời gian, Khoa sẽ hoàn thành [công việc] trước ngày [ngày].\nTrên đây là ý kiến của Khoa, đề nghị [tên đơn vị] tổng hợp. Trong quá trình thực hiện, nếu cần trao đổi thêm xin liên hệ [họ tên], điện thoại [số điện thoại].' } },
      { ten: 'Mời giảng viên thỉnh giảng', d: { kyHieu: 'K', trichYeu: 'mời giảng học phần [tên học phần]', kinhGui: '[Tên trường, khoa của giảng viên]', noiNhan: '- Như trên;\n- [Họ tên giảng viên được mời];\n- Phòng Đào tạo;\n- Lưu: VT, K.',
        noiDung: 'Để bảo đảm kế hoạch giảng dạy học kỳ [học kỳ] năm học [năm học], Khoa [tên khoa] trân trọng đề nghị Quý đơn vị đồng ý để [học hàm, học vị, họ tên] tham gia giảng dạy học phần sau:\n| Học phần | Số tiết | Lớp | Thời gian |\n| [Tên học phần] | [số] | [Tên lớp] | [Thứ, ca, từ ngày đến ngày] |\nĐịa điểm: phòng [số phòng], [địa chỉ cơ sở đào tạo]. Chế độ thỉnh giảng thực hiện theo quy định hiện hành của nhà trường và hợp đồng ký với giảng viên.\nĐề nghị Quý đơn vị trả lời trước ngày [ngày]. Đầu mối liên hệ: [họ tên], điện thoại [số điện thoại].\nXin trân trọng cảm ơn sự hợp tác của Quý đơn vị.' } },
      { ten: 'Xin tham quan thực tế cho sinh viên', d: { kyHieu: 'K', trichYeu: 'đề nghị cho sinh viên tham quan thực tế', kinhGui: '[Tên đơn vị tiếp nhận]', noiNhan: '- Như trên;\n- Phòng Công tác sinh viên;\n- Lưu: VT, K.',
        noiDung: 'Nhằm giúp sinh viên gắn kiến thức đã học với thực tế khai thác thiết bị, Khoa [tên khoa] dự kiến tổ chức cho sinh viên lớp [tên lớp] tham quan [phòng máy, trung tâm vận hành, nhà trạm] của Quý đơn vị.\n- Thời gian dự kiến: từ [giờ] đến [giờ], ngày [ngày].\n- Số lượng: [số] sinh viên và [số] giảng viên phụ trách.\n- Nội dung mong muốn được giới thiệu: [hệ thống truyền dẫn, tổng đài, quy trình trực vận hành].\nĐoàn cam kết chấp hành quy định ra vào, an toàn, bảo mật và không quay phim, chụp ảnh khi chưa được phép.\nKính đề nghị Quý đơn vị xem xét và thông báo thời gian phù hợp trước ngày [ngày]. Đầu mối: [họ tên], điện thoại [số điện thoại].' } },
      { ten: 'Đề nghị điều chỉnh, gia hạn tiến độ', d: { kyHieu: 'K', trichYeu: 'đề nghị gia hạn thời gian thực hiện [tên nhiệm vụ]', kinhGui: 'Phòng [tên phòng chủ trì]', noiNhan: '- Như trên;\n- Ban Giám hiệu (để b/c);\n- Lưu: VT, K.',
        noiDung: 'Thực hiện Kế hoạch số [số, ký hiệu] ngày [ngày] về [tên nhiệm vụ], đến nay Khoa đã hoàn thành [số]% khối lượng, gồm: [các phần việc đã xong].\nPhần việc còn lại là [phần chưa xong], chậm so với kế hoạch vì [nguyên nhân khách quan, cụ thể].\nKhoa đề nghị Quý phòng xem xét cho gia hạn thời gian hoàn thành từ ngày [ngày cũ] đến ngày [ngày mới]. Khoa cam kết tiến độ như sau:\n| Phần việc | Người phụ trách | Hoàn thành |\n| [Phần việc 1] | [Họ tên] | [ngày] |\n| [Phần việc 2] | [Họ tên] | [ngày] |\nKhoa sẽ báo cáo kết quả vào thứ Sáu hằng tuần cho đến khi hoàn thành.' } }
    ],
    'THÔNG BÁO': [
      { ten: 'Lịch thi kết thúc học phần', d: { kyHieu: 'TB-K', trichYeu: 'Lịch thi kết thúc học phần học kỳ I năm học 2026-2027', noiNhan: '- Phòng Đào tạo (để b/c);\n- Giảng viên, các lớp có tên;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ kế hoạch đào tạo năm học 2026-2027, Khoa [tên khoa] thông báo lịch thi kết thúc học phần học kỳ I như sau:\n1. Lịch thi\n| TT | Học phần | Lớp | Ngày, giờ thi | Phòng | Hình thức |\n| 1 | [Học phần A] | [Lớp 1] | [ngày], 7h30 | [phòng] | Tự luận |\n| 2 | [Học phần B] | [Lớp 1, 2] | [ngày], 13h30 | [phòng] | Trắc nghiệm |\n| 3 | [Học phần C] | [Lớp 2] | [ngày], 7h30 | [phòng] | Vấn đáp |\n2. Yêu cầu đối với sinh viên\n- Có mặt trước giờ thi 15 phút, mang theo thẻ sinh viên hoặc căn cước.\n- Không mang điện thoại, thiết bị thu phát vào phòng thi.\n- Sinh viên vắng thi có lý do chính đáng nộp đơn và minh chứng cho Khoa chậm nhất 02 ngày làm việc sau ngày thi.\n3. Yêu cầu đối với giảng viên\n- Nộp đề thi, đáp án về Khoa trước ngày thi ít nhất 07 ngày.\n- Hoàn thành chấm thi, nộp bảng điểm trong 10 ngày kể từ ngày thi.\nMọi vướng mắc liên hệ Văn phòng Khoa, phòng [số phòng], điện thoại [số điện thoại].' } },
      { ten: 'Nghỉ học và lịch dạy bù', d: { kyHieu: 'TB-K', trichYeu: 'Nghỉ học và học bù học phần [tên học phần]', noiNhan: '- Lớp [tên lớp];\n- Phòng Đào tạo;\n- Lưu: VT, K.',
        noiDung: 'Do [giảng viên đi công tác theo Quyết định số ..., phòng học bảo trì], Khoa thông báo điều chỉnh lịch học của lớp [tên lớp] như sau:\n| Học phần | Buổi nghỉ | Buổi học bù | Phòng |\n| [Tên học phần] | [Thứ, ngày, ca] | [Thứ, ngày, ca] | [phòng] |\n| [Tên học phần] | [Thứ, ngày, ca] | [Thứ, ngày, ca] | [phòng] |\nCác buổi học khác giữ nguyên theo thời khóa biểu. Lớp trưởng phổ biến đến toàn thể sinh viên và phản hồi về Văn phòng Khoa trước ngày [ngày] nếu trùng lịch với học phần khác.' } },
      { ten: 'Lịch bảo vệ đồ án, khóa luận tốt nghiệp', d: { kyHieu: 'TB-K', trichYeu: 'Lịch bảo vệ đồ án tốt nghiệp đợt [đợt] năm học 2026-2027', noiNhan: '- Các hội đồng chấm;\n- Sinh viên có tên trong danh sách;\n- Lưu: VT, K.',
        noiDung: 'Khoa [tên khoa] thông báo lịch bảo vệ đồ án tốt nghiệp như sau:\n| Hội đồng | Thời gian | Phòng | Số sinh viên |\n| Hội đồng 1 | 7h30, ngày [ngày] | [phòng] | [số] |\n| Hội đồng 2 | 13h30, ngày [ngày] | [phòng] | [số] |\nMỗi sinh viên trình bày không quá 15 phút, trả lời câu hỏi không quá 15 phút.\nSinh viên cần chuẩn bị:\n- 03 quyển báo cáo đã có xác nhận của giảng viên hướng dẫn, nộp trước ngày [ngày].\n- File trình chiếu, sản phẩm, mã nguồn; chạy thử tại phòng bảo vệ vào chiều hôm trước.\n- Trang phục lịch sự, có mặt trước giờ bắt đầu 30 phút.\nDanh sách sinh viên từng hội đồng kèm theo Thông báo này.\nPHỤ LỤC: Danh sách sinh viên bảo vệ\n| TT | Họ và tên | Lớp | Tên đề tài | Hội đồng |\n| 1 | [Họ và tên] | [Lớp] | [Tên đề tài] | 1 |\n| 2 | [Họ và tên] | [Lớp] | [Tên đề tài] | 1 |\n| 3 | [Họ và tên] | [Lớp] | [Tên đề tài] | 2 |' } },
      { ten: 'Đăng ký đề tài nghiên cứu khoa học sinh viên', d: { kyHieu: 'TB-K', trichYeu: 'Đăng ký đề tài nghiên cứu khoa học sinh viên năm 2027', noiNhan: '- Các bộ môn;\n- Các lớp;\n- Lưu: VT, K.',
        noiDung: 'Khoa [tên khoa] thông báo việc đăng ký đề tài nghiên cứu khoa học sinh viên năm 2027 như sau:\n1. Đối tượng: sinh viên chính quy từ năm thứ hai, điểm trung bình tích lũy từ [mức điểm]. Mỗi nhóm từ 2 đến 5 sinh viên, có 01 giảng viên hướng dẫn.\n2. Hướng đề tài ưu tiên\n- Mô phỏng, phần mềm phục vụ dạy và học.\n- Mạng truyền thông, xử lý tín hiệu, hệ thống nhúng.\n- Giải pháp ứng dụng được ngay tại phòng thí nghiệm của Khoa.\n3. Các mốc thời gian\n| Nội dung | Thời hạn |\n| Nộp phiếu đăng ký, thuyết minh | [ngày] |\n| Xét duyệt, công bố danh mục | [ngày] |\n| Báo cáo tiến độ giữa kỳ | [ngày] |\n| Nghiệm thu cấp khoa | [ngày] |\n4. Hồ sơ nộp bản in tại Văn phòng Khoa và bản mềm qua địa chỉ [thư điện tử].\nĐề nghị các bộ môn, cố vấn học tập phổ biến và hỗ trợ sinh viên đăng ký.' } },
      { ten: 'Bảo trì phòng thí nghiệm, phòng máy', d: { kyHieu: 'TB-K', trichYeu: 'Tạm ngừng sử dụng phòng thí nghiệm [tên phòng] để bảo trì', noiNhan: '- Các bộ môn, lớp có lịch thực hành;\n- Phòng Quản lý thiết bị;\n- Lưu: VT, K.',
        noiDung: 'Để bảo dưỡng thiết bị định kỳ, Khoa thông báo tạm ngừng sử dụng phòng thí nghiệm [tên phòng], nhà [tên nhà].\n- Thời gian: từ [giờ] ngày [ngày] đến hết ngày [ngày].\n- Nội dung: kiểm tra nguồn điện, tiếp địa, vệ sinh thiết bị, cập nhật phần mềm trên [số] máy tính.\n- Các buổi thực hành trong thời gian trên chuyển sang phòng [số phòng], giữ nguyên ca học.\nCá nhân có dữ liệu lưu trên máy tính của phòng cần sao chép trước ngày [ngày]. Khoa không chịu trách nhiệm với dữ liệu không được sao lưu.\nNgười phụ trách: [họ tên], điện thoại [số điện thoại].' } },
      { ten: 'Kết luận cuộc họp', d: { kyHieu: 'TB-K', trichYeu: 'Kết luận của Trưởng khoa tại cuộc họp giao ban tháng [tháng]', noiNhan: '- Các bộ môn, phòng thí nghiệm;\n- Ban chủ nhiệm Khoa;\n- Lưu: VT, K.',
        noiDung: 'Ngày [ngày], Trưởng khoa chủ trì họp giao ban tháng [tháng]. Sau khi nghe các bộ môn báo cáo và ý kiến trao đổi, Trưởng khoa kết luận:\n1. Đánh giá chung: các bộ môn hoàn thành kế hoạch giảng dạy; việc nộp đề cương và ngân hàng câu hỏi còn chậm.\n2. Phân công nhiệm vụ thời gian tới\n| TT | Nhiệm vụ | Chủ trì | Thời hạn |\n| 1 | Rà soát, nộp đề thi học kỳ | Các bộ môn | [ngày] |\n| 2 | Kiểm tra thiết bị phòng thí nghiệm trước học kỳ mới | [Họ tên] | [ngày] |\n| 3 | Tổng hợp giờ giảng của giảng viên | Văn phòng Khoa | [ngày] |\n3. Các bộ môn báo cáo kết quả về Văn phòng Khoa trước ngày [ngày] để tổng hợp.\nThừa lệnh Trưởng khoa, Văn phòng Khoa thông báo để các đơn vị biết, thực hiện.' } }
    ],
    'KẾ HOẠCH': [
      { ten: 'Sinh hoạt chuyên môn', d: { kyHieu: 'KH-K', trichYeu: 'Tổ chức sinh hoạt chuyên môn về ứng dụng AI trong giảng dạy', noiNhan: '- Ban Giám hiệu (để b/c);\n- Các bộ môn;\n- Lưu: VT, K.',
        noiDung: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Giúp giảng viên biết dùng công cụ AI miễn phí để soạn bài giảng, đề kiểm tra và văn bản, tiết kiệm thời gian chuẩn bị.\n2. Mỗi giảng viên tự làm được ít nhất một sản phẩm cho học phần của mình ngay tại buổi sinh hoạt.\n3. Bảo đảm không đưa dữ liệu sinh viên và tài liệu nội bộ lên công cụ công cộng.\nII. NỘI DUNG, CHƯƠNG TRÌNH\n| Thời gian | Nội dung | Người thực hiện |\n| 14h00 - 14h15 | Khai mạc, nêu mục đích buổi sinh hoạt | Trưởng khoa |\n| 14h15 - 14h45 | Giới thiệu công cụ và cách viết yêu cầu | [Họ tên] |\n| 14h45 - 15h45 | Thực hành soạn slide và đề trắc nghiệm | Toàn thể |\n| 15h45 - 16h15 | Trao đổi, rút kinh nghiệm | Trưởng bộ môn |\n| 16h15 - 16h30 | Kết luận, giao việc | Trưởng khoa |\nIII. THỜI GIAN, ĐỊA ĐIỂM, THÀNH PHẦN\n- Thời gian: 14h00, ngày [ngày].\n- Địa điểm: phòng máy [số phòng].\n- Thành phần: toàn thể giảng viên trong Khoa, mang theo máy tính cá nhân.\nIV. TỔ CHỨC THỰC HIỆN\n1. Bộ môn [tên bộ môn]: chuẩn bị nội dung, tài liệu phát tay, hoàn thành trước ngày [ngày].\n2. Văn phòng Khoa: chuẩn bị phòng, máy chiếu, mạng, điểm danh.\n3. Các bộ môn: cử đủ giảng viên tham dự, mỗi người chuẩn bị sẵn một bài sắp dạy.' } },
      { ten: 'Tổ chức hội thảo khoa học', d: { kyHieu: 'KH-K', trichYeu: 'Tổ chức Hội thảo khoa học "[tên chủ đề]"', noiNhan: '- Ban Giám hiệu (để b/c);\n- Các đơn vị phối hợp;\n- Lưu: VT, K.',
        noiDung: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Tạo diễn đàn để giảng viên, nhà nghiên cứu, doanh nghiệp trao đổi kết quả nghiên cứu về [lĩnh vực].\n2. Chọn được các báo cáo có chất lượng để đăng kỷ yếu.\n3. Tổ chức gọn, tiết kiệm, đúng quy định về hội nghị, hội thảo.\nII. QUY MÔ, THỜI GIAN, ĐỊA ĐIỂM\n- Quy mô: khoảng [số] đại biểu, [số] báo cáo.\n- Thời gian: 01 ngày, [ngày].\n- Địa điểm: hội trường [tên hội trường].\nIII. TIẾN ĐỘ CHUẨN BỊ\n| TT | Công việc | Phụ trách | Hoàn thành |\n| 1 | Gửi thư mời viết bài | Ban Nội dung | [ngày] |\n| 2 | Nhận và phản biện bài | Ban Nội dung | [ngày] |\n| 3 | Chốt chương trình, gửi giấy mời | Ban Tổ chức | [ngày] |\n| 4 | In kỷ yếu, phông, thẻ đại biểu | Ban Hậu cần | [ngày] |\n| 5 | Tổng duyệt | Ban Tổ chức | [ngày] |\nIV. DỰ TRÙ KINH PHÍ\n| Khoản chi | Số lượng | Đơn giá | Thành tiền |\n| Thù lao báo cáo viên | [số] | [đồng] | [đồng] |\n| In ấn, tài liệu | [số] | [đồng] | [đồng] |\n| Giải khát giữa giờ | [số] | [đồng] | [đồng] |\n| Tổng cộng | | | [đồng] |\nNguồn kinh phí: [nguồn].\nV. TỔ CHỨC THỰC HIỆN\n1. Khoa là đơn vị chủ trì, thành lập Ban Tổ chức và các tiểu ban.\n2. Phòng Quản lý khoa học phối hợp phản biện, xuất bản kỷ yếu.\n3. Phòng Tài chính - Kế toán hướng dẫn thủ tục thanh toán.' } },
      { ten: 'Tổ chức thi kết thúc học phần', d: { kyHieu: 'KH-K', trichYeu: 'Tổ chức thi kết thúc học phần học kỳ I năm học 2026-2027', noiNhan: '- Phòng Đào tạo, Phòng Khảo thí;\n- Các bộ môn;\n- Lưu: VT, K.',
        noiDung: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Đánh giá đúng kết quả học tập theo chuẩn đầu ra của học phần.\n2. Tổ chức thi an toàn, nghiêm túc, đúng quy chế.\nII. NỘI DUNG VÀ TIẾN ĐỘ\n| TT | Công việc | Đơn vị thực hiện | Thời gian |\n| 1 | Duyệt danh sách đủ điều kiện dự thi | Giảng viên, Văn phòng Khoa | [ngày] |\n| 2 | Nộp đề thi, đáp án (mỗi học phần 02 đề) | Bộ môn | [ngày] |\n| 3 | Bốc thăm, in sao, niêm phong đề | Phòng Khảo thí | [ngày] |\n| 4 | Coi thi | Theo phân công | [từ ngày đến ngày] |\n| 5 | Chấm thi, nhập điểm | Bộ môn | Trong 10 ngày sau thi |\n| 6 | Phúc khảo | Bộ môn | Theo đơn của sinh viên |\nIII. PHÂN CÔNG\n1. Trưởng bộ môn duyệt đề, chịu trách nhiệm về nội dung và bảo mật đề thi.\n2. Văn phòng Khoa lập danh sách phòng thi, phân công cán bộ coi thi, chuẩn bị giấy thi.\n3. Cán bộ coi thi có mặt trước giờ thi 30 phút để nhận đề và phổ biến quy chế.\nIV. XỬ LÝ TÌNH HUỐNG\n- Thí sinh vi phạm: lập biên bản tại chỗ, báo cáo Phòng Khảo thí trong ngày.\n- Sự cố điện, thiết bị: chuyển phòng dự phòng [số phòng], kéo dài thời gian tương ứng.' } },
      { ten: 'Thực tập cho sinh viên', d: { kyHieu: 'KH-K', trichYeu: 'Tổ chức thực tập [cơ sở, tốt nghiệp] cho sinh viên khóa [khóa]', noiNhan: '- Phòng Đào tạo;\n- Giảng viên hướng dẫn, các lớp;\n- Lưu: VT, K.',
        noiDung: 'I. MỤC TIÊU\n1. Sinh viên vận dụng được kiến thức vào công việc cụ thể tại đơn vị.\n2. Hoàn thành báo cáo thực tập, định hướng đề tài đồ án.\nII. ĐỐI TƯỢNG, THỜI GIAN\n- Đối tượng: [số] sinh viên khóa [khóa] đủ điều kiện theo quy chế.\n- Thời gian: [số] tuần, từ ngày [ngày] đến ngày [ngày].\nIII. LỊCH THỰC HIỆN\n| Tuần | Nội dung | Kết quả phải có |\n| 1 | Phổ biến nội quy, nhận nhiệm vụ | Đề cương thực tập |\n| 2-4 | Làm việc tại đơn vị | Nhật ký thực tập |\n| 5 | Viết báo cáo | Bản thảo báo cáo |\n| 6 | Bảo vệ, nộp hồ sơ | Báo cáo, phiếu nhận xét |\nIV. ĐÁNH GIÁ\n- Nhận xét của đơn vị tiếp nhận: 40%.\n- Báo cáo thực tập: 30%.\n- Bảo vệ trước tổ chấm: 30%.\nV. TỔ CHỨC THỰC HIỆN\n1. Bộ môn liên hệ nơi thực tập, phân công mỗi giảng viên hướng dẫn không quá [số] sinh viên.\n2. Giảng viên hướng dẫn kiểm tra tại đơn vị ít nhất 02 lần.\n3. Sinh viên chấp hành nội quy đơn vị, mua bảo hiểm tai nạn theo quy định.' } },
      { ten: 'Dự giờ, đánh giá giờ giảng', d: { kyHieu: 'KH-K', trichYeu: 'Dự giờ, đánh giá giờ giảng học kỳ II năm học 2026-2027', noiNhan: '- Phòng Đảm bảo chất lượng;\n- Các bộ môn;\n- Lưu: VT, K.',
        noiDung: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Giúp giảng viên học hỏi lẫn nhau, nâng chất lượng bài giảng.\n2. Góp ý trên tinh thần xây dựng, có minh chứng cụ thể, không hình thức.\nII. ĐỐI TƯỢNG, SỐ LƯỢNG\n- Giảng viên mới, giảng viên lần đầu dạy học phần: 02 giờ mỗi học kỳ.\n- Giảng viên khác: ít nhất 01 giờ mỗi năm học.\nIII. LỊCH DỰ GIỜ\n| TT | Giảng viên | Học phần, bài | Thời gian, phòng | Người dự |\n| 1 | [Họ tên] | [Bài] | [ngày, ca, phòng] | [Họ tên, họ tên] |\n| 2 | [Họ tên] | [Bài] | [ngày, ca, phòng] | [Họ tên, họ tên] |\nIV. CÁCH LÀM\n1. Người dạy gửi kế hoạch bài giảng cho người dự trước 02 ngày.\n2. Người dự ghi phiếu theo mẫu của Khoa, không ngắt lời trong giờ giảng.\n3. Bộ môn họp rút kinh nghiệm trong vòng 03 ngày, lập biên bản.\nV. TỔ CHỨC THỰC HIỆN\nTrưởng bộ môn tổ chức thực hiện, báo cáo Khoa trước ngày [ngày].' } },
      { ten: 'Kiểm kê, bảo dưỡng thiết bị', d: { kyHieu: 'KH-K', trichYeu: 'Kiểm kê, bảo dưỡng thiết bị phòng thí nghiệm năm 2026', noiNhan: '- Phòng Quản lý thiết bị;\n- Các phòng thí nghiệm;\n- Lưu: VT, K.',
        noiDung: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Nắm đúng số lượng, tình trạng thiết bị; làm căn cứ sửa chữa, thanh lý, mua mới.\n2. Bảo đảm thiết bị sẵn sàng trước khi vào học kỳ II.\nII. NỘI DUNG\n1. Kiểm kê thực tế, đối chiếu với sổ tài sản.\n2. Phân loại: tốt; cần sửa chữa; đề nghị thanh lý.\n3. Vệ sinh, kiểm tra nguồn, tiếp địa, dây đo; hiệu chuẩn thiết bị đo đến hạn.\nIII. LỊCH THỰC HIỆN\n| Phòng thí nghiệm | Ngày kiểm kê | Người thực hiện |\n| [Tên phòng 1] | [ngày] | [Họ tên, họ tên] |\n| [Tên phòng 2] | [ngày] | [Họ tên, họ tên] |\n| [Tên phòng 3] | [ngày] | [Họ tên, họ tên] |\nIV. TỔ CHỨC THỰC HIỆN\n1. Tổ kiểm kê lập biên bản cho từng phòng, có chữ ký của người quản lý phòng.\n2. Văn phòng Khoa tổng hợp, báo cáo trước ngày [ngày].\n3. Trong thời gian kiểm kê, phòng thí nghiệm không nhận lịch thực hành.' } }
    ],
    'BÁO CÁO': [
      { ten: 'Tổng kết học kỳ', d: { kyHieu: 'BC-K', trichYeu: 'Kết quả công tác giảng dạy học kỳ I năm học 2026-2027', noiNhan: '- Ban Giám hiệu (để b/c);\n- Phòng Đào tạo;\n- Lưu: VT, K.',
        noiDung: 'I. TÌNH HÌNH CHUNG\nHọc kỳ I năm học 2026-2027, Khoa giảng dạy [số] học phần cho [số] lớp với [số] sinh viên; có [số] giảng viên cơ hữu và [số] giảng viên thỉnh giảng.\nII. KẾT QUẢ ĐẠT ĐƯỢC\n1. Khối lượng giảng dạy: thực hiện [số] giờ chuẩn, đạt [số]% kế hoạch.\n2. Kết quả học tập\n| Chỉ tiêu | Học kỳ I năm trước | Học kỳ này | Tăng, giảm |\n| Tỷ lệ sinh viên đạt học phần (%) | [số] | [số] | [số] |\n| Tỷ lệ điểm A, B (%) | [số] | [số] | [số] |\n| Số sinh viên bị cảnh báo học tập | [số] | [số] | [số] |\n3. Đổi mới giảng dạy: cập nhật đề cương [số] học phần, bổ sung [số] bài thực hành mới, dự giờ [số] tiết.\n4. Nghiên cứu khoa học: [số] đề tài đang thực hiện, [số] bài báo được đăng.\nIII. TỒN TẠI, HẠN CHẾ VÀ NGUYÊN NHÂN\n1. Một số học phần nộp đề thi chậm so với kế hoạch, do phân công chồng chéo vào cuối kỳ.\n2. Thiết bị phòng thí nghiệm [tên phòng] thiếu, mỗi nhóm thực hành còn [số] sinh viên.\nIV. PHƯƠNG HƯỚNG HỌC KỲ II\n1. Chốt lịch nộp đề thi ngay từ tuần thứ 8, giao bộ môn đôn đốc.\n2. Đề nghị mua bổ sung [số] bộ thiết bị trước ngày [ngày].\n3. Hoàn thành ngân hàng câu hỏi cho [số] học phần.\nV. KIẾN NGHỊ\nĐề nghị Ban Giám hiệu xem xét bố trí kinh phí sửa chữa phòng thí nghiệm [tên phòng].' } },
      { ten: 'Kết quả tổ chức hội thảo, sự kiện', d: { kyHieu: 'BC-K', trichYeu: 'Kết quả tổ chức [tên hội thảo, sự kiện]', noiNhan: '- Ban Giám hiệu (để b/c);\n- Phòng Quản lý khoa học;\n- Lưu: VT, K.',
        noiDung: 'Thực hiện Kế hoạch số [số, ký hiệu] ngày [ngày], Khoa đã tổ chức [tên sự kiện] vào ngày [ngày] tại [địa điểm]. Kết quả như sau:\nI. KẾT QUẢ\n| Nội dung | Kế hoạch | Thực hiện |\n| Số đại biểu tham dự | [số] | [số] |\n| Số báo cáo trình bày | [số] | [số] |\n| Số bài đăng kỷ yếu | [số] | [số] |\n| Kinh phí (đồng) | [số] | [số] |\n1. Các báo cáo tập trung vào [chủ đề chính]; có [số] ý kiến trao đổi tại hội trường.\n2. Có [số] đơn vị đề nghị hợp tác, gồm: [tên đơn vị].\nII. HẠN CHẾ\n1. Thời gian thảo luận còn ngắn do một số báo cáo trình bày quá giờ.\n2. [Hạn chế khác].\nIII. BÀI HỌC KINH NGHIỆM\n1. Giới hạn 12 phút cho mỗi báo cáo và có người nhắc giờ.\n2. Gửi tài liệu cho đại biểu trước ít nhất 03 ngày.\nIV. ĐỀ NGHỊ\nĐề nghị Ban Giám hiệu cho phép tổ chức thường niên và đưa vào kế hoạch khoa học công nghệ năm sau.' } },
      { ten: 'Tình hình thiết bị phòng thí nghiệm', d: { kyHieu: 'BC-K', trichYeu: 'Tình hình thiết bị phòng thí nghiệm năm 2026', noiNhan: '- Phòng Quản lý thiết bị;\n- Các phòng thí nghiệm;\n- Lưu: VT, K.',
        noiDung: 'I. HIỆN TRẠNG\nĐến ngày [ngày], Khoa quản lý [số] phòng thí nghiệm với [số] thiết bị. Kết quả phân loại sau kiểm kê:\n| Phòng thí nghiệm | Tổng số | Tốt | Cần sửa | Đề nghị thanh lý |\n| [Tên phòng 1] | [số] | [số] | [số] | [số] |\n| [Tên phòng 2] | [số] | [số] | [số] | [số] |\n| [Tên phòng 3] | [số] | [số] | [số] | [số] |\n| Tổng cộng | [số] | [số] | [số] | [số] |\nII. TÌNH HÌNH SỬ DỤNG\n1. Phục vụ [số] lớp, [số] giờ thực hành; công suất sử dụng khoảng [số]%.\n2. Thiết bị hỏng nhiều nhất: [tên thiết bị], nguyên nhân chính là [nguyên nhân].\nIII. KHÓ KHĂN\n1. Một số thiết bị đo đã quá hạn hiệu chuẩn, ảnh hưởng độ chính xác của bài thực hành.\n2. Linh kiện thay thế cho [tên thiết bị] không còn được cung cấp.\nIV. ĐỀ NGHỊ\n1. Sửa chữa [số] thiết bị, kinh phí dự kiến [số tiền] đồng.\n2. Thanh lý [số] thiết bị theo danh sách kèm theo.\n3. Mua mới [số] bộ [tên thiết bị] trong năm 2027.' } },
      { ten: 'Kết quả đợt thực tập', d: { kyHieu: 'BC-K', trichYeu: 'Kết quả đợt thực tập [cơ sở, tốt nghiệp] khóa [khóa]', noiNhan: '- Phòng Đào tạo;\n- Bộ môn [tên bộ môn];\n- Lưu: VT, K.',
        noiDung: 'I. THÔNG TIN CHUNG\n- Thời gian: từ ngày [ngày] đến ngày [ngày].\n- Số sinh viên: [số], thực tập tại [số] đơn vị.\nII. KẾT QUẢ\n| Xếp loại | Số sinh viên | Tỷ lệ (%) |\n| Giỏi | [số] | [số] |\n| Khá | [số] | [số] |\n| Trung bình | [số] | [số] |\n| Không đạt | [số] | [số] |\n1. Các đơn vị tiếp nhận đánh giá tốt về ý thức kỷ luật và kiến thức nền của sinh viên.\n2. Có [số] sinh viên được đơn vị đề nghị tuyển dụng sau tốt nghiệp.\nIII. HẠN CHẾ\n1. Kỹ năng viết báo cáo và sử dụng thiết bị đo của một bộ phận sinh viên còn yếu.\n2. Một số đơn vị chưa bố trí được công việc phù hợp chuyên ngành.\nIV. ĐỀ XUẤT\n1. Bổ sung 02 buổi hướng dẫn viết báo cáo kỹ thuật trước đợt thực tập.\n2. Ký thỏa thuận dài hạn với [tên đơn vị] để ổn định nơi thực tập.' } },
      { ten: 'Báo cáo công tác tháng', d: { kyHieu: 'BC-K', trichYeu: 'Công tác tháng [tháng] và nhiệm vụ trọng tâm tháng [tháng sau]', noiNhan: '- Ban Giám hiệu (để b/c);\n- Phòng Hành chính;\n- Lưu: VT, K.',
        noiDung: 'I. KẾT QUẢ THÁNG [THÁNG]\n| TT | Nhiệm vụ | Kết quả | Ghi chú |\n| 1 | Giảng dạy theo thời khóa biểu | [số]/[số] giờ | Bù xong [số] giờ |\n| 2 | Ra đề, chấm thi | [số] học phần | |\n| 3 | Nghiên cứu khoa học | [số] đề tài đúng tiến độ | |\n| 4 | Công tác sinh viên | Họp lớp [số]/[số] lớp | |\nII. TỒN TẠI\n1. [Việc chưa xong], lý do: [lý do], dự kiến hoàn thành ngày [ngày].\nIII. NHIỆM VỤ TRỌNG TÂM THÁNG [THÁNG SAU]\n1. [Nhiệm vụ 1], phụ trách: [họ tên], hoàn thành ngày [ngày].\n2. [Nhiệm vụ 2], phụ trách: [họ tên], hoàn thành ngày [ngày].\n3. [Nhiệm vụ 3], phụ trách: [họ tên], hoàn thành ngày [ngày].\nIV. KIẾN NGHỊ\n[Nêu kiến nghị, hoặc ghi: Không có.]' } }
    ],
    'TỜ TRÌNH': [
      { ten: 'Mua sắm thiết bị thực hành', d: { kyHieu: 'TTr-K', trichYeu: 'Về việc đề nghị mua sắm thiết bị thực hành', kinhGui: 'Ban Giám hiệu', noiNhan: '- Như trên;\n- Phòng Tài chính - Kế toán;\n- Phòng Quản lý thiết bị;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ kế hoạch đào tạo năm học 2026-2027;\nCăn cứ kết quả kiểm kê thiết bị phòng thí nghiệm [tên phòng] ngày [ngày],\nKhoa [tên khoa] kính trình Ban Giám hiệu xem xét, phê duyệt mua sắm thiết bị thực hành với các nội dung sau:\n1. Sự cần thiết\nPhòng thí nghiệm hiện có [số] bộ [tên thiết bị], trong đó [số] bộ đã hỏng, không còn linh kiện thay thế. Mỗi nhóm thực hành đang có [số] sinh viên, vượt mức 4 đến 5 sinh viên mỗi nhóm nên nhiều em không được trực tiếp thao tác.\n2. Danh mục và kinh phí dự kiến\n| TT | Tên thiết bị, thông số chính | Số lượng | Đơn giá (đồng) | Thành tiền (đồng) |\n| 1 | [Thiết bị 1, thông số] | [số] | [số tiền] | [số tiền] |\n| 2 | [Thiết bị 2, thông số] | [số] | [số tiền] | [số tiền] |\n| 3 | [Phụ kiện, dây đo] | [số] | [số tiền] | [số tiền] |\n| Tổng cộng | | | | [số tiền] |\n(Bằng chữ: [số tiền bằng chữ])\n3. Nguồn kinh phí: [nguồn kinh phí].\n4. Thời gian thực hiện: hoàn thành trước ngày [ngày] để kịp phục vụ học kỳ II.\nKính trình Ban Giám hiệu xem xét, quyết định.' } },
      { ten: 'Sửa chữa phòng học, phòng thí nghiệm', d: { kyHieu: 'TTr-K', trichYeu: 'Về việc sửa chữa phòng thí nghiệm [tên phòng]', kinhGui: 'Ban Giám hiệu', noiNhan: '- Như trên;\n- Phòng Quản trị;\n- Lưu: VT, K.',
        noiDung: 'Hiện nay phòng thí nghiệm [tên phòng], nhà [tên nhà], xuống cấp ảnh hưởng đến an toàn và chất lượng thực hành. Khoa kính trình Ban Giám hiệu xem xét, cho phép sửa chữa như sau:\n1. Hiện trạng (có biên bản kiểm tra và ảnh chụp kèm theo)\n| Hạng mục | Hiện trạng | Đề nghị |\n| Hệ thống điện | Ổ cắm lỏng, chưa có tiếp địa cho [số] bàn | Thay ổ cắm, làm tiếp địa |\n| Điều hòa | [số]/[số] máy không lạnh | Bảo dưỡng, thay [số] máy |\n| Bàn ghế | [số] bàn hỏng mặt | Thay mặt bàn |\n2. Kinh phí dự kiến: [số tiền] đồng, theo báo giá ngày [ngày].\n3. Thời gian: từ ngày [ngày] đến ngày [ngày], trong thời gian sinh viên nghỉ hè để không ảnh hưởng lịch học.\nKính trình Ban Giám hiệu xem xét, quyết định.' } },
      { ten: 'Cử giảng viên đi học, bồi dưỡng', d: { kyHieu: 'TTr-K', trichYeu: 'Về việc cử giảng viên đi đào tạo trình độ [thạc sĩ, tiến sĩ]', kinhGui: 'Ban Giám hiệu', noiNhan: '- Như trên;\n- Phòng Tổ chức cán bộ;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ kế hoạch đào tạo, bồi dưỡng đội ngũ giảng viên giai đoạn [giai đoạn];\nCăn cứ giấy báo trúng tuyển ngày [ngày] của [cơ sở đào tạo],\nKhoa kính trình Ban Giám hiệu xem xét, cử giảng viên sau đi đào tạo:\n- Họ và tên: [họ và tên], ngày sinh [ngày sinh].\n- Chức danh, bộ môn: giảng viên, Bộ môn [tên bộ môn].\n- Ngành, trình độ: [ngành], [trình độ]. Cơ sở đào tạo: [tên cơ sở].\n- Hình thức, thời gian: [tập trung, không tập trung], từ [tháng/năm] đến [tháng/năm].\n- Kinh phí: [nguồn kinh phí].\nTrong thời gian đi học, Khoa phân công [họ tên] đảm nhận các học phần [tên học phần]; công tác giảng dạy không bị ảnh hưởng. Giảng viên cam kết thực hiện nghĩa vụ sau đào tạo theo quy định.\nKính trình Ban Giám hiệu xem xét, quyết định.' } },
      { ten: 'Bổ sung, điều chỉnh học phần', d: { kyHieu: 'TTr-K', trichYeu: 'Về việc điều chỉnh chương trình đào tạo ngành [tên ngành]', kinhGui: 'Hội đồng Khoa học và Đào tạo', noiNhan: '- Như trên;\n- Phòng Đào tạo;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ quy chế đào tạo trình độ đại học hiện hành;\nCăn cứ biên bản họp Hội đồng Khoa ngày [ngày] và ý kiến góp ý của doanh nghiệp, cựu sinh viên,\nKhoa kính trình Hội đồng xem xét, thông qua việc điều chỉnh chương trình đào tạo ngành [tên ngành], áp dụng từ khóa [khóa]:\n| Học phần | Hiện hành | Đề nghị điều chỉnh | Lý do |\n| [Học phần A] | 3 tín chỉ | Giảm còn 2 tín chỉ | Trùng nội dung với [học phần] |\n| [Học phần B] | Chưa có | Bổ sung, 3 tín chỉ, bắt buộc | Yêu cầu của đơn vị sử dụng lao động |\n| [Học phần C] | Tự chọn | Chuyển thành bắt buộc | Kiến thức nền cho đồ án |\nTổng số tín chỉ của chương trình không thay đổi. Đề cương chi tiết các học phần mới gửi kèm.\nKính trình Hội đồng xem xét, thông qua.' } },
      { ten: 'Xin kinh phí tổ chức hoạt động', d: { kyHieu: 'TTr-K', trichYeu: 'Về việc cấp kinh phí tổ chức [tên hoạt động]', kinhGui: 'Ban Giám hiệu', noiNhan: '- Như trên;\n- Phòng Tài chính - Kế toán;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ Kế hoạch số [số, ký hiệu] ngày [ngày] về việc tổ chức [tên hoạt động],\nKhoa kính trình Ban Giám hiệu xem xét, cấp kinh phí như sau:\n1. Nội dung: [tên hoạt động], ngày [ngày], tại [địa điểm], [số] người tham gia.\n2. Dự toán chi tiết\n| TT | Khoản chi | Số lượng | Mức chi (đồng) | Thành tiền (đồng) |\n| 1 | [Khoản chi 1] | [số] | [số tiền] | [số tiền] |\n| 2 | [Khoản chi 2] | [số] | [số tiền] | [số tiền] |\n| 3 | [Khoản chi 3] | [số] | [số tiền] | [số tiền] |\n| Tổng cộng | | | | [số tiền] |\n(Bằng chữ: [số tiền bằng chữ])\n3. Mức chi áp dụng theo quy chế chi tiêu nội bộ hiện hành. Chứng từ quyết toán nộp trong 15 ngày sau khi kết thúc.\nKính trình Ban Giám hiệu xem xét, quyết định.' } }
    ],
    'GIẤY MỜI': [
      { ten: 'Dự hội thảo khoa học', d: { kyHieu: 'GM-K', trichYeu: 'Dự Hội thảo khoa học "[tên chủ đề]"', kinhGui: '', noiNhan: '- Như trên;\n- Lưu: VT, K.',
        noiDung: 'Khoa [tên khoa] trân trọng kính mời: [Ông/Bà, họ tên, chức vụ, đơn vị]\nTới dự Hội thảo khoa học với chủ đề "[tên chủ đề]".\n1. Thời gian: từ [giờ] đến [giờ], ngày [ngày].\n2. Địa điểm: hội trường [tên hội trường], [địa chỉ].\n3. Chủ trì: [họ tên, chức vụ].\n4. Nội dung chính\n| Thời gian | Nội dung |\n| 7h30 - 8h00 | Đón tiếp đại biểu |\n| 8h00 - 8h15 | Khai mạc |\n| 8h15 - 10h00 | Trình bày các báo cáo chuyên đề |\n| 10h15 - 11h15 | Thảo luận |\n| 11h15 - 11h30 | Bế mạc |\nXin Quý đại biểu xác nhận tham dự trước ngày [ngày] qua [họ tên], điện thoại [số điện thoại], thư điện tử [địa chỉ].\nRất hân hạnh được đón tiếp.' } },
      { ten: 'Tham gia hội đồng chấm, nghiệm thu', d: { kyHieu: 'GM-K', trichYeu: 'Tham gia Hội đồng [chấm đồ án, nghiệm thu đề tài]', kinhGui: '', noiNhan: '- Như trên;\n- Lưu: VT, K.',
        noiDung: 'Theo Quyết định số [số, ký hiệu] ngày [ngày] về việc thành lập Hội đồng [tên hội đồng], Khoa trân trọng kính mời: [Ông/Bà, học hàm, học vị, họ tên], [vai trò trong hội đồng]\nTới dự phiên họp của Hội đồng.\n- Thời gian: [giờ], ngày [ngày].\n- Địa điểm: phòng [số phòng], nhà [tên nhà], [địa chỉ].\n- Số đề tài: [số]; tài liệu và phiếu chấm gửi kèm giấy mời này.\nĐề nghị Ông/Bà gửi nhận xét bằng văn bản về Văn phòng Khoa trước ngày [ngày]. Liên hệ: [họ tên], điện thoại [số điện thoại].' } },
      { ten: 'Báo cáo chuyên đề cho sinh viên', d: { kyHieu: 'GM-K', trichYeu: 'Báo cáo chuyên đề "[tên chuyên đề]"', kinhGui: '', noiNhan: '- Như trên;\n- Lưu: VT, K.',
        noiDung: 'Để giúp sinh viên hiểu rõ hơn yêu cầu công việc thực tế, Khoa [tên khoa] trân trọng kính mời: [Ông/Bà, họ tên, chức vụ, doanh nghiệp]\nTới dự và trình bày chuyên đề "[tên chuyên đề]".\n- Thời gian: từ [giờ] đến [giờ], ngày [ngày]; trình bày khoảng 60 phút, trao đổi 30 phút.\n- Địa điểm: hội trường [tên hội trường], [địa chỉ].\n- Người nghe: khoảng [số] sinh viên năm [năm] ngành [tên ngành].\n- Thiết bị có sẵn: máy chiếu, âm thanh, mạng internet.\nKhoa mong nhận được tiêu đề chính thức và tóm tắt nội dung trước ngày [ngày] để giới thiệu đến sinh viên. Liên hệ: [họ tên], điện thoại [số điện thoại].' } },
      { ten: 'Họp phối hợp công việc', d: { kyHieu: 'GM-K', trichYeu: 'Họp bàn phối hợp [nội dung]', kinhGui: '', noiNhan: '- Như trên;\n- Lưu: VT, K.',
        noiDung: 'Khoa [tên khoa] trân trọng kính mời:\n- Đại diện lãnh đạo Phòng Đào tạo;\n- Đại diện lãnh đạo Phòng Quản lý thiết bị;\n- Trưởng các bộ môn trong Khoa.\nTới dự cuộc họp bàn việc [nội dung].\n- Thời gian: [giờ], ngày [ngày], dự kiến trong 60 phút.\n- Địa điểm: phòng họp [số phòng].\n- Tài liệu: [tên tài liệu], gửi kèm.\nĐề nghị đại biểu nghiên cứu trước tài liệu, chuẩn bị ý kiến và đến dự đúng giờ.' } }
    ],
    'QUYẾT ĐỊNH': [
      { ten: 'Thành lập hội đồng chấm đồ án', d: { kyHieu: 'QĐ-K', trichYeu: 'Về việc thành lập Hội đồng chấm đồ án tốt nghiệp', thamQuyen: 'TRƯỞNG KHOA [TÊN KHOA]', noiNhan: '- Như Điều 3;\n- Phòng Đào tạo;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ [văn bản quy định chức năng, nhiệm vụ, quyền hạn của Khoa];\nCăn cứ [quy chế đào tạo hiện hành của trường];\nTheo đề nghị của Trưởng bộ môn [tên bộ môn].\nQUYẾT ĐỊNH:\nĐiều 1. Thành lập Hội đồng chấm đồ án tốt nghiệp ngành [tên ngành], đợt [đợt] năm học 2026-2027, gồm các ông (bà) có tên trong danh sách kèm theo.\nĐiều 2. Hội đồng có nhiệm vụ tổ chức chấm đồ án theo đúng quy chế, hoàn thành trước ngày [ngày]. Hội đồng tự giải thể sau khi hoàn thành nhiệm vụ.\nĐiều 3. Quyết định này có hiệu lực kể từ ngày ký. Các bộ môn và các ông (bà) có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này.\nPHỤ LỤC: Danh sách Hội đồng chấm đồ án tốt nghiệp\n| TT | Học hàm, học vị, họ và tên | Đơn vị | Nhiệm vụ |\n| 1 | [Họ và tên] | [Đơn vị] | Chủ tịch |\n| 2 | [Họ và tên] | [Đơn vị] | Thư ký |\n| 3 | [Họ và tên] | [Đơn vị] | Ủy viên |\n| 4 | [Họ và tên] | [Đơn vị] | Ủy viên phản biện |\n| 5 | [Họ và tên] | [Đơn vị] | Ủy viên |' } },
      { ten: 'Giao đề tài, phân công hướng dẫn', d: { kyHieu: 'QĐ-K', trichYeu: 'Về việc giao đề tài và phân công giảng viên hướng dẫn đồ án tốt nghiệp', thamQuyen: 'TRƯỞNG KHOA [TÊN KHOA]', noiNhan: '- Như Điều 3;\n- Phòng Đào tạo;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ [văn bản quy định chức năng, nhiệm vụ, quyền hạn của Khoa];\nCăn cứ [quy chế đào tạo hiện hành của trường];\nXét đề nghị của Trưởng bộ môn [tên bộ môn].\nQUYẾT ĐỊNH:\nĐiều 1. Giao đề tài đồ án tốt nghiệp và phân công giảng viên hướng dẫn cho [số] sinh viên khóa [khóa] theo danh sách kèm theo.\nĐiều 2. Thời gian thực hiện từ ngày [ngày] đến ngày [ngày]. Giảng viên và sinh viên thực hiện quyền, trách nhiệm theo quy định về đồ án tốt nghiệp của trường.\nĐiều 3. Quyết định này có hiệu lực kể từ ngày ký. Trưởng các bộ môn, giảng viên hướng dẫn và sinh viên có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này.\nPHỤ LỤC: Danh sách đề tài và giảng viên hướng dẫn\n| TT | Sinh viên | Lớp | Tên đề tài | Giảng viên hướng dẫn |\n| 1 | [Họ và tên] | [Lớp] | [Tên đề tài] | [Họ và tên] |\n| 2 | [Họ và tên] | [Lớp] | [Tên đề tài] | [Họ và tên] |\n| 3 | [Họ và tên] | [Lớp] | [Tên đề tài] | [Họ và tên] |' } },
      { ten: 'Thành lập Ban Tổ chức hội thảo', d: { kyHieu: 'QĐ-K', trichYeu: 'Về việc thành lập Ban Tổ chức Hội thảo khoa học "[tên chủ đề]"', thamQuyen: 'TRƯỞNG KHOA [TÊN KHOA]', noiNhan: '- Như Điều 3;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ [văn bản quy định chức năng, nhiệm vụ, quyền hạn của Khoa];\nCăn cứ Kế hoạch số [số, ký hiệu] ngày [ngày] về việc tổ chức Hội thảo khoa học;\nTheo đề nghị của Văn phòng Khoa.\nQUYẾT ĐỊNH:\nĐiều 1. Thành lập Ban Tổ chức Hội thảo khoa học "[tên chủ đề]" gồm các ông (bà) sau:\n| TT | Họ và tên | Chức vụ, đơn vị | Nhiệm vụ |\n| 1 | [Họ và tên] | Trưởng khoa | Trưởng ban |\n| 2 | [Họ và tên] | Phó Trưởng khoa | Phó Trưởng ban, phụ trách nội dung |\n| 3 | [Họ và tên] | Văn phòng Khoa | Ủy viên, phụ trách hậu cần |\n| 4 | [Họ và tên] | Bộ môn [tên] | Ủy viên thư ký |\nĐiều 2. Ban Tổ chức có nhiệm vụ xây dựng chương trình, mời đại biểu, tổ chức hội thảo và báo cáo kết quả; tự giải thể sau khi hoàn thành nhiệm vụ.\nĐiều 3. Quyết định này có hiệu lực kể từ ngày ký. Các đơn vị liên quan và các ông (bà) có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này.' } },
      { ten: 'Thành lập tổ kiểm kê tài sản', d: { kyHieu: 'QĐ-K', trichYeu: 'Về việc thành lập Tổ kiểm kê thiết bị phòng thí nghiệm', thamQuyen: 'TRƯỞNG KHOA [TÊN KHOA]', noiNhan: '- Như Điều 3;\n- Phòng Quản lý thiết bị;\n- Lưu: VT, K.',
        noiDung: 'Căn cứ [văn bản quy định chức năng, nhiệm vụ, quyền hạn của Khoa];\nCăn cứ Kế hoạch kiểm kê tài sản năm 2026 của trường;\nXét đề nghị của Văn phòng Khoa.\nQUYẾT ĐỊNH:\nĐiều 1. Thành lập Tổ kiểm kê thiết bị các phòng thí nghiệm của Khoa gồm: [họ tên], Tổ trưởng; [họ tên], Tổ viên; [họ tên], Tổ viên kiêm thư ký.\nĐiều 2. Tổ kiểm kê có nhiệm vụ đối chiếu số lượng, đánh giá tình trạng thiết bị, lập biên bản và báo cáo kết quả trước ngày [ngày]. Tổ tự giải thể sau khi hoàn thành nhiệm vụ.\nĐiều 3. Quyết định này có hiệu lực kể từ ngày ký. Văn phòng Khoa, người quản lý các phòng thí nghiệm và các ông (bà) có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này.' } }
    ]
  };
  Object.keys(VB).forEach(l => VB[l].forEach(x => { x.d = Object.assign({ loai: l, thamQuyen: '', kinhGui: '', chucVu: TK, nguoiKy: HT }, x.d); }));
  const BB = [
    { ten: 'Họp bộ môn', d: { tenHop: 'Họp bộ môn tháng [tháng] năm [năm]', thoiGian: 'Bắt đầu lúc 14 giờ 00, ngày [ngày] tháng [tháng] năm [năm]', diaDiem: 'Phòng [số phòng]', chuTri: '[Họ tên], Trưởng bộ môn', thuKy: '[Họ tên], giảng viên', thanhPhan: 'Giảng viên bộ môn, có mặt [số]/[số] người', vang: '[Họ tên], lý do: [lý do]', noiNhan: '- Các thành viên dự họp;\n- Lưu: VT, Hồ sơ.', ketThuc: '16 giờ 00',
      noiDung: '1. Đánh giá công tác tháng [tháng]\n- Giảng dạy: thực hiện [số]/[số] giờ theo kế hoạch, còn [số] giờ dạy bù.\n- Nghiên cứu khoa học: [số] đề tài đúng tiến độ, [số] đề tài chậm.\n2. Thảo luận phân công thi cuối kỳ\n- [Họ tên]: đề nghị mỗi học phần có 02 đề và nộp trước 10 ngày.\n- [Họ tên]: đề nghị đổi lịch coi thi do trùng giờ dạy.\n3. Thông qua phân công\n| Học phần | Ra đề | Phản biện đề | Chấm thi | Hạn nộp |\n| [Học phần A] | [Họ tên] | [Họ tên] | [Họ tên] | [ngày] |\n| [Học phần B] | [Họ tên] | [Họ tên] | [Họ tên] | [ngày] |',
      ketLuan: '1. Thống nhất bảng phân công nêu trên; ai cần đổi phải báo Trưởng bộ môn trước ngày [ngày].\n2. Đề thi, đáp án nộp bản in có chữ ký và bản mềm đặt mật khẩu.\n3. Họp tháng sau vào ngày [ngày].' } },
    { ten: 'Rút kinh nghiệm giờ dạy (dự giờ)', d: { tenHop: 'Họp rút kinh nghiệm giờ giảng của giảng viên [họ tên]', thoiGian: 'Bắt đầu lúc [giờ], ngày [ngày] tháng [tháng] năm [năm]', diaDiem: 'Văn phòng Bộ môn', chuTri: '[Họ tên], Trưởng bộ môn', thuKy: '[Họ tên], giảng viên', thanhPhan: 'Người dạy và [số] giảng viên dự giờ', vang: '', noiNhan: '- Người dạy;\n- Lưu: Hồ sơ bộ môn.', ketThuc: '[giờ]',
      noiDung: '1. Thông tin giờ giảng: bài [tên bài], học phần [tên học phần], lớp [tên lớp], ngày [ngày], phòng [số phòng].\n2. Người dạy tự nhận xét: đạt mục tiêu [số]/[số]; phần [nội dung] còn thiếu thời gian.\n3. Ý kiến góp ý\n- Ưu điểm: mở bài gắn với tình huống thực tế; ví dụ tính toán rõ từng bước; lớp tham gia tích cực.\n- Cần điều chỉnh: slide [số] nhiều chữ; nên cho sinh viên tự làm 5 phút trước khi chữa bài.\n4. Kết quả chấm phiếu dự giờ: điểm trung bình [số]/[số], xếp loại [xếp loại].',
      ketLuan: '1. Giờ giảng đạt yêu cầu, xếp loại [xếp loại].\n2. Người dạy chỉnh sửa bài giảng theo góp ý, gửi lại bộ môn trước ngày [ngày].\n3. Đưa ví dụ [nội dung] vào kho học liệu dùng chung của bộ môn.' } },
    { ten: 'Nghiệm thu đề tài cấp cơ sở', d: { tenHop: 'Họp Hội đồng nghiệm thu đề tài "[tên đề tài]"', thoiGian: 'Bắt đầu lúc [giờ], ngày [ngày] tháng [tháng] năm [năm]', diaDiem: 'Phòng họp [số phòng]', chuTri: '[Họ tên], Chủ tịch Hội đồng', thuKy: '[Họ tên], Thư ký Hội đồng', thanhPhan: 'Hội đồng theo Quyết định số [số, ký hiệu], có mặt [số]/[số] thành viên; chủ nhiệm đề tài và nhóm thực hiện', vang: '', noiNhan: '- Phòng Quản lý khoa học;\n- Chủ nhiệm đề tài;\n- Lưu: VT, Hồ sơ.', ketThuc: '[giờ]',
      noiDung: '1. Thư ký công bố quyết định thành lập Hội đồng, thông qua chương trình.\n2. Chủ nhiệm đề tài báo cáo kết quả trong 20 phút.\n3. Hai ủy viên phản biện đọc nhận xét (có văn bản kèm theo).\n4. Hội đồng đặt câu hỏi, chủ nhiệm đề tài trả lời\n- [Họ tên]: [câu hỏi]. Trả lời: [tóm tắt].\n- [Họ tên]: [câu hỏi]. Trả lời: [tóm tắt].\n5. Kết quả bỏ phiếu\n| Nội dung | Kết quả |\n| Số phiếu phát ra, thu về | [số]/[số] |\n| Số phiếu hợp lệ | [số] |\n| Điểm trung bình | [số] |\n| Xếp loại | [xếp loại] |',
      ketLuan: '1. Đề tài hoàn thành các nội dung theo thuyết minh, đạt loại [xếp loại].\n2. Chủ nhiệm đề tài chỉnh sửa: [nội dung cần sửa], nộp lại trước ngày [ngày].\n3. Đề nghị cho áp dụng sản phẩm tại [đơn vị].' } },
    { ten: 'Họp Ban Tổ chức sự kiện', d: { tenHop: 'Họp Ban Tổ chức [tên sự kiện]', thoiGian: 'Bắt đầu lúc [giờ], ngày [ngày] tháng [tháng] năm [năm]', diaDiem: 'Phòng họp [số phòng]', chuTri: '[Họ tên], Trưởng Ban Tổ chức', thuKy: '[Họ tên]', thanhPhan: 'Trưởng các tiểu ban, có mặt [số]/[số] người', vang: '', noiNhan: '- Thành viên Ban Tổ chức;\n- Lưu: Hồ sơ.', ketThuc: '[giờ]',
      noiDung: '1. Các tiểu ban báo cáo tiến độ\n| Tiểu ban | Đã xong | Còn lại | Khó khăn |\n| Nội dung | [việc] | [việc] | [khó khăn] |\n| Hậu cần | [việc] | [việc] | [khó khăn] |\n| Truyền thông | [việc] | [việc] | [khó khăn] |\n2. Thảo luận phương án dự phòng khi mưa, mất điện, vắng báo cáo viên.',
      ketLuan: '1. Chốt chương trình bản ngày [ngày], không thay đổi thứ tự báo cáo.\n2. Tiểu ban Hậu cần kiểm tra âm thanh, máy chiếu lúc [giờ], ngày [ngày].\n3. Tổng duyệt lúc [giờ], ngày [ngày], toàn bộ thành viên có mặt.' } }
  ];
  root.VB = VB; root.BB = BB;
})(typeof module !== 'undefined' ? module.exports : (window._TH = window._TH || {}));
/* Biểu mẫu, tình huống mẫu cho phần 2. Tên người, số liệu là ví dụ; chỗ trong [ngoặc vuông] cần thay. */
(function (root) {
  const DV = { coQuan: 'TÊN TRƯỜNG', donVi: 'TÊN KHOA', diaDanh: '[Địa danh]' }, DVN = [['coQuan', 'Tên trường', 'text', ''], ['donVi', 'Tên khoa, đơn vị', 'text', '']], NG = [['diaDanh', 'Địa danh', 'text', 'Ví dụ: Hà Nội.'], ['ngay', 'Ngày lập', 'date', 'Để trống thì lấy hôm nay.']];
  const DS = Array.from({ length: 18 }, (_, i) => 'SV' + String(i + 1).padStart(3, '0') + '\t' + ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Minh Châu', 'Phạm Quốc Dũng', 'Hoàng Thu Hà', 'Vũ Đức Huy', 'Đặng Ngọc Lan', 'Bùi Văn Long', 'Đỗ Thị Mai', 'Ngô Quang Nam', 'Phan Thị Oanh', 'Trịnh Văn Phúc', 'Dương Minh Quân', 'Lý Thị Sen', 'Hồ Văn Tâm', 'Mai Thị Thảo', 'Cao Văn Tùng', 'Lương Thị Yến'][i]).join('\n');
  const DANHGIA = '| Tiêu chí | Tỷ lệ |\n| Chuẩn bị bài, trả lời câu hỏi đầu giờ | 20% |\n| Thao tác đúng quy trình, an toàn | 30% |\n| Kết quả đo và xử lý số liệu | 30% |\n| Báo cáo và trả lời câu hỏi | 20% |';
  const BANG = 'Bảng: mỗi dòng một hàng, các ô cách nhau bằng dấu |.';
  const F = {
    phieuTN: { ten: 'Hướng dẫn thí nghiệm, thực hành', mota: 'Phiếu hướng dẫn đủ mục tiêu, thiết bị, các bước, bảng số liệu; kèm mẫu báo cáo để sinh viên điền.', app: 'word', nhom: 'thi-nghiem', id: 'huong-dan-thi-nghiem', file: 'Huong-dan-thi-nghiem.docx', f: [...DVN,
      ['soBai', 'Bài số', 'text', ''], ['tenBai', 'Tên bài', 'text', ''], ['hocPhan', 'Học phần', 'text', ''], ['thoiLuong', 'Thời lượng', 'text', 'Ví dụ: 5 tiết.'], ['nhom', 'Số sinh viên mỗi nhóm', 'text', ''],
      ['mucTieu', 'Mục tiêu', 'area', 'Mỗi mục tiêu một dòng, bắt đầu bằng dấu -.'], ['coSo', 'Cơ sở lý thuyết', 'area', 'Dòng bắt đầu bằng dấu = là công thức, in giữa trang. Viết R_b để có chỉ số dưới, 10^{-3} để có số mũ.'], ['thietBi', 'Thiết bị, dụng cụ', 'area', BANG], ['soDo', 'Khung chừa chỗ cho sơ đồ', 'select', '', [['co', 'Có'], ['khong', 'Không']]],
      ['buoc', 'Các bước thực hiện', 'area lg', 'Mỗi bước một dòng.'], ['anToan', 'An toàn và lưu ý', 'area', ''], ['cauHoi', 'Câu hỏi chuẩn bị, mở rộng', 'area', 'Mỗi câu một dòng. Các câu này in lại ở phần báo cáo để sinh viên trả lời.'], ['danhGia', 'Đánh giá', 'area', BANG],
      ['kemBC', 'Kèm mẫu báo cáo cho sinh viên', 'select', '', [['co', 'Có'], ['khong', 'Không']]], ['bangSL', 'Tiêu đề bảng số liệu trong báo cáo', 'area', 'Ví dụ: | Lần đo | U (V) | I (mA) |'], ['soDongSL', 'Số dòng trống của bảng số liệu', 'number', '']] },
    phieuThietBi: { ten: 'Phiếu mượn, sự cố, bàn giao thiết bị', mota: 'Phiếu mượn trả, biên bản sự cố hỏng thiết bị, biên bản bàn giao thiết bị phòng thí nghiệm.', app: 'word', nhom: 'thi-nghiem', id: 'phieu-thiet-bi', file: 'Phieu-muon-thiet-bi.docx', f: [...DVN, ...NG,
      ['loai', 'Loại phiếu', 'select', '', [['muon', 'Phiếu mượn, trả thiết bị'], ['suco', 'Biên bản sự cố, hỏng thiết bị'], ['bangiao', 'Biên bản bàn giao thiết bị']]], ['phong', 'Phòng thí nghiệm, địa điểm', 'text', ''], ['thoiGian', 'Thời gian', 'text', ''], ['benNhan', 'Người mượn, người sử dụng, bên nhận', 'text', ''], ['benGiao', 'Người quản lý, bên giao', 'text', ''], ['mucDich', 'Mục đích', 'text', ''], ['hanTra', 'Hạn trả (phiếu mượn)', 'text', ''],
      ['dsTB', 'Danh mục thiết bị', 'area', 'Mỗi dòng: tên thiết bị, ký hiệu | số lượng | tình trạng.'], ['noiDung', 'Diễn biến sự cố hoặc kết quả kiểm tra', 'area', 'Phiếu mượn thì bỏ trống.'], ['nguyenNhan', 'Nguyên nhân ban đầu (sự cố)', 'area', ''], ['camKet', 'Cam kết, trách nhiệm, hướng xử lý', 'area', ''], ['chucVu', 'Chức vụ người duyệt', 'text', ''], ['nguoiKy', 'Họ tên người duyệt', 'text', '']] },
    noiQuy: { ten: 'Nội quy phòng thí nghiệm, phòng máy', mota: 'Chữ to, một trang A4 để in dán ở cửa phòng.', app: 'word', nhom: 'thi-nghiem', id: 'noi-quy', file: 'Noi-quy-phong-thi-nghiem.docx', f: [...DVN, ['tieuDe', 'Tiêu đề', 'text', ''], ['phong', 'Tên phòng', 'text', ''], ['dieu', 'Các điều', 'area lg', 'Mỗi điều một dòng, tự đánh số. Dòng bắt đầu bằng dấu - là ý nhỏ. Từ 8 đến 10 điều thì vừa một trang.'], ['lienHe', 'Dòng liên hệ khi có sự cố', 'text', ''], ...NG, ['chucVu', 'Chức vụ người ký', 'text', ''], ['nguoiKy', 'Họ tên người ký', 'text', '']] },
    soThietBi: { ten: 'Sổ quản lý thiết bị', mota: 'Danh mục, mượn trả, tự báo thiết bị quá hạn hiệu chuẩn và lượt mượn chưa trả.', app: 'excel', nhom: 'thi-nghiem', id: 'so-thiet-bi', file: 'So-quan-ly-thiet-bi.xlsx', f: [['donVi', 'Tên khoa', 'text', ''], ['phong', 'Phòng thí nghiệm', 'text', ''], ['quanLy', 'Người quản lý', 'text', ''], ['dsTB', 'Danh mục thiết bị', 'area lg', 'Mỗi dòng: mã | tên | ký hiệu, số máy | năm sử dụng | số lượng | dùng tốt | vị trí | ngày hiệu chuẩn (dd/mm/yyyy) | chu kỳ (tháng). Thiếu mục nào thì để trống mục đó.'], ['muon', 'Các lượt mượn', 'area', 'Mỗi dòng: ngày mượn | mã thiết bị | số lượng | người mượn | lớp, đơn vị | hạn trả | ngày trả. Để trống thì ghi trong Excel.'], ['soDong', 'Số dòng tối thiểu', 'number', '']] },
    xuLySoLieu: { ten: 'Xử lý số liệu đo', mota: 'Hồi quy tuyến tính có đồ thị và phương trình; trung bình, độ lệch chuẩn, sai số của phép đo lặp.', app: 'excel', nhom: 'thi-nghiem', id: 'xu-ly-so-lieu', file: 'Xu-ly-so-lieu-do.xlsx', f: [['tenBai', 'Tên bài đo', 'text', ''], ['tenX', 'Đại lượng trục ngang, đơn vị', 'text', ''], ['tenY', 'Đại lượng trục đứng, đơn vị', 'text', ''], ['xy', 'Số liệu x, y', 'area lg', 'Mỗi dòng: x | y. Chép hai cột từ Excel dán vào cũng được.'], ['lap', 'Số liệu đo lặp', 'area', 'Mỗi dòng: tên điểm đo | lần 1 | lần 2 | lần 3 ...'], ['soLan', 'Số lần đo tối thiểu', 'number', '']] },
    chiaNhom: { ten: 'Chia nhóm thực hành, lịch xoay vòng', mota: 'Chia lớp thành nhóm, xếp lịch xoay bài để mỗi buổi các nhóm dùng thiết bị khác nhau, kèm bảng điểm thực hành.', app: 'excel', nhom: 'thi-nghiem', id: 'chia-nhom', file: 'Chia-nhom-thuc-hanh.xlsx', f: [['hocPhan', 'Học phần', 'text', ''], ['lop', 'Lớp', 'text', ''], ['gv', 'Giảng viên', 'text', ''], ['soNhom', 'Số nhóm', 'number', 'Tối đa 30.'], ['cach', 'Cách chia', 'select', '', [['xen', 'Xen kẽ theo danh sách'], ['lientiep', 'Liên tiếp theo danh sách']]], ['bai', 'Các bài thực hành', 'area', 'Mỗi bài một dòng.'], ['batDau', 'Ngày buổi đầu', 'date', 'Bỏ trống nếu chưa có.'], ['cachNgay', 'Số ngày giữa hai buổi', 'number', ''], ['danhSach', 'Danh sách sinh viên', 'area lg', 'Mỗi dòng: mã SV, dấu Tab hoặc dấu phẩy, rồi họ tên.']] },
    quyDuongTruyen: { ten: 'Tính quỹ đường truyền', mota: 'Tuyến cáp quang và tuyến vô tuyến: suy hao, công suất thu, độ dự trữ, tự kết luận đạt hay không.', app: 'excel', nhom: 'thi-nghiem', id: 'quy-duong-truyen', file: 'Quy-duong-truyen.xlsx', f: [['ten', 'Tên tuyến', 'text', ''], ['ptx', 'Quang: công suất phát (dBm)', 'text', ''], ['srx', 'Quang: độ nhạy thu (dBm)', 'text', ''], ['qt', 'Quang: mức quá tải (dBm)', 'text', ''], ['b', 'Quang: tốc độ (Gbit/s)', 'text', ''], ['l', 'Quang: chiều dài (km)', 'text', ''], ['a', 'Quang: suy hao sợi (dB/km)', 'text', ''], ['f', 'Vô tuyến: tần số (MHz)', 'text', ''], ['dk', 'Vô tuyến: cự ly (km)', 'text', ''], ['pt', 'Vô tuyến: công suất phát (dBm)', 'text', ''], ['gt', 'Vô tuyến: độ lợi anten phát (dBi)', 'text', ''], ['gr', 'Vô tuyến: độ lợi anten thu (dBi)', 'text', ''], ['sr', 'Vô tuyến: độ nhạy thu (dBm)', 'text', ''], ['fm', 'Vô tuyến: dự trữ pha đinh yêu cầu (dB)', 'text', '']] },
    chiaIP: { ten: 'Chia mạng con IPv4', mota: 'Nhập mạng gốc và số máy từng phòng, tự chia mạng con không chồng nhau (VLSM), kèm bảng tra tiền tố.', app: 'excel', nhom: 'thi-nghiem', id: 'chia-ip', file: 'Ke-hoach-chia-IP.xlsx', f: [['ten', 'Tên mạng', 'text', ''], ['mang', 'Mạng gốc', 'text', 'Ví dụ: 192.168.10.0/24.'], ['nhuCau', 'Nhu cầu', 'area lg', 'Mỗi dòng: tên mạng con | số máy cần. Mạng lớn được cấp trước.']] },

    giaoAn: { ten: 'Kế hoạch bài giảng (giáo án)', mota: 'Mục tiêu, tiến trình theo phút, hoạt động của giảng viên và sinh viên, câu hỏi củng cố.', app: 'word', nhom: 'giang-day', id: 'giao-an', file: 'Ke-hoach-bai-giang.docx', f: [...DVN, ...NG, ['tenBai', 'Tên bài', 'text', ''], ['hocPhan', 'Học phần', 'text', ''], ['lop', 'Lớp, số sinh viên', 'text', ''], ['thoiGian', 'Thời gian, địa điểm', 'text', ''], ['loaiGio', 'Loại giờ, số tiết', 'text', ''], ['clo', 'Chuẩn đầu ra đáp ứng', 'text', ''], ['gv', 'Giảng viên', 'text', ''], ['mucTieu', 'Mục tiêu bài học', 'area', ''], ['chuanBi', 'Chuẩn bị', 'area', ''], ['tienTrinh', 'Tiến trình lên lớp', 'area lg', 'Mỗi dòng: số phút | nội dung | giảng viên làm gì | sinh viên làm gì | phương tiện. Tổng số phút tự cộng.'], ['cungCo', 'Củng cố, kiểm tra nhanh', 'area', ''], ['veNha', 'Giao việc về nhà, tài liệu', 'area', ''], ['rutKN', 'Rút kinh nghiệm', 'area', 'Để trống thì in dòng kẻ để ghi sau giờ dạy.']] },
    duGio: { ten: 'Phiếu dự giờ', mota: 'Bảng tiêu chí theo nhóm, năm mức, phần ưu điểm và góp ý.', app: 'word', nhom: 'giang-day', id: 'phieu-du-gio', file: 'Phieu-du-gio.docx', f: [...DVN, ...NG, ['gv', 'Giảng viên được dự giờ', 'text', ''], ['tenBai', 'Học phần, bài giảng', 'text', ''], ['lop', 'Lớp, phòng, thời gian', 'text', ''], ['nguoiDu', 'Người dự giờ', 'text', ''], ['tieuChi', 'Tiêu chí', 'area lg', 'Mỗi dòng một tiêu chí. Dòng bắt đầu bằng # là tên nhóm. Muốn đánh dấu sẵn thì viết thêm | 4 ở cuối dòng.'], ['xepLoai', 'Quy ước xếp loại', 'text', 'Sửa theo quy định của trường.'], ['uuDiem', 'Ưu điểm', 'area', ''], ['gopY', 'Góp ý', 'area', '']] },
    khaoSat: { ten: 'Phiếu khảo sát ý kiến', mota: 'Khảo sát học phần, hội thảo, thực tập: thang năm mức và câu hỏi mở.', app: 'word', nhom: 'giang-day', id: 'phieu-khao-sat', file: 'Phieu-khao-sat.docx', f: [...DVN, ['tieuDe', 'Tên phiếu', 'text', ''], ['phu', 'Dòng phụ', 'text', ''], ['loiMo', 'Lời mở đầu', 'area', ''], ['thongTin', 'Thông tin chung cần điền', 'area', 'Mỗi dòng một mục. Bỏ trống nếu khảo sát ẩn danh.'], ['muc', 'Các mức trả lời', 'area', 'Mỗi mức một dòng.'], ['cauHoi', 'Câu hỏi theo mức', 'area lg', 'Mỗi câu một dòng. Dòng bắt đầu bằng # là tên nhóm.'], ['cauMo', 'Câu hỏi mở', 'area', ''], ['loiKet', 'Lời kết', 'text', '']] },
    khaoSatXL: { ten: 'Tổng hợp phiếu khảo sát', mota: 'Nhập số 1 đến 5, tự ra điểm trung bình và tỷ lệ hài lòng từng câu.', app: 'excel', nhom: 'giang-day', id: 'tong-hop-khao-sat', file: 'Tong-hop-khao-sat.xlsx', f: [['tieuDe', 'Tên khảo sát', 'text', ''], ['soPhieu', 'Số phiếu', 'number', 'Tối đa 500.'], ['cauHoi', 'Câu hỏi', 'area lg', 'Chép đúng các câu trong phiếu khảo sát. Dòng bắt đầu bằng # được bỏ qua.'], ['traLoi', 'Kết quả từng phiếu', 'area lg', 'Mỗi dòng một phiếu, gồm các số từ 1 đến 5 theo thứ tự câu, ví dụ 5445443545. Dán thẳng nhiều cột từ Excel cũng được. Để trống thì nhập trong Excel.']] },
    bangDiemNhieu: { ten: 'Bảng điểm nhiều thành phần', mota: 'Tự đặt số thành phần và trọng số: chuyên cần, thực hành, bài tập lớn, giữa kỳ, cuối kỳ.', app: 'excel', nhom: 'diem-lop', id: 'bang-diem-nhieu', file: 'Bang-diem-nhieu-thanh-phan.xlsx', f: [['hocPhan', 'Học phần', 'text', ''], ['lop', 'Lớp', 'text', ''], ['hocKy', 'Học kỳ', 'text', ''], ['gv', 'Giảng viên', 'text', ''], ['thanhPhan', 'Thành phần và trọng số', 'area', 'Mỗi dòng: tên thành phần | trọng số (%). Dòng cuối là thi cuối kỳ. Tối đa 10 thành phần.'], ['diemDat', 'Điểm đạt từ', 'number', 'Thường là 4.'], ['danhSach', 'Danh sách sinh viên', 'area lg', 'Mỗi dòng: mã SV, dấu Tab hoặc dấu phẩy, rồi họ tên. Có thể chép kèm các cột điểm theo đúng thứ tự thành phần ở trên.'], ['soDong', 'Số dòng tối thiểu', 'number', '']] },

    khungBC: { ten: 'Khung báo cáo, đồ án, giáo trình', mota: 'Bìa, mục lục tự động, danh mục hình và bảng, chương mục dùng đúng kiểu Heading, số trang tách phần đầu.', app: 'word', nhom: 'do-an', id: 'khung-bao-cao', file: 'Khung-do-an.docx', f: [...DVN, ['loai', 'Loại tài liệu (chữ to ở bìa)', 'text', 'Ví dụ: ĐỒ ÁN TỐT NGHIỆP, BÁO CÁO BÀI TẬP LỚN, GIÁO TRÌNH.'], ['ten', 'Tên đề tài, tên sách', 'text', ''], ['hocPhan', 'Học phần', 'text', 'Bỏ trống nếu không cần.'], ['thongTin', 'Thông tin ở bìa', 'area', 'Mỗi dòng: nhãn: nội dung.'], ['diaDanh', 'Địa danh', 'text', ''], ['nam', 'Năm', 'text', ''], ['loiCamOn', 'Lời cảm ơn, lời nói đầu', 'area', 'Bỏ trống nếu không cần.'], ['vietTat', 'Từ viết tắt', 'area', 'Mỗi dòng: viết tắt | nghĩa.'], ['deCuong', 'Đề cương và nội dung', 'area lg', '# là chương, ## là mục, ### là mục nhỏ. [hình] Tên hình và [bảng] Tên bảng tự đánh số theo chương. Dòng bắt đầu bằng = là công thức. Chữ thường là đoạn văn.'], ['taiLieu', 'Tài liệu tham khảo', 'area', 'Mỗi tài liệu một dòng, tự đánh số.']] },
    bbBaoVe: { ten: 'Biên bản bảo vệ đồ án', mota: 'Thành viên hội đồng, câu hỏi và trả lời, tự tính điểm tổng kết theo tỷ lệ.', app: 'word', nhom: 'do-an', id: 'bien-ban-bao-ve', file: 'Bien-ban-bao-ve-do-an.docx', f: [...DVN, ...NG, ['loai', 'Loại', 'text', 'Ví dụ: ĐỒ ÁN TỐT NGHIỆP, KHÓA LUẬN.'], ['hoiDong', 'Hội đồng số, quyết định', 'text', ''], ['sv', 'Sinh viên', 'text', ''], ['lop', 'Mã sinh viên, lớp', 'text', ''], ['deTai', 'Tên đề tài', 'text', ''], ['gvhd', 'Giảng viên hướng dẫn', 'text', ''], ['thoiGian', 'Thời gian, địa điểm', 'text', ''], ['thanhVien', 'Thành viên Hội đồng', 'area', 'Mỗi dòng: họ tên | nhiệm vụ | điểm. Chưa có điểm thì để trống.'], ['tomTat', 'Tóm tắt nội dung trình bày', 'area', ''], ['hoiDap', 'Câu hỏi và trả lời', 'area', ''], ['nhanXet', 'Nhận xét, yêu cầu chỉnh sửa', 'area', ''], ['diemHD', 'Điểm người hướng dẫn', 'text', ''], ['diemPB', 'Điểm người phản biện', 'text', ''], ['tlHD', 'Tỷ lệ điểm hướng dẫn (%)', 'number', 'Theo quy chế của trường.'], ['tlPB', 'Tỷ lệ điểm phản biện (%)', 'number', ''], ['tlHoiDong', 'Tỷ lệ điểm Hội đồng (%)', 'number', ''], ['ketLuan', 'Kết luận', 'text', ''], ['thuKy', 'Thư ký', 'text', ''], ['chuTich', 'Chủ tịch', 'text', '']] },
    gantt: { ten: 'Kế hoạch có sơ đồ Gantt', mota: 'Sửa ngày bắt đầu, số ngày, phần trăm thì thanh tiến độ tự chạy lại.', app: 'excel', nhom: 'do-an', id: 'so-do-gantt', file: 'Ke-hoach-Gantt.xlsx', f: [['ten', 'Tên kế hoạch', 'text', ''], ['congViec', 'Công việc', 'area lg', 'Mỗi dòng: công việc | phụ trách | ngày bắt đầu (dd/mm/yyyy) | số ngày | % đã xong. Bỏ trống ngày thì nối tiếp việc ở trên.']] },
    lyLich: { ten: 'Lý lịch khoa học', mota: 'Đào tạo, công tác, đề tài, công bố, giảng dạy. Mẫu chung, đối chiếu mẫu của nơi nhận.', app: 'word', nhom: 'do-an', id: 'ly-lich-khoa-hoc', file: 'Ly-lich-khoa-hoc.docx', f: [...DVN, ...NG, ['hoTen', 'Họ và tên', 'text', ''], ['ngaySinh', 'Ngày sinh', 'text', ''], ['hocVi', 'Học hàm, học vị, năm nhận', 'text', ''], ['chucVuHN', 'Chức danh, chức vụ', 'text', ''], ['donViCT', 'Đơn vị công tác', 'text', ''], ['lienLac', 'Điện thoại, thư điện tử', 'text', ''], ['huong', 'Hướng nghiên cứu', 'text', ''], ['daoTao', 'Quá trình đào tạo', 'area', 'Thời gian | bậc, chuyên ngành | cơ sở đào tạo.'], ['congTac', 'Quá trình công tác', 'area', 'Thời gian | công việc | cơ quan.'], ['deTai', 'Đề tài tham gia', 'area', 'Thời gian | tên, cấp quản lý | vai trò | kết quả.'], ['congBo', 'Công trình công bố', 'area', 'Mỗi công trình một dòng.'], ['giangDay', 'Giảng dạy, hướng dẫn', 'area', 'Năm học | nội dung | số lượng.'], ['khac', 'Ngoại ngữ, tin học, khen thưởng', 'area', '']] },

    donTu: { ten: 'Đơn từ cá nhân', mota: 'Nghỉ phép, đổi lịch giảng, đi học, xác nhận công tác, mượn phòng, gia hạn đề tài, phúc khảo.', app: 'word', nhom: 'ca-nhan', id: 'don-tu', file: 'Don-xin-nghi-phep.docx', f: [['tenDon', 'Tên đơn', 'text', ''], ['veViec', 'Dòng "Về việc"', 'text', 'Bỏ trống nếu tên đơn đã rõ.'], ['kinhGui', 'Kính gửi', 'area', 'Mỗi nơi một dòng.'], ['hoTen', 'Họ và tên', 'text', ''], ['chucVuDV', 'Chức vụ, đơn vị', 'text', ''], ['lienLac', 'Điện thoại, thư điện tử', 'text', ''], ['noiDung', 'Nội dung', 'area lg', 'Mỗi đoạn một dòng. Bảng thì mỗi dòng một hàng, cách nhau bằng dấu |.'], ['yKien', 'Nơi cho ý kiến, xác nhận', 'area', 'Ví dụ: Ý kiến của Trưởng Bộ môn. Bỏ trống nếu không cần.'], ...NG] },
    xepLoaiVC: { ten: 'Phiếu xếp loại viên chức', mota: 'Bố cục theo Phụ lục II Nghị định 233/2026/NĐ-CP: 30 điểm tiêu chí chung, 70 điểm nhiệm vụ. Quy chế của trường có thể quy định chi tiết hơn.', app: 'word', nhom: 'ca-nhan', id: 'xep-loai-vien-chuc', file: 'Phieu-xep-loai-vien-chuc.docx', f: [...DVN, ...NG, ['nam', 'Năm', 'text', ''], ['hoTen', 'Họ và tên', 'text', ''], ['chucVuDV', 'Chức vụ, chức danh nghề nghiệp', 'text', ''], ['donViCT', 'Đơn vị công tác', 'text', ''], ['diemChung', 'Điểm tiêu chí chung (tối đa 30)', 'text', ''], ['diemNV', 'Điểm kết quả nhiệm vụ (tối đa 70)', 'text', ''], ['uuDiem', 'Ưu điểm', 'area', ''], ['hanChe', 'Hạn chế', 'area', ''], ['tuXL', 'Tự xếp loại', 'select', 'Từ 90 điểm: xuất sắc; từ 70: tốt; từ 50: hoàn thành; dưới 50: không hoàn thành. Còn có điều kiện khác, xem Nghị định.', [['', 'Chưa chọn'], 'Hoàn thành xuất sắc nhiệm vụ', 'Hoàn thành tốt nhiệm vụ', 'Hoàn thành nhiệm vụ', 'Không hoàn thành nhiệm vụ'].map(x => Array.isArray(x) ? x : [x, x])]] },
    thanhToan: { ten: 'Đề nghị thanh toán, tạm ứng', mota: 'Bảng khoản chi tự cộng, tự đọc số tiền bằng chữ. Mẫu chung, đối chiếu mẫu của phòng tài chính.', app: 'word', nhom: 'ca-nhan', id: 'de-nghi-thanh-toan', file: 'De-nghi-thanh-toan.docx', f: [...DVN, ...NG, ['loai', 'Loại giấy', 'select', '', [['thanhtoan', 'Đề nghị thanh toán'], ['tamung', 'Đề nghị tạm ứng']]], ['kinhGui', 'Kính gửi', 'text', ''], ['hoTen', 'Người đề nghị', 'text', ''], ['boPhan', 'Bộ phận', 'text', ''], ['lyDo', 'Nội dung, lý do', 'text', ''], ['khoan', 'Các khoản', 'area', 'Mỗi dòng: nội dung | đơn vị tính | số lượng | đơn giá.'], ['chungTu', 'Chứng từ kèm theo (thanh toán)', 'text', ''], ['hanTT', 'Thời hạn thanh toán (tạm ứng)', 'text', ''], ['nhanTien', 'Hình thức nhận tiền', 'text', '']] }
  };
  const GV = '[Họ và tên giảng viên]', TN = { ...DV, hocPhan: '[Tên học phần]', thoiLuong: '5 tiết', nhom: '3 sinh viên', soDo: 'co', kemBC: 'co', danhGia: DANHGIA };
  const S = {
    phieuTN: [
      { ten: 'Đo suy hao tuyến cáp quang', d: { ...TN, soBai: '1', tenBai: 'Đo suy hao tuyến cáp quang', hocPhan: 'Hệ thống thông tin quang',
        mucTieu: '- Đo được suy hao tổng của tuyến bằng nguồn quang và máy đo công suất.\n- Đọc được vết OTDR: vị trí mối hàn, đầu nối, điểm cuối và hệ số suy hao.\n- So sánh kết quả hai phương pháp và giải thích sai lệch.',
        coSo: 'Suy hao của tuyến là hiệu giữa mức công suất đưa vào và mức công suất nhận được, tính bằng dB khi hai mức đo bằng dBm:\n= A = P_{phát} − P_{thu} (dB)\nHệ số suy hao trung bình của sợi có chiều dài L:\n= α = A / L (dB/km)\nOTDR phát xung ánh sáng vào sợi, thu phần tán xạ ngược và phản xạ theo thời gian. Độ dốc của vết cho hệ số suy hao; bậc tụt là mối hàn hoặc chỗ uốn; đỉnh nhọn là đầu nối.',
        thietBi: '| TT | Thiết bị | Số lượng |\n| 1 | Nguồn quang 1310/1550 nm | 1 |\n| 2 | Máy đo công suất quang | 1 |\n| 3 | OTDR và cuộn sợi đệm | 1 |\n| 4 | Cuộn sợi đơn mode [chiều dài] km | 1 |\n| 5 | Dây nhảy quang, bộ vệ sinh đầu nối | 1 bộ |',
        buoc: 'Bước 1. Vệ sinh tất cả đầu nối, kiểm tra loại đầu (UPC hay APC) trước khi cắm.\nBước 2. Đo mức chuẩn: nối nguồn quang với máy đo bằng dây nhảy, chọn 1310 nm, đợi nguồn ổn định rồi ghi P_phát.\nBước 3. Chèn cuộn sợi vào giữa nguồn và máy đo, ghi P_thu. Tháo ra cắm lại, đo 5 lần.\nBước 4. Lặp lại bước 2 và bước 3 ở 1550 nm.\nBước 5. Đo bằng OTDR: đặt bước sóng, dải đo, độ rộng xung, chiết suất nhóm; dùng cuộn sợi đệm để thấy đầu nối thứ nhất.\nBước 6. Đặt hai con trỏ trên đoạn vết thẳng, đọc hệ số suy hao; lưu ảnh vết đo.',
        anToan: '- Không nhìn thẳng vào đầu sợi, đầu nối khi nguồn đang phát; ánh sáng 1310 và 1550 nm không nhìn thấy được.\n- Tắt nguồn quang trước khi tháo đầu nối.\n- Không uốn sợi với bán kính nhỏ hơn 30 mm. Không để máy đo công suất nối với đầu ra của OTDR.',
        cauHoi: 'Câu 1. Vì sao suy hao ở 1550 nm thường nhỏ hơn ở 1310 nm?\nCâu 2. Vùng chết của OTDR là gì, phụ thuộc vào độ rộng xung như thế nào?\nCâu 3. Vì sao cần đo OTDR từ cả hai đầu khi tính suy hao mối hàn?', bangSL: '| Lần đo | P phát 1310 (dBm) | P thu 1310 (dBm) | P phát 1550 (dBm) | P thu 1550 (dBm) |', soDongSL: '5' } },
      { ten: 'Đáp ứng tần số của mạch lọc RC', d: { ...TN, soBai: '2', tenBai: 'Đáp ứng tần số của mạch lọc thông thấp RC', hocPhan: 'Điện tử tương tự',
        mucTieu: '- Lắp đúng mạch lọc RC bậc một và đo được biên độ, độ lệch pha bằng máy hiện sóng.\n- Vẽ được đồ thị đáp ứng biên độ theo thang logarit và xác định tần số cắt.\n- So sánh tần số cắt đo được với giá trị tính toán.',
        coSo: 'Hàm truyền của mạch lọc thông thấp RC:\n= |H(f)| = 1 / √(1 + (f/f_c)^2)\nTần số cắt, tại đó biên độ ra còn khoảng 0,707 lần biên độ vào (giảm 3 dB):\n= f_c = 1 / (2πRC)\nVới R = 1,6 kΩ và C = 100 nF, tần số cắt tính được khoảng 995 Hz.',
        thietBi: '| TT | Thiết bị, linh kiện | Số lượng |\n| 1 | Máy phát hàm | 1 |\n| 2 | Máy hiện sóng hai kênh | 1 |\n| 3 | Đồng hồ vạn năng | 1 |\n| 4 | Điện trở 1,6 kΩ, tụ 100 nF | 1 bộ |\n| 5 | Bo cắm, dây nối, que đo | 1 bộ |',
        buoc: 'Bước 1. Đo giá trị thật của R và C, ghi vào báo cáo.\nBước 2. Lắp mạch, nối kênh 1 vào đầu vào, kênh 2 vào đầu ra, nối chung điểm đất.\nBước 3. Đặt máy phát hàm: sóng sin, biên độ 2 Vpp, tần số 100 Hz.\nBước 4. Đo U_vào, U_ra (Vpp) ở các tần số 100, 200, 500, 800, 1000, 1500, 2000, 5000, 10000 Hz. Giữ U_vào không đổi.\nBước 5. Tìm tần số tại đó U_ra = 0,707 U_vào.\nBước 6. Tính 20lg(U_ra/U_vào) và vẽ đồ thị theo thang logarit của tần số.',
        anToan: '- Kiểm tra lại mạch trước khi bật nguồn.\n- Nối đất que đo đúng một điểm, tránh ngắn mạch đầu ra máy phát.',
        cauHoi: 'Câu 1. Độ dốc của đồ thị ở vùng tần số cao là bao nhiêu dB mỗi decade?\nCâu 2. Trở kháng vào của máy hiện sóng ảnh hưởng thế nào đến kết quả?\nCâu 3. Đổi chỗ R và C thì mạch trở thành bộ lọc gì?', bangSL: '| f (Hz) | U vào (Vpp) | U ra (Vpp) | U ra / U vào | 20lg(U ra/U vào) (dB) |', soDongSL: '9' } },
      { ten: 'Cấu hình VLAN và định tuyến liên VLAN', d: { ...TN, soBai: '3', tenBai: 'Cấu hình VLAN và định tuyến liên VLAN', hocPhan: 'Mạng máy tính',
        mucTieu: '- Tạo được VLAN, gán cổng truy nhập và đường trung kế trên thiết bị chuyển mạch.\n- Cấu hình định tuyến liên VLAN bằng giao diện con trên bộ định tuyến.\n- Kiểm tra và tìm lỗi bằng các lệnh hiển thị, lệnh ping.',
        coSo: 'VLAN chia một thiết bị chuyển mạch thành nhiều miền quảng bá riêng. Đường trung kế chuẩn IEEE 802.1Q gắn thẻ 4 byte vào khung Ethernet, trong đó có 12 bit chỉ số VLAN. Máy ở hai VLAN khác nhau chỉ liên lạc được qua thiết bị lớp 3.\n| VLAN | Tên | Mạng | Cổng mặc định |\n| 10 | GIANGVIEN | 192.168.10.0/24 | 192.168.10.1 |\n| 20 | SINHVIEN | 192.168.20.0/24 | 192.168.20.1 |',
        thietBi: '| TT | Thiết bị | Số lượng |\n| 1 | Bộ định tuyến | 1 |\n| 2 | Thiết bị chuyển mạch lớp 2 có quản lý | 1 |\n| 3 | Máy tính | 4 |\n| 4 | Cáp mạng, cáp console | 1 bộ |\n| 5 | Phần mềm mô phỏng mạng (khi thiếu thiết bị) | 1 |',
        buoc: 'Bước 1. Vẽ sơ đồ, lập bảng địa chỉ IP cho 4 máy tính.\nBước 2. Tạo VLAN 10 và VLAN 20, đặt tên.\nBước 3. Gán cổng 1 đến 10 vào VLAN 10, cổng 11 đến 20 vào VLAN 20 ở chế độ truy nhập.\nBước 4. Đặt cổng nối bộ định tuyến ở chế độ trung kế, cho phép VLAN 10 và 20.\nBước 5. Trên bộ định tuyến, tạo hai giao diện con, đặt đóng gói 802.1Q và địa chỉ cổng mặc định.\nBước 6. Ping trong cùng VLAN, ping khác VLAN, ghi kết quả. Tắt giao diện con của VLAN 20 rồi ping lại.\nBước 7. Lưu cấu hình, chép cấu hình vào báo cáo.',
        anToan: '- Sao lưu cấu hình cũ trước khi sửa, trả lại cấu hình ban đầu khi kết thúc.\n- Không nối thiết bị thực hành vào mạng của trường.',
        cauHoi: 'Câu 1. VLAN gốc trên đường trung kế là gì, vì sao hai đầu phải giống nhau?\nCâu 2. Nêu ưu, nhược điểm của định tuyến bằng giao diện con so với chuyển mạch lớp 3.\nCâu 3. Ping được cổng mặc định nhưng không ping được máy ở VLAN khác thì kiểm tra những gì?', bangSL: '| Từ máy | Đến máy | Cùng VLAN? | Kết quả dự kiến | Kết quả ping |', soDongSL: '6' } },
      { ten: 'Mô phỏng điều chế QPSK và tỷ lệ lỗi bit', d: { ...TN, soBai: '4', tenBai: 'Mô phỏng điều chế QPSK và tỷ lệ lỗi bit', hocPhan: 'Thông tin số', nhom: '1 sinh viên',
        mucTieu: '- Viết được chương trình điều chế, giải điều chế QPSK qua kênh nhiễu Gauss.\n- Vẽ được giản đồ chòm sao và đường cong tỷ lệ lỗi bit.\n- So sánh kết quả mô phỏng với công thức lý thuyết.',
        coSo: 'QPSK mang 2 bit trên mỗi ký hiệu bằng 4 pha cách nhau 90 độ. Với mã Gray và kênh nhiễu Gauss, tỷ lệ lỗi bit bằng của BPSK:\n= P_b = ½ erfc(√(E_b/N_0))\nMột vài giá trị lý thuyết: 0 dB khoảng 7,9×10⁻²; 4 dB khoảng 1,3×10⁻²; 8 dB khoảng 1,9×10⁻⁴.',
        thietBi: '| TT | Phần mềm | Ghi chú |\n| 1 | GNU Octave, Python hoặc MATLAB | Octave và Python miễn phí |\n| 2 | Tệp chương trình khung | Giảng viên cung cấp |',
        buoc: 'Bước 1. Tạo chuỗi 10⁶ bit ngẫu nhiên, ghép từng cặp bit thành ký hiệu theo mã Gray.\nBước 2. Chuẩn hóa để năng lượng trung bình của ký hiệu bằng 1.\nBước 3. Tính phương sai nhiễu theo E_b/N_0, lưu ý E_s = 2E_b; cộng nhiễu vào tín hiệu.\nBước 4. Vẽ chòm sao thu ở 4 dB và 10 dB.\nBước 5. Quyết định ký hiệu, đổi về bit, đếm số bit lỗi.\nBước 6. Lặp với E_b/N_0 từ 0 đến 8 dB, vẽ đường mô phỏng và đường lý thuyết trên cùng đồ thị, trục đứng thang logarit.',
        anToan: '- Lưu chương trình sau mỗi bước.\n- Mỗi điểm cần ít nhất khoảng 100 bit lỗi thì kết quả mới đáng tin; thiếu thì tăng số bit.',
        cauHoi: 'Câu 1. Nếu không dùng mã Gray thì tỷ lệ lỗi bit thay đổi thế nào?\nCâu 2. Vì sao QPSK có cùng tỷ lệ lỗi bit với BPSK nhưng hiệu quả phổ gấp đôi?\nCâu 3. Ở 10 dB cần mô phỏng khoảng bao nhiêu bit?', bangSL: '| Eb/N0 (dB) | Số bit | Số bit lỗi | BER mô phỏng | BER lý thuyết |', soDongSL: '9', soDo: 'khong' } },
      { ten: 'Phân tích cuộc gọi SIP bằng phần mềm bắt gói', d: { ...TN, soBai: '5', tenBai: 'Phân tích cuộc gọi SIP', hocPhan: 'Kỹ thuật chuyển mạch', nhom: '2 sinh viên',
        mucTieu: '- Đăng ký được hai máy điện thoại IP vào tổng đài và gọi thử.\n- Chỉ ra được các bản tin SIP trong quá trình đăng ký, thiết lập và giải phóng cuộc gọi.\n- Đọc được bộ mã thoại và cổng RTP trong phần mô tả phiên SDP.',
        coSo: 'SIP là giao thức báo hiệu lớp ứng dụng, thường dùng cổng 5060. Cuộc gọi cơ bản gồm các bản tin INVITE, 100 Trying, 180 Ringing, 200 OK, ACK và kết thúc bằng BYE, 200 OK. Thoại truyền riêng bằng RTP trên UDP. Bộ mã G.711 có tốc độ 64 kbit/s; với gói 20 ms, tốc độ ở lớp IP là 80 kbit/s mỗi chiều.',
        thietBi: '| TT | Thiết bị, phần mềm | Số lượng |\n| 1 | Tổng đài IP hoặc máy chủ SIP của phòng thí nghiệm | 1 |\n| 2 | Điện thoại IP hoặc phần mềm điện thoại | 2 |\n| 3 | Máy tính cài phần mềm bắt gói Wireshark | 1 |\n| 4 | Thiết bị chuyển mạch có chức năng sao chép cổng | 1 |',
        buoc: 'Bước 1. Khai báo hai thuê bao thử nghiệm, đăng ký vào tổng đài.\nBước 2. Bật bắt gói, lọc theo giao thức sip, ghi lại quá trình đăng ký.\nBước 3. Gọi từ máy A sang máy B, nói khoảng 30 giây rồi gác máy ở A.\nBước 4. Vẽ biểu đồ trình tự bản tin giữa A, tổng đài và B.\nBước 5. Mở phần SDP, ghi bộ mã thoại, địa chỉ IP và cổng RTP.\nBước 6. Đọc thống kê RTP: tỷ lệ mất gói, độ biến động trễ.',
        anToan: '- Chỉ bắt gói trên mạng thí nghiệm với thuê bao thử. Không bắt gói cuộc gọi của người khác.',
        cauHoi: 'Câu 1. Bản tin nào mang phần mô tả phiên SDP?\nCâu 2. Vì sao cuộc gọi thiết lập được nhưng chỉ nghe một chiều?\nCâu 3. Tính băng thông Ethernet cho một cuộc gọi G.711, gói 20 ms.', bangSL: '| TT | Thời điểm | Từ | Đến | Bản tin | Ý nghĩa |', soDongSL: '10' } },
      { ten: 'Khảo sát suy hao sóng Wi-Fi theo khoảng cách', d: { ...TN, soBai: '6', tenBai: 'Khảo sát suy hao sóng Wi-Fi theo khoảng cách', hocPhan: 'Truyền sóng và anten',
        mucTieu: '- Đo được mức thu theo khoảng cách ở băng 2,4 GHz và 5 GHz.\n- Tìm được số mũ suy hao đường truyền bằng hồi quy tuyến tính.\n- Nhận xét ảnh hưởng của vật cản và tần số.',
        coSo: 'Mô hình suy hao theo logarit của khoảng cách:\n= P_r(d) = P_r(d_0) − 10·n·lg(d/d_0)\nTrong không gian tự do n = 2; trong nhà có vật cản n thường lớn hơn. Đặt x = 10lg(d/d_0) thì P_r là đường thẳng theo x với hệ số góc −n.',
        thietBi: '| TT | Thiết bị | Số lượng |\n| 1 | Điểm truy nhập Wi-Fi hai băng tần | 1 |\n| 2 | Máy tính hoặc điện thoại có phần mềm đo mức thu | 1 |\n| 3 | Thước dây 30 m | 1 |',
        buoc: 'Bước 1. Đặt điểm truy nhập cố định, cao khoảng 1,5 m, phát hai tên mạng riêng cho hai băng.\nBước 2. Đo mức thu ở 1 m, đọc 5 lần, lấy trung bình.\nBước 3. Lặp lại ở 2, 4, 6, 8, 12, 16, 20 m trong tầm nhìn thẳng.\nBước 4. Đo lại ở 8 m khi có một bức tường chắn.\nBước 5. Lập bảng x = 10lg(d) và P_r, tìm đường thẳng gần đúng nhất, suy ra n.',
        anToan: '- Giữ nguyên hướng và độ cao của máy đo ở mọi vị trí.\n- Không đứng chắn giữa hai thiết bị khi đọc số.',
        cauHoi: 'Câu 1. Vì sao mức thu dao động khi đứng yên một chỗ?\nCâu 2. Băng 5 GHz suy hao nhiều hơn băng 2,4 GHz khoảng bao nhiêu dB trong không gian tự do ở cùng khoảng cách?\nCâu 3. Dùng kết quả để ước lượng khoảng cách tối đa khi máy thu cần −70 dBm.', bangSL: '| d (m) | 10lg(d) | Mức thu 2,4 GHz (dBm) | Mức thu 5 GHz (dBm) | Ghi chú |', soDongSL: '9', soDo: 'co' } }
    ],
    phieuThietBi: [
      { ten: 'Phiếu mượn, trả thiết bị', d: { ...DV, loai: 'muon', phong: 'Phòng thí nghiệm [tên phòng]', thoiGian: 'Từ [giờ, ngày]', hanTra: '[giờ, ngày]', benNhan: '[Họ và tên], [lớp hoặc bộ môn]', benGiao: '[Họ và tên]', mucDich: 'Phục vụ thực hành học phần [tên học phần]', dsTB: 'Máy đo công suất quang, số máy [số] | 2 | Hoạt động tốt, đủ pin\nNguồn quang 1310/1550 nm, số máy [số] | 2 | Hoạt động tốt\nDây nhảy quang SC/UPC dài 3 m | 6 | Đầu nối sạch, có nắp che', camKet: 'Tôi đã kiểm tra thiết bị khi nhận, sử dụng đúng mục đích, đúng hướng dẫn và trả đúng hạn. Nếu mất hoặc hỏng do sử dụng sai, tôi chịu trách nhiệm theo quy định của đơn vị.', chucVu: 'TRƯỞNG KHOA', nguoiKy: '[Họ và tên]' } },
      { ten: 'Biên bản sự cố, hỏng thiết bị', d: { ...DV, loai: 'suco', phong: 'Phòng thí nghiệm [tên phòng]', thoiGian: '[giờ, ngày]', benNhan: '[Họ và tên], [lớp hoặc bộ môn]', benGiao: '[Họ và tên]', dsTB: 'Máy hiện sóng [ký hiệu], số máy [số] | 1 | Không lên nguồn, vỏ nguyên vẹn, còn tem', noiDung: 'Khoảng [giờ], trong lúc thực hành bài [tên bài], máy đang hoạt động thì tắt màn hình. Nhóm thực hành đã ngắt nguồn, báo giảng viên và không tự mở máy.', nguyenNhan: 'Chưa xác định. Đã kiểm tra dây nguồn và ổ cắm, đều bình thường; nghi hỏng khối nguồn của máy.', camKet: 'Niêm phong, chuyển máy sang khu vực chờ sửa. Người quản lý phòng liên hệ đơn vị sửa chữa trước ngày [ngày].\nTạm thay bằng máy số [số] để không ảnh hưởng buổi thực hành sau.', chucVu: 'TRƯỞNG KHOA', nguoiKy: '[Họ và tên]' } },
      { ten: 'Biên bản bàn giao thiết bị', d: { ...DV, loai: 'bangiao', phong: 'Phòng thí nghiệm [tên phòng]', thoiGian: 'ngày [ngày]', benNhan: '[Họ và tên, chức vụ, đơn vị]', benGiao: '[Họ và tên, chức vụ, đơn vị]', mucDich: 'Bàn giao thiết bị phục vụ đào tạo học kỳ II', dsTB: 'Thiết bị chuyển mạch 24 cổng [ký hiệu], số máy [số] | 4 | Mới, đủ dây nguồn, tai gắn tủ\nBộ định tuyến [ký hiệu], số máy [số] | 2 | Mới, đủ cáp console\nTủ mạng 20U | 1 | Mới, đủ khóa', noiDung: 'Hai bên đã đếm số lượng, bật nguồn và kiểm tra đèn báo từng thiết bị. Tất cả hoạt động bình thường.', camKet: 'Từ thời điểm ký biên bản, bên nhận chịu trách nhiệm quản lý, sử dụng và bảo quản thiết bị.\nBên giao cung cấp phiếu bảo hành và tài liệu hướng dẫn trong ngày bàn giao.', chucVu: 'TRƯỞNG KHOA', nguoiKy: '[Họ và tên]' } }
    ],
    noiQuy: [
      { ten: 'Phòng thí nghiệm điện tử viễn thông', d: { ...DV, tieuDe: 'NỘI QUY PHÒNG THÍ NGHIỆM', phong: 'Phòng thí nghiệm [tên phòng], [số phòng]', dieu: 'Chỉ vào phòng khi có lịch thực hành hoặc được người quản lý đồng ý. Ký sổ trước khi làm việc.\nĐọc trước bài thực hành. Mặc trang phục gọn gàng, đi giày hoặc dép có quai.\nKhông mang đồ ăn, đồ uống, chất dễ cháy nổ vào phòng.\nKiểm tra thiết bị trước khi dùng; thiếu hoặc hỏng thì báo ngay cho giảng viên.\nChỉ cấp nguồn khi giảng viên đã kiểm tra mạch. Tắt nguồn trước khi thay đổi đấu nối.\nKhông nhìn thẳng vào đầu sợi quang, không đứng trước anten đang phát.\nKhông tự ý tháo máy, di chuyển thiết bị hoặc mang thiết bị ra khỏi phòng.\nKhi có mùi khét, tia lửa hoặc người bị điện giật: ngắt cầu dao, báo giảng viên, gọi hỗ trợ.\nHết giờ: tắt máy, cuộn dây, trả dụng cụ về đúng chỗ, dọn vệ sinh, ký sổ.\nLàm hỏng, mất thiết bị do không tuân thủ hướng dẫn thì chịu trách nhiệm theo quy định của trường.', lienHe: 'Khi có sự cố, gọi: [Họ tên người quản lý] - [số điện thoại]', chucVu: 'TRƯỞNG KHOA', nguoiKy: '[Họ và tên]' } },
      { ten: 'Phòng máy tính', d: { ...DV, tieuDe: 'NỘI QUY PHÒNG MÁY TÍNH', phong: 'Phòng máy [số phòng]', dieu: 'Ngồi đúng máy được phân công, ký sổ sử dụng máy khi vào và khi ra.\nKhông mang đồ ăn, đồ uống vào phòng.\nKhông tự tháo lắp, đổi chỗ chuột, bàn phím, dây mạng, màn hình.\nKhông cài thêm phần mềm, không thay đổi mật khẩu và cấu hình hệ thống.\nQuét virus thiết bị lưu trữ trước khi mở. Không mở tệp không rõ nguồn gốc.\nLưu bài vào thiết bị của mình hoặc thư mục được cấp. Dữ liệu trên máy có thể bị xóa sau mỗi buổi.\nKhông truy cập nội dung vi phạm pháp luật, không làm ảnh hưởng máy của người khác.\nMáy bị lỗi thì báo ngay, không tự sửa.\nHết giờ: đăng xuất tài khoản, tắt máy, tắt điều hòa và đèn, xếp ghế gọn gàng.', lienHe: 'Hỗ trợ kỹ thuật: [Họ tên] - [số điện thoại]', chucVu: 'TRƯỞNG KHOA', nguoiKy: '[Họ và tên]' } }
    ],
    soThietBi: [{ ten: 'Phòng thí nghiệm viễn thông', d: { donVi: 'Tên khoa', phong: 'Thông tin quang', quanLy: '[Họ và tên]', soDong: '30', dsTB: 'TB01 | Máy đo công suất quang | OPM-01, số máy [số] | 2022 | 4 | 4 | Tủ 1 | 15/03/2026 | 12\nTB02 | Nguồn quang 1310/1550 nm | OLS-01, số máy [số] | 2022 | 4 | 3 | Tủ 1 | 15/03/2026 | 12\nTB03 | OTDR | số máy [số] | 2021 | 1 | 1 | Tủ 2 | 10/01/2025 | 24\nTB04 | Máy hàn sợi quang | số máy [số] | 2021 | 1 | 1 | Tủ 2 | 20/11/2025 | 12\nTB05 | Máy hiện sóng 100 MHz | số máy [số] | 2019 | 10 | 8 | Giá A | 05/09/2026 | 12\nTB06 | Máy phát hàm | số máy [số] | 2019 | 10 | 10 | Giá A | |\nTB07 | Dây nhảy quang SC/UPC 3 m | | 2023 | 40 | 35 | Ngăn 3 | |' } }],
    xuLySoLieu: [
      { ten: 'Suy hao sợi quang theo chiều dài', d: { tenBai: 'Suy hao sợi quang theo chiều dài', tenX: 'Chiều dài L (km)', tenY: 'Suy hao A (dB)', soLan: '5', xy: '2 | 1,45\n4 | 2,13\n6 | 2,88\n8 | 3,56\n10 | 4,31\n12 | 4,98', lap: 'P thu ở 1310 nm (dBm) | -7,42 | -7,45 | -7,40 | -7,44 | -7,43\nP thu ở 1550 nm (dBm) | -6,18 | -6,21 | -6,17 | -6,19 | -6,20' } },
      { ten: 'Đo điện trở theo định luật Ohm', d: { tenBai: 'Đặc tuyến vôn - ampe của điện trở', tenX: 'Dòng điện I (mA)', tenY: 'Điện áp U (V)', soLan: '5', xy: '1 | 0,99\n2 | 2,02\n3 | 2,98\n4 | 4,03\n5 | 4,97\n6 | 6,02', lap: 'Điện trở R1 (kΩ) | 0,998 | 1,002 | 1,001 | 0,997 | 1,000\nĐiện trở R2 (kΩ) | 4,68 | 4,71 | 4,70 | 4,69 | 4,70' } },
      { ten: 'Mức thu Wi-Fi theo khoảng cách', d: { tenBai: 'Mức thu theo khoảng cách', tenX: '10lg(d), d tính bằng m', tenY: 'Mức thu (dBm)', soLan: '5', xy: '0 | -38\n3,01 | -45\n6,02 | -52\n7,78 | -55\n9,03 | -59\n10,79 | -62\n12,04 | -66', lap: 'Mức thu ở 1 m (dBm) | -38 | -39 | -37 | -38 | -38\nMức thu ở 8 m (dBm) | -59 | -60 | -58 | -59 | -61' } }
    ],
    chiaNhom: [{ ten: 'Lớp 18 sinh viên, 6 nhóm, 4 bài', d: { hocPhan: '[Tên học phần]', lop: '[Tên lớp]', gv: '[Họ và tên]', soNhom: '6', cach: 'xen', bai: 'Bài 1. Đo suy hao cáp quang\nBài 2. Hàn nối sợi quang\nBài 3. Cấu hình VLAN\nBài 4. Phân tích cuộc gọi SIP', batDau: '2027-02-22', cachNgay: '7', danhSach: DS } }],
    quyDuongTruyen: [{ ten: 'Ví dụ: tuyến quang 40 km, vi ba 20 km', d: { ten: '[Tên tuyến]', ptx: '0', srx: '-23', qt: '-8', b: '10', l: '40', a: '0,25', f: '7500', dk: '20', pt: '27', gt: '38', gr: '38', sr: '-74', fm: '30' } }, { ten: 'Ví dụ: tuyến quang 80 km, Wi-Fi ngoài trời 5 km', d: { ten: '[Tên tuyến]', ptx: '3', srx: '-26', qt: '-9', b: '2,5', l: '80', a: '0,22', f: '5800', dk: '5', pt: '23', gt: '23', gr: '23', sr: '-75', fm: '20' } }],
    chiaIP: [{ ten: 'Mạng một khoa, một dải /24', d: { ten: 'Khoa [tên khoa]', mang: '192.168.10.0/24', nhuCau: 'Phòng máy 1 | 50\nPhòng máy 2 | 50\nPhòng thí nghiệm | 25\nVăn phòng khoa | 12\nCamera | 10\nLiên kết bộ định tuyến 1 | 2\nLiên kết bộ định tuyến 2 | 2' } }, { ten: 'Bài tập VLSM với dải /22', d: { ten: 'Bài tập VLSM', mang: '172.16.8.0/22', nhuCau: 'Mạng A | 400\nMạng B | 200\nMạng C | 100\nMạng D | 60\nMạng E | 28\nLiên kết 1 | 2\nLiên kết 2 | 2' } }],
    giaoAn: [
      { ten: 'Giờ lý thuyết 2 tiết', d: { ...DV, tenBai: 'Điều chế pha QPSK', hocPhan: 'Thông tin số', lop: '[Tên lớp], [số] sinh viên', thoiGian: '[giờ, ngày], phòng [số]', loaiGio: 'Lý thuyết, 2 tiết (100 phút)', clo: 'CLO2: phân tích được các phương pháp điều chế số', gv: GV,
        mucTieu: '- Kiến thức: giải thích được nguyên lý QPSK, vẽ được giản đồ chòm sao với mã Gray.\n- Kỹ năng: tính được tốc độ ký hiệu, băng thông khi biết tốc độ bit và hệ số uốn lọc.\n- Thái độ: chủ động thảo luận, lập luận bằng số liệu.', chuanBi: '- Giảng viên: slide, tệp mô phỏng chòm sao, 3 bài tập ngắn.\n- Sinh viên: đọc trước chương 4, ôn lại BPSK.',
        tienTrinh: '5 | Ổn định lớp, nêu mục tiêu | Điểm danh, giới thiệu mục tiêu bài | Chuẩn bị vở, tài liệu | Slide\n10 | Khởi động: nhắc lại BPSK | Hỏi: muốn tăng gấp đôi tốc độ bit mà giữ băng thông thì làm gì? | Trả lời nhanh theo cặp | Bảng\n25 | Nguyên lý QPSK | Trình bày tách luồng bit I, Q; chiếu sơ đồ khối bộ điều chế | Ghi chép, vẽ lại sơ đồ khối | Slide, bảng\n20 | Giản đồ chòm sao, mã Gray | Chạy mô phỏng với các mức nhiễu khác nhau | Quan sát, giải thích vì sao dùng mã Gray | Máy tính\n25 | Bài tập tính tốc độ ký hiệu, băng thông | Giao 3 bài, đi từng nhóm hỗ trợ | Làm theo nhóm 3 người, trình bày lên bảng | Phiếu bài tập\n10 | So sánh QPSK với BPSK, 16-QAM | Lập bảng so sánh cùng lớp | Điền bảng, nêu ứng dụng | Bảng\n5 | Tổng kết | Chốt 3 ý chính, giao bài về nhà | Hỏi lại chỗ chưa rõ | Slide',
        cungCo: 'Câu 1. QPSK mang bao nhiêu bit trên một ký hiệu? (2 bit)\nCâu 2. Tốc độ bit 10 Mbit/s thì tốc độ ký hiệu là bao nhiêu? (5 Mbaud)\nCâu 3. Hệ số uốn lọc 0,25 thì băng thông truyền qua là bao nhiêu? (6,25 MHz)', veNha: '- Làm bài 4.1 đến 4.4 trong giáo trình.\n- Chạy lại tệp mô phỏng, chụp chòm sao ở 6 dB và 12 dB.', rutKN: '' } },
      { ten: 'Giờ thực hành 5 tiết', d: { ...DV, tenBai: 'Đo suy hao tuyến cáp quang', hocPhan: 'Hệ thống thông tin quang', lop: '[Tên lớp], [số] sinh viên, [số] nhóm', thoiGian: '[giờ, ngày], phòng thí nghiệm [số]', loaiGio: 'Thực hành, 5 tiết (250 phút)', clo: 'CLO4: sử dụng được thiết bị đo quang', gv: GV,
        mucTieu: '- Kiến thức: nêu được nguyên lý đo suy hao bằng hai phương pháp.\n- Kỹ năng: đo được suy hao ở 1310 nm và 1550 nm, đọc được vết OTDR.\n- Thái độ: bảo đảm an toàn quang, ghi số liệu trung thực.', chuanBi: '- Giảng viên: kiểm tra thiết bị, vệ sinh đầu nối, in phiếu hướng dẫn.\n- Sinh viên: đọc phiếu, trả lời câu hỏi chuẩn bị.',
        tienTrinh: '15 | Kiểm tra chuẩn bị, chia nhóm | Hỏi đầu giờ, chia nhóm | Trả lời, nhận thiết bị | Phiếu hướng dẫn\n20 | An toàn và làm mẫu | Làm mẫu vệ sinh đầu nối, đo mức chuẩn | Quan sát, một người làm lại | Nguồn quang, máy đo\n80 | Đo bằng nguồn quang và máy đo công suất | Theo dõi, sửa thao tác sai | Đo 5 lần ở mỗi bước sóng, ghi số liệu | Bộ đo của nhóm\n15 | Nghỉ giữa giờ | | |\n70 | Đo bằng OTDR | Hướng dẫn chọn dải đo, độ rộng xung | Đo, đặt con trỏ, lưu vết | OTDR\n35 | Xử lý số liệu | Hướng dẫn tính sai số | Tính hệ số suy hao, so sánh hai cách đo | Máy tính\n15 | Tổng kết, thu dọn | Nhận xét từng nhóm, ký số liệu gốc | Trả thiết bị, dọn vệ sinh | Sổ mượn trả',
        cungCo: 'Câu 1. Vì sao phải đo mức chuẩn trước khi đo tuyến?\nCâu 2. Đầu nối bẩn hiện trên vết OTDR như thế nào?', veNha: '- Hoàn thành báo cáo, nộp trước buổi sau.\n- Đọc trước bài hàn nối sợi quang.', rutKN: '' } },
      { ten: 'Giờ bài tập, ôn tập', d: { ...DV, tenBai: 'Bài tập chương [số]', hocPhan: '[Tên học phần]', lop: '[Tên lớp], [số] sinh viên', thoiGian: '[giờ, ngày], phòng [số]', loaiGio: 'Bài tập, 2 tiết (100 phút)', clo: '[Mã và nội dung chuẩn đầu ra]', gv: GV, mucTieu: '- Kiến thức: hệ thống lại công thức chính của chương.\n- Kỹ năng: giải được 3 dạng bài thường gặp trong đề thi.\n- Thái độ: kiểm tra chéo kết quả, trình bày rõ đơn vị.', chuanBi: '- Giảng viên: phiếu bài tập 3 mức độ, đáp án tóm tắt.\n- Sinh viên: làm trước các bài mức 1.', tienTrinh: '10 | Nhắc lại công thức | Vẽ sơ đồ liên hệ các công thức | Điền chỗ trống | Bảng\n25 | Dạng 1: áp dụng trực tiếp | Chữa một bài mẫu | Làm bài tương tự, so kết quả theo cặp | Phiếu bài tập\n30 | Dạng 2: bài toán ngược | Gợi ý cách lập phương trình | Làm theo nhóm, một nhóm trình bày | Bảng\n25 | Dạng 3: bài tổng hợp | Đặt câu hỏi dẫn dắt | Thảo luận hướng giải, tự hoàn thiện | Phiếu bài tập\n10 | Tổng kết | Nêu lỗi hay gặp, giao bài thêm | Ghi lại lỗi của mình | Bảng', cungCo: 'Mỗi sinh viên viết một lỗi mình vừa mắc và cách sửa, nộp lại cuối giờ.', veNha: '- Làm các bài mức 3 còn lại.', rutKN: '' } }
    ],
    duGio: [
      { ten: 'Dự giờ lý thuyết', d: { ...DV, gv: GV, tenBai: '[Học phần, tên bài]', lop: '[Lớp, phòng, thời gian]', nguoiDu: '[Họ và tên]', tieuChi: '# Chuẩn bị và nội dung\nMục tiêu bài học rõ ràng, gắn với chuẩn đầu ra\nNội dung chính xác, cập nhật, đúng trọng tâm\nVí dụ, bài tập sát thực tế ngành\n# Phương pháp giảng dạy\nTrình bày mạch lạc, dễ theo dõi\nĐặt câu hỏi, tổ chức hoạt động cho sinh viên\nXử lý tình huống, trả lời câu hỏi của sinh viên\nPhân bổ thời gian hợp lý\n# Phương tiện và tương tác\nSlide, bảng, thiết bị dùng đúng lúc, dễ nhìn\nSinh viên tham gia tích cực\nKiểm tra mức độ hiểu bài trong giờ', xepLoai: 'Quy ước tham khảo, sửa theo trường: từ 4,5 là Tốt; từ 3,5 là Khá; từ 2,5 là Đạt; dưới 2,5 là Chưa đạt.', uuDiem: '', gopY: '' } },
      { ten: 'Dự giờ thực hành', d: { ...DV, gv: GV, tenBai: '[Học phần, bài thực hành]', lop: '[Lớp, phòng thí nghiệm, thời gian]', nguoiDu: '[Họ và tên]', tieuChi: '# Chuẩn bị\nThiết bị, vật tư đủ cho các nhóm, đã kiểm tra\nPhiếu hướng dẫn rõ ràng, có bảng số liệu\n# Tổ chức thực hành\nNhắc quy tắc an toàn trước khi làm\nThao tác mẫu chuẩn, dễ quan sát\nTheo dõi, sửa sai kịp thời cho từng nhóm\nMọi sinh viên đều được thao tác\nPhân bổ thời gian hợp lý\n# Kết quả\nSinh viên đo được số liệu và giải thích được\nNhận xét, đánh giá cuối buổi cụ thể\nThu dọn, bàn giao thiết bị đúng quy định', xepLoai: 'Quy ước tham khảo, sửa theo trường: từ 4,5 là Tốt; từ 3,5 là Khá; từ 2,5 là Đạt; dưới 2,5 là Chưa đạt.', uuDiem: '', gopY: '' } }
    ],
    khaoSat: [
      { ten: 'Ý kiến sinh viên về học phần', d: { ...DV, tieuDe: 'PHIẾU KHẢO SÁT Ý KIẾN SINH VIÊN', phu: 'Học phần: [Tên học phần], học kỳ [học kỳ]', loiMo: 'Phiếu này giúp giảng viên cải tiến học phần. Bạn không cần ghi tên; câu trả lời không ảnh hưởng đến điểm.', thongTin: '', muc: 'Rất không đồng ý\nKhông đồng ý\nPhân vân\nĐồng ý\nRất đồng ý', cauHoi: '# Nội dung học phần\nMục tiêu và cách đánh giá được thông báo rõ từ đầu\nNội dung vừa sức, sắp xếp hợp lý\nTài liệu học tập đầy đủ, dễ tìm\n# Giảng dạy\nGiảng viên giải thích dễ hiểu\nVí dụ, bài tập giúp tôi áp dụng được kiến thức\nTôi được khuyến khích đặt câu hỏi, thảo luận\n# Thực hành và đánh giá\nThiết bị, phòng học đáp ứng yêu cầu\nBài kiểm tra phù hợp với nội dung đã học\nTôi nhận được nhận xét kịp thời về bài làm\nNhìn chung, tôi hài lòng với học phần này', cauMo: 'Điều bạn thấy hữu ích nhất trong học phần là gì?\nBạn muốn thay đổi điều gì?', loiKet: 'Cảm ơn bạn đã trả lời.' } },
      { ten: 'Sau hội thảo, buổi tập huấn', d: { ...DV, tieuDe: 'PHIẾU LẤY Ý KIẾN SAU HỘI THẢO', phu: '[Tên hội thảo, ngày tổ chức]', loiMo: 'Kính mong Thầy/Cô, Anh/Chị dành 3 phút trả lời để Ban Tổ chức làm tốt hơn lần sau.', thongTin: 'Đơn vị công tác\nVai trò (đại biểu, báo cáo viên, sinh viên)', muc: 'Rất không đồng ý\nKhông đồng ý\nPhân vân\nĐồng ý\nRất đồng ý', cauHoi: 'Chủ đề thiết thực với công việc của tôi\nBáo cáo viên trình bày rõ ràng\nThời lượng trao đổi, hỏi đáp đủ\nTài liệu được cung cấp đầy đủ\nThời gian, địa điểm thuận tiện\nCông tác đón tiếp, hậu cần chu đáo\nTôi sẽ tham gia các hội thảo tiếp theo', cauMo: 'Nội dung nào Anh/Chị thấy hữu ích nhất?\nChủ đề Anh/Chị muốn được nghe ở lần sau?', loiKet: 'Trân trọng cảm ơn ý kiến của Quý Thầy/Cô, Anh/Chị.' } },
      { ten: 'Doanh nghiệp đánh giá sinh viên thực tập', d: { ...DV, tieuDe: 'PHIẾU ĐÁNH GIÁ SINH VIÊN THỰC TẬP', phu: 'Dành cho người hướng dẫn tại doanh nghiệp', loiMo: 'Khoa trân trọng cảm ơn Quý đơn vị đã tiếp nhận sinh viên. Ý kiến của Quý đơn vị giúp Khoa đánh giá kết quả và điều chỉnh chương trình đào tạo.', thongTin: 'Sinh viên, lớp\nĐơn vị thực tập\nThời gian thực tập\nNgười hướng dẫn, chức vụ', muc: 'Yếu\nTrung bình\nKhá\nTốt', cauHoi: '# Kiến thức và kỹ năng\nKiến thức nền tảng đáp ứng công việc\nSử dụng thiết bị, phần mềm chuyên môn\nKhả năng tự học, tiếp thu cái mới\nViết báo cáo, trình bày kết quả\n# Thái độ\nĐúng giờ, tuân thủ nội quy và an toàn\nTinh thần trách nhiệm với việc được giao\nPhối hợp với đồng nghiệp', cauMo: 'Sinh viên cần bổ sung kiến thức, kỹ năng gì?\nQuý đơn vị có sẵn sàng tiếp nhận sinh viên khóa sau không? Số lượng dự kiến?', loiKet: 'Trân trọng cảm ơn Quý đơn vị.' } }
    ],
    khaoSatXL: [{ ten: 'Theo phiếu khảo sát học phần', d: { tieuDe: 'Học phần [Tên học phần]', soPhieu: '50', cauHoi: 'Mục tiêu và cách đánh giá được thông báo rõ từ đầu\nNội dung vừa sức, sắp xếp hợp lý\nTài liệu học tập đầy đủ, dễ tìm\nGiảng viên giải thích dễ hiểu\nVí dụ, bài tập giúp tôi áp dụng được kiến thức\nTôi được khuyến khích đặt câu hỏi, thảo luận\nThiết bị, phòng học đáp ứng yêu cầu\nBài kiểm tra phù hợp với nội dung đã học\nTôi nhận được nhận xét kịp thời về bài làm\nNhìn chung, tôi hài lòng với học phần này' } }],
    bangDiemNhieu: [
      { ten: 'Chuyên cần, thực hành, giữa kỳ, cuối kỳ', d: { hocPhan: '[Tên học phần]', lop: '[Tên lớp]', hocKy: '[Học kỳ]', gv: '[Họ và tên]', thanhPhan: 'Chuyên cần | 10\nThực hành | 20\nGiữa kỳ | 20\nCuối kỳ | 50', diemDat: '4', danhSach: DS, soDong: '30' } },
      { ten: 'Có bài tập lớn và thuyết trình', d: { hocPhan: '[Tên học phần]', lop: '[Tên lớp]', hocKy: '[Học kỳ]', gv: '[Họ và tên]', thanhPhan: 'Chuyên cần | 10\nBài tập | 10\nBài tập lớn | 20\nThuyết trình | 10\nCuối kỳ | 50', diemDat: '4', danhSach: DS, soDong: '30' } }
    ],
    khungBC: [
      { ten: 'Đồ án, khóa luận tốt nghiệp', d: { ...DV, loai: 'ĐỒ ÁN TỐT NGHIỆP', ten: '[Tên đề tài đồ án tốt nghiệp]', hocPhan: '', thongTin: 'Giảng viên hướng dẫn: [Học vị, họ và tên]\nSinh viên thực hiện: [Họ và tên]\nMã sinh viên: [Mã SV]\nLớp: [Tên lớp]\nNgành: [Tên ngành]', nam: '2027', loiCamOn: 'Em xin chân thành cảm ơn [học vị, họ tên giảng viên] đã hướng dẫn, góp ý trong suốt quá trình thực hiện đồ án.\nEm cảm ơn các thầy cô Khoa [tên khoa] đã trang bị kiến thức nền tảng, và gia đình, bạn bè đã động viên em.\nDo thời gian và kinh nghiệm có hạn, đồ án khó tránh khỏi thiếu sót. Em mong nhận được góp ý của các thầy cô.',
        vietTat: 'BER | Tỷ lệ lỗi bit (Bit Error Rate)\nSNR | Tỷ số tín hiệu trên nhiễu (Signal-to-Noise Ratio)\n[Viết tắt] | [Nghĩa đầy đủ]', deCuong: '# Mở đầu\n## 1. Lý do chọn đề tài\n[Vấn đề thực tế là gì, ai gặp phải, số liệu nào cho thấy cần giải quyết. Viết khoảng nửa trang.]\n## 2. Mục tiêu và phạm vi\n- Mục tiêu: [làm được gì, đo bằng chỉ số nào].\n- Phạm vi: [phần làm, phần không làm].\n## 3. Phương pháp thực hiện\n[Nghiên cứu lý thuyết, mô phỏng, chế tạo, đo thử: nêu theo thứ tự làm.]\n# Chương 1. Cơ sở lý thuyết\n## 1.1. [Khái niệm, chuẩn kỹ thuật liên quan]\n[Chỉ viết phần lý thuyết sẽ dùng ở chương sau, có trích dẫn [1].]\n[hình] Sơ đồ khối tổng quát của hệ thống\n## 1.2. [Mô hình, công thức chính]\n= C = B·log_2(1 + S/N)\nTrong đó C là dung lượng kênh (bit/s), B là băng thông (Hz), S/N là tỷ số công suất tín hiệu trên nhiễu.\n# Chương 2. Phân tích và thiết kế\n## 2.1. Yêu cầu thiết kế\n[bảng] Chỉ tiêu kỹ thuật của hệ thống\n| TT | Chỉ tiêu | Giá trị yêu cầu |\n| 1 | [Chỉ tiêu 1] | [Giá trị] |\n| 2 | [Chỉ tiêu 2] | [Giá trị] |\n## 2.2. Lựa chọn giải pháp\n[So sánh ít nhất hai phương án, nêu lý do chọn.]\n## 2.3. Thiết kế chi tiết\n[hình] Sơ đồ nguyên lý\n# Chương 3. Kết quả và đánh giá\n## 3.1. Kịch bản thử nghiệm\n[Thiết bị, phần mềm, các bước, số lần đo.]\n## 3.2. Kết quả\n[hình] Kết quả đo thử\n[bảng] So sánh kết quả với yêu cầu\n| Chỉ tiêu | Yêu cầu | Đo được | Nhận xét |\n| [Chỉ tiêu 1] | [Giá trị] | [Giá trị] | [Đạt/Chưa đạt] |\n## 3.3. Nhận xét\n[Vì sao đạt, vì sao chưa đạt, sai số đến từ đâu.]\n# Kết luận và hướng phát triển\n[Kết quả chính bằng số liệu, hạn chế, hai đến ba việc làm tiếp.]', taiLieu: '[Tác giả], "[Tên sách]", [Nhà xuất bản], [năm].\n[Tác giả], "[Tên bài báo]", [Tên tạp chí], tập [số], tr. [trang], [năm].' } },
      { ten: 'Báo cáo bài tập lớn', d: { ...DV, loai: 'BÁO CÁO BÀI TẬP LỚN', ten: '[Tên bài tập lớn]', hocPhan: '[Tên học phần]', thongTin: 'Giảng viên: [Họ và tên]\nNhóm: [Số nhóm]\nThành viên: [Họ tên 1], [Họ tên 2]\nLớp: [Tên lớp]', nam: '2027', loiCamOn: '', vietTat: '', deCuong: '# Chương 1. Đề bài và phân công\n## 1.1. Yêu cầu của đề bài\n[Chép lại yêu cầu, gạch ý các kết quả phải có.]\n## 1.2. Phân công\n[bảng] Phân công công việc trong nhóm\n| TT | Họ và tên | Công việc | Tỷ lệ đóng góp |\n| 1 | [Họ tên] | [Công việc] | [..%] |\n| 2 | [Họ tên] | [Công việc] | [..%] |\n# Chương 2. Phương án thực hiện\n## 2.1. Cơ sở lý thuyết cần dùng\n[Công thức, chuẩn, mô hình.]\n## 2.2. Các bước thực hiện\n[hình] Lưu đồ thực hiện\n# Chương 3. Kết quả\n## 3.1. Kết quả chạy, đo\n[hình] Kết quả mô phỏng hoặc đo\n## 3.2. Nhận xét\n[So sánh với lý thuyết, nêu sai lệch.]\n# Kết luận\n[Đã làm được gì, chưa làm được gì.]', taiLieu: '[Tác giả], "[Tên tài liệu]", [Nhà xuất bản], [năm].' } },
      { ten: 'Giáo trình, bài giảng in', d: { ...DV, loai: 'GIÁO TRÌNH', ten: '[Tên giáo trình]', hocPhan: '[Tên học phần, mã học phần]', thongTin: 'Chủ biên: [Học vị, họ và tên]\nTham gia biên soạn: [Họ tên]\nTrình độ đào tạo: Đại học', nam: '2027', loiCamOn: 'Giáo trình này phục vụ học phần [tên học phần] cho sinh viên ngành [tên ngành], gồm [số] chương theo đề cương chi tiết đã ban hành.\nMỗi chương mở đầu bằng mục tiêu, kết thúc bằng tóm tắt, câu hỏi ôn tập và bài tập có đáp số.\nNhóm tác giả mong nhận được góp ý để hoàn thiện ở lần xuất bản sau.', vietTat: '[Viết tắt] | [Nghĩa đầy đủ]', deCuong: '# Chương 1. [Tên chương]\n## Mục tiêu của chương\n- [Sau chương này người học giải thích được ...]\n- [Tính được ...]\n## 1.1. [Mục thứ nhất]\n### 1.1.1. [Mục nhỏ]\n[Nội dung. Mỗi khái niệm có định nghĩa, hình minh họa và một ví dụ.]\n[hình] [Tên hình]\n### 1.1.2. [Mục nhỏ]\n[bảng] [Tên bảng]\n| [Cột 1] | [Cột 2] | [Cột 3] |\n| | | |\n## 1.2. [Mục thứ hai]\nVí dụ 1.1. [Đề bài có số liệu, lời giải từng bước, đáp số kèm đơn vị.]\n## Tóm tắt chương 1\n- [Ý 1]\n- [Ý 2]\n## Câu hỏi và bài tập\nCâu 1.1. [Câu hỏi ôn tập.]\nBài 1.1. [Bài tập tính toán.] Đáp số: [..].\n# Chương 2. [Tên chương]\n## Mục tiêu của chương\n- [Mục tiêu]\n## 2.1. [Mục thứ nhất]\n[Nội dung.]\n## Tóm tắt chương 2\n- [Ý 1]\n## Câu hỏi và bài tập\nCâu 2.1. [Câu hỏi.]', taiLieu: '[Tác giả], "[Tên sách]", [Nhà xuất bản], [năm].\n[Tác giả], "[Tên sách]", [Nhà xuất bản], [năm].' } }
    ],
    bbBaoVe: [{ ten: 'Hội đồng 5 thành viên', d: { ...DV, loai: 'ĐỒ ÁN TỐT NGHIỆP', hoiDong: 'Hội đồng số [số], theo Quyết định số [số]', sv: '[Họ và tên sinh viên]', lop: '[Mã SV], lớp [tên lớp]', deTai: '[Tên đề tài]', gvhd: '[Học vị, họ và tên]', thoiGian: '[giờ, ngày], phòng [số]', thanhVien: '[Họ và tên] | Chủ tịch | 8,5\n[Họ và tên] | Phản biện | 8,0\n[Họ và tên] | Ủy viên | 8,5\n[Họ và tên] | Ủy viên | 8,0\n[Họ và tên] | Thư ký | 8,5', tomTat: 'Sinh viên trình bày trong [số] phút: mục tiêu, phương án thiết kế, kết quả đo thử và hướng phát triển.', hoiDap: 'Hỏi: [Câu hỏi 1, ghi tên người hỏi].\nTrả lời: [Tóm tắt câu trả lời].\nHỏi: [Câu hỏi 2, ghi tên người hỏi].\nTrả lời: [Tóm tắt câu trả lời].', nhanXet: '- Ưu điểm: [kết quả nổi bật].\n- Cần chỉnh sửa: [nội dung, chương, trang]; hoàn thành trước ngày [ngày].', diemHD: '9,0', diemPB: '8,0', tlHD: '20', tlPB: '20', tlHoiDong: '60', ketLuan: 'Đồ án đạt yêu cầu, sinh viên nộp bản chỉnh sửa theo ý kiến của Hội đồng.', thuKy: '[Họ và tên]', chuTich: '[Họ và tên]' } }],
    gantt: [
      { ten: 'Đồ án tốt nghiệp 15 tuần', d: { ten: 'Đồ án tốt nghiệp', congViec: 'Nhận đề tài, tìm tài liệu | Sinh viên | 22/02/2027 | 14 | 100\nViết đề cương, duyệt với giảng viên | Sinh viên, GVHD | | 7 | 50\nThiết kế hệ thống | Sinh viên | | 21 | 0\nMô phỏng | Sinh viên | | 14 | 0\nLàm mạch, viết chương trình | Sinh viên | | 21 | 0\nĐo thử, chỉnh sửa | Sinh viên | | 14 | 0\nViết báo cáo | Sinh viên | 03/05/2027 | 21 | 0\nPhản biện, bảo vệ | Hội đồng | | 7 | 0' } },
      { ten: 'Đề tài nghiên cứu 12 tháng', d: { ten: 'Đề tài [tên đề tài]', congViec: 'Tổng quan tài liệu | [Họ tên] | 04/01/2027 | 45 | 0\nXây dựng mô hình | [Họ tên] | | 60 | 0\nMô phỏng, tối ưu | [Họ tên] | | 60 | 0\nChế tạo mẫu | [Họ tên] | | 75 | 0\nThử nghiệm | [Họ tên] | | 60 | 0\nViết bài báo | [Họ tên] | 01/08/2027 | 60 | 0\nBáo cáo tổng kết, nghiệm thu | [Họ tên] | 15/11/2027 | 45 | 0' } },
      { ten: 'Tổ chức hội thảo trong một tháng', d: { ten: 'Hội thảo [tên hội thảo]', congViec: 'Xin chủ trương, lập kế hoạch | [Họ tên] | 01/03/2027 | 5 | 0\nMời báo cáo viên, đại biểu | [Họ tên] | | 7 | 0\nNhận và duyệt bài | [Họ tên] | 08/03/2027 | 12 | 0\nIn kỷ yếu, tài liệu | [Họ tên] | | 5 | 0\nChuẩn bị hội trường, kỹ thuật | [Họ tên] | 24/03/2027 | 4 | 0\nTổ chức hội thảo | Ban Tổ chức | 29/03/2027 | 1 | 0\nTổng kết, thanh toán | [Họ tên] | | 5 | 0' } }
    ],
    lyLich: [{ ten: 'Giảng viên', d: { ...DV, hoTen: '[HỌ VÀ TÊN]', ngaySinh: '[dd/mm/yyyy]', hocVi: '[Học vị, năm nhận]', chucVuHN: 'Giảng viên', donViCT: 'Khoa [tên khoa], Trường [tên trường]', lienLac: '[Số điện thoại], [địa chỉ thư]', huong: '[Hướng 1]; [Hướng 2]', daoTao: '[năm] - [năm] | Đại học, [chuyên ngành] | [Cơ sở đào tạo]\n[năm] - [năm] | Thạc sĩ, [chuyên ngành] | [Cơ sở đào tạo]', congTac: '[năm] - nay | Giảng viên | [Cơ quan]', deTai: '[năm] | [Tên đề tài], cấp trường | Thành viên | [Đã nghiệm thu]', congBo: '[Tác giả], "[Tên bài]", [Tạp chí hoặc hội nghị], [năm].', giangDay: '2026-2027 | [Học phần giảng dạy] | [số] tiết\n2026-2027 | Hướng dẫn đồ án tốt nghiệp | [số] sinh viên', khac: 'Ngoại ngữ: [chứng chỉ, trình độ].\nKhen thưởng: [hình thức, năm].' } }],
    donTu: [
      { ten: 'Xin nghỉ phép', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN XIN NGHỈ PHÉP', veViec: '', kinhGui: 'Ban Giám hiệu\nPhòng Tổ chức cán bộ\nLãnh đạo Khoa [tên khoa]', hoTen: '[Họ và tên]', chucVuDV: 'Giảng viên, Khoa [tên khoa]', lienLac: '[số điện thoại]', noiDung: 'Tôi làm đơn này xin nghỉ phép [số] ngày, từ ngày [ngày] đến hết ngày [ngày].\nLý do: [lý do].\nTrong thời gian nghỉ, công việc của tôi được bàn giao như sau:\n| TT | Công việc | Người nhận bàn giao |\n| 1 | Giảng dạy học phần [tên], lớp [lớp] | [Họ và tên] |\n| 2 | [Công việc khác] | [Họ và tên] |\nKhi cần, có thể liên hệ với tôi qua số điện thoại trên. Tôi cam kết trở lại làm việc đúng thời hạn.\nKính mong được xem xét, giải quyết. Tôi xin chân thành cảm ơn.', yKien: 'Ý kiến của Lãnh đạo Khoa' } },
      { ten: 'Đổi lịch giảng, dạy bù', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN ĐỀ NGHỊ ĐỔI LỊCH GIẢNG', veViec: '', kinhGui: 'Phòng Đào tạo\nLãnh đạo Khoa [tên khoa]', hoTen: '[Họ và tên]', chucVuDV: 'Giảng viên, Bộ môn [tên bộ môn]', lienLac: '[số điện thoại]', noiDung: 'Do [lý do: đi công tác, dự hội thảo...] từ ngày [ngày] đến ngày [ngày], tôi đề nghị được đổi lịch giảng như sau:\n| Lớp, học phần | Lịch đã xếp | Đề nghị chuyển sang | Phòng |\n| [Lớp, học phần] | [Thứ, ngày, tiết] | [Thứ, ngày, tiết] | [Phòng] |\n| [Lớp, học phần] | [Thứ, ngày, tiết] | [Thứ, ngày, tiết] | [Phòng] |\nLịch mới không trùng với lịch học khác của lớp và đã được lớp thống nhất. Tôi sẽ thông báo cho sinh viên ngay sau khi được duyệt.\nKính mong Phòng Đào tạo và Lãnh đạo Khoa xem xét, giải quyết. Tôi xin chân thành cảm ơn.', yKien: 'Ý kiến của Lãnh đạo Khoa' } },
      { ten: 'Xin đi học nâng cao trình độ', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN ĐỀ NGHỊ ĐI HỌC', veViec: 'Về việc xin đi học trình độ [thạc sĩ, tiến sĩ]', kinhGui: 'Ban Giám hiệu\nPhòng Tổ chức cán bộ\nLãnh đạo Khoa [tên khoa]', hoTen: '[Họ và tên]', chucVuDV: 'Giảng viên, Khoa [tên khoa]', lienLac: '[số điện thoại]', noiDung: 'Tôi đã trúng tuyển trình độ [thạc sĩ, tiến sĩ] ngành [tên ngành] tại [cơ sở đào tạo] theo Quyết định số [số, ngày].\nHình thức học: [chính quy, vừa làm vừa học]. Thời gian: từ tháng [tháng, năm] đến tháng [tháng, năm].\nKinh phí: [tự túc, đề nghị hỗ trợ theo quy định].\nNgành học phù hợp với vị trí việc làm và nhu cầu của Khoa. Trong thời gian học, tôi xin [tiếp tục giảng dạy theo phân công, giảm định mức theo quy định].\nTôi cam kết hoàn thành khóa học đúng hạn, báo cáo kết quả học tập định kỳ và thực hiện các quy định về đào tạo, bồi dưỡng của Nhà trường.\nKính mong được xem xét, tạo điều kiện. Tôi xin chân thành cảm ơn.', yKien: 'Ý kiến của Lãnh đạo Khoa' } },
      { ten: 'Xin xác nhận công tác', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN ĐỀ NGHỊ XÁC NHẬN', veViec: 'Về việc xác nhận thời gian công tác', kinhGui: 'Phòng Tổ chức cán bộ, Trường [tên trường]', hoTen: '[Họ và tên]', chucVuDV: 'Giảng viên, Khoa [tên khoa]', lienLac: '[số điện thoại]', noiDung: 'Tôi công tác tại Trường từ ngày [ngày] đến nay, hình thức [hợp đồng, biên chế].\nTôi đề nghị Phòng Tổ chức cán bộ xác nhận thông tin trên để bổ sung hồ sơ [dự tuyển, vay vốn, làm thủ tục...].\nTôi cam đoan nội dung trong đơn là đúng sự thật. Tôi xin chân thành cảm ơn.', yKien: 'Xác nhận của Phòng Tổ chức cán bộ' } },
      { ten: 'Xin gia hạn đề tài', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN ĐỀ NGHỊ GIA HẠN ĐỀ TÀI', veViec: '', kinhGui: 'Phòng Quản lý khoa học\nLãnh đạo Khoa [tên khoa]', hoTen: '[Họ và tên]', chucVuDV: 'Chủ nhiệm đề tài, Khoa [tên khoa]', lienLac: '[số điện thoại]', noiDung: 'Tôi là chủ nhiệm đề tài cấp [cấp] "[tên đề tài]", mã số [mã số], thời gian thực hiện từ [tháng, năm] đến [tháng, năm].\nTình hình thực hiện đến nay:\n| Nội dung | Kế hoạch | Đã đạt |\n| [Nội dung 1] | [tháng, năm] | Hoàn thành |\n| [Nội dung 2] | [tháng, năm] | [..%] |\nLý do chậm: [nêu cụ thể, ví dụ thiết bị về muộn].\nTôi đề nghị được gia hạn đến ngày [ngày]. Nội dung và kinh phí đã duyệt giữ nguyên.\nTôi cam kết hoàn thành đúng thời hạn mới. Kính mong được xem xét, giải quyết.', yKien: 'Ý kiến của Lãnh đạo Khoa' } },
      { ten: 'Mượn phòng, hội trường', d: { diaDanh: '[Địa danh]', tenDon: 'GIẤY ĐỀ NGHỊ MƯỢN PHÒNG', veViec: '', kinhGui: 'Phòng Hành chính - Quản trị', hoTen: '[Họ và tên]', chucVuDV: '[Chức vụ, đơn vị]', lienLac: '[số điện thoại]', noiDung: 'Tôi đề nghị mượn [phòng, hội trường] để [mục đích sử dụng], cụ thể:\n| Nội dung | Chi tiết |\n| Thời gian | [giờ bắt đầu] đến [giờ kết thúc], ngày [ngày] |\n| Số người dự kiến | [số] |\n| Thiết bị cần | Máy chiếu, 02 micro, âm thanh |\n| Yêu cầu khác | [bàn đón tiếp, nước uống...] |\nĐơn vị sẽ giữ gìn tài sản, dọn vệ sinh và bàn giao lại phòng ngay sau khi kết thúc.\nRất mong được giúp đỡ.', yKien: 'Ý kiến của đơn vị quản lý' } },
      { ten: 'Sinh viên xin nghỉ học', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN XIN NGHỈ HỌC', veViec: '', kinhGui: 'Thầy/Cô giảng dạy học phần [tên học phần]\nCố vấn học tập lớp [tên lớp]', hoTen: '[Họ và tên]', chucVuDV: 'Sinh viên lớp [tên lớp], mã sinh viên [mã]', lienLac: '[số điện thoại]', noiDung: 'Em xin phép được nghỉ học [buổi, ngày] từ [ngày] đến [ngày].\nLý do: [lý do], có [giấy tờ kèm theo].\nEm cam kết tự học bù bài, nộp đủ bài tập và thực hành bù theo lịch của Thầy/Cô.\nKính mong Thầy/Cô chấp thuận. Em xin chân thành cảm ơn.', yKien: 'Ý kiến của Cố vấn học tập' } },
      { ten: 'Sinh viên xin phúc khảo', d: { diaDanh: '[Địa danh]', tenDon: 'ĐƠN ĐỀ NGHỊ PHÚC KHẢO', veViec: '', kinhGui: 'Phòng Khảo thí\nKhoa [tên khoa]', hoTen: '[Họ và tên]', chucVuDV: 'Sinh viên lớp [tên lớp], mã sinh viên [mã]', lienLac: '[số điện thoại]', noiDung: 'Em đề nghị được phúc khảo bài thi sau:\n| Học phần | Ngày thi, phòng thi | Số báo danh | Điểm đã công bố |\n| [Tên học phần] | [Ngày, phòng] | [Số] | [Điểm] |\nLý do: [lý do].\nEm cam kết thực hiện đúng quy định về phúc khảo của Nhà trường. Em xin chân thành cảm ơn.', yKien: '' } }
    ],
    xepLoaiVC: [{ ten: 'Giảng viên không giữ chức vụ quản lý', d: { ...DV, nam: '2026', hoTen: '[Họ và tên]', chucVuDV: 'Giảng viên', donViCT: 'Khoa [tên khoa]', diemChung: '', diemNV: '', uuDiem: '- Giảng dạy: hoàn thành [số] tiết, đạt [..%] định mức; điểm phản hồi của sinh viên [điểm].\n- Nghiên cứu khoa học: [số] bài báo, tham gia đề tài [tên].\n- Nhiệm vụ khác: [cố vấn học tập, hướng dẫn đồ án, xây dựng phòng thí nghiệm].', hanChe: '- [Hạn chế, nguyên nhân, cách khắc phục trong năm tới].', tuXL: '' } }],
    thanhToan: [
      { ten: 'Thanh toán vật tư thực hành', d: { ...DV, loai: 'thanhtoan', kinhGui: 'Phòng Tài chính - Kế toán', hoTen: '[Họ và tên]', boPhan: 'Khoa [tên khoa]', lyDo: 'Mua vật tư phục vụ thực hành học phần [tên học phần]', khoan: 'Dây nhảy quang SC/UPC 3 m | Sợi | 10 | 45.000\nỐng co nhiệt bảo vệ mối hàn | Gói | 2 | 60.000\nCồn, giấy lau đầu nối | Bộ | 3 | 35.000', chungTu: '01 hóa đơn, 01 phiếu nhập kho, 01 đề xuất được duyệt', hanTT: '', nhanTien: 'Chuyển khoản theo thông tin đã đăng ký với Phòng Tài chính - Kế toán' } },
      { ten: 'Tạm ứng đi công tác', d: { ...DV, loai: 'tamung', kinhGui: 'Phòng Tài chính - Kế toán', hoTen: '[Họ và tên]', boPhan: 'Khoa [tên khoa]', lyDo: 'Đi công tác tại [nơi đến] theo Quyết định số [số]', khoan: 'Vé tàu, xe khứ hồi | Lượt | 2 | 900.000\nTiền thuê chỗ nghỉ | Đêm | 2 | 500.000\nPhụ cấp lưu trú | Ngày | 3 | 200.000', chungTu: '', hanTT: '[số] ngày sau khi kết thúc chuyến công tác', nhanTien: 'Chuyển khoản theo thông tin đã đăng ký' } }
    ]
  };
  // Mỗi biểu mẫu có một mẫu mặc định, các tình huống còn lại chọn trong ô "Tình huống".
  const NEED = { word: 'docx', excel: ['ExcelJS', 'JSZip'] }, TPL = Object.keys(F).map(k => { const x = F[k]; return { id: x.id, app: x.app, fn: k, file: x.file, ten: x.ten, mota: x.mota, nhom: x.nhom, d: Object.assign({}, S[k][0].d) }; });
  const X = { F, S, TPL, NEED };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.OfficeTH2 = X;
})(typeof window !== 'undefined' ? window : globalThis);
/* Tình huống mẫu cho các biểu mẫu đã có từ trước. Số liệu, tên người là ví dụ. */
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports, VB = (isNode ? require('./th1.js') : root._TH).VB, BB = (isNode ? require('./th1.js') : root._TH).BB, SL = isNode ? require('./decks.js') : root._DECKS;
  const DE = { coQuan: 'TÊN TRƯỜNG', donVi: 'TÊN KHOA', boMon: 'BỘ MÔN [TÊN BỘ MÔN]', tenDe: 'ĐỀ THI KẾT THÚC HỌC PHẦN', hocKy: 'I, năm học 2026-2027', thoiGian: '90', maDe: '01', ghiChu: 'Sinh viên không được sử dụng tài liệu', thongTinSV: 'khong' };
  const TN1 = `Câu 1. Điều chế PSK mang thông tin bằng cách thay đổi:
A. Biên độ sóng mang
B. Tần số sóng mang
*C. Pha sóng mang
D. Cả biên độ và tần số
Câu 2. Điều chế 16-QAM truyền bao nhiêu bit trên mỗi ký hiệu?
A. 2
*B. 4
C. 8
D. 16
Câu 3. Tín hiệu có băng thông 4 kHz cần tần số lấy mẫu tối thiểu là:
A. 2 kHz
B. 4 kHz
*C. 8 kHz
D. 16 kHz
Câu 4. Thoại lấy mẫu 8 kHz, mã hóa 8 bit mỗi mẫu có tốc độ bit là:
A. 8 kbit/s
B. 16 kbit/s
C. 32 kbit/s
*D. 64 kbit/s
Câu 5. Mức công suất 1 W tương ứng với:
A. 0 dBm
B. 10 dBm
*C. 30 dBm
D. 100 dBm
Câu 6. Kênh có băng thông 1 MHz, tỷ số S/N bằng 15 lần. Dung lượng kênh theo Shannon là:
A. 1 Mbit/s
*B. 4 Mbit/s
C. 15 Mbit/s
D. 16 Mbit/s
Câu 7. Sợi quang thạch anh có suy hao nhỏ nhất ở vùng bước sóng nào?
A. 850 nm
B. 1310 nm
*C. 1550 nm
D. 1650 nm
Câu 8. Luồng E1 có tốc độ bit là:
A. 1,544 Mbit/s
*B. 2,048 Mbit/s
C. 8,448 Mbit/s
D. 34,368 Mbit/s
Câu 9. Dùng mã Gray khi gán bit cho điểm chòm sao nhằm mục đích:
A. Giảm băng thông của tín hiệu
B. Tăng công suất phát
*C. Hai điểm kề nhau chỉ khác một bit, giảm tỷ lệ lỗi bit
D. Tăng số bit trên mỗi ký hiệu
Câu 10. Với tốc độ bit không đổi, chuyển từ QPSK sang 16-QAM thì băng thông cần dùng:
A. Tăng gấp đôi
B. Không đổi
*C. Giảm còn một nửa
D. Giảm còn một phần tư`;
  const TN2 = `Câu 1. Địa chỉ IPv4 dài bao nhiêu bit?
A. 16
*B. 32
C. 48
D. 128
Câu 2. Mạng con có tiền tố /26 dùng được cho tối đa bao nhiêu máy?
A. 30
*B. 62
C. 64
D. 126
Câu 3. Bộ định tuyến làm việc chủ yếu ở lớp nào của mô hình OSI?
A. Lớp vật lý
B. Lớp liên kết dữ liệu
*C. Lớp mạng
D. Lớp giao vận
Câu 4. Giao thức nào có thiết lập kết nối và phát lại khi mất gói?
A. IP
B. UDP
*C. TCP
D. ICMP
Câu 5. Giao thức ARP dùng để:
A. Cấp địa chỉ IP tự động
*B. Tìm địa chỉ MAC từ địa chỉ IP trong cùng mạng
C. Phân giải tên miền
D. Đồng bộ thời gian
Câu 6. Trường chỉ số VLAN trong thẻ IEEE 802.1Q dài:
A. 3 bit
B. 8 bit
*C. 12 bit
D. 16 bit
Câu 7. Dịch vụ HTTPS mặc định dùng cổng:
A. 21
B. 53
C. 80
*D. 443
Câu 8. Địa chỉ nào là địa chỉ riêng?
A. 8.8.8.8
*B. 172.20.1.10
C. 172.33.1.10
D. 193.168.1.10
Câu 9. Mặt nạ mạng của tiền tố /20 là:
A. 255.255.0.0
*B. 255.255.240.0
C. 255.255.248.0
D. 255.255.255.0
Câu 10. Lệnh ping dùng giao thức nào?
A. TCP
B. UDP
*C. ICMP
D. ARP`;
  const bo = t => t.replace(/^\*/gm, ''), da = t => { const L = t.split('\n'); let c = 0; const o = []; L.forEach(l => { const m = /^Câu (\d+)/.exec(l); if (m) c = m[1]; const x = /^\*([A-D])\./.exec(l); if (x) o.push([c, x[1]]); }); return '| Câu | ' + o.map(x => x[0]).join(' | ') + ' |\n| Đáp án | ' + o.map(x => x[1]).join(' | ') + ' |\nMỗi câu đúng được 1 điểm.'; };
  const TRON = { coQuan: 'TÊN TRƯỜNG', donVi: 'TÊN KHOA', tenDe: 'ĐỀ KIỂM TRA GIỮA KỲ', thoiGian: '20', soMa: '4', maBatDau: '101', daoCau: 'co', daoPA: 'co', dapAn: '' };
  const TNDE = { ...DE, tenDe: 'ĐỀ KIỂM TRA GIỮA KỲ', hocKy: '', thoiGian: '20', maDe: '101', ghiChu: 'Sinh viên khoanh tròn vào phương án đúng', thongTinSV: 'co' };
  const TH = {
    'cong-van': VB['CÔNG VĂN'], 'thong-bao': VB['THÔNG BÁO'], 'ke-hoach': VB['KẾ HOẠCH'], 'bao-cao': VB['BÁO CÁO'], 'to-trinh': VB['TỜ TRÌNH'], 'giay-moi': VB['GIẤY MỜI'], 'quyet-dinh': VB['QUYẾT ĐỊNH'], 'bien-ban': BB,
    'slide-bai-giang': [
      { ten: 'Bài giảng lý thuyết: điều chế số', d: { ten: 'Kỹ thuật điều chế số', mon: 'Học phần: Cơ sở kỹ thuật thông tin', gv: '[Họ và tên giảng viên]', donVi: '[Tên khoa]', ngay: '', theme: 'trang', danY: SL.baiGiang, ketThuc: '' } },
      { ten: 'Hướng dẫn thực hành: đo suy hao cáp quang', d: { ten: 'Đo suy hao tuyến cáp quang', mon: 'Hướng dẫn thực hành', gv: '[Họ và tên giảng viên]', donVi: '[Tên khoa]', ngay: '', theme: 'do', danY: SL.thucHanh, ketThuc: '' } },
      { ten: 'Buổi đầu: giới thiệu học phần', d: { ten: '[Tên học phần]', mon: 'Giới thiệu học phần', gv: '[Họ và tên giảng viên]', donVi: '[Tên khoa]', ngay: '', theme: 'xam', danY: SL.hocPhan, ketThuc: '' } }],
    'slide-de-tai': [
      { ten: 'Bảo vệ đồ án, khóa luận', d: { ten: '[Tên đề tài]', mon: 'Đồ án tốt nghiệp', gv: '[Họ và tên sinh viên]', donVi: 'Giảng viên hướng dẫn: [Họ và tên]', ngay: '', theme: 'lam', danY: SL.baoVe, ketThuc: '' } },
      { ten: 'Sinh hoạt chuyên môn: dùng AI trong giảng dạy', d: { ten: 'Dùng AI để soạn học liệu', mon: 'Sinh hoạt chuyên môn bộ môn [tên bộ môn]', gv: '[Họ và tên]', donVi: '[Tên khoa]', ngay: '', theme: 'xanh', danY: SL.chuyenDe, ketThuc: '' } }],
    'de-thi-tu-luan': [
      { ten: 'Cơ sở kỹ thuật thông tin, 90 phút', d: { ...DE, hocPhan: 'Cơ sở kỹ thuật thông tin', cauHoi: 'Câu 1 (2 điểm): Trình bày ba bước biến đổi tín hiệu tương tự thành tín hiệu số theo phương pháp PCM. Vì sao thoại PCM có tốc độ 64 kbit/s?\nCâu 2 (2 điểm): So sánh QPSK và 16-QAM về số bit trên mỗi ký hiệu, băng thông và khả năng chống nhiễu khi cùng tốc độ bit.\nCâu 3 (3 điểm): Một kênh có băng thông 3,1 kHz, tỷ số tín hiệu trên nhiễu 30 dB.\na) Tính dung lượng kênh theo Shannon.\nb) Muốn dung lượng đạt 40 kbit/s thì tỷ số tín hiệu trên nhiễu tối thiểu là bao nhiêu dB?\nCâu 4 (3 điểm): Hệ thống truyền 20 Mbit/s bằng điều chế 16-QAM, bộ lọc cosin nâng có hệ số uốn lọc 0,25.\na) Tính tốc độ ký hiệu.\nb) Tính băng thông truyền qua.\nc) Tính hiệu quả sử dụng phổ.', dapAn: 'Câu 1 (2 điểm): Nêu đúng lấy mẫu, lượng tử hóa, mã hóa (1 điểm). Lấy mẫu 8 kHz, 8 bit mỗi mẫu: 8000 x 8 = 64 kbit/s (1 điểm).\nCâu 2 (2 điểm): Mỗi tiêu chí so sánh đúng được điểm như sau.\n| Tiêu chí | QPSK | 16-QAM | Điểm |\n| Số bit trên ký hiệu | 2 | 4 | 0,5 |\n| Băng thông | Gấp đôi 16-QAM | Bằng một nửa QPSK | 0,75 |\n| Chống nhiễu | Tốt hơn | Kém hơn, cần S/N cao hơn | 0,75 |\nCâu 3 (3 điểm):\na) 30 dB tương ứng 1000 lần; C = 3100 x log2(1001) ≈ 30,9 kbit/s (1,5 điểm).\nb) S/N = 2^(40/3,1) - 1 ≈ 7660 lần ≈ 38,8 dB (1,5 điểm).\nCâu 4 (3 điểm):\na) Rs = 20/4 = 5 Mbaud (1 điểm).\nb) B = 5 x (1 + 0,25) = 6,25 MHz (1 điểm).\nc) 20/6,25 = 3,2 bit/s/Hz (1 điểm).' } },
      { ten: 'Thông tin quang, 90 phút', d: { ...DE, hocPhan: 'Hệ thống thông tin quang', cauHoi: 'Câu 1 (2 điểm): Nêu các nguyên nhân gây suy hao trong sợi quang. Giải thích vì sao cửa sổ 1550 nm được dùng cho tuyến đường dài.\nCâu 2 (2 điểm): Sợi quang có chiết suất lõi n1 = 1,48, chiết suất vỏ n2 = 1,46.\na) Tính khẩu độ số.\nb) Tính góc nhận ánh sáng lớn nhất từ không khí.\nCâu 3 (3 điểm): Tuyến quang dài 60 km, bước sóng 1550 nm, có các thông số:\n| Thông số | Giá trị |\n| Công suất phát | 2 dBm |\n| Độ nhạy máy thu | -28 dBm |\n| Suy hao sợi | 0,25 dB/km |\n| Mối hàn, 4 km một mối | 0,05 dB/mối |\n| Hai đầu nối | 0,5 dB/đầu |\n| Dự phòng | 3 dB |\na) Tính tổng suy hao và công suất thu.\nb) Kết luận tuyến có đạt yêu cầu không, độ dư bao nhiêu dB?\nCâu 4 (3 điểm): Sợi có hệ số tán sắc 17 ps/(nm.km), nguồn phát có độ rộng phổ 0,08 nm, tuyến dài 60 km.\na) Tính độ giãn xung do tán sắc.\nb) Yêu cầu độ giãn xung không quá một phần tư chu kỳ bit. Tuyến dùng được ở 2,5 Gbit/s và 10 Gbit/s không?', dapAn: 'Câu 1 (2 điểm): Hấp thụ, tán xạ Rayleigh, uốn cong, mối hàn và đầu nối (1 điểm). Suy hao nhỏ nhất, khoảng 0,2 dB/km, và có bộ khuếch đại quang EDFA (1 điểm).\nCâu 2 (2 điểm):\na) NA = căn(1,48² - 1,46²) ≈ 0,242 (1 điểm).\nb) Góc nhận lớn nhất = arcsin(0,242) ≈ 14 độ (1 điểm).\nCâu 3 (3 điểm):\na) Sợi 60 x 0,25 = 15 dB; mối hàn 14 x 0,05 = 0,7 dB; đầu nối 1 dB. Tổng 16,7 dB; công suất thu 2 - 16,7 = -14,7 dBm (2 điểm).\nb) Quỹ công suất 30 dB; độ dư 30 - 16,7 - 3 = 10,3 dB, đạt yêu cầu (1 điểm).\nCâu 4 (3 điểm):\na) 17 x 60 x 0,08 = 81,6 ps (1 điểm).\nb) Ở 2,5 Gbit/s: chu kỳ bit 400 ps, một phần tư là 100 ps, đạt (1 điểm). Ở 10 Gbit/s: một phần tư là 25 ps, không đạt, cần bù tán sắc hoặc dùng nguồn phổ hẹp hơn (1 điểm).' } },
      { ten: 'Truyền sóng và vi ba, 60 phút', d: { ...DE, hocPhan: 'Truyền sóng và anten', thoiGian: '60', cauHoi: 'Câu 1 (3 điểm): Nêu các phương thức truyền sóng vô tuyến và dải tần áp dụng của từng phương thức.\nCâu 2 (4 điểm): Tuyến vi ba dài 20 km, tần số 7,5 GHz. Công suất phát 27 dBm, độ lợi mỗi anten 38 dBi, tổng suy hao phi đơ 4 dB, độ nhạy máy thu -74 dBm.\na) Tính suy hao không gian tự do.\nb) Tính công suất thu.\nc) Tính độ dự trữ pha đinh.\nCâu 3 (3 điểm): Với tuyến ở câu 2, tính bán kính vùng Fresnel thứ nhất tại điểm giữa tuyến và khoảng hở tối thiểu bằng 60% bán kính này. Nêu ý nghĩa.', dapAn: 'Câu 1 (3 điểm): Sóng đất (dưới khoảng 3 MHz), sóng trời phản xạ tầng điện ly (khoảng 3 đến 30 MHz), sóng không gian trong tầm nhìn thẳng (trên 30 MHz); mỗi ý 1 điểm.\nCâu 2 (4 điểm):\na) 32,44 + 20lg(20) + 20lg(7500) ≈ 136,0 dB (1,5 điểm).\nb) 27 + 38 + 38 - 136 - 4 = -37 dBm (1,5 điểm).\nc) -37 - (-74) = 37 dB (1 điểm).\nCâu 3 (3 điểm): r = 17,32 x căn(20/(4 x 7,5)) ≈ 14,1 m (1,5 điểm); 60% là 8,5 m (0,5 điểm). Giữ khoảng hở này thì suy hao gần bằng suy hao không gian tự do (1 điểm).' } },
      { ten: 'Mạng máy tính, 60 phút', d: { ...DE, hocPhan: 'Mạng máy tính', thoiGian: '60', cauHoi: 'Câu 1 (3 điểm): So sánh TCP và UDP theo bốn tiêu chí: thiết lập kết nối, độ tin cậy, độ trễ, ứng dụng.\nCâu 2 (4 điểm): Cho mạng 192.168.10.0/24. Chia mạng con theo VLSM cho bốn mạng cần 100, 50, 25 và 2 máy. Với mỗi mạng, ghi địa chỉ mạng, tiền tố, dải địa chỉ dùng được và địa chỉ quảng bá.\nCâu 3 (3 điểm): Máy tính A ping được cổng mặc định nhưng không ping được máy B ở mạng khác. Trình bày trình tự kiểm tra và lệnh sử dụng ở mỗi bước.', dapAn: 'Câu 1 (3 điểm): Mỗi tiêu chí đúng 0,75 điểm.\nCâu 2 (4 điểm): Mỗi mạng đúng 1 điểm.\n| Số máy | Địa chỉ mạng | Dải dùng được | Quảng bá |\n| 100 | 192.168.10.0/25 | .1 đến .126 | .127 |\n| 50 | 192.168.10.128/26 | .129 đến .190 | .191 |\n| 25 | 192.168.10.192/27 | .193 đến .222 | .223 |\n| 2 | 192.168.10.224/30 | .225 đến .226 | .227 |\nCâu 3 (3 điểm): Kiểm tra địa chỉ và cổng mặc định của B; kiểm tra bảng định tuyến; dò đường bằng tracert; kiểm tra tường lửa và danh sách truy nhập. Mỗi bước đúng kèm lệnh 0,75 điểm.' } }],
    'de-thi-trac-nghiem': [
      { ten: 'Cơ sở kỹ thuật thông tin, 10 câu', d: { ...TNDE, hocPhan: 'Cơ sở kỹ thuật thông tin', cauHoi: bo(TN1), dapAn: da(TN1) } },
      { ten: 'Mạng máy tính, 10 câu', d: { ...TNDE, hocPhan: 'Mạng máy tính', cauHoi: bo(TN2), dapAn: da(TN2) } }],
    'tron-de': [{ ten: 'Cơ sở kỹ thuật thông tin, 10 câu', d: { ...TRON, hocPhan: 'Cơ sở kỹ thuật thông tin', cauHoi: TN1 } }, { ten: 'Mạng máy tính, 10 câu', d: { ...TRON, hocPhan: 'Mạng máy tính', cauHoi: TN2 } }],
    'phieu-cham': [
      { ten: 'Bài tập lớn', d: { tenBai: 'Bài tập lớn', tieuChi: 'Phân tích yêu cầu, chọn phương án có so sánh, có lý do | 2\nThiết kế, tính toán đúng, đủ thông số | 2,5\nKết quả mô phỏng hoặc đo thử, có nhận xét sai lệch | 2\nBáo cáo đúng cấu trúc, hình và bảng có tên, trích dẫn đủ | 1,5\nTrình bày rõ, trả lời đúng câu hỏi | 1,5\nPhân công rõ, mọi thành viên nắm nội dung | 0,5' } },
      { ten: 'Thuyết trình nhóm', d: { tenBai: 'Thuyết trình nhóm', tieuChi: 'Nội dung đúng trọng tâm, số liệu có nguồn | 3\nCấu trúc mạch lạc, có mở đầu và kết luận | 1,5\nSlide dễ đọc, hình minh họa phù hợp | 1,5\nNói rõ, tương tác với người nghe, không đọc slide | 1,5\nTrả lời câu hỏi | 1,5\nĐúng thời gian, phối hợp giữa các thành viên | 1' } },
      { ten: 'Bài thực hành', d: { tenBai: 'Bài thực hành [số]', tieuChi: 'Chuẩn bị bài, trả lời câu hỏi đầu giờ | 2\nĐấu nối, thao tác đúng quy trình | 2\nAn toàn, giữ gìn thiết bị | 1\nSố liệu đủ, trung thực, đúng đơn vị | 2\nXử lý số liệu, vẽ đồ thị, tính sai số | 1,5\nNhận xét, trả lời câu hỏi | 1,5' } }],
    'phieu-giao-de-tai': [
      { ten: 'Đề tài thiết kế, chế tạo', d: { loai: 'ĐỒ ÁN TỐT NGHIỆP', yeuCau: '- Tìm hiểu tổng quan về [hệ thống], các giải pháp hiện có và hạn chế.\n- Đề xuất sơ đồ khối, tính chọn linh kiện, thiết kế mạch nguyên lý và mạch in.\n- Viết chương trình điều khiển [chức năng].\n- Lắp ráp, đo thử, đánh giá theo các chỉ tiêu: [chỉ tiêu 1], [chỉ tiêu 2].\n- Viết báo cáo, chuẩn bị slide bảo vệ.', sanPham: '- 01 mẫu sản phẩm hoạt động được, kèm bản vẽ và mã nguồn.\n- 03 quyển báo cáo in, 01 bản mềm.\n- Slide trình bày, video chạy thử dài 2 đến 3 phút.', taiLieu: '- [Tên sách, giáo trình].\n- [Tài liệu kỹ thuật của linh kiện chính].\n- [Bài báo, tiêu chuẩn liên quan].' } },
      { ten: 'Đề tài mô phỏng, nghiên cứu lý thuyết', d: { loai: 'ĐỒ ÁN TỐT NGHIỆP', yeuCau: '- Trình bày cơ sở lý thuyết của [kỹ thuật, thuật toán].\n- Xây dựng mô hình mô phỏng bằng [phần mềm], nêu rõ tham số.\n- So sánh kết quả với lý thuyết hoặc công bố trước đó.\n- Đánh giá ảnh hưởng của [tham số] đến [chỉ tiêu].\n- Viết báo cáo, chuẩn bị slide bảo vệ.', sanPham: '- Mã nguồn mô phỏng có chú thích, chạy lại được.\n- Bộ số liệu và đồ thị kết quả.\n- Quyển báo cáo và slide.', taiLieu: '- [Tên sách, giáo trình].\n- [Bài báo gốc của phương pháp].' } }],
    'nhan-xet-khoa-luan': [
      { ten: 'Giảng viên hướng dẫn', d: { vaiTro: 'huongdan', noiDung: '- Đồ án giải quyết [vấn đề], phù hợp với chuyên ngành.\n- Sinh viên đã hoàn thành [các nội dung chính] theo phiếu giao đề tài.\n- Kết quả: [chỉ tiêu đo được], [so với yêu cầu].', hinhThuc: '- Quyển gồm [số] trang, [số] chương, bố cục hợp lý; hình vẽ, bảng biểu rõ ràng.\n- Cần thống nhất [cách trích dẫn, thuật ngữ].', thaiDo: '- Gặp giảng viên đúng lịch, chủ động đề xuất phương án.\n- Hoàn thành đúng tiến độ.', hanChe: '- Ưu điểm: [ưu điểm nổi bật].\n- Hạn chế: [hạn chế, hướng khắc phục].', ketLuan: 'co' } },
      { ten: 'Giảng viên phản biện', d: { vaiTro: 'phanbien', noiDung: '- Đề tài có ý nghĩa [thực tiễn, khoa học]; mục tiêu rõ ràng.\n- Phương pháp thực hiện [phù hợp]; số liệu [đủ, chưa đủ] để kết luận.\n- Kết quả chính: [kết quả].', hinhThuc: '- Trình bày [rõ ràng]; còn lỗi ở trang [số].\n- Tài liệu tham khảo [số] mục, cần bổ sung [loại tài liệu].', thaiDo: '', hanChe: '- Hạn chế: [hạn chế].\nCâu hỏi 1: [Câu hỏi về phương pháp].\nCâu hỏi 2: [Câu hỏi về kết quả].', ketLuan: 'co' } },
      { ten: 'Bản trống để viết tay', d: { noiDung: '', hinhThuc: '', thaiDo: '', hanChe: '', diem: '', ketLuan: '' } }],
    'thuyet-minh-de-tai': [
      { ten: 'Có gợi ý từng mục', d: { capThiet: '[Vấn đề đang gặp ở đơn vị, ngành: nêu số liệu, ai bị ảnh hưởng.]\n[Các cách làm hiện nay và điểm chưa đáp ứng.]\nVì vậy, việc nghiên cứu [nội dung] là cần thiết, giúp [lợi ích đo được].', tongQuan: 'Ngoài nước: [2 đến 3 công trình gần đây, đạt được gì, còn hạn chế gì], [1], [2].\nTrong nước: [các nhóm nghiên cứu, sản phẩm liên quan], [3].\nKhoảng trống: [điểm chưa ai làm hoặc chưa phù hợp điều kiện của đơn vị].', mucTieu: '- Mục tiêu chung: [xây dựng, thiết kế, đề xuất ...].\n- Mục tiêu cụ thể 1: [kết quả, chỉ tiêu đo được].\n- Mục tiêu cụ thể 2: [kết quả, chỉ tiêu đo được].', phuongPhap: '- Đối tượng: [đối tượng nghiên cứu].\n- Phạm vi: [phòng thí nghiệm, học phần, dải tần ...].\n- Phương pháp: nghiên cứu tài liệu; mô hình hóa, mô phỏng bằng [phần mềm]; chế tạo mẫu; đo thử và so sánh.' } },
      { ten: 'Bản trống để viết tay', d: { capThiet: '', tongQuan: '', mucTieu: '', phuongPhap: '' } }],
    'bao-cao-thanh-tich': [
      { ten: 'Có gợi ý từng mục', d: { namSinh: '[ngày, tháng, năm]', queQuan: '[xã, tỉnh]', trinhDo: '[Thạc sĩ, chuyên ngành]', nhiemVu: 'Giảng dạy các học phần [tên học phần]; hướng dẫn đồ án; nghiên cứu khoa học; cố vấn học tập lớp [tên lớp].', ketQua: '- Giảng dạy: [số] giờ chuẩn, đạt [..%] định mức; điểm phản hồi của sinh viên [điểm]/5.\n- Hướng dẫn: [số] đồ án tốt nghiệp, [số] nhóm sinh viên nghiên cứu khoa học.\n- Biên soạn: [số] bài thực hành, [số] chương giáo trình.\n- Phục vụ: [số] buổi coi thi, cố vấn học tập lớp [tên lớp], [..%] sinh viên lên lớp đúng tiến độ.', sangKien: '- Sáng kiến: [tên sáng kiến], được công nhận theo Quyết định số [số]. Áp dụng tại [nơi áp dụng], hiệu quả: [giảm bao nhiêu thời gian, chi phí].\n- Đề tài, bài báo: [tên, vai trò, kết quả nghiệm thu].', phongTrao: '- Chấp hành chủ trương, chính sách, pháp luật và nội quy của đơn vị.\n- Tham gia [phong trào, hội thi], đạt [kết quả].', xepLoaiNam: '[năm] | Hoàn thành tốt nhiệm vụ | [số, ngày, cơ quan]\n[năm] | Hoàn thành xuất sắc nhiệm vụ | [số, ngày, cơ quan]', danhHieu: '[năm] | Lao động tiên tiến | [số, ngày, cơ quan]', khenThuong: '[năm] | Giấy khen | [số, ngày, cơ quan]' } },
      { ten: 'Bản trống để viết tay', d: { namSinh: '', queQuan: '', trinhDo: '', ketQua: '', sangKien: '', phongTrao: '', xepLoaiNam: '', danhHieu: '', khenThuong: '' } }],
    'kiem-diem': [
      { ten: 'Có gợi ý từng mục', d: { tuTuong: '- Chấp hành chủ trương, chính sách, pháp luật và quy định của đơn vị.\n- Tham gia đầy đủ các đợt học tập, sinh hoạt: [nội dung].', daoDuc: '- Giữ gìn đạo đức nhà giáo, đoàn kết với đồng nghiệp, tôn trọng sinh viên.\n- Thực hiện đúng giờ giấc, quy chế chuyên môn.', nhiemVu: '- Giảng dạy: [số] giờ chuẩn, đạt [..%] định mức; hoàn thành đúng tiến độ, nộp điểm đúng hạn.\n- Nghiên cứu khoa học: [đề tài, bài báo, sáng kiến].\n- Công tác khác: [cố vấn học tập, coi thi, xây dựng phòng thí nghiệm].', hocTap: '- Tham gia [khóa học, tập huấn], [chứng chỉ].\n- Tự học [công cụ, phương pháp] và áp dụng vào học phần [tên].', hanChe: '- [Hạn chế cụ thể, ví dụ: chưa hoàn thành bài báo theo kế hoạch].\n- Nguyên nhân: [chủ quan, khách quan].', phuongHuong: '- [Việc sẽ làm, thời hạn, kết quả cần đạt].\n- [Việc sẽ làm, thời hạn, kết quả cần đạt].' } },
      { ten: 'Bản trống để viết tay', d: { tuTuong: '', daoDuc: '', nhiemVu: '', hocTap: '', hanChe: '', phuongHuong: '', xepLoai: '' } }],
    'bien-ban-cham-thi': null
  };
  delete TH['bien-ban-cham-thi'];
  if (isNode) module.exports = TH; else root.OfficeTH = TH;
})(typeof window !== 'undefined' ? window : globalThis);
