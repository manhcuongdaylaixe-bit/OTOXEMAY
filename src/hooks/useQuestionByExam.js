
import { ExamSetQuestion, Question } from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {RANDOM_ID} from '@utils/constants';
import Realm from 'realm';

export const useQuestionByExam = examId => {
  if (examId === RANDOM_ID || !examId) {
    return [];
  }

  let examObjectId;
  try {
    examObjectId = new Realm.BSON.ObjectId(examId);
  } catch (error) {
    return [];
  }

  const examSetQuestionCollection = useQuery(
    {
      type: ExamSetQuestion,
      query: collection => collection.filtered('examSetId == $0', examObjectId),
    },
    [examObjectId],
  );

  const questionCollection = useQuery(Question);

  if (
    !examSetQuestionCollection ||
    examSetQuestionCollection.length === 0 ||
    !questionCollection
  ) {
    return [];
  }

  const questions = examSetQuestionCollection.map(item => {
   
    const questionIdToFilter =
      item.questionId instanceof Realm.BSON.ObjectId
        ? item.questionId
        : new Realm.BSON.ObjectId(item.questionId);

    const matchingQuestions = questionCollection.filtered(
      '_id == $0',
      questionIdToFilter,
    );
    const foundQuestion = matchingQuestions?.[0];

    if (!foundQuestion) return null;

    const questionObject = foundQuestion.toJSON
      ? foundQuestion.toJSON()
      : {...foundQuestion};

    return {
      ...questionObject,
      requirePoint: item.isImportant,
    };
  });

  return questions.filter(Boolean);
};
