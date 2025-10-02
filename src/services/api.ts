import axios, { AxiosResponse } from 'axios';
import { 
  Urun, UrunCreateDto, UrunUpdateDto,
  Depo, DepoCreateDto, DepoUpdateDto,
  Cari, CariCreateDto, CariUpdateDto,
  Belge, BelgeCreateDto,
  StokOzet, BakiyeDto, CariHareket,
  PaginatedResponse, SearchFilters
} from '../types/api';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5216/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔄 ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 404) {
      console.error('API endpoint not found:', error.config?.url);
    } else if (error.response?.status >= 500) {
      console.error('Server error:', error.response?.data);
    }
    return Promise.reject(error);
  }
);

const handleResponse = <T>(response: AxiosResponse<T>): T => response.data;

export const urunService = {
  getAll: (filters?: SearchFilters) => 
    api.get<Urun[]>('/urunler', { params: filters }).then(handleResponse),
    
  getById: (id: string) => 
    api.get<Urun>(`/urunler/${id}`).then(handleResponse),
    
  create: (data: UrunCreateDto) => 
    api.post<Urun>('/urunler', data).then(handleResponse),
    
  update: (id: string, data: UrunUpdateDto) => 
    api.put<Urun>(`/urunler/${id}`, data).then(handleResponse),
    
  delete: (id: string) => 
    api.delete(`/urunler/${id}`).then(handleResponse),
};

export const depoService = {
  getAll: (search?: string) => 
    api.get<Depo[]>('/depolar', { params: { search } }).then(handleResponse),
    
  getById: (id: string) => 
    api.get<Depo>(`/depolar/${id}`).then(handleResponse),
    
  create: (data: DepoCreateDto) => 
    api.post<Depo>('/depolar', data).then(handleResponse),
    
  update: (id: string, data: DepoUpdateDto) => 
    api.put<Depo>(`/depolar/${id}`, data).then(handleResponse),
    
  delete: (id: string) => 
    api.delete(`/depolar/${id}`).then(handleResponse),
};

export const cariService = {
  getAll: (filters?: SearchFilters) => 
    api.get<PaginatedResponse<Cari>>('/cariler', { params: filters }).then(handleResponse),
    
  getById: (id: string, includeHareketler = false) => 
    api.get<Cari>(`/cariler/${id}`, { params: { includeHareketler } }).then(handleResponse),
    
  create: (data: CariCreateDto) => 
    api.post<Cari>('/cariler', data).then(handleResponse),
    
  update: (id: string, data: CariUpdateDto) => 
    api.put<Cari>(`/cariler/${id}`, data).then(handleResponse),
    
  delete: (id: string) => 
    api.delete(`/cariler/${id}`).then(handleResponse),
    
  getBakiye: (id: string) => 
    api.get<BakiyeDto>(`/cariler/${id}/bakiye`).then(handleResponse),
    
  getEkstre: (id: string, from?: string, to?: string) => 
    api.get<any>(`/cariler/${id}/ekstre`, { params: { from, to } }).then(handleResponse),
};

export const belgeService = {
  getAll: (filters?: SearchFilters & { belgeTuru?: string }) => 
    api.get<PaginatedResponse<Belge>>('/belgeler', { params: filters }).then(handleResponse),
    
  getById: (id: string) => 
    api.get<Belge>(`/belgeler/${id}`).then(handleResponse),
    
  create: (data: BelgeCreateDto) => 
    api.post<Belge>('/belgeler', data).then(handleResponse),
};

export const stokService = {
  getOzet: (urunId?: string, depoId?: string) => 
    api.get<StokOzet[]>('/stokhareket​ler/ozet', { params: { urunId, depoId } }).then(handleResponse),
    
  getCariOzet: (urunId: string, depoId: string) => 
    api.get<StokOzet>(`/stokhareket​ler/cari-ozet`, { params: { urunId, depoId } }).then(handleResponse),
};

export const cariHareketService = {
  getByCarId: (cariId: string) => 
    api.get<CariHareket[]>(`/carihareketler/cari/${cariId}`).then(handleResponse),
    
  create: (data: any) => 
    api.post<CariHareket>('/carihareketler', data).then(handleResponse),
    
  update: (id: string, data: any) => 
    api.put<CariHareket>(`/carihareketler/${id}`, data).then(handleResponse),
    
  delete: (id: string) => 
    api.delete(`/carihareketler/${id}`).then(handleResponse),
};

export default api;