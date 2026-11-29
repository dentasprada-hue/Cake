import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  Boxes,
  CakeSlice,
  CalendarDays,
  ChevronDown,
  Database,
  LayoutDashboard,
  Menu,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  X,
} from 'lucide-react'
import { periodLabel } from '../data.js'
import { useStore } from '../store.jsx'

const navGroups = [
  {
    label: 'RINGKASAN',
    items: [{ path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'marketing', 'dapur'] }],
  },
  {
    label: 'OPERASIONAL',
    items: [
      { path: '/penjualan', label: 'Penjualan', icon: ShoppingBag, roles: ['owner', 'marketing'] },
      { path: '/pembayaran', label: 'Pembayaran & Tagihan', icon: ReceiptText, roles: ['owner', 'marketing'] },
      { path: '/tutup-buku', label: 'Tutup Buku', icon: BookOpen, roles: ['owner', 'marketing'] },
      { path: '/bahan-dapur', label: 'Bahan & Dapur', icon: Boxes, roles: ['owner', 'dapur'] },
      { path: '/laporan', label: 'Laporan', icon: TrendingUp, roles: ['owner'] },
    ],
  },
  {
    label: 'PENGATURAN',
    items: [
      { path: '/master-data', label: 'Master Data', icon: Database, roles: ['owner'] },
      { path: '/pengaturan', label: 'Pengaturan', icon: Settings, roles: ['owner'] },
    ],
  },
]

const titles = {
  '/': 'Dashboard',
  '/penjualan': 'Penjualan Harian',
  '/pembayaran': 'Pembayaran & Tagihan',
  '/tutup-buku': 'Tutup Buku',
  '/bahan-dapur': 'Bahan & Dapur',
  '/laporan': 'Laporan',
  '/master-data': 'Master Data',
  '/pengaturan': 'Pengaturan',
}

const roleLabels = { owner: 'Owner', marketing: 'Marketing', dapur: 'Dapur' }

export default function Layout() {
  const { role, setRole, settings, sales } = useStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const belumBayar = sales.filter((sale) => sale.status !== 'Lunas').length

  useEffect(() => {
    const allowed = navGroups.flatMap((group) => group.items).find((item) => item.path === location.pathname)
    if (allowed && !allowed.roles.includes(role)) navigate('/')
    setSidebarOpen(false)
    setNotifOpen(false)
    setProfileOpen(false)
  }, [location.pathname, role, navigate])

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <CakeSlice size={22} />
          </div>
          <div>
            <strong>{settings.namaBisnis}</strong>
            <span>Dashboard Operasional</span>
          </div>
          <button type="button" className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Tutup menu">
            <X size={18} />
          </button>
        </div>

        <nav className="side-nav">
          {navGroups.map((group) => {
            const items = group.items.filter((item) => item.roles.includes(role))
            if (!items.length) return null
            return (
              <div className="nav-group" key={group.label}>
                <span className="nav-label">{group.label}</span>
                {items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  >
                    <item.icon size={18} strokeWidth={1.9} />
                    <span>{item.label}</span>
                    {item.path === '/pembayaran' && belumBayar > 0 && (
                      <span className="nav-count">{belumBayar}</span>
                    )}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="role-switch">
            <span>Mode demo</span>
            <div className="select-wrap">
              <ShieldCheck size={15} />
              <select value={role} onChange={(event) => setRole(event.target.value)} aria-label="Pilih peran">
                <option value="owner">Owner</option>
                <option value="marketing">Marketing</option>
                <option value="dapur">Dapur</option>
              </select>
              <ChevronDown size={14} />
            </div>
          </div>
          <p>Frontend demo · data tersimpan di browser</p>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="icon-button menu-button" onClick={() => setSidebarOpen(true)} aria-label="Buka menu">
              <Menu size={20} />
            </button>
            <div className="topbar-title">
              <span>Halaman</span>
              <strong>{titles[location.pathname] || 'Dashboard'}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <label className="top-search">
              <Search size={17} />
              <input placeholder="Cari penjualan, toko, produk..." aria-label="Cari" />
              <kbd>⌘K</kbd>
            </label>
            <div className="top-date">
              <CalendarDays size={16} />
              <span>{periodLabel()}</span>
            </div>
            <div className="dropdown-wrap">
              <button type="button" className="icon-button bell" onClick={() => setNotifOpen((open) => !open)} aria-label="Notifikasi">
                <Bell size={19} />
                <i />
              </button>
              {notifOpen && (
                <div className="dropdown notif-dropdown">
                  <div className="dropdown-head">
                    <strong>Notifikasi</strong>
                    <span>{belumBayar} tagihan</span>
                  </div>
                  <div className="notif-item">
                    <span className="dot dot-orange" />
                    <div><strong>Tagihan belum dibayar</strong><p>{belumBayar} penjualan masih menunggu pembayaran.</p></div>
                  </div>
                  <div className="notif-item">
                    <span className="dot dot-blue" />
                    <div><strong>Pembayaran masuk</strong><p>Bukti TF perlu diverifikasi owner.</p></div>
                  </div>
                  <div className="notif-item">
                    <span className="dot dot-green" />
                    <div><strong>Data tersinkron</strong><p>Catatan tersimpan di browser perangkat ini.</p></div>
                  </div>
                </div>
              )}
            </div>
            <div className="dropdown-wrap">
              <button type="button" className="profile-button" onClick={() => setProfileOpen((open) => !open)}>
                <span className="avatar">FS</span>
                <span className="profile-text"><strong>{settings.owner}</strong><small>{roleLabels[role]}</small></span>
                <ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="dropdown profile-dropdown">
                  <div className="dropdown-head"><strong>{settings.owner}</strong><span>{settings.telepon}</span></div>
                  <button type="button" onClick={() => { setRole('owner'); setProfileOpen(false) }}>Kembali ke mode Owner</button>
                  <button type="button" onClick={() => navigate('/pengaturan')}>Buka pengaturan</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
