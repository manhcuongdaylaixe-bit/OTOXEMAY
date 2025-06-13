import {useState, useEffect} from 'react';
import {storage, HE_KEY, getTypeHe} from '@storage/index';

export const useTypeHe = () => {
  const [heValue, setHeValue] = useState(() => getTypeHe());

  useEffect(() => {
    const handleLicenseChange = changedKey => {
      if (changedKey === HE_KEY) {
        const newHe = getTypeHe();
        setHeValue(newHe);
        console.log('License đã thay đổi trong hook useTypeHe:', newHe);
      }
    };

    const listener = storage.addOnValueChangedListener(handleLicenseChange);

    const currentTypeHeInStorage = getTypeHe();
    if (currentTypeHeInStorage !== heValue) {
      setHeValue(currentTypeHeInStorage);
    }

    return () => {
      listener.remove();
    };
  }, []);

  return heValue;
};
