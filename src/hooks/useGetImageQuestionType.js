import Fire from '@assets/iconApp/Fire.svg';
import StudyIcon1 from '@assets/iconApp/Study1.svg';
import StudyIcon2 from '@assets/iconApp/Study2.svg';
import StudyIcon3 from '@assets/iconApp/Study3.svg';
import StudyIcon4 from '@assets/iconApp/Study4.svg';
import StudyIcon5 from '@assets/iconApp/Study5.svg';
import StudyIcon6 from '@assets/iconApp/Study6.svg';
import StudyIcon7 from '@assets/iconApp/Study7.svg';
import {useTypeHe} from './useTypeHe';
import { useMemo } from 'react';

export const useGetImageQuestionType = () => {
  const heValue = useTypeHe();

  const result = useMemo(() => {
    const data = [];
    if (heValue === 1) {
      data[0] = <StudyIcon1 />;
      data[1] = <StudyIcon2 />;
      data[2] = <StudyIcon3 />;
      data[3] = <StudyIcon4 />;
      data[4] = <StudyIcon5 />;
      data[5] = <StudyIcon6 />;
      data[6] = <StudyIcon7 />;
    } else {
      data[0] = <StudyIcon1 />;
      data[1] = <StudyIcon5 />;
      data[2] = <StudyIcon4 />;
      data[3] = <StudyIcon3 />;
      data[4] = <StudyIcon6 />;
      data[5] = <StudyIcon2 />;
      data[6] = <Fire />;
    }
    return data;
  }, [heValue]);

  return result;
};
