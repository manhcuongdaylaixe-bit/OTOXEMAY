import {useState, useEffect} from 'react';
import {storage, LICENSE_KEY, getLicense} from '@storage/index'; // Giả sử bạn export storage và LICENSE_KEY từ @storage/index


export const useLicense = () => {
  const [licenseValue, setLicenseValue] = useState(() => getLicense());

  useEffect(() => {
    const handleLicenseChange = changedKey => {
      if (changedKey === LICENSE_KEY) {
        const newLicense = storage.getString(LICENSE_KEY);
        setLicenseValue(newLicense);
        console.log('License đã thay đổi trong hook useLicense:', newLicense);
      }
    };

    const listener = storage.addOnValueChangedListener(handleLicenseChange);

    const currentLicenseInStorage = storage.getString(LICENSE_KEY);
    if (currentLicenseInStorage !== licenseValue) {
      setLicenseValue(currentLicenseInStorage);
    }

    return () => {
      listener.remove();
    };
  }, []);

  return licenseValue;
};
