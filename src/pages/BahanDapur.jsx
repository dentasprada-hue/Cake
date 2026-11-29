import { useMemo, useState } from 'react'
import { Boxes, ChevronRight, ClipboardList, Plus, UtensilsCrossed, Wallet } from 'lucide-react'
import { Badge, Card, EmptyState, Field, Modal, PageHead, StatCard, Tabs } from '../components/ui.jsx'
import { formatDate, hitungHPP, money, todayISO } from '../data.js'
import { useStore } from '../store.jsx'

export default function BahanDapur() {
  const { purchases, usages, products, materials, recipes, addPurchase, addUsage } = useStore()
  const [tab, setTab] = useState('masuk')
  const [modal, setModal] = useState(null)

  const [purchaseForm, setPurchaseForm] = useState({
    tanggal: todayISO(),
    bahan: materials[0]?.nama || '',
    qty: '',
    satuan: materials[0]?.satuan || 'gram',
    harga: materials[0]?.harga || 0,
    supplier: '',
    struk: '',
  })
  const [usageForm, setUsageForm] = useState({
    tanggal: todayISO(),
    bahan: materials[0]?.nama || '',
    qty: '',
    satuan: materials[0]?.satuan || 'gram',
    adonan: '',
    produk: products[0]?.nama || '',
    keterangan: '',
  })

  const totalMasuk = purchases.reduce((sum, item) => sum + Number(item.qty) * Number(item.harga), 0)
  const totalKeluar = usages.reduce((sum, item) => sum + Number(item.qty), 0)
  const hppList = useMemo(
    () => products.map((product) => ({ product, hpp: hitungHPP(product.id, recipes, materials) })),
    [products, recipes, materials],
  )
  const rataHpp = hppList.length ? Math.round(hppList.reduce((sum, item) => sum + item.hpp, 0) / hppList.length) : 0

  const pilihBahanBeli = (nama) => {
    const material = materials.find((item) => item.nama === nama)
    setPurchaseForm((current) => ({ ...current, bahan: nama, satuan: material?.satuan || 'gram', harga: material?.harga || 0 }))
  }
  const pilihBahanPakai = (nama) => {
    const material = materials.find((item) => item.nama === nama)
    setUsageForm((current) => ({ ...current, bahan: nama, satuan: material?.satuan || 'gram' }))
  }

  const submitPurchase = (event) => {
    event.preventDefault()
    if (Number(purchaseForm.qty) <= 0) return
    addPurchase({
      tanggal: purchaseForm.tanggal,
      bahan: purchaseForm.bahan,
      qty: Number(purchaseForm.qty),
      satuan: purchaseForm.satuan,
      harga: Number(purchaseForm.harga),
      supplier: purchaseForm.supplier || '-',
      struk: purchaseForm.struk,
    })
    setModal(null)
    setPurchaseForm({ ...purchaseForm, qty: '', supplier: '', struk: '' })
  }

  const submitUsage = (event) => {
    event.preventDefault()
    if (Number(usageForm.qty) <= 0) return
    addUsage({
      tanggal: usageForm.tanggal,
      bahan: usageForm.bahan,
      qty: Number(usageForm.qty),
      satuan: usageForm.satuan,
      adonan: usageForm.adonan || '-',
      produk: usageForm.produk,
      keterangan: usageForm.keterangan || '-',
    })
    setModal(null)
    setUsageForm({ ...usageForm, qty: '', adonan: '', keterangan: '' })
  }

  return (
    <div className="page">
      <PageHead
        title="Bahan & Dapur"
        description="Bahan masuk dicatat owner, pemakaian per adonan dicatat dapur."
        action={
          <button type="button" className="button button-primary" onClick={() => setModal(tab === 'keluar' ? 'usage' : 'purchase')}>
            <Plus size={17} /> {tab === 'keluar' ? 'Catat Pemakaian' : 'Catat Bahan Masuk'}
          </button>
        }
      />

      <div className="stats-grid stats-grid-4">
        <StatCard icon={Wallet} label="Nilai bahan masuk" value={money(totalMasuk)} hint={`${purchases.length} nota / struk`} tone="orange" />
        <StatCard icon={Boxes} label="Total bahan terpakai" value={`${totalKeluar.toLocaleString('id-ID')} gram/ml`} hint={`${usages.length} catatan dapur`} tone="blue" />
        <StatCard icon={ClipboardList} label="Resep aktif" value={recipes.length} hint="terpakai untuk hitung HPP" tone="purple" />
        <StatCard icon={UtensilsCrossed} label="Rata-rata HPP" value={money(rataHpp)} hint="biaya per potong / porsi" tone="green" />
      </div>

      <Card>
        <div className="toolbar">
          <Tabs
            items={[
              { id: 'masuk', label: 'Bahan Masuk', count: purchases.length },
              { id: 'keluar', label: 'Bahan Keluar', count: usages.length },
              { id: 'resep', label: 'Resep & HPP', count: recipes.length },
            ]}
            active={tab}
            onChange={setTab}
          />
          {tab === 'resep' && <div className="toolbar-note">HPP dihitung dari harga bahan × takaran resep ÷ jumlah porsi.</div>}
        </div>

        {tab === 'masuk' && (
          purchases.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Tanggal</th><th>Bahan</th><th className="text-right">Qty</th><th className="text-right">Harga / satuan</th><th className="text-right">Total</th><th>Supplier</th><th>Struk</th></tr></thead>
                <tbody>
                  {purchases.map((item) => (
                    <tr key={item.id}>
                      <td><strong className="cell-strong">{formatDate(item.tanggal)}</strong><small>{item.id}</small></td>
                      <td className="cell-strong">{item.bahan}</td>
                      <td className="text-right">{Number(item.qty).toLocaleString('id-ID')} {item.satuan}</td>
                      <td className="text-right">{money(item.harga)}</td>
                      <td className="text-right cell-strong">{money(item.qty * item.harga)}</td>
                      <td>{item.supplier}</td>
                      <td>{item.struk ? <Badge tone="green">{item.struk}</Badge> : <span className="muted">Belum ada</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon={Boxes} title="Belum ada bahan masuk" description="Catat pembelian bahan beserta harga dan struknya." />
        )}

        {tab === 'keluar' && (
          usages.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Tanggal</th><th>Bahan</th><th className="text-right">Qty</th><th>Adonan</th><th>Produk</th><th>Keterangan</th></tr></thead>
                <tbody>
                  {usages.map((item) => (
                    <tr key={item.id}>
                      <td><strong className="cell-strong">{formatDate(item.tanggal)}</strong><small>{item.id}</small></td>
                      <td className="cell-strong">{item.bahan}</td>
                      <td className="text-right">{Number(item.qty).toLocaleString('id-ID')} {item.satuan}</td>
                      <td><Badge tone="blue">{item.adonan}</Badge></td>
                      <td>{item.produk}</td>
                      <td className="muted">{item.keterangan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon={UtensilsCrossed} title="Belum ada pemakaian bahan" description="Dapur mencatat bahan yang terpakai per adonan." />
        )}

        {tab === 'resep' && (
          <div className="recipe-grid">
            {hppList.map(({ product, hpp }) => {
              const recipe = recipes.find((item) => item.produkId === product.id)
              const biaya = recipe?.items.reduce((sum, item) => {
                const material = materials.find((m) => m.id === item.bahanId)
                return sum + item.qty * (material?.harga || 0)
              }, 0) || 0
              const margin = Math.round(((product.harga - hpp) / product.harga) * 100)
              return (
                <div className="recipe-card" key={product.id}>
                  <div className="recipe-head">
                    <div><span className="recipe-kategori">{product.kategori}</span><h4>{product.nama}</h4></div>
                    <Badge tone="green">{recipe?.porsi || 0} porsi / adonan</Badge>
                  </div>
                  <div className="recipe-items">
                    {recipe?.items.map((item) => {
                      const material = materials.find((m) => m.id === item.bahanId)
                      return (
                        <div className="recipe-item" key={item.bahanId}>
                          <span>{material?.nama}</span>
                          <span>{item.qty} {material?.satuan}</span>
                          <strong>{money(item.qty * (material?.harga || 0))}</strong>
                        </div>
                      )
                    })}
                  </div>
                  <div className="recipe-stats">
                    <div><span>Total biaya adonan</span><strong>{money(biaya)}</strong></div>
                    <div><span>HPP per porsi</span><strong className="text-orange">{money(hpp)}</strong></div>
                    <div><span>Harga jual</span><strong>{money(product.harga)}</strong></div>
                  </div>
                  <div className="recipe-margin">
                    <div className="progress-track"><div className="progress-fill progress-green" style={{ width: `${Math.max(margin, 0)}%` }} /></div>
                    <span>Margin {margin}%</span>
                    <ChevronRight size={15} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <Modal
        open={modal === 'purchase'}
        onClose={() => setModal(null)}
        title="Catat Bahan Masuk"
        subtitle="Harga bahan diinput owner, bukan oleh tim dapur"
        footer={<><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button type="submit" form="form-bahan-masuk" className="button button-primary">Simpan</button></>}
      >
        <form id="form-bahan-masuk" className="form-grid" onSubmit={submitPurchase}>
          <Field label="Tanggal"><input className="input" type="date" value={purchaseForm.tanggal} onChange={(event) => setPurchaseForm({ ...purchaseForm, tanggal: event.target.value })} /></Field>
          <Field label="Bahan">
            <select className="select" value={purchaseForm.bahan} onChange={(event) => pilihBahanBeli(event.target.value)}>
              {materials.map((material) => <option key={material.id}>{material.nama}</option>)}
            </select>
          </Field>
          <Field label="Jumlah"><input className="input" type="number" min="1" value={purchaseForm.qty} onChange={(event) => setPurchaseForm({ ...purchaseForm, qty: event.target.value })} placeholder="Contoh: 25000" /></Field>
          <Field label="Satuan"><input className="input" value={purchaseForm.satuan} readOnly /></Field>
          <Field label="Harga per satuan"><input className="input" type="number" min="0" value={purchaseForm.harga} onChange={(event) => setPurchaseForm({ ...purchaseForm, harga: event.target.value })} /></Field>
          <Field label="Supplier"><input className="input" value={purchaseForm.supplier} onChange={(event) => setPurchaseForm({ ...purchaseForm, supplier: event.target.value })} placeholder="Nama supplier" /></Field>
          <Field label="Foto struk" className="field-full"><input className="input" type="file" accept="image/*,.pdf" onChange={(event) => setPurchaseForm({ ...purchaseForm, struk: event.target.files?.[0]?.name || '' })} /></Field>
          <div className="form-total"><span>Total pembelian</span><strong>{money(Number(purchaseForm.qty || 0) * Number(purchaseForm.harga || 0))}</strong></div>
        </form>
      </Modal>

      <Modal
        open={modal === 'usage'}
        onClose={() => setModal(null)}
        title="Catat Pemakaian Bahan"
        subtitle="Dicatat tim dapur untuk setiap adonan"
        footer={<><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button type="submit" form="form-bahan-keluar" className="button button-primary">Simpan</button></>}
      >
        <form id="form-bahan-keluar" className="form-grid" onSubmit={submitUsage}>
          <Field label="Tanggal"><input className="input" type="date" value={usageForm.tanggal} onChange={(event) => setUsageForm({ ...usageForm, tanggal: event.target.value })} /></Field>
          <Field label="Bahan">
            <select className="select" value={usageForm.bahan} onChange={(event) => pilihBahanPakai(event.target.value)}>
              {materials.map((material) => <option key={material.id}>{material.nama}</option>)}
            </select>
          </Field>
          <Field label="Jumlah terpakai"><input className="input" type="number" min="1" value={usageForm.qty} onChange={(event) => setUsageForm({ ...usageForm, qty: event.target.value })} /></Field>
          <Field label="Satuan"><input className="input" value={usageForm.satuan} readOnly /></Field>
          <Field label="Adonan"><input className="input" value={usageForm.adonan} onChange={(event) => setUsageForm({ ...usageForm, adonan: event.target.value })} placeholder="Contoh: Adonan pagi" /></Field>
          <Field label="Produk yang dibuat">
            <select className="select" value={usageForm.produk} onChange={(event) => setUsageForm({ ...usageForm, produk: event.target.value })}>
              {products.map((product) => <option key={product.id}>{product.nama}</option>)}
            </select>
          </Field>
          <Field label="Keterangan" className="field-full"><input className="input" value={usageForm.keterangan} onChange={(event) => setUsageForm({ ...usageForm, keterangan: event.target.value })} placeholder="Contoh: 10 loyang" /></Field>
        </form>
      </Modal>
    </div>
  )
}
