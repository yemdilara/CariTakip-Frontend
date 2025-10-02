
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface Urun {
  id: string;
  kod: string;
  ad: string;
  barkod?: string;
  birim: string;
  aktif: boolean;
  createdAt: string;
}

export interface UrunCreateDto {
  kod: string;
  ad: string;
  barkod?: string;
  birim: string;
  aktif: boolean;
}

export interface UrunUpdateDto {
  ad: string;
  barkod?: string;
  birim: string;
  aktif: boolean;
}

export interface Depo {
  id: string;
  kod: string;
  ad: string;
}

export interface DepoCreateDto {
  kod: string;
  ad: string;
}

export interface DepoUpdateDto {
  ad: string;
}

export interface Cari {
  id: string;
  unvan: string;
  telefon?: string;
  email?: string;
  vergiNo?: string;
  adres?: string;
}

export interface CariCreateDto {
  unvan: string;
  telefon?: string;
  email?: string;
  vergiNo?: string;
  adres?: string;
}

export interface CariUpdateDto extends CariCreateDto {}

export interface BelgeSatir {
  id: string;
  urunId: string;
  depoId: string;
  miktar: number;
  birimFiyat: number;
  tutar: number;
}

export interface BelgeSatirCreateDto {
  urunId: string;
  depoId: string;
  miktar: number;
  birimFiyat: number;
}

export interface Belge {
  id: string;
  no: string;
  belgeTuru: 'Satis' | 'Alis';
  cariId: string;
  tarih: string;
  aciklama?: string;
  toplamTutar: number;
  satirlar: BelgeSatir[];
}

export interface BelgeCreateDto {
  belgeTuru: 'Satis' | 'Alis';
  cariId: string;
  tarih?: string;
  aciklama?: string;
  satirlar: BelgeSatirCreateDto[];
}

export interface StokOzet {
  urunId: string;
  depoId: string;
  miktar: number;
  ortalamaMaliyet: number;
}

export interface CariHareket {
  id: string;
  cariId: string;
  tarih: string;
  tutar: number;
  islemTuru: 'Borç' | 'Alacak';
  aciklama?: string;
}

export interface BakiyeDto {
  cariId: string;
  unvan: string;
  bakiye: number;
}

export interface FormState {
  isLoading: boolean;
  error?: string;
}

export interface TableColumn<T> {
  key: keyof T | string;
  header: string;
  width?: string;
  render?: (item: T) => React.ReactNode;
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  path: string;
  children?: MenuItem[];
}

export interface SearchFilters {
  search?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}