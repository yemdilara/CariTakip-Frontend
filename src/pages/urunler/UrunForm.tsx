import React from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { ModalFooter } from '../../components/ui/Modal';
import { urunService } from '../../services/api';
import { Urun, UrunCreateDto, UrunUpdateDto } from '../../types/api';

interface UrunFormProps {
  urun?: Urun | null;
  mode: 'create' | 'edit' | 'view';
  onSubmit: (urun: Urun) => void;
  onCancel: () => void;
}

interface FormData {
  kod: string;
  ad: string;
  barkod?: string;
  birim: string;
  aktif: boolean;
}

const birimOptions = [
  { value: 'Adet', label: 'Adet' },
  { value: 'Kg', label: 'Kilogram' },
  { value: 'Gram', label: 'Gram' },
  { value: 'Litre', label: 'Litre' },
  { value: 'Metre', label: 'Metre' },
  { value: 'Metrekare', label: 'Metrekare' },
  { value: 'Paket', label: 'Paket' },
  { value: 'Kutu', label: 'Kutu' },
];

export const UrunForm: React.FC<UrunFormProps> = ({
  urun,
  mode,
  onSubmit,
  onCancel,
}) => {
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      kod: urun?.kod || '',
      ad: urun?.ad || '',
      barkod: urun?.barkod || '',
      birim: urun?.birim || 'Adet',
      aktif: urun?.aktif ?? true,
    },
  });

  const isReadOnly = mode === 'view';

  const onFormSubmit = async (data: FormData) => {
    if (isReadOnly) return;

    try {
      setIsLoading(true);
      setError('');

      let result: Urun;

      if (mode === 'create') {
        const createData: UrunCreateDto = {
          kod: data.kod,
          ad: data.ad,
          barkod: data.barkod || undefined,
          birim: data.birim,
          aktif: data.aktif,
        };
        result = await urunService.create(createData);
      } else {
        const updateData: UrunUpdateDto = {
          ad: data.ad,
          barkod: data.barkod || undefined,
          birim: data.birim,
          aktif: data.aktif,
        };
        result = await urunService.update(urun!.id, updateData);
      }

      onSubmit(result);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  if (isReadOnly) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Ürün Kodu
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {urun?.kod}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Ürün Adı
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {urun?.ad}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Barkod
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {urun?.barkod || '-'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Birim
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {urun?.birim}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Durum
            </label>
            <span
              className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                urun?.aktif
                  ? 'bg-[#d1fae5] text-[#065f46]'
                  : 'bg-[#fee2e2] text-[#991b1b]'
              }`}
            >
              {urun?.aktif ? 'Aktif' : 'Pasif'}
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Oluşturma Tarihi
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {urun?.createdAt && new Date(urun.createdAt).toLocaleDateString('tr-TR')}
            </p>
          </div>
        </div>

        <ModalFooter>
          <Button variant="secondary" onClick={onCancel}>
            Kapat
          </Button>
        </ModalFooter>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {error && (
        <div className="p-3 bg-[#fee2e2] border border-[#fca5a5] rounded-md">
          <p className="text-sm text-[#991b1b]">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Ürün Kodu *"
          placeholder="Örn: URN001"
          disabled={mode === 'edit'}
          error={errors.kod?.message}
          {...register('kod', {
            required: 'Ürün kodu zorunludur',
            pattern: {
              value: /^[A-Z0-9-_]+$/i,
              message: 'Sadece harf, rakam, tire ve alt çizgi kullanılabilir',
            },
          })}
        />

        <Input
          label="Ürün Adı *"
          placeholder="Örn: Test Ürünü"
          error={errors.ad?.message}
          {...register('ad', {
            required: 'Ürün adı zorunludur',
            maxLength: {
              value: 150,
              message: 'Ürün adı en fazla 150 karakter olabilir',
            },
          })}
        />

        <Input
          label="Barkod"
          placeholder="Örn: 1234567890123"
          error={errors.barkod?.message}
          {...register('barkod', {
            maxLength: {
              value: 100,
              message: 'Barkod en fazla 100 karakter olabilir',
            },
          })}
        />

        <Select
          label="Birim *"
          options={birimOptions}
          error={errors.birim?.message}
          {...register('birim', {
            required: 'Birim seçimi zorunludur',
          })}
        />
      </div>

      <div className="flex items-center">
        <input
          id="aktif"
          type="checkbox"
          className="h-4 w-4 text-[#0ea5e9] focus:ring-[#0ea5e9] border-[#d1d5db] rounded"
          {...register('aktif')}
        />
        <label htmlFor="aktif" className="ml-2 block text-sm text-[#111827]">
          Aktif
        </label>
      </div>

      <ModalFooter>
        <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
          İptal
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {mode === 'create' ? 'Ekle' : 'Güncelle'}
        </Button>
      </ModalFooter>
    </form>
  );
};