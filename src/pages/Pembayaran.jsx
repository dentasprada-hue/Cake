import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Download,
  FileImage,
  ReceiptText,
  Search,
  Wallet,
} from 'lucide-react'
import { Badge, Card, EmptyState, Field, Modal, PageHead, StatCard, Tabs } from '../components/ui.jsx'
import { downloadCSV } from '../export.js'
import { formatDate, isOldBill, money, todayISO, totalPenjualan } from '../data.js'
import { useStore } from '../store.jsx'

export default function Pembayaran() {
  const { sales, payments, products, malls, marketers, addPayment, notify } = useStore()
  const [tab, setTab] = useState('tagihan')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ nominal: '', metode: 'Cash TF', tanggal: todayISO(), status: 'Paid', bukti: '', buktiUrl: '', tandaiLunas: false })

  const totalOf = (sale) => totalPenjualan(sale, products)
  const paidFor = (id) => payments.filter((payment) => payment.salesId === id).reduce((sum, payment) => sum + payment.nominal, 0)
  const sisaOf = (sale) => Math.max(totalOf(sale) - paidFor(sale.id), 0)

  const tagihan = useMemo(
    () => sales.filter((sale) => sale.metode === 'Hutang' && sale.status !== 'Lunas'),
    [sales],
  )
  const lama = tagihan.filter((sale) => isOldBill(sale.tanggal))
  const baru = tagihan.filter((sale) => !isOldBill(sale.tanggal))
  const totalPiutang = tagihan.reduce((sum, sale) => sum + sisaOf(sale), 0)
  const totalLama = lama.reduce((sum, sale) => sum + sisaOf(sale), 0)
  const totalBaru = baru.reduce((sum, sale) => sum + sisaOf(sale), 0)
  const masukPeriode = payments.filter((payment) => payment.status === 'Settled').reduce((sum, payment) => sum + payment.nominal, 0)

  const filteredTagihan = tagihan.filter((sale) => {
    const text = `${sale.toko} ${malls.find((mall) => mall.id === sale.mallId)?.nama || ''} ${marketers.find((marketer) => marketer.id === sale.marketingId)?.nama || ''}`.toLowerCase()
    return text.includes(query.toLowerCase())
  })
  const riwayat = payments
    .filter((payment) => `${payment.toko} ${payment.id}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const mallName = (id) => malls.find((mall) => mall.id === id)?.nama || '-'
  const marketerName = (id) => marketers.find((marketer) => marketer.id === id)?.nama || '-'

  const bukaForm = (sale) => {
    setSelected(sale)
    setForm({ nominal: String(sisaOf(sale)), metode: 'Cash TF', tanggal: todayISO(), status: 'Paid', bukti: '', buktiUrl: '', tandaiLunas: false })
  }

  const onFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setForm((current) => ({ ...current, bukti: file.name }))
    const reader = new FileReader()
    reader.onload = () => setForm((current) => ({ ...current, buktiUrl: String(reader.result) }))
    reader.readAsDataURL(file)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!selected || Number(form.nominal) <= 0) {
      notify('Nominal pembayaran harus lebih dari 0', 'error')
      return
    }
    addPayment({
      tanggal: form.tanggal,
      salesId: selected.id,
      marketingId: selected.marketingId,
      mallId: selected.mallId,
      toko: selected.toko,
      nominal: Number(form.nominal),
      metode: form.metode,
      status: form.status,
      bukti: form.bukti,
      buktiUrl: form.buktiUrl,
      sisa: sisaOf(selected) - Number(form.nominal),
      tandaiLunas: form.tandaiLunas,
    })
    setSelected(null)
  }

  const ekspor = () => {
    downloadCSV(
      'tagihan-pembayaran.csv',
      tagihan.map((sale) => ({
        Tanggal: sale.tanggal,
        Mall: mallName(sale.mallId),
        Toko: sale.toko,
        Marketing: marketerName(sale.marketingId),
        Total: totalOf(sale),
        Dibayar: paidFor(sale.id),
        Sisa: sisaOf(sale),
        Periode: isOldBill(sale.tanggal) ? 'Lama' : 'Baru',
        Status: sale.status,
      })),
    )
    notify('Data tagihan diekspor ke CSV')
  }

  return (
    <div className="page">
      <PageHead
        title="Pembayaran & Tagihan"
        description="Pantau hutang toko, bukti transfer, dan status pembayaran periode 25–20."
        action={
          <Link to="/tutup-buku" className="button button-outline">
            Rekapan penagihan <ArrowRight size={16} />
          </Link>
        }
      />

      <div className="stats-grid stats-grid-4">
        <StatCard icon={Wallet} label="Total piutang" value={money(totalPiutang)} hint={`${tagihan.length} tagihan belum lunas`} tone="orange" />
        <StatCard icon={Clock3} label="Tagihan lama" value={money(totalLama)} hint={`${lama.length} tagihan dari periode sebelumnya`} tone="red" />
        <StatCard icon={ReceiptText} label="Tagihan baru" value={money(totalBaru)} hint={`${baru.length} tagihan periode ini`} tone="blue" />
        <StatCard icon={CheckCircle2} label="Pembayaran settled" value={money(masukPeriode)} hint="sudah masuk / diverifikasi" tone="green" />
      </div>

      <Card>
        <div className="toolbar">
          <Tabs
            items={[
              { id: 'tagihan', label: 'Tagihan', count: tagihan.length },
              { id: 'riwayat', label: 'Riwayat Pembayaran', count: payments.length },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div className="toolbar-right">
            <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari toko atau mall..." /></label>
            <button type="button" className="button button-outline" onClick={ekspor}><Download size={16} /> Ekspor</button>
          </div>
        </div>

        {tab === 'tagihan' ? (
          filteredTagihan.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Tanggal</th><th>Mall / Toko</th><th>Marketing</th><th className="text-right">Total</th><th className="text-right">Dibayar</th><th className="text-right">Sisa</th><th>Periode</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {filteredTagihan.map((sale) => (
                    <tr key={sale.id}>
                      <td><strong className="cell-strong">{formatDate(sale.tanggal)}</strong><small>{sale.id}</small></td>
                      <td><strong className="cell-strong">{mallName(sale.mallId)}</strong><small>{sale.toko}</small></td>
                      <td>{marketerName(sale.marketingId)}</td>
                      <td className="text-right">{money(totalOf(sale))}</td>
                      <td className="text-right">{money(paidFor(sale.id))}</td>
                      <td className="text-right cell-strong">{money(sisaOf(sale))}</td>
                      <td><Badge tone={isOldBill(sale.tanggal) ? 'red' : 'blue'}>{isOldBill(sale.tanggal) ? 'Lama' : 'Baru'}</Badge></td>
                      <td><Badge tone={sale.status === 'Sebagian' ? 'amber' : 'red'}>{sale.status}</Badge></td>
                      <td><button type="button" className="button button-mini button-primary" onClick={() => bukaForm(sale)}>Catat Bayar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={CheckCircle2} title="Tidak ada tagihan terbuka" description="Semua hutang toko sudah lunas atau filter tidak cocok." />
          )
        ) : riwayat.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Tanggal</th><th>Mall / Toko</th><th>Marketing</th><th className="text-right">Nominal</th><th>Metode</th><th>Status</th><th>Bukti</th></tr></thead>
              <tbody>
                {riwayat.map((payment) => (
                  <tr key={payment.id}>
                    <td><strong className="cell-strong">{formatDate(payment.tanggal)}</strong><small>{payment.id}</small></td>
                    <td><strong className="cell-strong">{mallName(payment.mallId)}</strong><small>{payment.toko}</small></td>
                    <td>{marketerName(payment.marketingId)}</td>
                    <td className="text-right cell-strong">{money(payment.nominal)}</td>
                    <td><Badge tone="purple">{payment.metode}</Badge></td>
                    <td><Badge tone={payment.status === 'Settled' ? 'green' : 'amber'}>{payment.status}</Badge></td>
                    <td>
                      {payment.bukti ? (
                        payment.buktiUrl ? (
                          <a className="link-action" href={payment.buktiUrl} target="_blank" rel="noreferrer"><FileImage size={15} /> Lihat bukti</a>
                        ) : (
                          <span className="file-name"><FileImage size={15} /> {payment.bukti}</span>
                        )
                      ) : <span className="muted">-</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={ReceiptText} title="Belum ada pembayaran" description="Catat pembayaran dari tagihan yang masih terbuka." />
        )}
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Catat Pembayaran"
        subtitle={selected ? `${selected.toko} · ${mallName(selected.mallId)}` : ''}
        footer={
          <>
            <button type="button" className="button button-outline" onClick={() => setSelected(null)}>Batal</button>
            <button type="submit" form="form-pembayaran" className="button button-primary">Simpan Pembayaran</button>
          </>
        }
      >
        <form id="form-pembayaran" className="form-grid" onSubmit={submit}>
          <div className="payment-summary">
            <div><span>Total tagihan</span><strong>{selected ? money(totalOf(selected)) : '-'}</strong></div>
            <div><span>Sudah dibayar</span><strong>{selected ? money(paidFor(selected.id)) : '-'}</strong></div>
            <div><span>Sisa</span><strong className="text-orange">{selected ? money(sisaOf(selected)) : '-'}</strong></div>
          </div>
          <Field label="Nominal bayar">
            <input className="input" type="number" min="1" value={form.nominal} onChange={(event) => setForm({ ...form, nominal: event.target.value })} />
          </Field>
          <Field label="Tanggal bayar">
            <input className="input" type="date" value={form.tanggal} onChange={(event) => setForm({ ...form, tanggal: event.target.value })} />
          </Field>
          <Field label="Metode pembayaran">
            <select className="select" value={form.metode} onChange={(event) => setForm({ ...form, metode: event.target.value })}>
              <option>Cash TF</option><option>QRIS Manual</option><option>Cash</option>
            </select>
          </Field>
          <Field label="Status pencairan">
            <select className="select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="Paid">Paid (baru masuk gateway)</option>
              <option value="Settled">Settled (sudah masuk bank)</option>
            </select>
          </Field>
          <Field label="Bukti transfer / QRIS" hint="Input manual untuk sekarang — integrasi gateway menyusul" className="field-full">
            <input className="input" type="file" accept="image/*,.pdf" onChange={onFile} />
          </Field>
          <label className="checkbox-row field-full">
            <input type="checkbox" checked={form.tandaiLunas} onChange={(event) => setForm({ ...form, tandaiLunas: event.target.checked })} />
            Tandai tagihan langsung lunas
          </label>
        </form>
      </Modal>
    </div>
  )
}
