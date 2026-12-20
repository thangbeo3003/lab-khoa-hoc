// DANH MỤC BÀI HỌC HOÁ 10, 11, 12 (bộ SGK Kết nối tri thức với cuộc sống): 78 bài, mỗi bài SGK một dòng. Menu Khối → Chương → Bài đọc tệp này.
// Chỉ chứa thông tin tham chiếu: mã bài, khối, số và tên chương, số và tên bài SGK, trang, đợt làm (1 làm trước), loại (thi-nghiem = có bàn thí nghiệm, mo-hinh = mô phỏng không dùng bàn).
// Mã bài (CHEM10-04…), đợt (wave) và THỨ TỰ LÀM (order: 1 làm đầu tiên) lấy đúng theo mục "Thứ tự làm" trong danh mục của dự án STEMLabs; chủ 25/11: "dựng theo thứ tự các bài theo tài liệu đã đưa". KHÔNG chép tên thí nghiệm, mô tả hay bài toán ứng dụng của STEMLabs vào đây (kho này công khai).
// Bài nào đã dựng thì khai ở READY: mã → đường mở bài và các mode đã có ('2d' | '3d' | 'thuc-te'). Mode mở bằng cùng href thêm &mode=2d | 3d | thuc-te. label (tuỳ chọn): nhãn phụ, ví dụ 'Thử nghiệm'.
export const LESSONS = [
  {"code": "CHEM10-07", "order": 11, "grade": 10, "chapter": 1, "chapterTitle": "Cấu tạo nguyên tử", "lesson": 1, "lessonTitle": "Thành phần của nguyên tử", "pages": "13–16", "wave": 1, "kind": "mo-hinh"},
  {"code": "CHEM10-08", "order": 42, "grade": 10, "chapter": 1, "chapterTitle": "Cấu tạo nguyên tử", "lesson": 2, "lessonTitle": "Nguyên tố hoá học", "pages": "17–20", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM10-01", "order": 29, "grade": 10, "chapter": 1, "chapterTitle": "Cấu tạo nguyên tử", "lesson": 3, "lessonTitle": "Cấu trúc lớp vỏ electron nguyên tử", "pages": "21–25", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM10-26", "order": 52, "grade": 10, "chapter": 1, "chapterTitle": "Cấu tạo nguyên tử", "lesson": 4, "lessonTitle": "Ôn tập chương 1", "pages": "26–27", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-09", "order": 51, "grade": 10, "chapter": 2, "chapterTitle": "Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn", "lesson": 5, "lessonTitle": "Cấu tạo của bảng tuần hoàn các nguyên tố hoá học", "pages": "30–33", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-10", "order": 36, "grade": 10, "chapter": 2, "chapterTitle": "Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn", "lesson": 6, "lessonTitle": "Xu hướng biến đổi một số tính chất của nguyên tử các nguyên tố trong một chu kì và trong một nhóm", "pages": "34–39", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM10-12", "order": 47, "grade": 10, "chapter": 2, "chapterTitle": "Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn", "lesson": 7, "lessonTitle": "Xu hướng biến đổi thành phần và một số tính chất của hợp chất trong một chu kì", "pages": "41", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM10-27", "order": 76, "grade": 10, "chapter": 2, "chapterTitle": "Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn", "lesson": 8, "lessonTitle": "Định luật tuần hoàn. Ý nghĩa của bảng tuần hoàn các nguyên tố hoá học", "pages": "43–44", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-28", "order": 53, "grade": 10, "chapter": 2, "chapterTitle": "Bảng tuần hoàn các nguyên tố hoá học và định luật tuần hoàn", "lesson": 9, "lessonTitle": "Ôn tập chương 2", "pages": "45–47", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-29", "order": 43, "grade": 10, "chapter": 3, "chapterTitle": "Liên kết hoá học", "lesson": 10, "lessonTitle": "Quy tắc octet", "pages": "49–50", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM10-02", "order": 48, "grade": 10, "chapter": 3, "chapterTitle": "Liên kết hoá học", "lesson": 11, "lessonTitle": "Liên kết ion", "pages": "51–54", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM10-15", "order": 44, "grade": 10, "chapter": 3, "chapterTitle": "Liên kết hoá học", "lesson": 12, "lessonTitle": "Liên kết cộng hoá trị", "pages": "58", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM10-16", "order": 49, "grade": 10, "chapter": 3, "chapterTitle": "Liên kết hoá học", "lesson": 13, "lessonTitle": "Liên kết hydrogen và tương tác van der Waals", "pages": "64–67", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM10-30", "order": 54, "grade": 10, "chapter": 3, "chapterTitle": "Liên kết hoá học", "lesson": 14, "lessonTitle": "Ôn tập chương 3", "pages": "68–69", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-17", "order": 30, "grade": 10, "chapter": 4, "chapterTitle": "Phản ứng oxi hoá – khử", "lesson": 15, "lessonTitle": "Phản ứng oxi hoá – khử", "pages": "73", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM10-31", "order": 55, "grade": 10, "chapter": 4, "chapterTitle": "Phản ứng oxi hoá – khử", "lesson": 16, "lessonTitle": "Ôn tập chương 4", "pages": "78–79", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-03", "order": 12, "grade": 10, "chapter": 5, "chapterTitle": "Năng lượng hoá học", "lesson": 17, "lessonTitle": "Biến thiên enthalpy trong các phản ứng hoá học", "pages": "82", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM10-32", "order": 56, "grade": 10, "chapter": 5, "chapterTitle": "Năng lượng hoá học", "lesson": 18, "lessonTitle": "Ôn tập chương 5", "pages": "89–90", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-04", "order": 13, "grade": 10, "chapter": 6, "chapterTitle": "Tốc độ phản ứng", "lesson": 19, "lessonTitle": "Tốc độ phản ứng", "pages": "95–99", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM10-33", "order": 57, "grade": 10, "chapter": 6, "chapterTitle": "Tốc độ phản ứng", "lesson": 20, "lessonTitle": "Ôn tập chương 6", "pages": "101–102", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM10-05", "order": 4, "grade": 10, "chapter": 7, "chapterTitle": "Nguyên tố nhóm halogen", "lesson": 21, "lessonTitle": "Nhóm halogen", "pages": "110", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM10-25", "order": 7, "grade": 10, "chapter": 7, "chapterTitle": "Nguyên tố nhóm halogen", "lesson": 22, "lessonTitle": "Hydrogen halide. Muối halide", "pages": "115–116", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM10-34", "order": 58, "grade": 10, "chapter": 7, "chapterTitle": "Nguyên tố nhóm halogen", "lesson": 23, "lessonTitle": "Ôn tập chương 7", "pages": "117–118", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-01", "order": 1, "grade": 11, "chapter": 1, "chapterTitle": "Cân bằng hoá học", "lesson": 1, "lessonTitle": "Khái niệm về cân bằng hoá học", "pages": "10–11", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM11-02", "order": 14, "grade": 11, "chapter": 1, "chapterTitle": "Cân bằng hoá học", "lesson": 2, "lessonTitle": "Cân bằng trong dung dịch nước", "pages": "25", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM11-49", "order": 59, "grade": 11, "chapter": 1, "chapterTitle": "Cân bằng hoá học", "lesson": 3, "lessonTitle": "Ôn tập chương 1", "pages": "28", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-13", "order": 60, "grade": 11, "chapter": 2, "chapterTitle": "Nitrogen – sulfur", "lesson": 4, "lessonTitle": "Nitrogen", "pages": "29–32", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-04", "order": 5, "grade": 11, "chapter": 2, "chapterTitle": "Nitrogen – sulfur", "lesson": 5, "lessonTitle": "Ammonia. Muối ammonium", "pages": "35", "wave": 1, "kind": "mo-hinh"},
  {"code": "CHEM11-16", "order": 50, "grade": 11, "chapter": 2, "chapterTitle": "Nitrogen – sulfur", "lesson": 6, "lessonTitle": "Một số hợp chất của nitrogen với oxygen", "pages": "39", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM11-20", "order": 31, "grade": 11, "chapter": 2, "chapterTitle": "Nitrogen – sulfur", "lesson": 7, "lessonTitle": "Sulfur và sulfur dioxide", "pages": "45", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-03", "order": 2, "grade": 11, "chapter": 2, "chapterTitle": "Nitrogen – sulfur", "lesson": 8, "lessonTitle": "Sulfuric acid và muối sulfate", "pages": "51; 53", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM11-50", "order": 61, "grade": 11, "chapter": 2, "chapterTitle": "Nitrogen – sulfur", "lesson": 9, "lessonTitle": "Ôn tập chương 2", "pages": "56", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-22", "order": 15, "grade": 11, "chapter": 3, "chapterTitle": "Đại cương về hoá học hữu cơ", "lesson": 10, "lessonTitle": "Hợp chất hữu cơ và hoá học hữu cơ", "pages": "60", "wave": 1, "kind": "mo-hinh"},
  {"code": "CHEM11-05", "order": 18, "grade": 11, "chapter": 3, "chapterTitle": "Đại cương về hoá học hữu cơ", "lesson": 11, "lessonTitle": "Phương pháp tách biệt và tinh chế hợp chất hữu cơ", "pages": "64; 66", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-25", "order": 19, "grade": 11, "chapter": 3, "chapterTitle": "Đại cương về hoá học hữu cơ", "lesson": 12, "lessonTitle": "Công thức phân tử hợp chất hữu cơ", "pages": "72", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM11-26", "order": 45, "grade": 11, "chapter": 3, "chapterTitle": "Đại cương về hoá học hữu cơ", "lesson": 13, "lessonTitle": "Cấu tạo hoá học hợp chất hữu cơ", "pages": "74–79", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM11-51", "order": 62, "grade": 11, "chapter": 3, "chapterTitle": "Đại cương về hoá học hữu cơ", "lesson": 14, "lessonTitle": "Ôn tập chương 3", "pages": "81", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-27", "order": 46, "grade": 11, "chapter": 4, "chapterTitle": "Hydrocarbon", "lesson": 15, "lessonTitle": "Alkane", "pages": "86–88", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-32", "order": 37, "grade": 11, "chapter": 4, "chapterTitle": "Hydrocarbon", "lesson": 16, "lessonTitle": "Hydrocarbon không no", "pages": "99", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-35", "order": 32, "grade": 11, "chapter": 4, "chapterTitle": "Hydrocarbon", "lesson": 17, "lessonTitle": "Arene (Hydrocarbon thơm)", "pages": "107", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-52", "order": 63, "grade": 11, "chapter": 4, "chapterTitle": "Hydrocarbon", "lesson": 18, "lessonTitle": "Ôn tập chương 4", "pages": "111", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-36", "order": 38, "grade": 11, "chapter": 5, "chapterTitle": "Dẫn xuất halogen – alcohol – phenol", "lesson": 19, "lessonTitle": "Dẫn xuất halogen", "pages": "114", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-40", "order": 39, "grade": 11, "chapter": 5, "chapterTitle": "Dẫn xuất halogen – alcohol – phenol", "lesson": 20, "lessonTitle": "Alcohol", "pages": "119–127", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM11-42", "order": 20, "grade": 11, "chapter": 5, "chapterTitle": "Dẫn xuất halogen – alcohol – phenol", "lesson": 21, "lessonTitle": "Phenol", "pages": "131–132", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-53", "order": 64, "grade": 11, "chapter": 5, "chapterTitle": "Dẫn xuất halogen – alcohol – phenol", "lesson": 22, "lessonTitle": "Ôn tập chương 5", "pages": "135", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM11-43", "order": 40, "grade": 11, "chapter": 6, "chapterTitle": "Hợp chất carbonyl – carboxylic acid", "lesson": 23, "lessonTitle": "Hợp chất carbonyl", "pages": "140", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-47", "order": 21, "grade": 11, "chapter": 6, "chapterTitle": "Hợp chất carbonyl – carboxylic acid", "lesson": 24, "lessonTitle": "Carboxylic acid", "pages": "150", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM11-54", "order": 65, "grade": 11, "chapter": 6, "chapterTitle": "Hợp chất carbonyl – carboxylic acid", "lesson": 25, "lessonTitle": "Ôn tập chương 6", "pages": "153–154", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-07", "order": 8, "grade": 12, "chapter": 1, "chapterTitle": "Ester – lipid", "lesson": 1, "lessonTitle": "Ester – Lipid", "pages": "8", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM12-08", "order": 22, "grade": 12, "chapter": 1, "chapterTitle": "Ester – lipid", "lesson": 2, "lessonTitle": "Xà phòng và chất giặt rửa", "pages": "16", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-52", "order": 66, "grade": 12, "chapter": 1, "chapterTitle": "Ester – lipid", "lesson": 3, "lessonTitle": "Ôn tập chương 1", "pages": "19", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-12", "order": 9, "grade": 12, "chapter": 2, "chapterTitle": "Carbohydrate", "lesson": 4, "lessonTitle": "Giới thiệu về carbohydrate. Glucose và fructose", "pages": "22", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM12-14", "order": 41, "grade": 12, "chapter": 2, "chapterTitle": "Carbohydrate", "lesson": 5, "lessonTitle": "Saccharose và maltose", "pages": "25–26", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM12-15", "order": 23, "grade": 12, "chapter": 2, "chapterTitle": "Carbohydrate", "lesson": 6, "lessonTitle": "Tinh bột và cellulose", "pages": "29", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-53", "order": 67, "grade": 12, "chapter": 2, "chapterTitle": "Carbohydrate", "lesson": 7, "lessonTitle": "Ôn tập chương 2", "pages": "33–34", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-21", "order": 10, "grade": 12, "chapter": 3, "chapterTitle": "Hợp chất chứa nitrogen", "lesson": 8, "lessonTitle": "Amine", "pages": "39", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM12-22", "order": 24, "grade": 12, "chapter": 3, "chapterTitle": "Hợp chất chứa nitrogen", "lesson": 9, "lessonTitle": "Amino acid và peptide", "pages": "41–45", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM12-24", "order": 33, "grade": 12, "chapter": 3, "chapterTitle": "Hợp chất chứa nitrogen", "lesson": 10, "lessonTitle": "Protein và enzyme", "pages": "47", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-54", "order": 68, "grade": 12, "chapter": 3, "chapterTitle": "Hợp chất chứa nitrogen", "lesson": 11, "lessonTitle": "Ôn tập chương 3", "pages": "49–50", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-26", "order": 69, "grade": 12, "chapter": 4, "chapterTitle": "Polymer", "lesson": 12, "lessonTitle": "Đại cương về polymer", "pages": "51–54", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-27", "order": 77, "grade": 12, "chapter": 4, "chapterTitle": "Polymer", "lesson": 13, "lessonTitle": "Vật liệu polymer", "pages": "56–64", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-55", "order": 78, "grade": 12, "chapter": 4, "chapterTitle": "Polymer", "lesson": 14, "lessonTitle": "Ôn tập chương 4", "pages": "65–66", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-01", "order": 25, "grade": 12, "chapter": 5, "chapterTitle": "Pin điện và điện phân", "lesson": 15, "lessonTitle": "Thế điện cực và nguồn điện hoá học", "pages": "75", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-02", "order": 6, "grade": 12, "chapter": 5, "chapterTitle": "Pin điện và điện phân", "lesson": 16, "lessonTitle": "Điện phân", "pages": "80–81", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM12-56", "order": 70, "grade": 12, "chapter": 5, "chapterTitle": "Pin điện và điện phân", "lesson": 17, "lessonTitle": "Ôn tập chương 5", "pages": "85–86", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-31", "order": 71, "grade": 12, "chapter": 6, "chapterTitle": "Đại cương về kim loại", "lesson": 18, "lessonTitle": "Cấu tạo và liên kết trong tinh thể kim loại", "pages": "87–88", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-35", "order": 34, "grade": 12, "chapter": 6, "chapterTitle": "Đại cương về kim loại", "lesson": 19, "lessonTitle": "Tính chất vật lí và tính chất hoá học của kim loại", "pages": "93", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-38", "order": 26, "grade": 12, "chapter": 6, "chapterTitle": "Đại cương về kim loại", "lesson": 20, "lessonTitle": "Kim loại trong tự nhiên và phương pháp tách kim loại", "pages": "94–98", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM12-39", "order": 72, "grade": 12, "chapter": 6, "chapterTitle": "Đại cương về kim loại", "lesson": 21, "lessonTitle": "Hợp kim", "pages": "99–101", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-03", "order": 3, "grade": 12, "chapter": 6, "chapterTitle": "Đại cương về kim loại", "lesson": 22, "lessonTitle": "Sự ăn mòn kim loại", "pages": "103–104", "wave": 1, "kind": "thi-nghiem"},
  {"code": "CHEM12-57", "order": 73, "grade": 12, "chapter": 6, "chapterTitle": "Đại cương về kim loại", "lesson": 23, "lessonTitle": "Ôn tập chương 6", "pages": "106–107", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-04", "order": 16, "grade": 12, "chapter": 7, "chapterTitle": "Nguyên tố nhóm IA và nhóm IIA", "lesson": 24, "lessonTitle": "Nguyên tố nhóm IA", "pages": "112", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-46", "order": 17, "grade": 12, "chapter": 7, "chapterTitle": "Nguyên tố nhóm IA và nhóm IIA", "lesson": 25, "lessonTitle": "Nguyên tố nhóm IIA", "pages": "124", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM12-58", "order": 74, "grade": 12, "chapter": 7, "chapterTitle": "Nguyên tố nhóm IA và nhóm IIA", "lesson": 26, "lessonTitle": "Ôn tập chương 7", "pages": "126–127", "wave": 3, "kind": "mo-hinh"},
  {"code": "CHEM12-48", "order": 27, "grade": 12, "chapter": 8, "chapterTitle": "Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất", "lesson": 27, "lessonTitle": "Đại cương về kim loại chuyển tiếp dãy thứ nhất", "pages": "132", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-50", "order": 35, "grade": 12, "chapter": 8, "chapterTitle": "Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất", "lesson": 28, "lessonTitle": "Sơ lược về phức chất", "pages": "135", "wave": 2, "kind": "mo-hinh"},
  {"code": "CHEM12-05", "order": 28, "grade": 12, "chapter": 8, "chapterTitle": "Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất", "lesson": 29, "lessonTitle": "Một số tính chất và ứng dụng của phức chất", "pages": "139", "wave": 2, "kind": "thi-nghiem"},
  {"code": "CHEM12-59", "order": 75, "grade": 12, "chapter": 8, "chapterTitle": "Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất", "lesson": 30, "lessonTitle": "Ôn tập chương 8", "pages": "142–143", "wave": 3, "kind": "mo-hinh"},
];

// DANG_DUNG (04/12, đợt Antigravity): bài đang dựng theo đợt. Bài học chạy như bài trong READY (nút mode, &buoc=N) nhưng KHÔNG hiện trên menu chọn bài.
// Chủ duyệt bài thì Lead chuyển dòng sang READY. QUY_TRINH_DOT_ANTIGRAVITY.md mục 3 (M6).
export const DANG_DUNG = {
  /* đợt 08 (06/12): */ 'CHEM10-34': { modes: ['2d', '3d'] }, 'CHEM10-31': { modes: ['2d', '3d'] }, 'CHEM12-52': { modes: ['2d', '3d'] }, 'CHEM12-57': { modes: ['2d', '3d'] }, 'CHEM12-56': { modes: ['2d', '3d'] }, 'CHEM12-58': { modes: ['2d', '3d'] }, 'CHEM11-50': { modes: ['2d', '3d'] }, 'CHEM11-52': { modes: ['2d', '3d'] }, 'CHEM11-53': { modes: ['2d', '3d'] }, 'CHEM12-54': { modes: ['2d', '3d'] }, 'CHEM12-59': { modes: ['2d', '3d'] }, 'CHEM12-53': { modes: ['2d', '3d'] }, 'CHEM11-54': { modes: ['2d', '3d'] }, 
};
export const READY = {
  'CHEM12-22': { href:'./index.html?bai=CHEM12-22', modes:['2d','3d'], title:'Amino acid và điện di', label:'Thử nghiệm' },
  'CHEM12-14': { href:'./index.html?bai=CHEM12-14', modes:['2d','3d'], title:'Thuỷ phân saccharose', label:'Thử nghiệm' },
  'CHEM11-13': { href:'./index.html?bai=CHEM11-13', modes:['2d','3d'], title:'Nitrogen trong cơn giông', label:'Thử nghiệm' },
  'CHEM12-27': { href:'./index.html?bai=CHEM12-27', modes:['2d','3d'], title:'Lưu hoá cao su', label:'Thử nghiệm' },
  'CHEM12-26': { href:'./index.html?bai=CHEM12-26', modes:['2d','3d'], title:'Tạo mạch polymer', label:'Thử nghiệm' },
  'CHEM10-16': { href:'./index.html?bai=CHEM10-16', modes:['2d','3d'], title:'Liên kết hydrogen', label:'Thử nghiệm' },
  'CHEM12-50': { href:'./index.html?bai=CHEM12-50', modes:['2d','3d'], title:'Hình học phức chất', label:'Thử nghiệm' },
  'CHEM11-26': { href:'./index.html?bai=CHEM11-26', modes:['2d','3d'], title:'Đồng phân cấu tạo', label:'Thử nghiệm' },
  'CHEM10-15': { href:'./index.html?bai=CHEM10-15', modes:['2d','3d'], title:'Liên kết σ và π', label:'Thử nghiệm' },
  'CHEM10-29': { href:'./index.html?bai=CHEM10-29', modes:['2d','3d'], title:'Quy tắc octet', label:'Thử nghiệm' },
  'CHEM10-01': { href:'./index.html?bai=CHEM10-01', modes:['2d','3d'], title:'Cấu hình electron', label:'Thử nghiệm' },
  'CHEM12-39': { href:'./index.html?bai=CHEM12-39', modes:['2d','3d'], title:'Hợp kim', label:'Thử nghiệm' },
  'CHEM12-31': { href:'./index.html?bai=CHEM12-31', modes:['2d','3d'], title:'Mạng tinh thể kim loại', label:'Thử nghiệm' },
  'CHEM10-17': { href: './index.html?bai=CHEM10-17', modes: ['2d', '3d'], title: 'Phản ứng oxi hoá – khử: đinh Fe với CuSO₄ và H₂SO₄ loãng', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM10-03': { href: './index.html?bai=CHEM10-03', modes: ['2d', '3d'], title: 'Nhiệt lượng kế: biến thiên enthalpy', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM10-07': { href: './index.html?bai=CHEM10-07', modes: ['2d', '3d'], title: 'Thí nghiệm Thomson và Rutherford: phát hiện electron và hạt nhân', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM10-10': { href: './index.html?bai=CHEM10-10', modes: ['2d', '3d'], title: 'Xu hướng biến đổi trong một chu kì và một nhóm', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-32': { href: './index.html?bai=CHEM11-32', modes: ['2d', '3d'], title: 'Acetylene: điều chế từ đất đèn và tính chất liên kết ba', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-40': { href: './index.html?bai=CHEM11-40', modes: ['2d', '3d'], title: 'Alcohol: thế Na, oxi hoá bằng CuO và tách nước theo bậc', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-02': { href: './index.html?bai=CHEM11-02', modes: ['2d', '3d'], title: 'Chuẩn độ acid – base: xác định nồng độ NaOH bằng HCl', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-05': { href: './index.html?bai=CHEM11-05', modes: ['2d', '3d'], title: 'Chưng cất và chiết: tách hợp chất hữu cơ bằng cách nào?', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-03': { href: './index.html?bai=CHEM11-03', modes: ['2d', '3d'], title: 'H₂SO₄ đặc: pha loãng an toàn, tính háo nước, oxi hoá mạnh và nhận biết SO₄²⁻', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-20': { href: './index.html?bai=CHEM11-20', modes: ['2d', '3d'], title: 'Sulfur cháy trong không khí và trong oxygen', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-48': { href: './index.html?bai=CHEM12-48', modes: ['2d', '3d'], title: 'Chuẩn độ muối Fe(II) bằng dung dịch KMnO₄', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-02': { href: './index.html?bai=CHEM12-02', modes: ['2d', '3d'], title: 'Điện phân dung dịch CuSO₄, NaCl và định luật Faraday', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-35': { href: './index.html?bai=CHEM12-35', modes: ['2d', '3d'], title: 'Kim loại với dung dịch muối: đinh Fe trong CuSO₄', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-04': { href: './index.html?bai=CHEM12-04', modes: ['2d', '3d'], title: 'Thử màu ngọn lửa và phổ phát xạ của ion kim loại', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-46': { href: './index.html?bai=CHEM12-46', modes: ['2d', '3d'], title: 'Nước cứng và các cách làm mềm nước', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-01': { href: './index.html?bai=CHEM12-01', modes: ['2d', '3d'], title: 'Pin Galvani Zn – Cu và pin trái cây', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM12-08': { href: './index.html?bai=CHEM12-08', modes: ['2d', '3d'], title: 'Xà phòng hoá chất béo', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 03–09, chủ bảo commit 12/12 */
  'CHEM11-47': { href: './index.html?bai=CHEM11-47', modes: ['2d', '3d'], title: 'Phản ứng ester hoá: điều chế CH₃COOC₂H₅', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt 04, chủ bảo commit 07/12 */
  'CHEM12-15': { href: './index.html?bai=CHEM12-15', modes: ['2d', '3d'], title: 'Thuỷ phân tinh bột: theo dõi bằng I₂ và thử sản phẩm', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt 04, chủ bảo commit 07/12 */
  'CHEM12-12': { href: './index.html?bai=CHEM12-12', modes: ['2d', '3d'], title: 'Glucose: hai phép thử, ba loại đường', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM12-05': { href: './index.html?bai=CHEM12-05', modes: ['2d', '3d'], title: 'Phức chất của Cu²⁺: NH₃ và Cl⁻ tranh chỗ quanh ion đồng', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM10-25': { href: './index.html?bai=CHEM10-25', modes: ['2d', '3d'], title: 'Nhận biết ion halide: một lọ AgNO₃, bốn ống trong suốt', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM10-12': { href: './index.html?bai=CHEM10-12', modes: ['2d', '3d'], title: 'Oxide và hydroxide trong một chu kì: từ kiềm mạnh sang acid', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM11-43': { href: './index.html?bai=CHEM11-43', modes: ['2d', '3d'], title: 'Hợp chất carbonyl: phản ứng tráng bạc với thuốc thử Tollens', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM12-07': { href: './index.html?bai=CHEM12-07', modes: ['2d', '3d'], title: 'Thuỷ phân ester: thuận nghịch trong acid, một chiều trong kiềm', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM12-24': { href: './index.html?bai=CHEM12-24', modes: ['2d', '3d'], title: 'Protein: đông tụ bởi nhiệt và phản ứng màu với HNO₃ đặc', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM11-01': { href: './index.html?bai=CHEM11-01', modes: ['2d', '3d'], title: 'Cân bằng hoá học: chuyển dịch theo nhiệt độ', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity 01–04, chủ bảo commit 06/12 */
  'CHEM11-35': { href: './index.html?bai=CHEM11-35', modes: ['2d', '3d'], title: 'Arene với KMnO₄: vòng bền, nhánh –CH₃ bị oxi hoá', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity, chủ bảo commit 05/12 */
  'CHEM11-27': { href: './index.html?bai=CHEM11-27', modes: ['2d', '3d'], title: 'Alkane: vì sao C₆H₁₄ trơ ở điều kiện thường?', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity, chủ bảo commit 05/12 */
  'CHEM12-21': { href: './index.html?bai=CHEM12-21', modes: ['2d', '3d'], title: 'Aniline gặp nước Br₂: kết tủa trắng nói lên điều gì?', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity, chủ bảo commit 05/12 */
  'CHEM11-42': { href: './index.html?bai=CHEM11-42', modes: ['2d', '3d'], title: 'Phenol: vòng benzene dễ bị thế', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity, chủ bảo commit 05/12 */
  'CHEM11-36': { href: './index.html?bai=CHEM11-36', modes: ['2d', '3d'], title: 'Dẫn xuất halogen: tách ion Br⁻ khỏi C₂H₅Br', label: 'Thử nghiệm' }, /* bàn thí nghiệm, đợt Antigravity, chủ bảo commit 05/12 */
  'CHEM12-03': {href:'./index.html?bai=CHEM12-03',modes:['2d','3d'],title:'Ăn mòn điện hoá và bảo vệ vỏ tàu',label:'Thử nghiệm'},
  'CHEM11-16': {href:'./index.html?bai=CHEM11-16',modes:['2d','3d'],title:'Mưa acid từ NOₓ và SO₂',label:'Thử nghiệm'},
  'CHEM10-04': { href: './index.html?bai=CHEM10-04&bo-thu=blender', modes: ['2d', '3d'], title: 'Tốc độ phản ứng: nhanh hay chậm do đâu?' },
  'CHEM10-08': { href: './index.html?bai=CHEM10-08', modes: ['2d', '3d'], title: 'Nguyên tố hoá học · Khối phổ kế', label: 'Thử nghiệm' },
  'CHEM10-02': { href: './index.html?bai=CHEM10-02', modes: ['2d', '3d'], title: 'Liên kết ion · Tinh thể NaCl', label: 'Thử nghiệm' }, /* bài mốc dạng mô hình hạt, bản dựng thử 11/12 */
  'CHEM12-38': { href: './index.html?bai=CHEM12-38', modes: ['2d', '3d'], title: 'Nhiệt luyện: vì sao luyện được gang mà không luyện được nhôm bằng CO?', label: 'Thử nghiệm' },
  'CHEM11-04': { href: './index.html?bai=CHEM11-04', modes: ['2d', '3d', 'thuc-te'], title: 'Tổng hợp ammonia: vì sao nhà máy không chạy lạnh cho được nhiều?', label: 'Thử nghiệm' }, // bài thử đầu tiên của sân khấu SA BÀN (27/11); mới có 3D, chưa có giáo viên duyệt
  'CHEM10-05': { href: './index.html?bai=CHEM10-05&ban=b', modes: ['2d', '3d'], title: 'Nhóm halogen: điều chế Cl₂ và tính oxi hoá', label: 'Thử nghiệm' }, /* bản bàn chuẩn B (h10_halogen_ban, đợt 09), chủ bảo commit 12/12; bản cũ h10_nhom_halogen vẫn mở bằng ?bai=CHEM10-05 không tham số */
};
