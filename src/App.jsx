import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { StoreProvider } from './store.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Penjualan from './pages/Penjualan.jsx'
import Pembayaran from './pages/Pembayaran.jsx'
import BahanDapur from './pages/BahanDapur.jsx'
import TutupBuku from './pages/TutupBuku.jsx'
import Laporan from './pages/Laporan.jsx'
import MasterData from './pages/MasterData.jsx'
import Pengaturan from './pages/Pengaturan.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="penjualan" element={<Penjualan />} />
            <Route path="pembayaran" element={<Pembayaran />} />
            <Route path="bahan-dapur" element={<BahanDapur />} />
            <Route path="tutup-buku" element={<TutupBuku />} />
            <Route path="laporan" element={<Laporan />} />
            <Route path="master-data" element={<MasterData />} />
            <Route path="pengaturan" element={<Pengaturan />} />
            <Route path="*" element={<Dashboard />} />
          </Route>
        </Routes>
      </StoreProvider>
    </BrowserRouter>
  )
}
