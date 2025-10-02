import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Eye, User, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { CariForm } from './CariForm';
import { cariService } from '../../services/api';
import { Cari, TableColumn } from '../../types/api';
import { useDebounce } from '../../hooks';
import { formatCurrency } from '../../utils';

export const CarilerPage: React.FC = () => {
  const [cariler, setCariler] = useState<Cari[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCari, setSelectedCari] = useState<Cari | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [bakiyeler, setBakiyeler] = useState<Record<string, number>>({});

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Carileri yükle
  const fetchCariler = async () => {
    try {
      setLoading(true);
      const data = await cariService.getAll({ search: debouncedSearch });
      const items = Array.isArray(data) ? data : data.items || [];
      setCariler(items);
      
      // Bakiyeleri paralel olarak çek
      if (items.length > 0) {
        const bakiyePromises = items.map((cari: Cari) => 
          cariService.getBakiye(cari.id).catch(() => null)
        );
        const bakiyeResults = await Promise.all(bakiyePromises);
        
        const bakiyeMap: Record<string, number> = {};
        bakiyeResults.forEach((result, index) => {
          if (result) {
            bakiyeMap[items[index].id] = result.bakiye;
          }
        });
        setBakiyeler(bakiyeMap);
      }
    } catch (error) {
      console.error('Cariler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCariler();
  }, [debouncedSearch]);

  // Modal işlemleri
  const handleCreate = () => {
    setSelectedCari(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEdit = (cari: Cari) => {
    setSelectedCari(cari);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleView = (cari: Cari) => {
    setSelectedCari(cari);
    setModalMode('view');
    setIsModalOpen(true);
  };

  const handleDelete = async (cariId: string) => {
    try {
      await cariService.delete(cariId);
      setCariler(prev => prev.filter(c => c.id !== cariId));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Cari silinirken hata:', error);
      alert('Cari silinemedi. Bu cariye ait hareketler olabilir.');
    }
  };

  const handleFormSubmit = (cari: Cari) => {
    if (modalMode === 'create') {
      setCariler(prev => [...prev, cari]);
    } else {
      setCariler(prev => prev.map(c => c.id === cari.id ? cari : c));
    }
    setIsModalOpen(false);
    setSelectedCari(null);
  };

  // Tablo kolonları
  const columns: TableColumn<Cari>[] = [
    {
      key: 'unvan',
      header: 'Ünvan',
      width: '25%',
      render: (cari) => (
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-medium text-gray-900">{cari.unvan}</span>
        </div>
      ),
    },
    {
      key: 'telefon',
      header: 'Telefon',
      width: '15%',
      render: (cari) => cari.telefon || '-',
    },
    {
      key: 'email',
      header: 'Email',
      width: '20%',
      render: (cari) => cari.email || '-',
    },
    {
      key: 'vergiNo',
      header: 'Vergi No',
      width: '15%',
      render: (cari) => cari.vergiNo || '-',
    },
    {
      key: 'bakiye',
      header: 'Bakiye',
      width: '15%',
      render: (cari) => {
        const bakiye = bakiyeler[cari.id] || 0;
        return (
          <div className="flex items-center">
            {bakiye > 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            ) : bakiye < 0 ? (
              <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
            ) : null}
            <span className={`font-medium ${
              bakiye > 0 ? 'text-green-600' : bakiye < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {formatCurrency(Math.abs(bakiye))}
            </span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'İşlemler',
      width: '10%',
      render: (cari) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            icon={Eye}
            onClick={(e) => {
              e.stopPropagation();
              handleView(cari);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Edit}
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(cari);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteConfirm(cari.id);
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Sayfa Başlığı */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cariler</h1>
          <p className="mt-1 text-sm text-gray-500">
            Toplam {cariler.length} cari
          </p>
        </div>
        <Button icon={Plus} onClick={handleCreate}>
          Yeni Cari
        </Button>
      </div>

      {/* Filtreleme */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Ünvan, telefon veya email ile ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Cariler Tablosu */}
      <Table
        data={cariler}
        columns={columns}
        loading={loading}
        emptyMessage="Henüz cari eklenmemiş"
        onRowClick={handleView}
      />

      {/* Cari Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalMode === 'create'
            ? 'Yeni Cari Ekle'
            : modalMode === 'edit'
            ? 'Cari Düzenle'
            : 'Cari Detayları'
        }
        size="lg"
      >
        <CariForm
          cari={selectedCari}
          mode={modalMode}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      {/* Silme Onayı */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Cariyi Sil"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Bu cariyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
          </p>
        </div>
        
        <ModalFooter>
          <Button
            variant="secondary"
            onClick={() => setDeleteConfirm(null)}
          >
            İptal
          </Button>
          <Button
            variant="danger"
            onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
          >
            Sil
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};