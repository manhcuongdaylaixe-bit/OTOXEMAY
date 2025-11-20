/**
 * Migration Version 2 - Example
 *
 * Mô tả: Ví dụ migration function
 * Ngày tạo: 2025-01-20
 *
 * Thay đổi:
 * - Thêm trường mới vào Question
 * - Update dữ liệu cũ
 */

export default function migrateToV2(oldRealm, newRealm) {
  console.log('🔄 Migrating to version 2');

  // Example: Thêm trường difficulty vào Question
  const oldQuestions = oldRealm.objects('Question');
  const newQuestions = newRealm.objects('Question');

  for (let i = 0; i < oldQuestions.length; i++) {
    const oldQ = oldQuestions[i];
    const newQ = newQuestions[i];

    if (oldQ.typeHe === 2) {
      const index = oldQ.questionIndex;
      const hangGPLX = oldQ.typeLicense;
      // Danh sách loại cần check
      const targets = ['a1', 'a', 'b1'];

      // Kiểm tra xem list có chứa ít nhất 1 phần tử trong targets
      const match = targets.some(t => hangGPLX.includes(t));
      // if (match) {
      //   newQ.explanation = `Giải thích cho câu số ${index} của hạng ${hangGPLX}`;
      // } else {
      //   newQ.explanation = 'Giải thích chung cho các câu còn lại';
      // }
    }
  }

  console.log(`✅ Migrated ${newQuestions.length} questions`);
}
