import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Users, FileText, TrendingUp, AlertTriangle, DollarSign, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils';
import { urunService, depoService, cariService, belgeService, stokService } from '../../services/api';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ComponentType<any>;
  color: string;
  loading?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  change, 
  changeType = 'neutral', 
  icon: Icon, 
  color,
  loading = false,
}) => {
  const changeColors = {
    positive: 'text-green-600',
    negative: 'text-red-600',
    neutral: 'text-gray-600',
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="flex items-center">
          <div className={`p-3 rounded-lg ${color} mr-4`}>
            <div className="w-6 h-6 bg-white/30 rounded"></div>
          </div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-16"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color} mr-4`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm ${changeColors[changeType]}`}>
              {change}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    urunSayisi: 0,
    cariSayisi: 0,
    belgeSayisi: 0,
    toplamSatis: 0,
  });
  const [loading, setLoading] = useState(true);
  const [lowStock, setLowStock] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [urunler, cariler, belgeler, stokOzetler] = await Promise.all([
        urunService.getAll().catch(() => []),
        cariService.getAll().catch(() => ({ items: [] })),
        belgeService.getAll().catch(() => ({ items: [] })),
        stokService.getOzet().catch(() => []),
      ]);

      const satirBelgeler = Array.isArray(belgeler) ? belgeler : belgeler.items || [];
      const satirCariler = Array.isArray(cariler) ? cariler : cariler.items || [];
      
      const toplamSatis = satirBelgeler
        .filter((b: any) => b.belgeTuru === 'Satis')
        .reduce((sum: number, b: any) => sum + (b.toplamTutar || 0), 0);

      setStats({
        urunSayisi: Array.isArray(urunler) ? urunler.length : 0,
        cariSayisi: satirCariler.length,
        belgeSayisi: satirBelgeler.length,
        toplamSatis: toplamSatis,
      });

      const dusukStoklar = stokOzetler
        .filter((s: any) => s.miktar < 5)
        .slice(0, 3);
      setLowStock(dusukStoklar);

    } catch (error) {
      console.error('Dashboard verileri yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Toplam Ürün"
          value={stats.urunSayisi}
          icon={Package}
          color="bg-blue-500"
          loading={loading}
        />
        
        <StatCard
          title="Aktif Müşteri"
          value={stats.cariSayisi}
          icon={Users}
          color="bg-green-500"
          loading={loading}
        />
        
        <StatCard
          title="Toplam Satış"
          value={loading ? '...' : formatCurrency(stats.toplamSatis)}
          icon={DollarSign}
          color="bg-purple-500"
          loading={loading}
        />
        
        <StatCard
          title="Toplam Belge"
          value={stats.belgeSayisi}
          icon={FileText}
          color="bg-orange-500"
          loading={loading}
        />
      </div>

      {/* Satış Trendi ve Son Aktiviteler */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Satış Trendi</h3>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-md">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Grafik özelliği yakında eklenecek</p>
              </div>
            </div>
          </div>
        </div>
        
        <div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Son Aktiviteler</h3>
            
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Henüz aktivite yok</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Düşük Stok ve Hızlı İşlemler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Düşük Stok Uyarısı</h3>
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
          </div>
          
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="animate-pulse h-16 bg-gray-100 rounded"></div>
              ))}
            </div>
          ) : lowStock.length > 0 ? (
            <div className="space-y-3">
              {lowStock.map((item) => (
                <div key={item.urunId} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Ürün ID: {item.urunId.slice(0, 8)}...</p>
                    <p className="text-xs text-gray-500">
                      Mevcut: {item.miktar.toFixed(2)}
                    </p>
                  </div>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                    Kritik
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">Tüm stoklar yeterli seviyede</p>
            </div>
          )}
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Hızlı İşlemler</h3>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/urunler')}
              className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-blue-900">Yeni Ürün Ekle</p>
                  <p className="text-sm text-blue-600">Ürünler sayfasına git</p>
                </div>
                <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            
            <button 
              onClick={() => navigate('/belgeler')}
              className="w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 rounded-md transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-green-900">Satış Belgesi Oluştur</p>
                  <p className="text-sm text-green-600">Belgeler sayfasına git</p>
                </div>
                <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            
            <button 
              onClick={() => navigate('/cariler')}
              className="w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-md transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-purple-900">Cari Ekle</p>
                  <p className="text-sm text-purple-600">Cariler sayfasına git</p>
                </div>
                <ArrowRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};