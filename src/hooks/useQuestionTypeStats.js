import {useQuery} from '@realm/react';
import {useMemo} from 'react';
import {useLicense} from './useLicense';
import { Question, QuestionType, UserQuestionState } from '@myrealm/schema';


/**
 * Hook tính thống kê câu hỏi theo từng loại câu hỏi (QuestionType)
 * @returns [{ id, name, type, total, learned, correct, incorrect }]
 */
export const useQuestionTypeStats = () => {
  const licenseValue = useLicense();
  const questionTypes = useQuery(QuestionType);
  const questions = useQuery(Question);
  const userStates = useQuery(UserQuestionState);

  const stats = useMemo(() => {
    return questionTypes.map(qt => {
      const questionsOfType = questions.filtered(
        'questionType == $0 AND $1 IN typeLicense',
        qt.type,
        licenseValue,
      );
      const questionIds = questionsOfType.map(q => q._id);

      const userStatesOfType = userStates.filtered(
        'questionId IN $0 AND licenseCode == $1',
        questionIds,
        licenseValue,
      );

      const total = questionsOfType.length;
      const learned = userStatesOfType.filtered('isLearned == true').length;
      const incorrect = userStatesOfType.filtered('isWrong == true').length;
      const correct = userStatesOfType.filtered(
        'isLearned == true AND isWrong == false',
      ).length;

      return {
        id: qt._id.toHexString(),
        name: qt.name,
        type: qt.type,
        total,
        learned,
        correct,
        incorrect,
      };
    });
  }, [questionTypes, questions, userStates]);

  return stats;
};
