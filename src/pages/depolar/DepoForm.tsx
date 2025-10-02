import React from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ModalFooter } from '../../components/ui/Modal';
import { depoService } from '../../services/api';
import { Depo, DepoCreateDto, DepoUpdateDto } from '../../types/api';

interface DepoFormProps {
  depo?: Depo | null;
  mode: 'create' | 'edit' | 'view';
  onSubmit: (depo: Depo) => void;
  onCancel: () => void;
}

interface FormData {
  kod: string;
  ad: string;
}

export const DepoForm: React.FC<DepoFormProps> = ({
  depo,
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
      kod: depo?.kod || '',
      ad: depo?.ad || '',
    },
  });

  const isReadOnly = mode === 'view';

  const onFormSubmit = async (data: FormData) => {
    if (isReadOnly) return;

    try {
      setIsLoading(true);
      setError('');

      let result: Depo;

      if (mode === 'create') {
        const createData: DepoCreateDto = {
          kod: data.kod,
          ad: data.ad,
        };
        result = await depoService.create(createData);
      } else {
        const updateData: DepoUpdateDto = {
          ad: data.ad,
        };
        result = await depoService.update(depo!.id, updateData);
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
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Depo Kodu
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {depo?.kod}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] mb-1">
              Depo Adı
            </label>
            <p className="text-sm text-[#111827] bg-[#f9fafb] px-3 py-2 rounded-md">
              {depo?.ad}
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

      <div className="space-y-4">
        <Input
          label="Depo Kodu *"
          placeholder="Örn: ANA, SUBE1"
          disabled={mode === 'edit'}
          error={errors.kod?.message}
          {...register('kod', {
            required: 'Depo kodu zorunludur',
            pattern: {
              value: /^[A-Z0-9-_]+$/i,
              message: 'Sadece harf, rakam, tire ve alt çizgi kullanılabilir',
            },
            maxLength: {
              value: 50,
              message: 'Depo kodu en fazla 50 karakter olabilir',
            },
          })}
        />

        <Input
          label="Depo Adı *"
          placeholder="Örn: Ana Depo"
          error={errors.ad?.message}
          {...register('ad', {
            required: 'Depo adı zorunludur',
            maxLength: {
              value: 150,
              message: 'Depo adı en fazla 150 karakter olabilir',
            },
          })}
        />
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