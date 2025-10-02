import React, { useState, useEffect } from 'react';
import { useDebounce } from '../../hooks';
import { Plus, Search, Edit, Trash2, Eye, Warehouse } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { DepoForm } from './DepoForm';
import { depoService } from '../../services/api';
import { Depo, TableColumn } from '../../types/api';

export const DepolarPage: React.FC = () => {
  const [depolar, setDepolar] = useState<Depo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [selectedDepo, setSelectedDepo] = useState<Depo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

const fetchDepolar = async () => {
  try {
    setLoading(true);
    const data = await depoService.getAll(debouncedSearch);
    setDepolar(data);
  } catch (error) {
    console.error('Depolar yüklenemedi:', error);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchDepolar();
}, [debouncedSearch]);

  const handleCreate = () => {
    setSelectedDepo(null);
    setModalMode('create');
    setIsModalOpen(true);
  };

  const handleEdit = (depo: Depo) => {
    setSelectedDepo(depo);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const handleView = (depo: Depo) => {
    setSelectedDepo(depo);
    setModalMode('view');
    setIsModalOpen(true);
  };

  const handleDelete = async (depoId: string) => {
    try {
      await depoService.delete(depoId);
      setDepolar(prev => prev.filter(d => d.id !== depoId));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Depo silinirken hata:', error);
    }
  };

  const handleFormSubmit = (depo: Depo) => {
    if (modalMode === 'create') {
      setDepolar(prev => [...prev, depo]);
    } else {
      setDepolar(prev => prev.map(d => d.id === depo.id ? depo : d));
    }
    setIsModalOpen(false);
    setSelectedDepo(null);
  };

  // Tablo kolonları
  const columns: TableColumn<Depo>[] = [
    {
      key: 'kod',
      header: 'Depo Kodu',
      width: '30%',
      render: (depo) => (
        <div className="flex items-center">
          <Warehouse className="w-4 h-4 text-[#9ca3af] mr-2" />
          <span className="font-medium text-[#111827]">{depo.kod}</span>
        </div>
      ),
    },
    {
      key: 'ad',
      header: 'Depo Adı',
      width: '50%',
    },
    {
      key: 'actions',
      header: 'İşlemler',
      width: '20%',
      render: (depo) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            icon={Eye}
            onClick={(e) => {
              e.stopPropagation();
              handleView(depo);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Edit}
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(depo);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteConfirm(depo.id);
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
          <h1 className="text-2xl font-bold text-[#111827]">Depolar</h1>
          <p className="mt-1 text-sm text-[#6b7280]">
            Toplam {depolar.length} depo
          </p>
        </div>
        <Button icon={Plus} onClick={handleCreate}>
          Yeni Depo
        </Button>
      </div>

      {/* Filtreleme */}
      <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Depo kodu veya adı ile ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Depolar Tablosu */}
      <Table
        data={depolar}
        columns={columns}
        loading={loading}
        emptyMessage="Henüz depo eklenmemiş"
        onRowClick={handleView}
      />

      {/* Depo Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalMode === 'create'
            ? 'Yeni Depo Ekle'
            : modalMode === 'edit'
            ? 'Depo Düzenle'
            : 'Depo Detayları'
        }
        size="md"
      >
        <DepoForm
          depo={selectedDepo}
          mode={modalMode}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      {/* Silme Onayı */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Depoyu Sil"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#374151]">
            Bu depoyu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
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