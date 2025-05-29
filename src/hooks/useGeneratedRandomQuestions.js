import {useState, useEffect, useMemo} from 'react';
// Giả sử bạn có hàm lấy tất cả câu hỏi từ các chương hoặc một nguồn nào đó
// import {fetchAllQuestionsFromAllChapters} from '@services/questionService';

// Hàm giả lập thuật toán tạo câu hỏi ngẫu nhiên
const generateRandomizedQuestionList = (
  allQuestions,
  numberOfQuestionsToGenerate,
) => {
  if (!allQuestions || allQuestions.length === 0) return [];
  // Thuật toán của bạn ở đây:
  // 1. Lọc câu hỏi theo chương (nếu cần)
  // 2. Chọn ngẫu nhiên một số lượng câu hỏi nhất định
  // 3. Đảm bảo không trùng lặp, đủ độ khó, bao phủ kiến thức, v.v.
  // Ví dụ đơn giản: xáo trộn và lấy N câu đầu
  const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, numberOfQuestionsToGenerate);
};

export const useGeneratedRandomQuestions = (
  isRandomActive,
  numberOfQuestions = 40,
) => {
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Giả sử bạn có một nguồn để lấy tất cả các câu hỏi có thể có
  // Đây có thể là một hook useQuery khác để lấy tất cả câu hỏi,
  // hoặc một hàm fetch bất đồng bộ.
  // Ví dụ: const allPossibleQuestions = useAllQuestionsFromDB();

  useEffect(() => {
    if (isRandomActive) {
      setIsLoading(true);
      // Giả lập việc lấy tất cả câu hỏi và tạo đề
      // Trong thực tế, bạn sẽ lấy allPossibleQuestions từ state, props, hoặc query
      const allMockQuestions = []; // Thay thế bằng nguồn câu hỏi thật của bạn
      for (let i = 1; i <= 30; i++) {
        allMockQuestions.push({
          id: `q${i}`,
          text: `Câu hỏi ${i}`,
          chapter: (i % 5) + 1,
        });
      }

      const questions = generateRandomizedQuestionList(
        allMockQuestions,
        numberOfQuestions,
      );
      setGeneratedQuestions(questions.map(q => ({...q, _id: q.id}))); // Đảm bảo có _id nếu cần cho key
      setIsLoading(false);
    } else {
      setGeneratedQuestions([]); // Xóa câu hỏi nếu không phải chế độ random
    }
  }, [isRandomActive, numberOfQuestions]);

  // Bạn có thể trả về cả trạng thái loading nếu việc tạo câu hỏi mất thời gian
  return { questions: generatedQuestions, isLoading };
};
