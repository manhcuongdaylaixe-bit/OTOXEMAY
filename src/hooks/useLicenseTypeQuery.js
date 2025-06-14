import {useQuery} from '@realm/react';
import {useMemo} from 'react';
import {useLicense} from './useLicense';
import {LicenseType} from '@myrealm/schema';
import {useTypeHe} from './useTypeHe';

export const useLicenseTypeQuery = () => {
  const licenseValue = useLicense();
  const heValue = useTypeHe();
  const licenseTypeData = useQuery(
    {
      type: LicenseType,
      query: collection =>
        collection.filtered(
          'code == $0 AND typeHe == $1',
          licenseValue,
          heValue,
        ),
    },
    [licenseValue],
  );
  const result = licenseTypeData?.[0] || {};

  const totalQuestions = useMemo(() => {
    return result?.totalQuestions || 0;
  }, [result]);

  const passingScore = useMemo(() => {
    return result?.passingScore || 0;
  }, [result]);

  const timeLimit = useMemo(() => {
    return result?.timeLimit || 0;
  }, [result]);

  return {
    ...result,
    totalQuestions,
    passingScore,
    timeLimit,
  };
};
