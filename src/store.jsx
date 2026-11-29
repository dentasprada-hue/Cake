import { createContext, useContext, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import {
  marketers as defaultMarketers,
  materials as defaultMaterials,
  malls as defaultMalls,
  products as defaultProducts,
  recipes as defaultRecipes,
  seed,
} from './data.js'

const StoreContext = createContext(null)
const PREFIX = 'faris-kue-dashboard:'

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function usePersisted(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key)
      return saved ? JSON.parse(saved) : fallback
    } catch {
      return fallback
    }
  })

  useEffect(() => {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

function ToastStack({ toasts, dismiss }) {
  return (
    <div className="toast-stack">
      {toasts.map((toast) => (
        <div className={`toast toast-${toast.type}`} key={toast.id}>
          {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => dismiss(toast.id)} aria-label="Tutup notifikasi">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}

export function StoreProvider({ children }) {
  const [sales, setSales] = usePersisted('sales', seed.sales)
  const [payments, setPayments] = usePersisted('payments', seed.payments)
  const [purchases, setPurchases] = usePersisted('purchases', seed.purchases)
  const [usages, setUsages] = usePersisted('usages', seed.usages)
  const [products, setProducts] = usePersisted('products', defaultProducts)
  const [malls, setMalls] = usePersisted('malls', defaultMalls)
  const [marketers, setMarketers] = usePersisted('marketers', defaultMarketers)
  const [settings, setSettings] = usePersisted('settings', seed.settings)
  const [role, setRole] = usePersisted('role', 'owner')
  const [toasts, setToasts] = useState([])

  const notify = (message, type = 'success') => {
    const id = newId('T')
    setToasts((current) => [...current, { id, message, type }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3500)
  }

  const dismissToast = (id) => setToasts((current) => current.filter((toast) => toast.id !== id))

  const addSale = (payload) => {
    setSales((current) => [{ ...payload, id: newId('SL') }, ...current])
    notify('Penjualan berhasil disimpan')
  }

  const addPayment = (payload) => {
    setPayments((current) => [{ ...payload, id: newId('BY') }, ...current])
    const lunas = payload.sisa <= 0 || payload.tandaiLunas
    if (lunas) {
      setSales((current) =>
        current.map((sale) => (sale.id === payload.salesId ? { ...sale, status: 'Lunas' } : sale)),
      )
    } else {
      setSales((current) =>
        current.map((sale) =>
          sale.id === payload.salesId ? { ...sale, status: 'Sebagian' } : sale,
        ),
      )
    }
    notify('Pembayaran berhasil dicatat')
  }

  const addPurchase = (payload) => {
    setPurchases((current) => [{ ...payload, id: newId('BL') }, ...current])
    notify('Bahan masuk berhasil disimpan')
  }

  const addUsage = (payload) => {
    setUsages((current) => [{ ...payload, id: newId('BK') }, ...current])
    notify('Pemakaian bahan berhasil disimpan')
  }

  const addProduct = (payload) => {
    setProducts((current) => [...current, { ...payload, id: newId('P') }])
    notify('Produk berhasil ditambahkan')
  }

  const addMall = (payload) => {
    setMalls((current) => [...current, { ...payload, id: newId('M') }])
    notify('Mall / toko berhasil ditambahkan')
  }

  const addMarketer = (payload) => {
    setMarketers((current) => [...current, { ...payload, id: newId('MK') }])
    notify('Marketing berhasil ditambahkan')
  }

  const updateSettings = (payload) => {
    setSettings((current) => ({ ...current, ...payload }))
    notify('Pengaturan berhasil disimpan')
  }

  const resetData = () => {
    setSales(seed.sales)
    setPayments(seed.payments)
    setPurchases(seed.purchases)
    setUsages(seed.usages)
    setProducts(defaultProducts)
    setMalls(defaultMalls)
    setMarketers(defaultMarketers)
    setSettings(seed.settings)
    notify('Data contoh berhasil dikembalikan')
  }

  const value = {
    sales,
    payments,
    purchases,
    usages,
    products,
    malls,
    marketers,
    materials: defaultMaterials,
    recipes: defaultRecipes,
    settings,
    role,
    setRole,
    toasts,
    notify,
    dismissToast,
    addSale,
    addPayment,
    addPurchase,
    addUsage,
    addProduct,
    addMall,
    addMarketer,
    updateSettings,
    resetData,
  }

  return (
    <StoreContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} dismiss={dismissToast} />
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore harus dipakai di dalam StoreProvider')
  return context
}
