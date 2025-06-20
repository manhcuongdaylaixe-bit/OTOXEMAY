import {useQuery} from '@realm/react';
import {useLicense} from './useLicense';
import Realm from 'realm';
import {useMemo} from 'react';
import {ExamAttempt, ExamSet} from '@myrealm/schema';
import {useTypeHe} from './useTypeHe';
export const useExamQuery = () => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();

  const examSetCollection = useQuery(
    {
      type: ExamSet,
      query: collection =>
        collection.filtered(
          '$0 IN licenseTypeMap AND typeHe == $1',
          licenseValue,
          heValue,
        ),
    },
    [licenseValue, heValue],
  );

  const examAttemptCollection = useQuery({type: ExamAttempt});

  const stats = useMemo(() => {
    if (!examSetCollection || !examAttemptCollection) {
      return [];
    }
    const results = examSetCollection.map(examSet => {
      const attemptsForThisExamSet = examAttemptCollection.filtered(
        'examSetId == $0 AND licenseCode == $1',
        new Realm.BSON.ObjectId(examSet._id),
        licenseValue,
      );

      const examSetObject = examSet.toJSON ? examSet.toJSON() : {...examSet};

      const attemptObjects = attemptsForThisExamSet
        ? attemptsForThisExamSet.map(att =>
            att.toJSON ? att.toJSON() : {...att},
          )
        : [];

      return {
        ...examSetObject,
        ...(attemptObjects?.[0] || {}),
        _id: examSetObject._id,
      };
    });
    return results;
  }, [licenseValue, examSetCollection, examAttemptCollection]);

  return stats;
};
