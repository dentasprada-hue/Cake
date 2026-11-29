import { useMemo, useState } from 'react'
import { Download, Eye, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react'
import { Badge, Card, EmptyState, Field, Modal, PageHead, Tabs } from '../components/ui.jsx'
import { downloadCSV } from '../export.js'
import { formatDate, money, todayISO, totalDibawa, totalPenjualan, totalTerjual } from '../data.js'
import { useStore } from '../store.jsx'

const statusTone = (status) => (status === 'Lunas' ? 'green' : status === 'Sebagian' ? 'amber' : 'red')
const methodTone = (method) => (method === 'Hutang' ? 'orange' : method === 'QRIS Manual' ? 'purple' : 'blue')

export default function Penjualan() {
  const { sales, products, malls, marketers, addSale, notify } = useStore()
  const [tab, setTab] = useState('semua')
  const [query, setQuery] = useState('')
  const [marketingFilter, setMarketingFilter] = useState('')
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({
    tanggal: todayISO(),
    marketingId: marketers[0]?.id || '',
    mallId: malls[0]?.id || '',
    toko: '',
    metode: 'Hutang',
    catatan: '',
    items: [{ produkId: products[0]?.id || '', dibawa: '', terjual: '' }],
  })

  const filtered = useMemo(
    () =>
      sales.filter((sale) => {
        const mall = malls.find((item) => item.id === sale.mallId)?.nama || ''
        const marketer = marketers.find((item) => item.id === sale.marketingId)?.nama || ''
        const matchQuery = `${mall} ${sale.toko} ${marketer} ${sale.id}`.toLowerCase().includes(query.toLowerCase())
        const matchTab = tab === 'semua' || (tab === 'hutang' ? sale.metode === 'Hutang' : sale.metode !== 'Hutang')
        const matchMarketer = !marketingFilter || sale.marketingId === marketingFilter
        return matchQuery && matchTab && matchMarketer
      }),
    [sales, malls, marketers, query, tab, marketingFilter],
  )

  const formTotal = form.items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.produkId)
    return sum + Number(item.terjual || 0) * (product?.harga || 0)
  }, 0)

  const updateItem = (index, key, value) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }))
  }

  const submit = (event) => {
    event.preventDefault()
    if (!form.marketingId || !form.mallId) {
      notify('Pilih marketing dan mall terlebih dahulu', 'error')
      return
    }
    if (!form.items.some((item) => Number(item.terjual) > 0)) {
      notify('Isi jumlah kue yang terjual', 'error')
      return
    }
    addSale({
      tanggal: form.tanggal,
      marketingId: form.marketingId,
      mallId: form.mallId,
      toko: form.toko || 'Toko tanpa nama',
      metode: form.metode,
      catatan: form.catatan,
      status: form.metode === 'Hutang' ? 'Belum Bayar' : 'Lunas',
      items: form.items.map((item) => ({
        produkId: item.produkId,
        dibawa: Number(item.dibawa || 0),
        terjual: Number(item.terjual || 0),
      })),
    })
    setOpen(false)
    setForm({
      tanggal: todayISO(),
      marketingId: form.marketingId,
      mallId: form.mallId,
      toko: '',
      metode: 'Hutang',
      catatan: '',
      items: [{ produkId: products[0]?.id || '', dibawa: '', terjual: '' }],
    })
  }

  const ekspor = () => {
    downloadCSV(
      'penjualan-harian.csv',
      filtered.map((sale) => ({
        Tanggal: sale.tanggal,
        Marketing: marketers.find((item) => item.id === sale.marketingId)?.nama || '',
        Mall: malls.find((item) => item.id === sale.mallId)?.nama || '',
        Toko: sale.toko,
        Produk: sale.items.map((item) => products.find((p) => p.id === item.produkId)?.nama).join(' | '),
        Dibawa: totalDibawa(sale),
        Terjual: totalTerjual(sale),
        Total: totalPenjualan(sale, products),
        Metode: sale.metode,
        Status: sale.status,
      })),
    )
    notify('Data penjualan diekspor ke CSV')
  }

  const mallName = (id) => malls.find((mall) => mall.id === id)?.nama || '-'
  const marketerName = (id) => marketers.find((marketer) => marketer.id === id)?.nama || '-'

  return (
    <div className="page">
      <PageHead
        title="Penjualan Harian"
        description="Catatan penjualan yang diinput marketing dari mall / toko."
        action={
          <button type="button" className="button button-primary" onClick={() => setOpen(true)}>
            <Plus size={17} /> Input Penjualan
          </button>
        }
      />

      <div className="info-strip">
        <ShoppingBag size={17} />
        <span>Form ini dirancang untuk layar HP marketing: pilih produk, isi jumlah dibawa & terjual, lalu simpan. Sisa kue dihitung otomatis.</span>
      </div>

      <Card>
        <div className="toolbar">
          <Tabs
            items={[
              { id: 'semua', label: 'Semua', count: sales.length },
              { id: 'hutang', label: 'Hutang', count: sales.filter((sale) => sale.metode === 'Hutang').length },
              { id: 'lunas', label: 'Cash / QRIS', count: sales.filter((sale) => sale.metode !== 'Hutang').length },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div className="toolbar-right">
            <label className="search-box">
              <Search size={16} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari toko, mall, marketing..." />
            </label>
            <select className="select" value={marketingFilter} onChange={(event) => setMarketingFilter(event.target.value)} aria-label="Filter marketing">
              <option value="">Semua marketing</option>
              {marketers.map((marketer) => <option key={marketer.id} value={marketer.id}>{marketer.nama}</option>)}
            </select>
            <button type="button" className="button button-outline" onClick={ekspor}><Download size={16} /> Ekspor</button>
          </div>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tanggal</th><th>Marketing</th><th>Mall / Toko</th><th>Produk</th>
                  <th className="text-center">Dibawa</th><th className="text-center">Terjual</th>
                  <th className="text-right">Total</th><th>Metode</th><th>Status</th><th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((sale) => (
                  <tr key={sale.id}>
                    <td><strong className="cell-strong">{formatDate(sale.tanggal)}</strong><small>{sale.id}</small></td>
                    <td>{marketerName(sale.marketingId)}</td>
                    <td><strong className="cell-strong">{mallName(sale.mallId)}</strong><small>{sale.toko}</small></td>
                    <td>
                      <div className="chip-list">
                        {sale.items.map((item, index) => (
                          <span className="chip" key={index}>
                            {products.find((product) => product.id === item.produkId)?.nama || '-'} × {item.terjual}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="text-center">{totalDibawa(sale)}</td>
                    <td className="text-center"><strong>{totalTerjual(sale)}</strong></td>
                    <td className="text-right cell-strong">{money(totalPenjualan(sale, products))}</td>
                    <td><Badge tone={methodTone(sale.metode)}>{sale.metode}</Badge></td>
                    <td><Badge tone={statusTone(sale.status)}>{sale.status}</Badge></td>
                    <td><button type="button" className="icon-button" onClick={() => setDetail(sale)} aria-label="Detail penjualan"><Eye size={17} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={ShoppingBag} title="Belum ada penjualan" description="Ubah filter atau input penjualan baru." />
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Input Penjualan Baru"
        subtitle="Dicatat oleh marketing saat berada di toko"
        size="modal-wide"
        footer={
          <>
            <button type="button" className="button button-outline" onClick={() => setOpen(false)}>Batal</button>
            <button type="submit" form="form-penjualan" className="button button-primary">Simpan Penjualan</button>
          </>
        }
      >
        <form id="form-penjualan" className="form-grid" onSubmit={submit}>
          <Field label="Tanggal">
            <input className="input" type="date" value={form.tanggal} onChange={(event) => setForm({ ...form, tanggal: event.target.value })} />
          </Field>
          <Field label="Marketing">
            <select
              className="select"
              value={form.marketingId}
              onChange={(event) => {
                const marketer = marketers.find((item) => item.id === event.target.value)
                setForm({ ...form, marketingId: event.target.value, mallId: marketer?.mallIds?.[0] || form.mallId })
              }}
            >
              {marketers.map((marketer) => <option key={marketer.id} value={marketer.id}>{marketer.nama}</option>)}
            </select>
          </Field>
          <Field label="Mall / Toko">
            <select className="select" value={form.mallId} onChange={(event) => setForm({ ...form, mallId: event.target.value })}>
              {malls.map((mall) => <option key={mall.id} value={mall.id}>{mall.nama}</option>)}
            </select>
          </Field>
          <Field label="Nama toko / customer">
            <input className="input" value={form.toko} onChange={(event) => setForm({ ...form, toko: event.target.value })} placeholder="Contoh: Butik Melati" />
          </Field>

          <div className="form-section-title">
            <span>Produk yang dibawa</span>
            <button type="button" className="button button-mini" onClick={() => setForm({ ...form, items: [...form.items, { produkId: products[0]?.id || '', dibawa: '', terjual: '' }] })}>
              <Plus size={14} /> Tambah produk
            </button>
          </div>
          <div className="item-rows">
            {form.items.map((item, index) => (
              <div className="item-row" key={index}>
                <select className="select" value={item.produkId} onChange={(event) => updateItem(index, 'produkId', event.target.value)}>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.nama} · {money(product.harga)}</option>)}
                </select>
                <input className="input" type="number" min="0" placeholder="Dibawa" value={item.dibawa} onChange={(event) => updateItem(index, 'dibawa', event.target.value)} />
                <input className="input" type="number" min="0" placeholder="Terjual" value={item.terjual} onChange={(event) => updateItem(index, 'terjual', event.target.value)} />
                <span className="item-sisa">Sisa {Number(item.dibawa || 0) - Number(item.terjual || 0)}</span>
                <button type="button" className="icon-button danger" onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== index) })} disabled={form.items.length === 1} aria-label="Hapus produk">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <Field label="Metode pembayaran">
            <select className="select" value={form.metode} onChange={(event) => setForm({ ...form, metode: event.target.value })}>
              <option>Hutang</option><option>Cash</option><option>Cash TF</option><option>QRIS Manual</option>
            </select>
          </Field>
          <Field label="Catatan (opsional)">
            <input className="input" value={form.catatan} onChange={(event) => setForm({ ...form, catatan: event.target.value })} placeholder="Contoh: pesanan untuk tanggal 30" />
          </Field>
          <div className="form-total">
            <span>Total penjualan</span>
            <strong>{money(formTotal)}</strong>
            <small>Dihitung otomatis dari jumlah terjual × harga produk</small>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title="Detail Penjualan" subtitle={detail ? `${detail.id} · ${formatDate(detail.tanggal)}` : ''}>
        {detail && (
          <div className="detail-block">
            <div className="detail-grid">
              <div><span>Marketing</span><strong>{marketerName(detail.marketingId)}</strong></div>
              <div><span>Mall / Toko</span><strong>{mallName(detail.mallId)} · {detail.toko}</strong></div>
              <div><span>Metode</span><strong>{detail.metode}</strong></div>
              <div><span>Status</span><strong>{detail.status}</strong></div>
            </div>
            <table className="table table-compact">
              <thead><tr><th>Produk</th><th className="text-center">Dibawa</th><th className="text-center">Terjual</th><th className="text-center">Sisa</th><th className="text-right">Subtotal</th></tr></thead>
              <tbody>
                {detail.items.map((item, index) => {
                  const product = products.find((p) => p.id === item.produkId)
                  return (
                    <tr key={index}>
                      <td>{product?.nama}</td>
                      <td className="text-center">{item.dibawa}</td>
                      <td className="text-center">{item.terjual}</td>
                      <td className="text-center">{item.dibawa - item.terjual}</td>
                      <td className="text-right">{money(item.terjual * (product?.harga || 0))}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="detail-total"><span>Total</span><strong>{money(totalPenjualan(detail, products))}</strong></div>
          </div>
        )}
      </Modal>
    </div>
  )
}
