import { useState } from 'react'
import { Boxes, Database, Plus, QrCode, ShoppingBag, Store, Users, Wallet } from 'lucide-react'
import { Badge, Card, Field, Modal, PageHead, Tabs } from '../components/ui.jsx'
import { hitungHPP, money } from '../data.js'
import { useStore } from '../store.jsx'

export default function MasterData() {
  const { products, malls, marketers, materials, recipes, settings, addProduct, addMall, addMarketer } = useStore()
  const [tab, setTab] = useState('produk')
  const [modal, setModal] = useState(null)
  const [productForm, setProductForm] = useState({ nama: '', kategori: '', harga: '' })
  const [mallForm, setMallForm] = useState({ nama: '', kota: '', urutan: '' })
  const [marketerForm, setMarketerForm] = useState({ nama: '', telepon: '', gaji: '', mallId: malls[0]?.id || '' })

  const submitProduct = (event) => {
    event.preventDefault()
    addProduct({ nama: productForm.nama, kategori: productForm.kategori || 'Lainnya', harga: Number(productForm.harga), warna: 'vanila' })
    setProductForm({ nama: '', kategori: '', harga: '' })
    setModal(null)
  }

  const submitMall = (event) => {
    event.preventDefault()
    addMall({ nama: mallForm.nama, kota: mallForm.kota || '-', urutan: Number(mallForm.urutan || malls.length + 1) })
    setMallForm({ nama: '', kota: '', urutan: '' })
    setModal(null)
  }

  const submitMarketer = (event) => {
    event.preventDefault()
    addMarketer({
      nama: marketerForm.nama,
      telepon: marketerForm.telepon || '-',
      gaji: Number(marketerForm.gaji || 0),
      mallIds: [marketerForm.mallId],
    })
    setMarketerForm({ nama: '', telepon: '', gaji: '', mallId: malls[0]?.id || '' })
    setModal(null)
  }

  const tabs = [
    { id: 'produk', label: 'Produk', count: products.length },
    { id: 'mall', label: 'Mall / Toko', count: malls.length },
    { id: 'marketing', label: 'Marketing', count: marketers.length },
    { id: 'bahan', label: 'Bahan', count: materials.length },
    { id: 'bayar', label: 'Rekening & QRIS' },
  ]

  return (
    <div className="page">
      <PageHead title="Master Data" description="Data dasar yang dipakai seluruh modul: produk, mall, marketing, bahan, dan rekening." />

      <Card>
        <div className="toolbar">
          <Tabs items={tabs} active={tab} onChange={setTab} />
          {['produk', 'mall', 'marketing'].includes(tab) && (
            <button type="button" className="button button-primary" onClick={() => setModal(tab)}>
              <Plus size={16} /> Tambah
            </button>
          )}
        </div>

        {tab === 'produk' && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Produk</th><th>Kategori</th><th className="text-right">Harga jual</th><th className="text-right">HPP / porsi</th><th className="text-right">Margin</th></tr></thead>
              <tbody>
                {products.map((product) => {
                  const hpp = hitungHPP(product.id, recipes, materials)
                  return (
                    <tr key={product.id}>
                      <td><div className="name-with-icon"><span className={`mini-icon mini-${product.warna || 'vanila'}`}><ShoppingBag size={16} /></span><strong className="cell-strong">{product.nama}</strong></div></td>
                      <td><Badge tone="blue">{product.kategori}</Badge></td>
                      <td className="text-right cell-strong">{money(product.harga)}</td>
                      <td className="text-right">{money(hpp)}</td>
                      <td className="text-right"><Badge tone="green">{Math.round(((product.harga - hpp) / product.harga) * 100)}%</Badge></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'mall' && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th className="text-center">Urutan</th><th>Mall / Toko</th><th>Lokasi</th><th>Status</th></tr></thead>
              <tbody>
                {[...malls].sort((a, b) => a.urutan - b.urutan).map((mall) => (
                  <tr key={mall.id}>
                    <td className="text-center"><span className="order-badge">{mall.urutan}</span></td>
                    <td><div className="name-with-icon"><span className="mini-icon mini-icon-blue"><Store size={16} /></span><strong className="cell-strong">{mall.nama}</strong></div></td>
                    <td>{mall.kota}</td>
                    <td><Badge tone="green">Aktif</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'marketing' && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nama</th><th>Kontak</th><th>Mall yang dijangkau</th><th className="text-right">Gaji / periode</th><th>Status</th></tr></thead>
              <tbody>
                {marketers.map((marketer) => (
                  <tr key={marketer.id}>
                    <td><div className="name-with-icon"><span className="avatar avatar-sm">{(marketer.nama || '?').slice(0, 1)}</span><strong className="cell-strong">{marketer.nama}</strong></div></td>
                    <td>{marketer.telepon}</td>
                    <td><div className="chip-list">{(marketer.mallIds || []).map((id) => <span className="chip" key={id}>{malls.find((mall) => mall.id === id)?.nama || id}</span>)}</div></td>
                    <td className="text-right cell-strong">{money(marketer.gaji)}</td>
                    <td><Badge tone="green">Aktif</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'bahan' && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Bahan</th><th>Satuan</th><th className="text-right">Harga satuan</th><th>Supplier</th></tr></thead>
              <tbody>
                {materials.map((material) => (
                  <tr key={material.id}>
                    <td><div className="name-with-icon"><span className="mini-icon mini-icon-orange"><Boxes size={16} /></span><strong className="cell-strong">{material.nama}</strong></div></td>
                    <td>{material.satuan}</td>
                    <td className="text-right">{money(material.harga)}</td>
                    <td>{material.supplier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'bayar' && (
          <div className="master-info-grid">
            <div className="master-info-card">
              <div className="master-info-icon master-info-orange"><Wallet size={21} /></div>
              <h4>Rekening pusat</h4>
              <p>Semua pembayaran marketing saat ini masuk ke satu rekening.</p>
              <div className="master-info-detail"><span>Bank</span><strong>BCA</strong></div>
              <div className="master-info-detail"><span>Nomor</span><strong>1234567890</strong></div>
              <div className="master-info-detail"><span>Atas nama</span><strong>{settings.namaBisnis}</strong></div>
            </div>
            <div className="master-info-card">
              <div className="master-info-icon master-info-green"><QrCode size={21} /></div>
              <h4>QRIS per marketing</h4>
              <p>QRIS dibuatkan per marketing, dananya tetap ke rekening pusat.</p>
              <div className="qris-list">
                {marketers.map((marketer) => (
                  <div className="qris-row" key={marketer.id}>
                    <span>{marketer.nama}</span>
                    <Badge tone="amber">Manual</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div className="master-info-card master-info-note">
              <div className="master-info-icon master-info-blue"><Database size={21} /></div>
              <h4>Integrasi payment gateway</h4>
              <p>Menu ini disiapkan untuk webhook QRIS, auto settlement, dan status Paid → Settled. Untuk demo sekarang, bukti pembayaran masih diinput manual lewat halaman Pembayaran.</p>
              <div className="coming-soon"><Users size={15} /> Akan diaktifkan pada tahap backend</div>
            </div>
          </div>
        )}
      </Card>

      <Modal
        open={modal === 'produk'}
        onClose={() => setModal(null)}
        title="Tambah Produk"
        footer={<><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button type="submit" form="form-produk" className="button button-primary">Simpan</button></>}
      >
        <form id="form-produk" className="form-grid" onSubmit={submitProduct}>
          <Field label="Nama produk" className="field-full"><input className="input" value={productForm.nama} onChange={(event) => setProductForm({ ...productForm, nama: event.target.value })} placeholder="Contoh: Kue Cokelat Basah" required /></Field>
          <Field label="Kategori"><input className="input" value={productForm.kategori} onChange={(event) => setProductForm({ ...productForm, kategori: event.target.value })} placeholder="Whole Cake" /></Field>
          <Field label="Harga jual"><input className="input" type="number" min="1" value={productForm.harga} onChange={(event) => setProductForm({ ...productForm, harga: event.target.value })} placeholder="25000" required /></Field>
        </form>
      </Modal>

      <Modal
        open={modal === 'mall'}
        onClose={() => setModal(null)}
        title="Tambah Mall / Toko"
        footer={<><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button type="submit" form="form-mall" className="button button-primary">Simpan</button></>}
      >
        <form id="form-mall" className="form-grid" onSubmit={submitMall}>
          <Field label="Nama mall / toko" className="field-full"><input className="input" value={mallForm.nama} onChange={(event) => setMallForm({ ...mallForm, nama: event.target.value })} placeholder="Contoh: Mall PIM" required /></Field>
          <Field label="Lokasi"><input className="input" value={mallForm.kota} onChange={(event) => setMallForm({ ...mallForm, kota: event.target.value })} placeholder="Jakarta Barat" /></Field>
          <Field label="Urutan abjad"><input className="input" type="number" min="1" value={mallForm.urutan} onChange={(event) => setMallForm({ ...mallForm, urutan: event.target.value })} /></Field>
        </form>
      </Modal>

      <Modal
        open={modal === 'marketing'}
        onClose={() => setModal(null)}
        title="Tambah Marketing"
        footer={<><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button type="submit" form="form-marketing" className="button button-primary">Simpan</button></>}
      >
        <form id="form-marketing" className="form-grid" onSubmit={submitMarketer}>
          <Field label="Nama" className="field-full"><input className="input" value={marketerForm.nama} onChange={(event) => setMarketerForm({ ...marketerForm, nama: event.target.value })} required /></Field>
          <Field label="Telepon"><input className="input" value={marketerForm.telepon} onChange={(event) => setMarketerForm({ ...marketerForm, telepon: event.target.value })} /></Field>
          <Field label="Gaji per periode"><input className="input" type="number" min="0" value={marketerForm.gaji} onChange={(event) => setMarketerForm({ ...marketerForm, gaji: event.target.value })} /></Field>
          <Field label="Mall pertama" className="field-full">
            <select className="select" value={marketerForm.mallId} onChange={(event) => setMarketerForm({ ...marketerForm, mallId: event.target.value })}>
              {malls.map((mall) => <option key={mall.id} value={mall.id}>{mall.nama}</option>)}
            </select>
          </Field>
        </form>
      </Modal>
    </div>
  )
}
