import React from 'react';
import { Settings, User, Bell, Shield, Database, Info } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ayarlar</h1>
        <p className="mt-1 text-sm text-gray-500">
          Sistem ayarlarını ve tercihlerinizi yönetin
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profil Ayarları */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-medium text-gray-900">Profil Ayarları</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Kullanıcı bilgilerinizi ve profil ayarlarınızı düzenleyin
          </p>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Ayarları Düzenle →
          </button>
        </div>

        {/* Bildirim Ayarları */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-yellow-100 rounded-lg mr-3">
              <Bell className="w-5 h-5 text-yellow-600" />
            </div>
            <h3 className="font-medium text-gray-900">Bildirimler</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Email ve sistem bildirimlerini yapılandırın
          </p>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Bildirimleri Yönet →
          </button>
        </div>

        {/* Güvenlik */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-red-100 rounded-lg mr-3">
              <Shield className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="font-medium text-gray-900">Güvenlik</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Şifre değiştirme ve güvenlik ayarları
          </p>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Güvenlik Ayarları →
          </button>
        </div>

        {/* Veritabanı */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <Database className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-medium text-gray-900">Veritabanı</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Yedekleme ve veritabanı işlemleri
          </p>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Veritabanı Yönetimi →
          </button>
        </div>
      </div>

      {/* Sistem Bilgileri */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <div className="p-2 bg-purple-100 rounded-lg mr-3">
            <Info className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="font-medium text-gray-900">Sistem Bilgileri</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Versiyon</p>
            <p className="font-medium text-gray-900">1.0.0</p>
          </div>
          <div>
            <p className="text-gray-500">Son Güncelleme</p>
            <p className="font-medium text-gray-900">26 Ocak 2025</p>
          </div>
          <div>
            <p className="text-gray-500">Lisans</p>
            <p className="font-medium text-gray-900">Enterprise</p>
          </div>
          <div>
            <p className="text-gray-500">Destek</p>
            <p className="font-medium text-gray-900">Aktif</p>
          </div>
        </div>
      </div>
    </div>
  );
};