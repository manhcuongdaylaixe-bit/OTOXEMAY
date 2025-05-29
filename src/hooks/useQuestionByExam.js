import {ExamSetQuestion, Question} from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {RANDOM_ID} from '@utils/constants';
import {useEffect, useMemo, useState} from 'react';
import Realm from 'realm';
export const useQuestionByExam = examId => {
  if (examId === RANDOM_ID) return [];

  const examSetQuestionCollection = useQuery({
    type: ExamSetQuestion,
    query: collection => collection.filtered('examSetId == $0', examId),
  });
  const questionCollection = useQuery({type: Question});

  const questions =
    examSetQuestionCollection?.map(item => {
      const objectIdToFilter = new Realm.BSON.ObjectId(item.questionId);
      const questions = questionCollection.filtered(
        '_id == $0',
        objectIdToFilter,
      );
      return questions[0];
    }) || [];

  const stats = useMemo(() => {
    return questions.map(q => q);
  }, [questions]);

  return stats;
};
