
import {ALL_QUESTIONS, QuestionOto, QuestionMoto} from '../DataMigration/ExplanationData';

export default function migrateToV6(oldRealm, newRealm) {
  console.log('🔄 Migrating to version 6 - Updating explanation for Cong An questions');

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

      // Migrate từ QuestionOto nếu là ôtô
      if (!isMoto && QuestionOto[index]) {
        const otoData = QuestionOto[index];
        
        // Cập nhật question cho câu 119, 121, 122
        if ([119, 121, 122].includes(index) && otoData.content) {
          newQ.content = otoData.content;
        }
        
        // Cập nhật answer cho câu 380, 437
        if ([380, 437].includes(index) && otoData.answerIndex !== undefined) {
          newQ.answerIndex = otoData.answerIndex;
        }
        
        // Cập nhật options cho câu 408
        if (index === 408) {
          if (otoData.option1) newQ.option1 = otoData.option1;
          if (otoData.option2) newQ.option2 = otoData.option2;
          if (otoData.option3) newQ.option3 = otoData.option3;
          if (otoData.option4) newQ.option4 = otoData.option4;
        }
      }

      // Migrate từ QuestionMoto nếu là mô tô
      if (isMoto && QuestionMoto[index]) {
        const motoData = QuestionMoto[index];
        
        // Cập nhật answer cho câu 213
        if (index === 213 && motoData.answerIndex !== undefined) {
          newQ.answerIndex = motoData.answerIndex;
        }
        
        // Cập nhật options cho câu 189
        if (index === 189) {
          if (motoData.option1) newQ.option1 = motoData.option1;
          if (motoData.option2) newQ.option2 = motoData.option2;
          if (motoData.option3) newQ.option3 = motoData.option3;
        }
      }
    }
  }

  console.log(`✅ Updated ${updatedCount}/${newQuestions.length} questions`);
}
