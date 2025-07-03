import {Question, UserQuestionState} from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {useLicense} from './useLicense';
import {useTypeHe} from './useTypeHe';

export const useHardQuestion = () => {
  const questionSet = new Set();
  const licenseCode = useLicense();
  const heValue = useTypeHe();

  const userQuestionStateCollection = useQuery(
    {
      type: UserQuestionState,
      query: collection =>
        collection.filtered('licenseCode == $0', licenseCode),
    },
    [licenseCode],
  );
  const questionCollection = useQuery(
    {
      type: Question,
      query: collection => collection.filtered('isHard == true'),
    },
    [licenseCode],
  );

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

  const questionQuery = questionCollection.filtered('typeHe == $0', heValue);

  return {
    userQuestionStateCollection,
    questions: questionQuery?.length > 0 ? questionQuery : [],
  };
};
