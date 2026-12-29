/* content.js: chữ trong game. Câu nào in đậm trong kịch bản thì giữ nguyên văn. */
'use strict';
/* chỗ ngồi thật ở bàn bếp, và thứ tự thời gian của sáu tấm ảnh: vừa là đáp án, vừa là cảnh trong ký ức */
G.SEAT = [['an', -.55, -.26], ['vy', .12, -.3], ['mai', -.5, .27], ['thu', .3, .3]];
G.POLA = [{ k: 'gate', c: 'ngày đầu', b: 'Dọn vào B4, năm nhất' }, { k: 'meal', c: 'bếp tầng 4', b: 'Nồi lẩu đầu tiên, Tết năm nhất' }, { k: 'bus', c: 'đi biển!!', b: 'Hè năm hai' }, { k: 'roof', c: 'sân thượng', b: 'Đêm chia tay năm ba' }, { k: 'model', c: 'thức trắng', b: 'Dựng mô hình, năm cuối' }, { k: 'last', c: 'đêm cuối', b: '22 tháng 10, trước lúc mất điện' }];
const SCENES = G.SCENES = [
  { id: 'cong', n: 'Cổng ký túc xá', lv: 'gate', p: [0.6, 13.2], yaw: 0, pitch: .10 },
  { id: 'sanh', n: 'Sảnh B4', lv: 'lobby', p: [.9, 2.6], yaw: .16, pitch: -.02 },
  { id: 'hanh-lang', n: 'Hành lang tầng 4', lv: 'floor4', p: [.35, 1.2], yaw: 0, pitch: -.03 },
  { id: 'p406', n: 'Phòng 406 của Thư', lv: 'floor4', p: [-2.0, -3.9], yaw: 1.02, pitch: -.08 },
  { id: 'bep', n: 'Bếp chung', lv: 'floor4', p: [-1.95, -11.4], yaw: 1.0, pitch: -.1 },
  { id: 'p404', n: 'Phòng 404 của Mai', lv: 'floor4', p: [-2.0, -19.1], yaw: .82, pitch: -.07 },
  { id: 'san-thuong', n: 'Sân thượng', lv: 'roof', p: [2.4, 5.2], yaw: .42, pitch: -.04 },
  { id: 'p402', n: 'Phòng 402', lv: 'floor4', p: [.5, -31.1], yaw: .1, pitch: -.12 }
];

/* kind: may (đánh máy), oly (vở ô ly), giay (giấy rời), anh (ảnh), bang (băng cassette), vat (đồ vật) */
G.DOCS = {
  thongbao: { ch: 0, t: 'Thông báo tháo dỡ', kind: 'may', stamp: 1, h: 'Thông báo', b: 'Tòa B4 sẽ bị tháo dỡ vào sáng mai. Máy vào lúc 6 giờ.\n\nĐề nghị không ai ở lại trong tòa nhà sau 22 giờ đêm nay. Đồ đạc còn sót lại trong các phòng sẽ được xử lý cùng công trình.', s: 'Ban quản lý ký túc xá', vo: ['an', 'Sáng mai là không còn gì nữa.'] },
  denpin: { ch: 0, t: 'Đèn pin', kind: 'vat', b: 'Đèn pin của phòng trực. Pin còn yếu nhưng vẫn sáng.\n\nBấm F để bật hoặc tắt.' },
  sotruc: { ch: 0, t: 'Sổ trực', kind: 'oly', hand: 'thu', h: 'Sổ trực tòa B4', b: 'Tầng 2: đã trả phòng, khóa.\nTầng 3: đã trả phòng, khóa.\nTầng 4: điện hành lang chập chờn, chưa sửa.\n\nPhòng 402 – niêm phong. Không tự ý mở.\n\nTối nay, 20 giờ: cho mượn chìa tầng 4.', s: 'Bình', vo: ['an', '402... Mình cứ nghĩ căn phòng đó đã bị dọn sạch từ lâu rồi.'] },
  phongbi: { ch: 0, t: 'Phong bì không tên', kind: 'giay', hand: 'vy2', h: '', b: 'Trước khi nơi này biến mất, có một sự thật em nên tự mở ra.', kem: 'chìa khóa phòng 402', vo: ['an', 'Nét chữ này không phải của ai trong tụi mình. Ai lại muốn mình quay về đúng đêm nay?'] },
  cudan: { ch: 0, t: 'Danh sách cư dân tầng 4', kind: 'may', h: 'Tầng 4, danh sách cư dân', b: '401   đã rời đi\n402   niêm phong\n403   đã rời đi\n404   Mai, đã rời đi\n405   đã rời đi\n406   Thư, đã rời đi\n\nAn: đã rời đi\nVy: đã rời đi, không báo trước', vo: ['an', 'Không báo trước. Đúng kiểu của Vy.'] },
  bienban402: { ch: 0, t: 'Biên bản niêm phong 402', kind: 'may', stamp: 1, h: 'Biên bản niêm phong', b: 'Phòng 402, tầng 4, tòa B4.\n\nLý do: phục vụ kiểm tra sự cố điện.\nHiện trạng: cửa khóa, đã dán giấy niêm phong. Đồ đạc bên trong giữ nguyên.', s: 'Người lập: cô Bình' },
  cauchi: { ch: 0, t: 'Cầu chì dự phòng', kind: 'vat', b: 'Cầu chì sứ loại cũ. Vừa khít ổ trống trên bảng điện ở sảnh.' },
  huongdan: { ch: 0, t: 'Giấy hướng dẫn bảng điện', kind: 'giay', hand: 'thu', h: '', b: 'Nguồn phụ cầu thang: gắn cầu chì dự phòng, bật CB-2 trước, sau đó CB-1.', vo: ['an', 'Cô Bình vẫn giữ mọi thứ theo kiểu cũ.'] },

  sotay: { ch: 0, t: 'Trang sổ tay của cô Bình', kind: 'oly', hand: 'thu', phone: 1, h: 'Vy, phòng 402', b: 'Hôm trả phòng con bé có để lại số. Mực lem, chỉ còn đọc được ba số cuối:\n\n____ ___ 402', vo: ['an', 'Số điện thoại của Vy... còn thiếu hai đoạn.'] },
  lich: { ch: 1, t: 'Lịch của Thư', kind: 'lich', b: '', vo: ['an', 'Hai mươi hai tháng Mười. Đêm đó.'] },
  checklist: { ch: 1, t: 'Checklist tiến độ', kind: 'oly', hand: 'thu', h: 'Trước ngày công bố', b: '✓ In lại bản vẽ khổ A1\n✓ Mai xong ảnh thuyết trình\n✓ An chốt concept\n~Kiểm tra lại mạch đèn – Vy phụ trách~\n✓ Đóng hồ sơ, bọc nilon', vo: ['an', 'Dòng này bị gạch mạnh tay quá. Chắc Vy tự gạch, cậu ấy ghét bị ai kiểm tra.'] },
  notethu: { ch: 1, t: 'Note của Thư', kind: 'oly', hand: 'thu', h: '', b: 'Mình biết mọi thứ đang căng, nhưng đừng để chỉ vì muốn tốt hơn mà ai đó phải tự quyết thay cả nhóm.', s: 'Thư', kem: 'chìa khóa bếp chung, ảnh nhóm thiếu một góc' },
  anhnhom: { ch: 1, t: 'Ảnh nhóm thiếu một góc', kind: 'anh', img: 'roof', torn: 1, b: 'Góc phải trên bị xé mất.' },
  deadline: { ch: 1, t: 'Bảng deadline', kind: 'giay', hand: 'thu', h: 'Phân việc', b: 'An: concept tổng thể\nVy: kỹ thuật, điện, cơ cấu mô hình\nMai: hình ảnh, thuyết trình, tư liệu\nThư: tiến độ, hồ sơ, timeline\n\nĐỪNG SỬA THÊM GÌ NỮA\n\nNhắc: Mai trực bếp thứ Tư', vo: ['an', 'Ngày đó tụi mình chia việc rõ ràng lắm.'] },

  coc: { ch: 2, t: 'Bốn chiếc cốc', kind: 'coc', b: 'An, Vy, Mai, Thư. Mỗi người một màu, không ai dùng nhầm của ai.' },
  trucbep: { ch: 2, t: 'Bảng trực bếp', kind: 'giay', hand: 'mai', h: 'Trực bếp tầng 4', b: 'Thứ Hai: An\nThứ Ba: Thư\nThứ Tư: Mai\nThứ Năm: Vy\n\nThư hay về trễ, ngồi gần cửa cho tiện.', sym: 'nuoc' },
  notetulanh: { ch: 2, t: 'Note trên tủ lạnh', kind: 'giay', hand: 'mai', h: '', b: 'Cốc ai nấy rửa!\n\nGhế cạnh radio là của Vy, cấm ai giành đài.', s: 'Mai' },
  anhbep: { ch: 2, t: 'Ảnh bếp tầng 4', kind: 'anh', img: 'meal', hand: 'mai', b: 'Mai ngồi cạnh cửa sổ, canh nắng để chụp hình.' },
  danhthiep: { ch: 2, t: 'Danh thiếp cũ', kind: 'may', phone: 1, h: 'Tiệm điện tử', b: 'Sửa quạt, radio, mạch đèn.\nChỗ Vy làm thêm.\n\nGóc dưới bị nước làm nhòe, chỉ còn đọc được:\n0404 ___ ___' },
  cassette1: { ch: 2, t: 'Cassette 1', kind: 'bang', h: 'Bếp, tối thứ Bảy', kem: 'chìa khóa phòng 404, dán sau băng', tape: [['mai', 'Ghi âm rồi nha, ai nói bậy là lưu lại hết đó.', 0.85], ['vy', 'Thư ơi, cái cốc này của ai mà mẻ miếng vậy?', 4.06], ['thu', 'Cái đó của cậu chứ ai. Màu đỏ kìa.', 6.64], ['an', 'Sau này có nhà riêng, tụi mình vẫn ăn chung một bếp nha.', 9.65], ['mai', 'Hứa rồi đó. Băng còn chạy nha.', 12.98]] },
  bienbansua: { ch: 2, t: 'Hồ sơ sửa chữa tầng 4', kind: 'may', stamp: 1, h: 'Biên bản sửa chữa tầng 4', b: 'Mã hồ sơ: 2140\nMất điện toàn tầng lúc 21 giờ 40. Mưa lớn, nước dột vào hành lang.\n\nChập điện cục bộ có dấu hiệu từ thiết bị tự lắp đặt.', vo: ['an', 'Vậy là đêm đó chập điện thật. Thiết bị tự lắp... Lại là Vy.'] },
  mach: { ch: 2, t: 'Sơ đồ mạch vẽ tay', kind: 'mach', b: 'Nét chữ của Vy. Có một nhánh vẽ thêm bằng mực đỏ.', vo: ['an', 'Vy chưa từng cho nhóm xem bản này.'] },

  polaroid: { ch: 3, t: 'Sáu tấm polaroid', kind: 'polaroid', b: '' },
  anhxe: { ch: 3, t: 'Ảnh nhóm bị xé góc', kind: 'anh', img: 'roof', torn: 1, b: 'Cùng tấm với ảnh trong ngăn kéo của Thư. Cả hai đều mất đúng một góc.' },
  thumai: { ch: 3, t: 'Thư chưa gửi của Mai', kind: 'oly', hand: 'mai', h: 'Gửi An, gửi Vy', b: 'An à, mình biết cậu đang tổn thương vì thấy mình bị Vy vượt qua. Còn Vy thì càng lúc càng tự làm mọi thứ một mình.\n\nThi xong tụi mình ngồi lại nói chuyện nha. Cả bốn đứa. Mình sẽ nấu cơm.', s: 'Mai', kem: 'chìa khóa sân thượng', vo: ['an', 'Lá thư này chưa bao giờ được gửi.'] },
  anhroof: { ch: 3, t: 'Ảnh đêm sân thượng', kind: 'anh', img: 'roof', b: 'Đừng để sau này tụi mình thành người lạ.', hand: 'mai', sym: 'sao' },
  cassette2: { ch: 3, t: 'Cassette 2', kind: 'bang', h: 'Không đề', vo: ['an', 'Cậu ấy không cãi một câu. Với mình, vậy là nhận rồi. Mà sao băng đứt ngang ở đây?'], tape: [['an', 'Cậu giấu mấy bản mạch đó để làm gì?', 1.35], ['', '(Vy im lặng.)', 4.34], ['an', 'Chìa khóa 402 cậu cũng giữ luôn. Đây là đồ của cả nhóm mà.', 6.04], ['an', 'Nếu cậu muốn lấy hết thì cứ lấy đi.', 11.24], ['', '(Cửa đóng sầm. Băng bị cắt ngang ở đây.)', 13.85]] },

  capsule: { ch: 4, t: 'Hộp thời gian', kind: 'giay', hand: 'vy', h: '', b: 'Nếu ngày mai mọi chuyện hỏng hết, ít nhất cũng phải có một người giữ lại thứ bọn mình đã làm...', kem: 'chìa khóa phụ 402, góc ảnh bị xé', vo: ['an', 'Giữ lại... cho ai?'] },
  anhdu: { ch: 4, t: 'Ảnh nhóm hoàn chỉnh', kind: 'anh', img: 'roof', hand: 'mai', b: 'Đủ bốn đứa rồi.' },
  notexe: { ch: 4, t: 'Mẩu giấy bị xé', kind: 'giay', hand: 'vy', phone: 1, h: '', b: '...số mới nè, đừng làm mất:\n\n____ 406 ___' },
  chaucay: { ch: 4, t: 'Chậu cây của Vy', kind: 'vat', b: 'Cây héo từ lâu. Trên chậu còn dán tên bốn đứa.' },

  toinay: { ch: 5, t: 'Tờ giấy viết tối nay', kind: 'giay', hand: 'vy', h: 'An,', b: 'Tối nay mình có ghé. Cô Bình cho mượn chìa. Phong bì cũng là cô viết giùm, vì mình viết hoài không xong.\n\nMình pha trà, để đèn sáng cho cậu dễ tìm, rồi ngồi đợi. Mà càng đợi càng sợ. Mình sợ gặp cậu hơn là sợ cậu không tới.\n\nCuốn băng trong máy là nửa sau của đêm đó. Cậu chưa nghe bao giờ.', s: 'Vy', vo: ['an', 'Người vừa ở đây... là Vy.'] },
  cassette2b: { ch: 5, t: 'Nửa sau của cassette 2', kind: 'bang', h: 'Không đề, phần còn lại', tape: [['', '(Cửa đóng sầm.)', 0.7], ['vy', 'Không phải giấu... Mạch hở rồi An. Mình vừa mới phát hiện ra.', 2.6], ['vy', 'Mình định nói với cậu ngay tối nay.', 6.24], ['vy', 'An ơi, cậu vẫn còn ở đó không?', 9.68], ['', '(Tiếng mưa. Đèn nổ lách tách.)', 12.72], ['vy', 'Nước vô tới hành lang rồi. Phải đem mô hình đi chỗ khác đã.', 15.82]], vo: ['an', 'Cậu ấy có trả lời. Mình đã ra tới cửa rồi.'] },
  banchep: { ch: 5, t: 'Bản giấy than của checklist', kind: 'oly', hand: 'thu', h: 'Trước ngày công bố', b: '✓ In lại bản vẽ khổ A1\n✓ Mai xong ảnh thuyết trình\n✓ An chốt concept\n~Kiểm tra lại mạch đèn – Vy phụ trách~\n\nBên lề, nét chữ khác:\nKhỏi kiểm nữa, trễ giờ nộp rồi. – An', vo: ['an', 'Nét gạch này... là của mình.'] },
  mohinh: { ch: 5, t: 'Mô hình dự thi', kind: 'vat', b: 'Được phủ vải, kê cao khỏi sàn. Không một giọt nước nào chạm tới.', vo: ['an', 'Mình cứ tin là cậu ấy đem nó đi rồi.'] },
  nhanloi: { ch: 5, t: 'Bản nhận lỗi', kind: 'oly', hand: 'vy', h: 'Bản nhận lỗi', b: 'Em là Vy, phụ trách phần điện của mô hình. Em đã tự ý chỉnh sửa mạch vào phút chót mà không báo cho nhóm.\n\nSự cố là do em. Các bạn An, Mai, Thư không biết việc này.', s: 'Vy' },
  kiemtra: { ch: 5, t: 'Biên bản kiểm tra', kind: 'may', stamp: 1, h: 'Kết quả kiểm tra sự cố', b: 'Nguyên nhân liên quan đến mạch điện tự chỉnh sửa trong mô hình.\n\nBản vẽ gốc, mô hình và hồ sơ được chuyển vào phòng 402 trước khi nước tràn qua hành lang.' },
  thuvy: { ch: 5, t: 'Thư của Vy gửi An', kind: 'oly', hand: 'vy', h: 'An,', b: 'Mình đã sửa hệ thống mà không nói với mọi người. Mình nghĩ chỉ cần làm tốt hơn một chút, nhóm sẽ thắng.\n\nKhi mọi thứ hỏng, mình nghe lại câu cậu nói và nghĩ có lẽ cậu nói đúng. Mình không đủ can đảm nhìn mọi người thất vọng. Nên mình để mọi người ghét mình, còn hơn biết mình là nguyên nhân thật sự.\n\nNhưng bản vẽ và mô hình không đáng bị mất theo lỗi đó.\n\nĐừng kể với Mai và Thư. Mình không muốn tụi nó thương hại.', s: 'Vy' },
  cassette3: { ch: 5, t: 'Cassette cuối', kind: 'bang', h: 'Gửi An', tape: [['vy', 'Mình đã nghĩ chỉ cần im lặng nhận hết thì mọi người sẽ ổn hơn.', 1.45], ['vy', 'Nhưng hóa ra để người khác sống với một hiểu lầm cũng là một kiểu ích kỷ.', 6.27], ['vy', 'Nếu người mở căn phòng này là cậu, An... thì xin lỗi.', 11.45], ['vy', 'Không phải vì mình đã rời đi. Mà vì mình đã để cậu ở lại với phiên bản tồi nhất của sự thật.', 16.03]] }
};
G.CH = ['Sảnh ký túc xá', 'Phòng 406 của Thư', 'Bếp chung', 'Phòng 404 của Mai', 'Sân thượng', 'Phòng 402'];
