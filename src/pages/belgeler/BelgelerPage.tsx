import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye, FileText, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { BelgeForm } from './BelgeForm';
import { belgeService } from '../../services/api';
import { Belge, TableColumn } from '../../types/api';
import { useDebounce } from '../../hooks';
import { formatCurrency, formatDate } from '../../utils';

export const BelgelerPage: React.FC = () => {
  const [belgeler, setBelgeler] = useState<Belge[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [selectedBelge, setSelectedBelge] = useState<Belge | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Belgeleri yükle
  const fetchBelgeler = async () => {
    try {
      setLoading(true);
      const data = await belgeService.getAll({ 
        search: debouncedSearch,
        belgeTuru: filterType || undefined,
      });
      const items = Array.isArray(data) ? data : data.items || [];
      setBelgeler(items);
    } catch (error) {
      console.error('Belgeler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBelgeler();
  }, [debouncedSearch, filterType]);

  const handleCreate = () => {
    setIsModalOpen(true);
  };

  const handleView = (belge: Belge) => {
    setSelectedBelge(belge);
    setIsViewModalOpen(true);
  };

  const handleFormSubmit = (belge: Belge) => {
    setBelgeler(prev => [belge, ...prev]);
    setIsModalOpen(false);
  };

  // Tablo kolonları
  const columns: TableColumn<Belge>[] = [
    {
      key: 'no',
      header: 'Belge No',
      width: '15%',
      render: (belge) => (
        <div className="flex items-center">
          <FileText className="w-4 h-4 text-gray-400 mr-2" />
          <span className="font-medium text-gray-900">{belge.no}</span>
        </div>
      ),
    },
    {
      key: 'belgeTuru',
      header: 'Tür',
      width: '10%',
      render: (belge) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          belge.belgeTuru === 'Satis' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-blue-100 text-blue-800'
        }`}>
          {belge.belgeTuru === 'Satis' ? (
            <>
              <TrendingUp className="w-3 h-3 mr-1" />
              Satış
            </>
          ) : (
            <>
              <TrendingDown className="w-3 h-3 mr-1" />
              Alış
            </>
          )}
        </span>
      ),
    },
    {
      key: 'cariId',
      header: 'Cari',
      width: '20%',
      render: (belge) => (
        <span className="text-sm text-gray-600">
          ID: {belge.cariId.slice(0, 8)}...
        </span>
      ),
    },
    {
      key: 'tarih',
      header: 'Tarih',
      width: '15%',
      render: (belge) => (
        <span className="text-sm text-gray-600">
          {formatDate(belge.tarih)}
        </span>
      ),
    },
    {
      key: 'satirlar',
      header: 'Kalem Sayısı',
      width: '10%',
      render: (belge) => (
        <span className="text-sm text-gray-600">
          {belge.satirlar?.length || 0} kalem
        </span>
      ),
    },
    {
      key: 'toplamTutar',
      header: 'Toplam Tutar',
      width: '15%',
      render: (belge) => (
        <span className="font-semibold text-gray-900">
          {formatCurrency(belge.toplamTutar)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      width: '10%',
      render: (belge) => (
        <Button
          variant="ghost"
          size="sm"
          icon={Eye}
          onClick={(e) => {
            e.stopPropagation();
            handleView(belge);
          }}
        />
      ),
    },
  ];

  // İstatistikler
  const stats = {
    toplamBelge: belgeler.length,
    satisBelge: belgeler.filter(b => b.belgeTuru === 'Satis').length,
    alisBelge: belgeler.filter(b => b.belgeTuru === 'Alis').length,
    toplamSatis: belgeler
      .filter(b => b.belgeTuru === 'Satis')
      .reduce((sum, b) => sum + b.toplamTutar, 0),
    toplamAlis: belgeler
      .filter(b => b.belgeTuru === 'Alis')
      .reduce((sum, b) => sum + b.toplamTutar, 0),
  };

  return (
    <div className="space-y-6">
      {/* İstatistik Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-gray-500 mr-4">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Toplam Belge</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.toplamBelge}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500 mr-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Satış Belgeleri</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.satisBelge}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500 mr-4">
              <TrendingDown className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Alış Belgeleri</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.alisBelge}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">Toplam Ciro</p>
            <p className="text-lg font-semibold text-green-600">
              Satış: {formatCurrency(stats.toplamSatis)}
            </p>
            <p className="text-lg font-semibold text-blue-600">
              Alış: {formatCurrency(stats.toplamAlis)}
            </p>
          </div>
        </div>
      </div>

      {/* Sayfa Başlığı */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Belgeler</h1>
          <p className="mt-1 text-sm text-gray-500">
            Alış ve satış belgelerini görüntüleyin
          </p>
        </div>
        <Button icon={Plus} onClick={handleCreate}>
          Yeni Belge
        </Button>
      </div>

      {/* Filtreleme */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            icon={Search}
            placeholder="Belge no veya cari ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select
            options={[
              { value: '', label: 'Tüm Belgeler' },
              { value: 'Satis', label: 'Satış Belgeleri' },
              { value: 'Alis', label: 'Alış Belgeleri' },
            ]}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          />
        </div>
      </div>

      {/* Belgeler Tablosu */}
      <Table
        data={belgeler}
        columns={columns}
        loading={loading}
        emptyMessage="Henüz belge oluşturulmamış"
        onRowClick={handleView}
      />

      {/* Belge Oluşturma Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Yeni Belge Oluştur"
        size="xl"
      >
        <BelgeForm
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      {/* Belge Görüntüleme Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Belge Detayları"
        size="xl"
      >
        {selectedBelge && (
          <div className="space-y-6">
            {/* Belge Başlık Bilgileri */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Belge No</p>
                  <p className="font-semibold text-gray-900">{selectedBelge.no}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Tür</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    selectedBelge.belgeTuru === 'Satis' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {selectedBelge.belgeTuru === 'Satis' ? 'Satış' : 'Alış'}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Tarih</p>
                  <p className="font-semibold text-gray-900">{formatDate(selectedBelge.tarih)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Toplam Tutar</p>
                  <p className="font-semibold text-gray-900">{formatCurrency(selectedBelge.toplamTutar)}</p>
                </div>
              </div>
              {selectedBelge.aciklama && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500">Açıklama</p>
                  <p className="text-sm text-gray-700">{selectedBelge.aciklama}</p>
                </div>
              )}
            </div>

            {/* Belge Satırları */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Belge Satırları</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Sıra</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Ürün ID</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Depo ID</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Miktar</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Birim Fiyat</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Tutar</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedBelge.satirlar?.map((satir, index) => (
                      <tr key={satir.id}>
                        <td className="px-4 py-2 text-sm text-gray-900">{index + 1}</td>
                        <td className="px-4 py-2 text-sm text-gray-600 font-mono">{satir.urunId.slice(0, 8)}...</td>
                        <td className="px-4 py-2 text-sm text-gray-600 font-mono">{satir.depoId.slice(0, 8)}...</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">{satir.miktar.toFixed(2)}</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">{formatCurrency(satir.birimFiyat)}</td>
                        <td className="px-4 py-2 text-sm font-semibold text-gray-900 text-right">{formatCurrency(satir.tutar)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={5} className="px-4 py-2 text-sm font-semibold text-gray-900 text-right">
                        Genel Toplam:
                      </td>
                      <td className="px-4 py-2 text-sm font-bold text-gray-900 text-right">
                        {formatCurrency(selectedBelge.toplamTutar)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setIsViewModalOpen(false)}>
                Kapat
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};