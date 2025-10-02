import React, { useState, useEffect } from 'react';
import { useDebounce } from '../../hooks';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { UrunForm } from './UrunForm';
import { urunService } from '../../services/api';
import { Urun, TableColumn } from '../../types/api';

export const UrunlerPage: React.FC = () => {
  const [urunler, setUrunler] = useState<Urun[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [selectedUrun, setSelectedUrun] = useState<Urun | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchUrunler = async () => {
  try {
    setLoading(true);
    const data = await urunService.getAll({ search: debouncedSearch }); // searchQuery yerine debouncedSearch
    setUrunler(data);
  } catch (error) {
    console.error('Ürünler yüklenemedi:', error);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchUrunler();
}, [debouncedSearch]); 

  const handleCreate = () => {
    setSelectedUrun(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEdit = (urun: Urun) => {
    setSelectedUrun(urun);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleView = (urun: Urun) => {
    setSelectedUrun(urun);
    setModalMode('view');
    setIsModalOpen(true);
  };

  const handleDelete = async (urunId: string) => {
    try {
      await urunService.delete(urunId);
      setUrunler(prev => prev.filter(u => u.id !== urunId));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Ürün silinirken hata:', error);
    }
  };

  const handleFormSubmit = (urun: Urun) => {
    if (modalMode === 'create') {
      setUrunler(prev => [...prev, urun]);
    } else {
      setUrunler(prev => prev.map(u => u.id === urun.id ? urun : u));
    }
    setIsModalOpen(false);
    setSelectedUrun(null);
  };

  const columns: TableColumn<Urun>[] = [
    {
      key: 'kod',
      header: 'Kod',
      width: '15%',
    },
    {
      key: 'ad',
      header: 'Ürün Adı',
      width: '30%',
    },
    {
      key: 'barkod',
      header: 'Barkod',
      width: '20%',
      render: (urun) => urun.barkod || '-',
    },
    {
      key: 'birim',
      header: 'Birim',
      width: '10%',
    },
    {
      key: 'aktif',
      header: 'Durum',
      width: '10%',
      render: (urun) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            urun.aktif
              ? 'bg-[#d1fae5] text-[#065f46]'
              : 'bg-[#fee2e2] text-[#991b1b]'
          }`}
        >
          {urun.aktif ? 'Aktif' : 'Pasif'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      width: '15%',
      render: (urun) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            icon={Eye}
            onClick={(e) => {
              e.stopPropagation();
              handleView(urun);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Edit}
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(urun);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteConfirm(urun.id);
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
          <h1 className="text-2xl font-bold text-[#111827]">Ürünler</h1>
          <p className="mt-1 text-sm text-[#6b7280]">
            Toplam {urunler.length} ürün
          </p>
        </div>
        <Button icon={Plus} onClick={handleCreate}>
          Yeni Ürün
        </Button>
      </div>

      {/* Filtreleme */}
      <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Ürün kodu veya adı ile ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Ürünler Tablosu */}
      <Table
        data={urunler}
        columns={columns}
        loading={loading}
        emptyMessage="Henüz ürün eklenmemiş"
        onRowClick={handleView}
      />

      {/* Ürün Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalMode === 'create'
            ? 'Yeni Ürün Ekle'
            : modalMode === 'edit'
            ? 'Ürün Düzenle'
            : 'Ürün Detayları'
        }
        size="md"
      >
        <UrunForm
          urun={selectedUrun}
          mode={modalMode}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      {/* Silme Onayı */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Ürünü Sil"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#374151]">
            Bu ürünü silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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