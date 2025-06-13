
import { useQuery } from '@realm/react';
import { useLicense } from './useLicense';
import { Question } from '@myrealm/schema';
import { useTypeHe } from './useTypeHe';

export const useQuestionQuery = questionType => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const filterClauses = [];
  const queryArgs = [];

  if (questionType !== undefined && questionType !== null) {
    filterClauses.push(`questionType == $${queryArgs.length}`);
    queryArgs.push(questionType);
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
  } else {
    queryString = 'FALSEPREDICATE';
  }

  const questions = useQuery(
    {
      type: Question,
      query: collection => {
        if (queryString === 'FALSEPREDICATE') {
          return collection.filtered('FALSEPREDICATE');
        }
        return collection.filtered(queryString, ...queryArgs);
      },
    },
    [questionType, licenseValue, queryString],
  );

  return questions;
};
