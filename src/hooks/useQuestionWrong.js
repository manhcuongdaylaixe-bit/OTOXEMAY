import {Question, UserAnswer, UserQuestionState} from '@myrealm/schema';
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
  userQuestionStateCollection.forEach(item => {
    questionSet.add(item.questionId);
  });

  // const userAnswerCollection = useQuery(
  //   {
  //     type: UserAnswer,
  //     query: collection =>
  //       collection.filtered(
  //         'isWrong == true AND selectedIndex != null AND licenseCode == $0',
  //         licenseCode,
  //       ),
  //   },
  //   [licenseCode],
  // );
  // userAnswerCollection.forEach(item => {
  //   questionSet.add(item.questionId);
  // });
  if (questionSet.size === 0) return [];

  const idsAsArray = Array.from(questionSet);

  const questionCollection = useQuery(
    {
      type: Question,
      query: collection =>
        collection.filtered('_id IN $0 AND typeHe == $1', idsAsArray, heValue),
    },
    [licenseCode],
  );

  if (questionCollection.length === 0) return [];
  return questionCollection;
};
