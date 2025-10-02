import React, { useState, useRef, useEffect } from 'react';
import { Menu, Bell, Search, User, LogOut, Package, Users, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { urunService, cariService } from '../../services/api';
import { Urun, Cari } from '../../types/api';

interface HeaderProps {
  onToggleSidebar: () => void;
  title?: string;
}

interface SearchResult {
  type: 'urun' | 'cari';
  id: string;
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, title = 'Dashboard' }) => {
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Click outside handlers
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Arama fonksiyonu
  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        setShowSearchResults(false);
        return;
      }

      setIsSearching(true);
      try {
        const [urunler, cariler] = await Promise.all([
          urunService.getAll({ search: searchQuery }).catch(() => []),
          cariService.getAll({ search: searchQuery }).catch(() => ({ items: [] })),
        ]);

        const results: SearchResult[] = [];

        // Ürünleri ekle
        const urunArray = Array.isArray(urunler) ? urunler : [];
        urunArray.slice(0, 5).forEach((urun: Urun) => {
          results.push({
            type: 'urun',
            id: urun.id,
            title: urun.ad,
            subtitle: `Kod: ${urun.kod}`,
          });
        });

        // Carileri ekle
        const cariArray = Array.isArray(cariler) ? cariler : cariler.items || [];
        cariArray.slice(0, 5).forEach((cari: Cari) => {
          results.push({
            type: 'cari',
            id: cari.id,
            title: cari.unvan,
            subtitle: cari.telefon || cari.email,
          });
        });

        setSearchResults(results);
        setShowSearchResults(results.length > 0);
      } catch (error) {
        console.error('Arama hatası:', error);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery]);

  const handleSearchResultClick = (result: SearchResult) => {
    if (result.type === 'urun') {
      navigate('/urunler');
    } else {
      navigate('/cariler');
    }
    setSearchQuery('');
    setShowSearchResults(false);
  };

  const handleLogout = () => {
    if (window.confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
      // TODO: Logout logic
      navigate('/');
      setShowProfileMenu(false);
    }
  };

  // Mock notifications
  const notifications = [
    { id: 1, title: 'Düşük Stok Uyarısı', message: '5 üründe stok seviyesi düşük', time: '5 dk önce', unread: true },
    { id: 2, title: 'Yeni Belge', message: 'SAT-20250102-0001 belgesi oluşturuldu', time: '1 saat önce', unread: true },
    { id: 3, title: 'Sistem Bildirimi', message: 'Veritabanı yedeği başarıyla alındı', time: '2 saat önce', unread: false },
  ];

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 relative z-10">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="ml-4">
            <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString('tr-TR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>

        {/* Center Section - Search */}
        <div className="flex-1 max-w-md mx-8" ref={searchRef}>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setShowSearchResults(true)}
              placeholder="Ürün veya cari ara..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
            
            {/* Search Results Dropdown */}
            {showSearchResults && (
              <div className="absolute mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 max-h-80 overflow-y-auto z-50">
                {isSearching ? (
                  <div className="px-4 py-3 text-sm text-gray-500">Aranıyor...</div>
                ) : searchResults.length > 0 ? (
                  <div className="py-1">
                    {searchResults.map((result) => (
                      <button
                        key={`${result.type}-${result.id}`}
                        onClick={() => handleSearchResultClick(result)}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-start"
                      >
                        <div className="flex-shrink-0 mt-1">
                          {result.type === 'urun' ? (
                            <Package className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Users className="w-4 h-4 text-green-500" />
                          )}
                        </div>
                        <div className="ml-3 flex-1">
                          <p className="text-sm font-medium text-gray-900">{result.title}</p>
                          {result.subtitle && (
                            <p className="text-xs text-gray-500">{result.subtitle}</p>
                          )}
                        </div>
                        <span className="text-xs text-gray-400 ml-2">
                          {result.type === 'urun' ? 'Ürün' : 'Cari'}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-500">Sonuç bulunamadı</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-gray-400 hover:text-gray-500 relative focus:outline-none"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {notifications.filter(n => n.unread).length}
              </span>
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                <div className="px-4 py-3 border-b border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-900">Bildirimler</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                        notification.unread ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                          <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                        </div>
                        {notification.unread && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 text-center border-t border-gray-100">
                  <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                    Tümünü Gör
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200 focus:outline-none"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium">Admin</span>
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">Admin</p>
                  <p className="text-sm text-gray-500">admin@caritakip.com</p>
                </div>
                
                <button 
                  onClick={() => {
                    navigate('/settings');
                    setShowProfileMenu(false);
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <User className="w-4 h-4 mr-2" />
                  Profil
                </button>
                
                <button 
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Çıkış Yap
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};