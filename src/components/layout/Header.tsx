import React from 'react';
import { Menu, Bell, Search, User, LogOut } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, title = 'Dashboard' }) => {
  const [showProfileMenu, setShowProfileMenu] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  return (
    <header className="bg-white border-b border-[#e5e7eb] px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-md text-[#6b7280] hover:text-[#374151] hover:bg-[#f3f4f6] transition-colors duration-200"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="ml-4">
            <h1 className="text-xl font-semibold text-[#111827]">{title}</h1>
            <p className="text-sm text-[#6b7280]">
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
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-[#9ca3af]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ara..."
              className="block w-full pl-10 pr-3 py-2 border border-[#d1d5db] rounded-md leading-5 bg-white placeholder-[#9ca3af] focus:outline-none focus:placeholder-[#9ca3af] focus:ring-1 focus:ring-[#0ea5e9] focus:border-[#0ea5e9] text-sm"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
         {/* Notifications */}
<div className="relative">
  <button 
    onClick={() => alert('Bildirimler özelliği yakında eklenecek!')}
    className="p-2 text-gray-400 hover:text-gray-500 relative"
  >
    <Bell className="w-5 h-5" />
    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
      3
    </span>
  </button>
</div>
          

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 p-2 rounded-md text-[#6b7280] hover:text-[#374151] hover:bg-[#f3f4f6] transition-colors duration-200"
            >
              <div className="w-8 h-8 bg-[#0ea5e9] rounded-full flex items-center justify-center">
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
      onClick={() => alert('Profil sayfası yakında eklenecek!')}
      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
    >
      <User className="w-4 h-4 mr-2" />
      Profil
    </button>
    
    <button 
      onClick={() => {
        if (window.confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
          alert('Çıkış yapıldı! (Authentication yakında eklenecek)');
          setShowProfileMenu(false);
        }
      }}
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

      {/* Click outside to close profile menu */}
      {showProfileMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowProfileMenu(false)}
        />
      )}
    </header>
  );
};