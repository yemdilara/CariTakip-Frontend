import { useState, useEffect } from 'react';

/**
 * LocalStorage hook - Sidebar collapsed durumu gibi şeyleri kaydetmek için
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  // İlk değeri localStorage'dan al veya initialValue kullan
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Değer değiştiğinde localStorage'a kaydet
  const setValue = (value: T) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}