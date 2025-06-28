import {useQuery} from '@realm/react';
import {useLicense} from './useLicense';
import {Question} from '@myrealm/schema';
import {useTypeHe} from './useTypeHe';

export const useQuestionQuery = (questionType, isImportantQuestions) => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const filterClauses = [];
  const queryArgs = [];

  if (questionType !== undefined && questionType !== null) {
    if (isImportantQuestions) {
      filterClauses.push(`isImportant == true`);
    } else {
      filterClauses.push(`questionType == $${queryArgs.length}`);
      queryArgs.push(questionType);
    }
  }

  if (licenseValue) {
    filterClauses.push(`$${queryArgs.length} IN typeLicense`);
    queryArgs.push(licenseValue);
  }

  if (heValue) {
    filterClauses.push(`typeHe == $${queryArgs.length}`);
    queryArgs.push(heValue);
  }

  let queryString;
  if (filterClauses.length > 0) {
    queryString = filterClauses.join(' AND ');
  }

  const questions = useQuery(
    {
      type: Question,
      query: collection => collection.filtered(queryString, ...queryArgs),
    },
    [questionType, licenseValue, queryString],
  );

  return questions.map((item, index) => {
    return {
      ...item,
      position: index,
    };
  });
};
