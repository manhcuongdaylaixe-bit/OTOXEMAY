import {Question, UserQuestionState} from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {useLicense} from './useLicense';
import {useTypeHe} from './useTypeHe';

export const useQuestionWrong = () => {
  const questionSet = new Set();
  const licenseCode = useLicense();
  const heValue = useTypeHe();

  const userQuestionStateCollection = useQuery(
    {
      type: UserQuestionState,
      query: collection =>
        collection.filtered(
          'isWrong == true AND lastAnsweredIndex != null AND licenseCode == $0',
          licenseCode,
        ),
    },
    [licenseCode],
  );
  const questionCollection = useQuery({type: Question}, [licenseCode]);

  userQuestionStateCollection.forEach(item => {
    questionSet.add(item.questionId);
  });

  if (questionSet.size === 0) {
    return {
      userQuestionStateCollection: [],
      questions: [],
    };
  }

  const idsAsArray = Array.from(questionSet);

  const questionQuery = questionCollection.filtered(
    '_id IN $0 AND typeHe == $1',
    idsAsArray,
    heValue,
  );

  const questions = questionQuery?.length > 0 ? questionQuery : [];

  return {
    userQuestionStateCollection,
    questions: questions.map((item, index) => ({
      ...item,
      position: index,
    })),
  };
};
