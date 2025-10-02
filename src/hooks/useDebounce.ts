import { useState, useEffect } from 'react';

/**
 * Debounce hook - Kullanıcı yazmayı bıraktıktan sonra değeri günceller
 * Örnek: Arama kutusunda her tuşa basmada API çağrısı yapmamak için
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}