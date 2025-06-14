import {useQuery} from '@realm/react';
import {useLicense} from './useLicense';
import {
  ExamAttempt,
  ExamSet,
  Question,
  UserQuestionState,
} from '@myrealm/schema';
import {EXAM_STATUS} from '@utils/constants';
import {useTypeHe} from './useTypeHe';

export const useCaculateProgress = () => {
  const licenseCode = useLicense();
  const heValue = useTypeHe();
  const userQuestionStateCollection = useQuery({type: UserQuestionState});
  const questionCollection = useQuery({type: Question});

  const examSetCollection = useQuery({type: ExamSet});
  const examAttemptCollection = useQuery({type: ExamAttempt});

  //Tiến độ học
  const totalQuestionLearn = questionCollection.filtered(
    '$0 IN typeLicense AND typeHe == $1',
    licenseCode,
    heValue,
  );
  const idQuestionArray = totalQuestionLearn.map(item => item._id);
  const totalCorrectLearn = userQuestionStateCollection.filtered(
    'isWrong != true AND licenseCode == $0 AND questionId IN $1',
    licenseCode,
    idQuestionArray,
  );
  const totalWrongLearn = userQuestionStateCollection.filtered(
    'isWrong == true AND licenseCode == $0 AND questionId IN $1',
    licenseCode,
    idQuestionArray,
  );

  //Tiến độ thi
  const totalQuestionExam = examSetCollection.filtered(
    '$0 IN licenseTypeMap AND typeHe == $1',
    licenseCode,
    heValue,
  );
  const idExamSetArray = totalQuestionExam.map(item => item._id);
  const totalCorrectExam = examAttemptCollection.filtered(
    `status == '${EXAM_STATUS.PASS}' AND licenseCode == $0 AND examSetId IN $1`,
    licenseCode,
    idExamSetArray,
  );
  const totalWrongExam = examAttemptCollection.filtered(
    `status == '${EXAM_STATUS.FAIL}' AND licenseCode == $0 AND examSetId IN $1`,
    licenseCode,
    idExamSetArray,
  );

  return {
    learn: {
      totalQuestionLearn: totalQuestionLearn.length,
      totalLearn: totalCorrectLearn.length + totalWrongLearn.length,
      totalCorrectLearn: totalCorrectLearn.length,
      totalWrongLearn: totalWrongLearn.length,
    },
    exam: {
      totalQuestionExam: totalQuestionExam.length,
      totalExamDid: totalCorrectExam.length + totalWrongExam.length,
      totalCorrectExam: totalCorrectExam.length,
      totalWrongExam: totalWrongExam.length,
    },
  };
};
