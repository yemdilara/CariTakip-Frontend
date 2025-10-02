import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Package,
  Warehouse,
  Users,
  FileText,
  BarChart3,
  Settings,
  ChevronDown,
  Building2,
} from 'lucide-react';
import { MenuItem } from '../../types/api';

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    path: '/',
  },
  {
    id: 'urunler',
    label: 'Ürünler',
    icon: Package,
    path: '/urunler',
  },
  {
    id: 'depolar',
    label: 'Depolar',
    icon: Warehouse,
    path: '/depolar',
  },
  {
    id: 'cariler',
    label: 'Cariler',
    icon: Users,
    path: '/cariler',
  },
  {
    id: 'belgeler',
    label: 'Belgeler',
    icon: FileText,
    path: '/belgeler',
    children: [
      {
        id: 'alis-belgeleri',
        label: 'Alış Belgeleri',
        icon: FileText,
        path: '/belgeler/alis',
      },
      {
        id: 'satis-belgeleri',
        label: 'Satış Belgeleri',
        icon: FileText,
        path: '/belgeler/satis',
      },
    ],
  },
  {
    id: 'stok',
    label: 'Stok Durumu',
    icon: BarChart3,
    path: '/stok',
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed }) => {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const renderMenuItem = (item: MenuItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const active = isActive(item.path);

    return (
      <div key={item.id}>
        <div className="relative">
          {hasChildren ? (
            <button
              onClick={() => toggleExpanded(item.id)}
              className={`
                w-full flex items-center px-4 py-2 text-sm font-medium transition-colors duration-200
                ${active 
                  ? 'bg-[#0ea5e9] text-white' 
                  : 'text-[#d1d5db] hover:bg-[#374151] hover:text-white'
                }
                ${level > 0 ? 'pl-8' : ''}
              `}
            >
              <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isExpanded ? 'transform rotate-180' : ''
                    }`}
                  />
                </>
              )}
            </button>
          ) : (
            <NavLink
              to={item.path}
              className={`
                flex items-center px-4 py-2 text-sm font-medium transition-colors duration-200
                ${active 
                  ? 'bg-[#0ea5e9] text-white' 
                  : 'text-[#d1d5db] hover:bg-[#374151] hover:text-white'
                }
                ${level > 0 ? 'pl-8' : ''}
              `}
            >
              <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </NavLink>
          )}
        </div>

        {hasChildren && isExpanded && !isCollapsed && (
          <div className="ml-4">
            {item.children?.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`
        bg-[#1f2937] text-white transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-16' : 'w-64'}
        fixed left-0 top-0 h-full z-30 shadow-lg
      `}
    >
      {/* Logo/Brand */}
      <div className="flex items-center px-4 py-6 border-b border-[#374151]">
        <Building2 className="w-8 h-8 text-[#38bdf8]" />
        {!isCollapsed && (
          <div className="ml-3">
            <h1 className="text-xl font-bold">CariTakip</h1>
            <p className="text-xs text-[#9ca3af]">Stok & Cari Yönetimi</p>
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="mt-6">
        {menuItems.map(item => renderMenuItem(item))}
      </nav>

      {/* Settings at bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#374151]">
        <NavLink
          to="/settings"
          className="flex items-center px-4 py-2 text-sm font-medium text-[#d1d5db] hover:bg-[#374151] hover:text-white transition-colors duration-200 rounded-md"
        >
          <Settings className="w-5 h-5 mr-3 flex-shrink-0" />
          {!isCollapsed && <span>Ayarlar</span>}
        </NavLink>
      </div>
    </div>
  );
};