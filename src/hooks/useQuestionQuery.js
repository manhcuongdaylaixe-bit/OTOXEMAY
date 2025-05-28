import { Question } from '@myrealm/schema';
import { useQuery } from '@realm/react';
import { useMemo } from 'react';
import { useLicense } from './useLicense';

export const useQuestionQuery = questionType => {
  const licenseValue = useLicense();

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

  const stats = useMemo(() => {
    return questions.map(q => q);
  }, [questions]);

  return stats;
};
