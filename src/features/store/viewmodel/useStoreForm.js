import { useState } from 'react';

export const useStoreForm = (initialData) => {
  const [storeData, setStoreData] = useState(initialData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStoreData(prev => ({ ...prev, [name]: value }));
  };

  const handleSocialMediaChange = (e) => {
    const { name, value } = e.target;
    setStoreData(prev => ({
      ...prev,
      socialMedia: { ...prev.socialMedia, [name]: value }
    }));
  };

  return { storeData, setStoreData, handleChange, handleSocialMediaChange };
};