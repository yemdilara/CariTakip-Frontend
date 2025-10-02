import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { ModalFooter } from '../../components/ui/Modal';
import { belgeService, urunService, depoService, cariService } from '../../services/api';
import { Belge, BelgeCreateDto, Urun, Depo, Cari } from '../../types/api';
import { formatCurrency } from '../../utils';

interface BelgeFormProps {
  onSubmit: (belge: Belge) => void;
  onCancel: () => void;
}

interface FormData {
  belgeTuru: 'Satis' | 'Alis';
  cariId: string;
  tarih: string;
  aciklama?: string;
  satirlar: Array<{
    urunId: string;
    depoId: string;
    miktar: number;
    birimFiyat: number;
  }>;
}

export const BelgeForm: React.FC<BelgeFormProps> = ({ onSubmit, onCancel }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [urunler, setUrunler] = useState<Urun[]>([]);
  const [depolar, setDepolar] = useState<Depo[]>([]);
  const [cariler, setCariler] = useState<Cari[]>([]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      belgeTuru: 'Satis',
      tarih: new Date().toISOString().split('T')[0],
      satirlar: [{ urunId: '', depoId: '', miktar: 1, birimFiyat: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'satirlar',
  });

  const satirlar = watch('satirlar');

  // Toplam tutarı hesapla
  const toplamTutar = satirlar.reduce((sum, satir) => {
    return sum + (satir.miktar * satir.birimFiyat);
  }, 0);

  // Verileri yükle
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [urunData, depoData, cariData] = await Promise.all([
          urunService.getAll(),
          depoService.getAll(),
          cariService.getAll(),
        ]);
        setUrunler(Array.isArray(urunData) ? urunData : []);
        setDepolar(Array.isArray(depoData) ? depoData : []);
        const cariItems = Array.isArray(cariData) ? cariData : cariData.items || [];
        setCariler(cariItems);
      } catch (err) {
        console.error('Veriler yüklenemedi:', err);
      }
    };
    fetchData();
  }, []);

  const onFormSubmit = async (data: FormData) => {
    try {
      setIsLoading(true);
      setError('');

      const createData: BelgeCreateDto = {
        belgeTuru: data.belgeTuru,
        cariId: data.cariId,
        tarih: new Date(data.tarih).toISOString(),
        aciklama: data.aciklama,
        satirlar: data.satirlar.map(s => ({
          urunId: s.urunId,
          depoId: s.depoId,
          miktar: Number(s.miktar),
          birimFiyat: Number(s.birimFiyat),
        })),
      };

      const result = await belgeService.create(createData);
      onSubmit(result);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.message || 'Bir hata oluştu';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Belge Başlık Bilgileri */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Belge Türü *"
          options={[
            { value: 'Satis', label: 'Satış Belgesi' },
            { value: 'Alis', label: 'Alış Belgesi' },
          ]}
          error={errors.belgeTuru?.message}
          {...register('belgeTuru', { required: 'Belge türü seçiniz' })}
        />

        <Select
          label="Cari *"
          options={[
            { value: '', label: 'Cari seçiniz...' },
            ...cariler.map(c => ({ value: c.id, label: c.unvan }))
          ]}
          error={errors.cariId?.message}
          {...register('cariId', { required: 'Cari seçiniz' })}
        />

        <Input
          label="Tarih *"
          type="date"
          error={errors.tarih?.message}
          {...register('tarih', { required: 'Tarih seçiniz' })}
        />

        <Input
          label="Açıklama"
          placeholder="Belge açıklaması..."
          {...register('aciklama')}
        />
      </div>

      {/* Belge Satırları */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-medium text-gray-900">Belge Satırları</h4>
          <Button
            type="button"
            size="sm"
            icon={Plus}
            onClick={() => append({ urunId: '', depoId: '', miktar: 1, birimFiyat: 0 })}
          >
            Satır Ekle
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 gap-2 items-start p-3 bg-gray-50 rounded-lg">
              <div className="col-span-3">
                <Select
                  options={[
                    { value: '', label: 'Ürün seç...' },
                    ...urunler.map(u => ({ value: u.id, label: `${u.kod} - ${u.ad}` }))
                  ]}
                  error={errors.satirlar?.[index]?.urunId?.message}
                  {...register(`satirlar.${index}.urunId` as const, { required: 'Ürün seçiniz' })}
                />
              </div>

              <div className="col-span-3">
                <Select
                  options={[
                    { value: '', label: 'Depo seç...' },
                    ...depolar.map(d => ({ value: d.id, label: `${d.kod} - ${d.ad}` }))
                  ]}
                  error={errors.satirlar?.[index]?.depoId?.message}
                  {...register(`satirlar.${index}.depoId` as const, { required: 'Depo seçiniz' })}
                />
              </div>

              <div className="col-span-2">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Miktar"
                  error={errors.satirlar?.[index]?.miktar?.message}
                  {...register(`satirlar.${index}.miktar` as const, {
                    required: 'Miktar giriniz',
                    min: { value: 0.01, message: 'Miktar 0\'dan büyük olmalı' },
                    valueAsNumber: true,
                  })}
                />
              </div>

              <div className="col-span-2">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Birim Fiyat"
                  error={errors.satirlar?.[index]?.birimFiyat?.message}
                  {...register(`satirlar.${index}.birimFiyat` as const, {
                    required: 'Fiyat giriniz',
                    min: { value: 0, message: 'Fiyat 0\'dan büyük olmalı' },
                    valueAsNumber: true,
                  })}
                />
              </div>

              <div className="col-span-2 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency((satirlar[index]?.miktar || 0) * (satirlar[index]?.birimFiyat || 0))}
                </span>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    onClick={() => remove(index)}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Toplam */}
        <div className="mt-4 flex justify-end">
          <div className="bg-blue-50 px-4 py-3 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">Genel Toplam</p>
            <p className="text-2xl font-bold text-blue-900">{formatCurrency(toplamTutar)}</p>
          </div>
        </div>
      </div>

      <ModalFooter>
        <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
          İptal
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Belge Oluştur
        </Button>
      </ModalFooter>
    </form>
  );
};