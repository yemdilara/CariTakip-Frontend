/**
 * Email validasyonu
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Telefon validasyonu (Türkiye formatı)
 * Kabul edilen formatlar: 0532 123 45 67, 05321234567, +905321234567
 */
export const isValidPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\s/g, '');
  const phoneRegex = /^(\+90|0)?5\d{9}$/;
  return phoneRegex.test(cleaned);
};

/**
 * Vergi numarası validasyonu (10 haneli)
 */
export const isValidTaxNumber = (taxNumber: string): boolean => {
  const cleaned = taxNumber.replace(/\s/g, '');
  return /^\d{10}$/.test(cleaned);
};

/**
 * IBAN validasyonu (Türkiye)
 */
export const isValidIBAN = (iban: string): boolean => {
  const cleaned = iban.replace(/\s/g, '').toUpperCase();
  return /^TR\d{24}$/.test(cleaned);
};

/**
 * Pozitif sayı kontrolü
 */
export const isPositiveNumber = (value: number): boolean => {
  return typeof value === 'number' && value > 0;
};

/**
 * Boş string kontrolü
 */
export const isEmptyString = (value: string): boolean => {
  return !value || value.trim().length === 0;
};