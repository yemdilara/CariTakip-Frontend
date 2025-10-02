import React from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ModalFooter } from '../../components/ui/Modal';
import { cariService } from '../../services/api';
import { Cari, CariCreateDto, CariUpdateDto } from '../../types/api';

interface CariFormProps {
  cari?: Cari | null;
  mode: 'create' | 'edit' | 'view';
  onSubmit: (cari: Cari) => void;
  onCancel: () => void;
}

interface FormData {
  unvan: string;
  telefon?: string;
  email?: string;
  vergiNo?: string;
  adres?: string;
}

export const CariForm: React.FC<CariFormProps> = ({
  cari,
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
      unvan: cari?.unvan || '',
      telefon: cari?.telefon || '',
      email: cari?.email || '',
      vergiNo: cari?.vergiNo || '',
      adres: cari?.adres || '',
    },
  });

  const isReadOnly = mode === 'view';

  const onFormSubmit = async (data: FormData) => {
    if (isReadOnly) return;

    try {
      setIsLoading(true);
      setError('');

      let result: Cari;

      if (mode === 'create') {
        const createData: CariCreateDto = {
          unvan: data.unvan,
          telefon: data.telefon,
          email: data.email,
          vergiNo: data.vergiNo,
          adres: data.adres,
        };
        result = await cariService.create(createData);
      } else {
        const updateData: CariUpdateDto = {
          unvan: data.unvan,
          telefon: data.telefon,
          email: data.email,
          vergiNo: data.vergiNo,
          adres: data.adres,
        };
        result = await cariService.update(cari!.id, updateData);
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
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ünvan
            </label>
            <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-md">
              {cari?.unvan}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telefon
            </label>
            <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-md">
              {cari?.telefon || '-'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-md">
              {cari?.email || '-'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vergi No
            </label>
            <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-md">
              {cari?.vergiNo || '-'}
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adres
            </label>
            <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-md">
              {cari?.adres || '-'}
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
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Input
            label="Ünvan *"
            placeholder="Örn: ABC Ticaret Ltd. Şti."
            error={errors.unvan?.message}
            {...register('unvan', {
              required: 'Ünvan zorunludur',
              maxLength: {
                value: 200,
                message: 'Ünvan en fazla 200 karakter olabilir',
              },
            })}
          />
        </div>

        <Input
          label="Telefon"
          placeholder="0532 123 45 67"
          error={errors.telefon?.message}
          {...register('telefon', {
            pattern: {
              value: /^[0-9\s\-\+\(\)]+$/,
              message: 'Geçerli bir telefon numarası girin',
            },
          })}
        />

        <Input
          label="Email"
          type="email"
          placeholder="info@firma.com"
          error={errors.email?.message}
          {...register('email', {
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Geçerli bir email adresi girin',
            },
          })}
        />

        <Input
          label="Vergi No"
          placeholder="1234567890"
          error={errors.vergiNo?.message}
          {...register('vergiNo', {
            pattern: {
              value: /^[0-9]{10}$/,
              message: 'Vergi numarası 10 haneli olmalıdır',
            },
          })}
        />

        <div className="md:col-span-2">
          <label htmlFor="adres" className="block text-sm font-medium text-gray-700 mb-1">
            Adres
          </label>
          <textarea
            id="adres"
            rows={3}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Tam adres..."
            {...register('adres')}
          />
        </div>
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