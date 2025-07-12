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

  const questionQuery = questionCollection.filtered('typeHe == $0', heValue);

  const questions = questionQuery?.length > 0 ? questionQuery : [];

  return {
    userQuestionStateCollection,
    questions: questions.map((item, index) => ({
      ...item,
      position: index,
    })),
  };
};
