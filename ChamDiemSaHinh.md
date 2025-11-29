## **Link design: [SA HINH](https://www.figma.com/design/p1OgQOW6G6XQDQvPoMwGeq/H%E1%BB%8CC-L%C3%81I-XE?node-id=2286-4201&t=YX178XZPvRjnUEXU-4)**

## **Config chung:** **Tổng thời gian đến bài sát hạch đang thực hiện vượt quy định**

* Cứ **03 giây → trừ 01 điểm**  
   (Dev cần tham số hoá threshold tổng thời gian quy định)

### **Tổng điểm \< 80** → **Đình chỉ sát hạch** (status FAIL) 

| B \- 18p | C1 20p | C \-20p, D1 \- 15p |
| :---- | :---- | :---- |
| **Bài 1 – Xuất phát Bài 2 – Dừng xe nhường đường cho người đi bộ Bài 3 – Dừng xe và khởi hành ngang dốc Bài 4 – Qua vệt bánh xe & đường vuông góc Bài 5 – Qua ngã tư có tín hiệu giao thông (Lần 1\) Bài 6 – Qua đường vòng quanh co Bài 7 – Qua ngã tư (Lần 2\) Bài 8 – Ghép xe dọc vào nơi đỗ Bài 9 – Qua ngã tư (Lần 3\) Bài 10 – Tạm dừng ở nơi có đường sắt chạy qua Bài 11 – Thay đổi số trên đường bằng Bài 12 – Ghép xe ngang vào nơi đỗ Bài 13 – Qua ngã tư (Lần 4\) Bài 14 – Bài thi kết thúc**  | Xuất phát Dừng xe nhường đường người đi bộ Dừng xe & khởi hành ngang dốc Qua vệt bánh xe & đường vuông góc Qua ngã tư (lần 1\) Qua đường vòng quanh co Qua ngã tư (lần 2\) **Ghép xe dọc vào nơi đỗ** Qua ngã tư (lần 3\) Tạm dừng nơi đường sắt Thay đổi số trên đường bằng **(Loại bỏ bài ghép ngang — không có ở hạng C1)** Qua ngã tư (lần 4\) Bài thi kết thúc | Xuất phát Dừng xe nhường đường người đi bộ Dừng xe & khởi hành ngang dốc Qua vệt bánh xe & đường vuông góc Qua ngã tư (lần 1\) Qua đường vòng quanh co Qua ngã tư (lần 2\) **(Loại bỏ bài ghép dọc — không có ở hạng C)** Qua ngã tư (lần 3\) Tạm dừng nơi đường sắt Thay đổi số trên đường bằng **Ghép xe ngang vào nơi đỗ** Qua ngã tư (lần 4\) Bài thi kết thúc |

| Hạng | Tổng bài thi | Ghép dọc | Ghép ngang |
| ----- | ----- | ----- | ----- |
| **B** | 14 | Có | Có |
| **C1** | 13 | Có | Không |
| **C, D1** | 13 | Không | Có |

## **1\. Màn hình 1 – Trang chủ chấm điểm**

### **Thành phần giao diện**

* **Button:** “Bắt đầu chấm điểm”

* **Bảng kết quả gần nhất:** hiển thị danh sách các bài thi đã chấm, sắp xếp theo thời gian gần – xa.

* **Nút Setting (⚙️):** Khi bấm mở popup:

  * Chọn **hạng bằng lái** (A1, B1, B2…)

  * Chọn **chế độ thi**

  * Sắp xếp lại thứ tự bài thi (drag/drop)

## **2\. Màn hình 2 – Popup bắt đầu thi**

Khi user bấm **“Bắt đầu chấm điểm”**:

### **Hiển thị popup \+ auto play sound**

* Sound: **“Chào mừng bạn đến với OTOXEMAY”**

* Nội dung popup:

  * Field input: **“Tên học viên”**  
     → Dùng để lưu vào thống kê và thuận tiện cho GV xem lại điểm.

  * Button: **“Bắt đầu thi”**  
     → Bắt đầu vào chuỗi bài thi \+ kích hoạt đồng hồ \+ logic chấm điểm.

# **3\. Chi tiết các bài thi & logic xử lý**

## **3.1 Bài 1: Xuất phát**

### **Sound khi bắt đầu bài:**

* “Bài thi sát hạch lái xe bắt đầu. Xuất phát.”

### **Logic đồng hồ:**

* Đồng hồ đếm ngược **30 giây**.

* Nếu **\>20s** chưa trigger sang bài tiếp theo → phát sound:  
   **“Bạn đã quá 20 giây, bị trừ 5 điểm.”** (trừ 5đ)

* Nếu **\>30s** vẫn chưa trigger → phát sound:  
   **“Bạn đã quá 30 giây. Bạn đã thi trượt.”**  
   → kết thúc bài thi (status FAIL)

## **3.2 Bài 2: Dừng xe nhường người đi bộ**

* Logic theo design (không yêu cầu thêm đồng hồ).

* Trigger hoàn thành bài → sang bài kế.

## **3.3 Bài 3: Dừng xe và khởi hành ngang dốc**

### **Logic:**

* Có nút **“Dừng xe”** để đánh dấu vị trí dừng.

* Nút **“Xe tụt dốc”** vẫn active suốt bài.

* Đồng hồ: **30s đếm ngược**.

* Hết 30s mà chưa chuyển bài → báo trượt:

  * Sound: **“Bạn đã hết thời gian cho bài thi. Bạn đã thi trượt.”**

## **3.4 Bài 4: Qua vệt bánh xe & đường vuông góc**

### **Logic thời gian**

* Đồng hồ **2 phút đếm ngược**.

* Cứ **quá 2 phút → trừ 5 điểm**.

* Phát sound: **“Bạn đã quá thời gian một bài.”**

## **3.5 Bài 5: Qua ngã tư có tín hiệu điều khiển giao thông – Lần 1**

### **Logic:**

* Khi chuyển sang bài → đồng hồ **30s đếm ngược**.

* 20s → sound: **“Bạn đã quá 20 giây.”**

* 30s → sound \+ trượt: **“Bạn đã quá 30 giây. Bạn đã thi trượt.”**

## **3.6 Bài 6: Qua đường vòng quanh co**

* Không có logic thời gian đặc biệt (giống theo design gốc).

## **3.7 Bài 7: Qua ngã tư – Lần 2**

* Logic ***y hệt bài ngã tư lần 1***.

## **3.8 Bài 8: Ghép xe dọc vào nơi đỗ**

### **Logic:**

* Đồng hồ **2 phút đếm ngược**.

* Cứ **quá 2 phút → trừ 5 điểm**.

* Những phần còn lại theo thiết kế.

## **3.9 Bài 9: Qua ngã tư – Lần 3**

* Logic lặp lại bài ngã tư 1 & 2\.

## **3.10 Bài 10: Tạm dừng ở nơi có đường sắt**

### **Logic thời gian**

* Đồng hồ **2 phút**.

* Cứ quá 2 phút → trừ 5 điểm.

## **3.11 Bài 11: Thay đổi số trên đường thẳng**

* Theo hình mô tả.

* Áp dụng logic:

  * Đồng hồ 2 phút

  * Quá thời gian → trừ 5 điểm

## **3.12 Bài 12: Ghép xe ngang vào nơi đỗ**

* Áp dụng:

  * Đồng hồ 2 phút

  * Quá thời gian → trừ 5 điểm

## **3.13 Bài 13: Qua ngã tư – Lần 4**

* Logic giống tất cả các bài ngã tư trước.

## **3.14 Bài kết thúc**

* Theo thiết kế UI.

**Tình huống nguy hiểm**  
Kể từ khi vào bài (tiếng loa báo tín hiệu nguy hiểm và đèn đỏ trên xe bật sáng), nếu không phanh dừng xe trong thời gian 3 giây bị trừ 10 điểm; nếu không ấn nút để bật tín hiệu nguy hiểm trên xe trong thời gian 5 giây bị trừ 10 điểm; khi hết tín hiệu báo tình huống nguy hiểm, nếu không ấn nút tắt tín hiệu nguy hiểm trên xe trước khi đi tiếp bị trừ 10 điểm; nếu không thực hiện được các thao tác trên bị trừ 10 điểm.

# **4\. Ghi chú kỹ thuật**

* Tất cả sound sử dụng file MP3 đặt theo tên chuẩn.

* Các logic timer phải chạy nền và không được reset khi chuyển màn (chỉ khi trigger).

* Score phải realtime và push vào bảng kết quả sau khi kết thúc bài thi.

* Cho phép mapping thứ tự bài thi theo Setting (thông số động).

