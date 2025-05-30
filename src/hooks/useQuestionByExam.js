import {ExamSetQuestion, Question} from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {RANDOM_ID} from '@utils/constants';
import Realm from 'realm';

export const useQuestionByExam = examId => {
  const examSetQuestionCollection = useQuery({
    type: ExamSetQuestion,
    query: collection =>
      collection.filtered('examSetId == $0', new Realm.BSON.ObjectId(examId)),
  });
  const questionCollection = useQuery({type: Question});

  if (examId === RANDOM_ID) return [];

  const questions =
    examSetQuestionCollection?.map(item => {
      const objectIdToFilter = new Realm.BSON.ObjectId(item.questionId);
      const question = questionCollection.filtered(
        '_id == $0',
        objectIdToFilter,
      );
      return question[0];
    }) || [];

  return questions;
};
