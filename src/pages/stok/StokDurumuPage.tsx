import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, TrendingUp, Search } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { stokService, urunService, depoService } from '../../services/api';
import { StokOzet, TableColumn, Urun, Depo } from '../../types/api';
import { formatNumber } from '../../utils';
import { useDebounce } from '../../hooks';

export const StokDurumuPage: React.FC = () => {
  const [stoklar, setStoklar] = useState<StokOzet[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterUrun, setFilterUrun] = useState('');
  const [filterDepo, setFilterDepo] = useState('');
  const [urunler, setUrunler] = useState<Urun[]>([]);
  const [depolar, setDepolar] = useState<Depo[]>([]);

  const debouncedUrun = useDebounce(filterUrun, 500);
  const debouncedDepo = useDebounce(filterDepo, 500);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [urunData, depoData] = await Promise.all([
          urunService.getAll(),
          depoService.getAll(),
        ]);
        setUrunler(Array.isArray(urunData) ? urunData : []);
        setDepolar(Array.isArray(depoData) ? depoData : []);
      } catch (err) {
        console.error('Veriler yüklenemedi:', err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    fetchStoklar();
  }, [debouncedUrun, debouncedDepo]);

  const fetchStoklar = async () => {
    try {
      setLoading(true);
      const data = await stokService.getOzet(
        debouncedUrun || undefined,
        debouncedDepo || undefined
      );
      setStoklar(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Stoklar yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  // Ürün ve depo bilgilerini bul
  const getUrunAd = (urunId: string) => {
    const urun = urunler.find(u => u.id === urunId);
    return urun ? `${urun.kod} - ${urun.ad}` : urunId.slice(0, 8) + '...';
  };

  const getDepoAd = (depoId: string) => {
    const depo = depolar.find(d => d.id === depoId);
    return depo ? `${depo.kod} - ${depo.ad}` : depoId.slice(0, 8) + '...';
  };

  const columns: TableColumn<StokOzet>[] = [
    {
      key: 'urunId',
      header: 'Ürün',
      width: '35%',
      render: (stok) => (
        <div className="flex items-center">
          <Package className="w-4 h-4 text-gray-400 mr-2" />
          <span className="text-sm text-gray-900">{getUrunAd(stok.urunId)}</span>
        </div>
      ),
    },
    {
      key: 'depoId',
      header: 'Depo',
      width: '25%',
      render: (stok) => (
        <span className="text-sm text-gray-600">{getDepoAd(stok.depoId)}</span>
      ),
    },
    {
      key: 'miktar',
      header: 'Miktar',
      width: '15%',
      render: (stok) => (
        <div className="flex items-center">
          <span className={`font-semibold ${
            stok.miktar < 5 ? 'text-red-600' : 
            stok.miktar < 10 ? 'text-yellow-600' : 
            'text-green-600'
          }`}>
            {formatNumber(stok.miktar)}
          </span>
          {stok.miktar < 5 && (
            <AlertTriangle className="w-4 h-4 text-red-500 ml-2" />
          )}
        </div>
      ),
    },
    {
      key: 'ortalamaMaliyet',
      header: 'Ort. Maliyet',
      width: '15%',
      render: (stok) => (
        <span className="text-sm text-gray-900">
          ₺{formatNumber(stok.ortalamaMaliyet)}
        </span>
      ),
    },
    {
      key: 'deger',
      header: 'Toplam Değer',
      width: '15%',
      render: (stok) => (
        <span className="font-semibold text-gray-900">
          ₺{formatNumber(stok.miktar * stok.ortalamaMaliyet)}
        </span>
      ),
    },
  ];

  // İstatistikler
  const stats = {
    toplamKalem: stoklar.length,
    toplamMiktar: stoklar.reduce((sum, s) => sum + s.miktar, 0),
    toplamDeger: stoklar.reduce((sum, s) => sum + (s.miktar * s.ortalamaMaliyet), 0),
    dusukStok: stoklar.filter(s => s.miktar < 5).length,
  };

  return (
    <div className="space-y-6">
      {/* İstatistik Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500 mr-4">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Toplam Kalem</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.toplamKalem}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500 mr-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Toplam Miktar</p>
              <p className="text-2xl font-semibold text-gray-900">{formatNumber(stats.toplamMiktar, 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500 mr-4">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Toplam Değer</p>
              <p className="text-2xl font-semibold text-gray-900">₺{formatNumber(stats.toplamDeger, 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-500 mr-4">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Düşük Stok</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.dusukStok}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sayfa Başlığı */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Stok Durumu</h1>
        <p className="mt-1 text-sm text-gray-500">
          Depo bazında stok durumlarını görüntüleyin
        </p>
      </div>

      {/* Filtreleme */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Ürün Filtrele"
            options={[
              { value: '', label: 'Tüm Ürünler' },
              ...urunler.map(u => ({ value: u.id, label: `${u.kod} - ${u.ad}` }))
            ]}
            value={filterUrun}
            onChange={(e) => setFilterUrun(e.target.value)}
          />
          <Select
            label="Depo Filtrele"
            options={[
              { value: '', label: 'Tüm Depolar' },
              ...depolar.map(d => ({ value: d.id, label: `${d.kod} - ${d.ad}` }))
            ]}
            value={filterDepo}
            onChange={(e) => setFilterDepo(e.target.value)}
          />
        </div>
      </div>

      {/* Stok Tablosu */}
      <Table
        data={stoklar}
        columns={columns}
        loading={loading}
        emptyMessage="Stok verisi bulunamadı"
      />
    </div>
  );
};