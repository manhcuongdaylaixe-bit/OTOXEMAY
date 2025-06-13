import {
  ExamAttempt,
  ExamSetQuestion,
  Question,
  UserAnswer,
} from '@myrealm/schema';
import {useQuery} from '@realm/react'; // Hoặc đường dẫn chính xác đến useQuery của bạn
import {RANDOM_ID} from '@utils/constants';
import {useMemo} from 'react';
import Realm from 'realm'; // Đảm bảo Realm được import

const useQuestionWithUserAnswer = (examId, examAttemptId) => {
  const oidExamId =
    examId === RANDOM_ID ? null : new Realm.BSON.ObjectId(examId);
  const oidExamAttemptId =
    typeof examAttemptId === 'string'
      ? new Realm.BSON.ObjectId(examAttemptId)
      : examAttemptId;

  //QUERY
  const examSetQuestionCollection = useQuery({
    type: ExamSetQuestion,
    query: collection => {
      if (oidExamId !== null) {
        return collection.filtered('examSetId == $0', oidExamId);
      }
      return collection;
    },
  });

  const examAttemptCollection = useQuery({
    type: ExamAttempt,
  });
  const userAnswerCollection = useQuery({
    type: UserAnswer,
  });
  const questionCollection = useQuery({
    type: Question,
  });

  const questionIds = useMemo(() => {
    if (oidExamId !== null) {
      return examSetQuestionCollection?.map(item => item.questionId.toJSON());
    }
    const examAttempts = examAttemptCollection.filtered(
      '_id == $0',
      oidExamAttemptId,
    );
    if (!examAttempts?.[0]?.questionIds?.length) return [];
    return examAttempts?.[0]?.questionIds?.map(item => item) || [];
  }, [examId]);

  const result = useMemo(() => {
    return questionIds.map((q, index) => {
      const userAnswerByQuestionId = userAnswerCollection.filtered(
        'examAttemptId == $0 AND questionId == $1',
        oidExamAttemptId,
        new Realm.BSON.ObjectId(q),
      );
      const questions = questionCollection.filtered(
        '_id == $0',
        new Realm.BSON.ObjectId(q),
      );
      return {
        ...(userAnswerByQuestionId?.[0]?.toJSON() || {}),
        ...(questions?.[0]?.toJSON() || {}),
        position: index,
      };
    });
  }, [examId]);

  return result;
};

export default useQuestionWithUserAnswer;
