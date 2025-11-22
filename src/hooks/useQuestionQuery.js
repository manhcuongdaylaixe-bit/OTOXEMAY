import {useQuery} from '@realm/react';
import {useMemo} from 'react';
import {useLicense} from './useLicense';
import {Question} from '@myrealm/schema';
import {useTypeHe} from './useTypeHe';

const indexA1_A = [
  19, 20, 21, 22, 24, 26, 27, 28, 30, 47, 48, 52, 53, 63, 64, 65, 68, 70, 71,
  72,
];

const indexB1 = [
  19, 20, 21, 22, 24, 26, 27, 28, 30, 47, 48, 52, 53, 63, 64, 65, 68, 70, 71,
  72, 73, 74, 87, 89, 90, 91, 92, 215, 254, 255,
];

export const useQuestionQuery = (questionType, isImportantQuestions) => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  // Determine which index array to use for important questions
  let indexArray = null;
  if (isImportantQuestions) {
    if (licenseValue === 'a1' || licenseValue === 'a') {
      indexArray = indexA1_A;
    } else if (licenseValue === 'b1') {
      indexArray = indexB1;
    }
  }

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

  // Add index filter for important questions if applicable
  if (isImportantQuestions && indexArray) {
    const indexString = `{${indexArray.join(',')}}`;
    filterClauses.push(`questionIndex IN ${indexString}`);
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
