import { useState } from 'react'
import { Boxes, Download, TrendingUp, Users, Wallet } from 'lucide-react'
import { Badge, Card, PageHead, StatCard } from '../components/ui.jsx'
import { downloadCSV } from '../export.js'
import { daysAgo, hitungHPP, money, totalPenjualan } from '../data.js'
import { useStore } from '../store.jsx'

export default function Laporan() {
  const { sales, payments, products, malls, marketers, recipes, materials, notify } = useStore()
  const [rentang, setRentang] = useState('all')

  const batas = rentang === 'all' ? null : daysAgo(Number(rentang))
  const data = batas ? sales.filter((sale) => sale.tanggal >= batas) : sales

  const paidFor = (id) => payments.filter((payment) => payment.salesId === id).reduce((sum, payment) => sum + payment.nominal, 0)
  const sisaOf = (sale) => Math.max(totalPenjualan(sale, products) - paidFor(sale.id), 0)

  const omset = data.reduce((sum, sale) => sum + totalPenjualan(sale, products), 0)
  const hpp = data.reduce(
    (sum, sale) => sum + (sale.items || []).reduce((itemSum, item) => itemSum + item.terjual * hitungHPP(item.produkId, recipes, materials), 0),
    0,
  )
  const gaji = marketers.reduce((sum, marketer) => sum + marketer.gaji, 0)
  const laba = omset - hpp - gaji

  const perProduk = products.map((product) => {
    const penjualan = data.reduce(
      (sum, sale) => sum + (sale.items || []).filter((item) => item.produkId === product.id).reduce((itemSum, item) => itemSum + item.terjual * product.harga, 0),
      0,
    )
    const biaya = data.reduce(
      (sum, sale) => sum + (sale.items || []).filter((item) => item.produkId === product.id).reduce((itemSum, item) => itemSum + item.terjual * hitungHPP(product.id, recipes, materials), 0),
      0,
    )
    return { nama: product.nama, omset: penjualan, hpp: biaya, laba: penjualan - biaya, margin: penjualan ? Math.round(((penjualan - biaya) / penjualan) * 100) : 0 }
  }).sort((a, b) => b.omset - a.omset)

  const perMall = malls.map((mall) => {
    const list = data.filter((sale) => sale.mallId === mall.id)
    return {
      nama: mall.nama,
      transaksi: list.length,
      omset: list.reduce((sum, sale) => sum + totalPenjualan(sale, products), 0),
      piutang: list.filter((sale) => sale.metode === 'Hutang' && sale.status !== 'Lunas').reduce((sum, sale) => sum + sisaOf(sale), 0),
    }
  }).filter((row) => row.transaksi > 0).sort((a, b) => a.nama.localeCompare(b.nama))

  const perMarketer = marketers.map((marketer) => {
    const list = data.filter((sale) => sale.marketingId === marketer.id)
    return {
      nama: marketer.nama,
      transaksi: list.length,
      omset: list.reduce((sum, sale) => sum + totalPenjualan(sale, products), 0),
      gaji: marketer.gaji,
    }
  }).sort((a, b) => b.omset - a.omset)

  const aging = data
    .filter((sale) => sale.metode === 'Hutang' && sale.status !== 'Lunas')
    .reduce(
      (acc, sale) => {
        const umur = Math.floor((Date.now() - new Date(`${sale.tanggal}T00:00:00`).getTime()) / 86400000)
        const key = umur > 60 ? '> 60 hari' : umur > 30 ? '31–60 hari' : '≤ 30 hari'
        acc[key] += sisaOf(sale)
        return acc
      },
      { '≤ 30 hari': 0, '31–60 hari': 0, '> 60 hari': 0 },
    )

  const ekspor = () => {
    downloadCSV('laporan-per-produk.csv', perProduk)
    notify('Laporan diekspor ke CSV')
  }

  return (
    <div className="page">
      <PageHead
        title="Laporan"
        description="Analisis omzet, HPP, gaji, dan keuntungan bersih bisnis."
        action={
          <div className="head-actions">
            <select className="select" value={rentang} onChange={(event) => setRentang(event.target.value)} aria-label="Rentang laporan">
              <option value="all">Semua data</option>
              <option value="7">7 hari terakhir</option>
              <option value="30">30 hari terakhir</option>
            </select>
            <button type="button" className="button button-outline" onClick={ekspor}><Download size={16} /> Ekspor</button>
          </div>
        }
      />

      <div className="stats-grid stats-grid-4">
        <StatCard icon={TrendingUp} label="Omzet" value={money(omset)} hint={`${data.length} transaksi`} tone="orange" />
        <StatCard icon={Boxes} label="Total HPP" value={money(hpp)} hint="biaya bahan yang terpakai" tone="blue" />
        <StatCard icon={Users} label="Total gaji" value={money(gaji)} hint={`${marketers.length} marketing`} tone="purple" />
        <StatCard icon={Wallet} label="Laba bersih" value={money(laba)} hint="omzet - HPP - gaji" tone="green" />
      </div>

      <div className="report-grid">
        <Card title="Laba per produk" subtitle="Margin dihitung dari HPP resep" action={<button type="button" className="link-action" onClick={ekspor}>Unduh CSV</button>}>
          <div className="table-wrap">
            <table className="table table-compact">
              <thead><tr><th>Produk</th><th className="text-right">Omzet</th><th className="text-right">HPP</th><th className="text-right">Laba</th><th className="text-right">Margin</th></tr></thead>
              <tbody>
                {perProduk.map((row) => (
                  <tr key={row.nama}>
                    <td className="cell-strong">{row.nama}</td>
                    <td className="text-right">{money(row.omset)}</td>
                    <td className="text-right">{money(row.hpp)}</td>
                    <td className="text-right cell-strong">{money(row.laba)}</td>
                    <td className="text-right"><Badge tone={row.margin >= 50 ? 'green' : 'amber'}>{row.margin}%</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Umur piutang" subtitle="Tagihan hutang yang belum lunas">
          <div className="aging-list">
            {Object.entries(aging).map(([label, value]) => (
              <div className="aging-row" key={label}>
                <div><span>{label}</span><strong>{money(value)}</strong></div>
                <div className="progress-track"><div className={`progress-fill ${label === '> 60 hari' ? 'progress-red' : label === '31–60 hari' ? 'progress-amber' : 'progress-blue'}`} style={{ width: `${omset ? Math.min((value / omset) * 100, 100) : 0}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="report-grid">
        <Card title="Penjualan per mall" subtitle="Diurutkan berdasarkan abjad mall">
          <div className="table-wrap">
            <table className="table table-compact">
              <thead><tr><th>Mall</th><th className="text-center">Transaksi</th><th className="text-right">Omzet</th><th className="text-right">Piutang</th></tr></thead>
              <tbody>
                {perMall.map((row) => (
                  <tr key={row.nama}>
                    <td className="cell-strong">{row.nama}</td>
                    <td className="text-center">{row.transaksi}</td>
                    <td className="text-right">{money(row.omset)}</td>
                    <td className="text-right text-orange">{money(row.piutang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Kinerja marketing" subtitle="Omzet yang berhasil dicatat per marketing">
          <div className="table-wrap">
            <table className="table table-compact">
              <thead><tr><th>Marketing</th><th className="text-center">Transaksi</th><th className="text-right">Omzet</th><th className="text-right">Gaji</th></tr></thead>
              <tbody>
                {perMarketer.map((row) => (
                  <tr key={row.nama}>
                    <td className="cell-strong">{row.nama}</td>
                    <td className="text-center">{row.transaksi}</td>
                    <td className="text-right">{money(row.omset)}</td>
                    <td className="text-right">{money(row.gaji)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
