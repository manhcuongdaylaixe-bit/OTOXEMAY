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

// const useQuestionWithUserAnswer = examAttemptId => {
//   // 1. Chuyển đổi examAttemptId thành ObjectId nếu nó là string
//   const attemptId =
//     typeof examAttemptId === 'string'
//       ? new Realm.BSON.ObjectId(examAttemptId)
//       : examAttemptId;

//   // 2. Lấy tất cả UserAnswer cho examAttemptId
//   const userAnswerCollection = useQuery(
//     {
//       type: UserAnswer, // Schema UserAnswer của bạn
//       query: collection =>
//         collection.filtered('examAttemptId == $0', attemptId),
//     },
//     [attemptId], // Phụ thuộc cho query
//   );

//   // 3. Trích xuất questionIds từ userAnswerCollection
//   // Sử dụng useMemo để chỉ tính toán lại questionIds khi userAnswerCollection thay đổi
//   const questionIds = useMemo(() => {
//     return userAnswerCollection.map(answer => answer.questionId);
//   }, [userAnswerCollection]);

//   // 4. Lấy tất cả Question tương ứng với questionIds
//   // useQuery sẽ tự động cập nhật khi questionIds thay đổi
//   const allQuestionCollection = useQuery(
//     {
//       type: Question, // Schema Question của bạn
//       query: collection => collection.filtered('_id IN $0', questionIds),
//     },
//     [questionIds], // Phụ thuộc cho query
//   );

//   // 5. Kết hợp dữ liệu UserAnswer và Question
//   // Sử dụng useMemo để chỉ tính toán lại khi các collection thay đổi
//   const combinedResults = useMemo(() => {
//     if (!allQuestionCollection.length || !userAnswerCollection.length) {
//       return [];
//     }

//     const questionsMap = new Map();
//     allQuestionCollection.forEach(
//       q => questionsMap.set(q._id.toHexString(), q.toJSON()), // Chuyển sang plain object nếu cần
//     );

//     const results = [];
//     userAnswerCollection.forEach(userAnswer => {
//       const questionData = questionsMap.get(
//         userAnswer.questionId.toHexString(),
//       );
//       if (questionData) {
//         results.push({
//           ...questionData, // Thuộc tính từ Question
//           ...userAnswer.toJSON(), // Thuộc tính từ UserAnswer, đảm bảo không ghi đè _id của Question
//           _id: questionData._id, // ID chính là ID của câu hỏi
//         });
//       } else {
//         // Xử lý trường hợp không tìm thấy câu hỏi (tùy chọn)
//         // results.push({ ...userAnswer.toJSON(), questionData: null });
//       }
//     });
//     return results;
//   }, [userAnswerCollection, allQuestionCollection]);

//   return combinedResults;
// };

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
