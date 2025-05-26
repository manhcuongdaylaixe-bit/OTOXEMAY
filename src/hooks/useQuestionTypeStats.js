import {useMemo} from 'react';
import {useQuery} from '@realm/react';

/**
 * Hook tính thống kê câu hỏi theo từng loại câu hỏi (QuestionType)
 * @returns [{ id, name, type, total, answered, correct, incorrect }]
 */
export const useQuestionTypeStats = () => {
  const questionTypes = useQuery('QuestionType');
  const questions = useQuery('Question');
  const userAnswers = useQuery('UserAnswer');

  const stats = useMemo(() => {
    return questionTypes.map(qt => {
      const questionsOfType = questions.filtered('questionType == $0', qt.type);
      const questionIds = questionsOfType.map(q => q._id);

      const answersOfType = userAnswers.filtered(
        'questionId IN $0',
        questionIds,
      );

      const total = questionsOfType.length;
      const answered = answersOfType.filtered('selectedIndex != null').length;
      const correct = answersOfType.filtered('isCorrect == true').length;
      const incorrect = answersOfType.filtered('isCorrect == false').length;

      return {
        id: qt._id.toHexString(),
        name: qt.name,
        type: qt.type,
        total,
        answered,
        correct,
        incorrect,
      };
    });
  }, [questionTypes, questions, userAnswers]);

  return stats;
};
