import IMAGE_DEFAULT from '@assets/questions/36.webp';
import QUESTION_MAP from '@data/questionMap';
import QUESTION_NOIBO_MAP from '@data/questionNoiBoMap';
import {useTypeHe} from '@hooks/useTypeHe';

export const getImageMap = imageName => {
  const heValue = useTypeHe();
  if (!imageName || !heValue) return IMAGE_DEFAULT;
  return heValue === 1
    ? QUESTION_MAP[imageName]
    : QUESTION_NOIBO_MAP[imageName];
};
