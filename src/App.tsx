import React from 'react';
import logo from './logo.svg';
import './App.css';
import { FileText, Users, BarChart3, Settings } from 'lucide-react';
import { ComingSoon } from './components/ComingSoon';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/dashboard/Dashboard';
import { UrunlerPage } from './pages/urunler/UrunlerPage';
import { DepolarPage } from './pages/depolar/DepolarPage';
import { CarilerPage } from './pages/cariler/CarilerPage';
import { BelgelerPage } from './pages/belgeler/BelgelerPage';
import { StokDurumuPage } from './pages/stok/StokDurumuPage';
import { SettingsPage } from './pages/settings/SettingsPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <Layout title="Dashboard">
            <Dashboard />
          </Layout>
        } />
        
        <Route path="/urunler" element={
          <Layout title="Ürünler">
            <UrunlerPage />
          </Layout>
        } />
        
        <Route path="/depolar" element={
          <Layout title="Depolar">
            <DepolarPage />
          </Layout>
        } />
        
        {/* Placeholder sayfalar */}
       <Route path="/cariler" element={
  <Layout title="Cariler">
    <CarilerPage />
  </Layout>
} />

<Route path="/belgeler/*" element={
  <Layout title="Belgeler">
    <BelgelerPage />
  </Layout>
} />

<Route path="/stok" element={
  <Layout title="Stok Durumu">
    <StokDurumuPage />
  </Layout>
} />

<Route path="/settings" element={
  <Layout title="Ayarlar">
    <SettingsPage />
  </Layout>
} />
        
        {/* 404 Sayfası */}
        <Route path="*" element={
          <Layout title="Sayfa Bulunamadı">
            <div className="text-center py-12">
              <h2 className="text-xl font-medium text-[#111827]">404 - Sayfa Bulunamadı</h2>
              <p className="text-[#6b7280] mt-2">Aradığınız sayfa mevcut değil.</p>
            </div>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}

export default App;