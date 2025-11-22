/**
 * Migration Version 2
 *
 * Mô tả: Update explanation cho các câu hỏi công an
 * Ngày tạo: 2025-01-20
 *
 * Thay đổi:
 * - Câu hỏi mô tô (a1, a, b1): Lấy từ ALL_QUESTIONS.moto
 * - Câu hỏi ô tô (còn lại): Lấy từ ALL_QUESTIONS.oto
 */
import {ALL_QUESTIONS} from '../DataMigration/ExplanationData';

export default function migrateToV2(oldRealm, newRealm) {
  console.log('🔄 Migrating to version 2 - Updating explanation for Cong An questions');

  // Danh sách hạng mô tô
  const moToTargets = ['a1', 'a', 'b1'];

  const oldQuestions = oldRealm.objects('Question');
  const newQuestions = newRealm.objects('Question');

  let updatedCount = 0;

  for (let i = 0; i < oldQuestions.length; i++) {
    const oldQ = oldQuestions[i];
    const newQ = newQuestions[i];

    // Chỉ update câu hỏi dân sự (typeHe === 1)
    if (oldQ.typeHe === 1) {
      const source = ALL_QUESTIONS.dansu;
      const index = oldQ.questionIndex;

      // Lấy explanation từ index
      if (source[index] && source[index].explanation) {
        newQ.explanation = source[index].explanation;
        updatedCount++;
      } else {
        console.warn(`⚠️  No explanation found for index ${index} in dansu`);
      }
      continue;
    }

    // Chỉ update câu hỏi công an (typeHe === 2)
    if (oldQ.typeHe === 2) {
      const index = oldQ.questionIndex;
      const hangGPLX = oldQ.typeLicense;

      // Kiểm tra xem có phải mô tô không
      const isMoto = moToTargets.some(t => hangGPLX.includes(t));

      // Chọn nguồn dữ liệu
      const source = isMoto ? ALL_QUESTIONS.congAnMoto : ALL_QUESTIONS.congAnOto;

      // Lấy explanation từ index
      if (source[index] && source[index].explanation) {
        newQ.explanation = source[index].explanation;
        updatedCount++;
      } else {
        console.warn(
          `⚠️  No explanation found for index ${index} in ${isMoto ? 'moto' : 'oto'}`,
        );
      }
    }
  }

  console.log(`✅ Updated ${updatedCount}/${newQuestions.length} questions`);
}
