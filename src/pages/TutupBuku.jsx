import { useMemo, useState } from 'react'
import { BookOpen, Download, Printer } from 'lucide-react'
import { Badge, Card, PageHead } from '../components/ui.jsx'
import { downloadCSV } from '../export.js'
import { formatDate, money, periodLabel, todayISO, totalPenjualan, totalTerjual } from '../data.js'
import { useStore } from '../store.jsx'

export default function TutupBuku() {
  const { sales, products, malls, marketers, settings, notify } = useStore()
  const [jenis, setJenis] = useState('rekapan')
  const [marketingId, setMarketingId] = useState('all')
  const [tanggal, setTanggal] = useState(todayISO())

  const mallName = (id) => malls.find((mall) => mall.id === id)?.nama || '-'

  const groups = useMemo(() => {
    return marketers
      .filter((marketer) => marketingId === 'all' || marketer.id === marketingId)
      .map((marketer) => {
        const daftar = sales
          .filter((sale) => sale.marketingId === marketer.id)
          .filter((sale) => jenis === 'rekapan' || sale.tanggal === tanggal)
          .sort((a, b) => {
            const byMall = mallName(a.mallId).localeCompare(mallName(b.mallId))
            return byMall || a.toko.localeCompare(b.toko) || a.tanggal.localeCompare(b.tanggal)
          })
        return { marketer, daftar }
      })
      .filter((group) => group.daftar.length > 0)
  }, [marketers, marketingId, sales, jenis, tanggal, malls])

  const totalSemua = groups.reduce(
    (sum, group) => sum + group.daftar.reduce((groupSum, sale) => groupSum + totalPenjualan(sale, products), 0),
    0,
  )

  const ekspor = () => {
    const rows = groups.flatMap(({ marketer, daftar }) =>
      daftar.map((sale) => ({
        Marketing: marketer.nama,
        Tanggal: sale.tanggal,
        Mall: mallName(sale.mallId),
        Toko: sale.toko,
        Produk: sale.items.map((item) => products.find((p) => p.id === item.produkId)?.nama).join(' | '),
        Qty: totalTerjual(sale),
        Total: totalPenjualan(sale, products),
        Metode: sale.metode,
        Status: sale.status,
      })),
    )
    downloadCSV(`tutup-buku-${jenis}.csv`, rows)
    notify('Rekapan diekspor ke CSV')
  }

  return (
    <div className="page page-tutup-buku">
      <PageHead
        title="Tutup Buku"
        description="Buku harian dan rekapan per marketing, diurutkan berdasarkan abjad mall / toko."
        action={
          <button type="button" className="button button-primary" onClick={() => window.print()}>
            <Printer size={17} /> Cetak Sekarang
          </button>
        }
      />

      <Card className="no-print">
        <div className="control-grid">
          <label className="field"><span>Jenis cetakan</span>
            <select className="select" value={jenis} onChange={(event) => setJenis(event.target.value)}>
              <option value="rekapan">Rekapan Tutup Buku</option>
              <option value="harian">Buku Harian</option>
            </select>
          </label>
          <label className="field"><span>Marketing</span>
            <select className="select" value={marketingId} onChange={(event) => setMarketingId(event.target.value)}>
              <option value="all">Semua marketing</option>
              {marketers.map((marketer) => <option key={marketer.id} value={marketer.id}>{marketer.nama}</option>)}
            </select>
          </label>
          {jenis === 'harian' && (
            <label className="field"><span>Tanggal</span>
              <input className="input" type="date" value={tanggal} onChange={(event) => setTanggal(event.target.value)} />
            </label>
          )}
          <div className="control-info">
            <BookOpen size={17} />
            <span>{jenis === 'rekapan' ? `Periode ${periodLabel()}` : `Tanggal ${formatDate(tanggal)}`}</span>
          </div>
          <button type="button" className="button button-outline" onClick={ekspor}><Download size={16} /> Ekspor CSV</button>
        </div>
      </Card>

      <div className="paper-stack">
        {groups.map(({ marketer, daftar }) => {
          const subtotal = daftar.reduce((sum, sale) => sum + totalPenjualan(sale, products), 0)
          return (
            <article className="paper" key={marketer.id}>
              <div className="paper-head">
                <div className="paper-logo"><BookOpen size={18} /></div>
                <div>
                  <h2>{settings.namaBisnis}</h2>
                  <p>{jenis === 'rekapan' ? 'REKAPAN TUTUP BUKU PENJUALAN' : 'BUKU HARIAN PENJUALAN'}</p>
                </div>
                <div className="paper-meta">
                  <span>{jenis === 'rekapan' ? `Periode: ${periodLabel()}` : `Tanggal: ${formatDate(tanggal)}`}</span>
                  <span>Marketing: <strong>{marketer.nama}</strong></span>
                </div>
              </div>

              <table className="paper-table">
                <thead>
                  <tr>
                    <th style={{ width: 34 }}>No</th>
                    {jenis === 'rekapan' && <th>Tanggal</th>}
                    <th>Mall / Toko</th>
                    <th>Produk</th>
                    <th className="text-center">Qty</th>
                    <th className="text-right">Total</th>
                    <th>Metode</th>
                    <th>Status</th>
                    <th style={{ width: 70 }}>Paraf</th>
                  </tr>
                </thead>
                <tbody>
                  {daftar.map((sale, index) => (
                    <tr key={sale.id}>
                      <td>{index + 1}</td>
                      {jenis === 'rekapan' && <td>{formatDate(sale.tanggal, { day: '2-digit', month: 'short' })}</td>}
                      <td><strong>{mallName(sale.mallId)}</strong><small>{sale.toko}</small></td>
                      <td>{sale.items.map((item) => `${products.find((p) => p.id === item.produkId)?.nama || '-'} × ${item.terjual}`).join(', ')}</td>
                      <td className="text-center">{totalTerjual(sale)}</td>
                      <td className="text-right">{money(totalPenjualan(sale, products))}</td>
                      <td>{sale.metode}</td>
                      <td><Badge tone={sale.status === 'Lunas' ? 'green' : sale.status === 'Sebagian' ? 'amber' : 'red'}>{sale.status}</Badge></td>
                      <td />
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><td colSpan={jenis === 'rekapan' ? 5 : 4} className="text-right">Subtotal {marketer.nama}</td><td className="text-right"><strong>{money(subtotal)}</strong></td><td colSpan={3} /></tr>
                </tfoot>
              </table>

              <div className="paper-foot">
                <div><span>Total penjualan</span><strong>{money(subtotal)}</strong></div>
                <div className="paper-sign"><span>Diperiksa oleh</span><strong>{settings.owner}</strong><i /></div>
                <div className="paper-sign"><span>Diterima oleh</span><strong>{marketer.nama}</strong><i /></div>
              </div>
              <div className="paper-note">Data diurutkan berdasarkan abjad mall / toko untuk memudahkan proses penagihan.</div>
            </article>
          )
        })}
        {!groups.length && (
          <div className="paper paper-empty">
            <BookOpen size={30} />
            <strong>Tidak ada data untuk ditampilkan</strong>
            <p>Ubah filter marketing atau tanggal.</p>
          </div>
        )}
      </div>

      <div className="print-summary no-print">
        <span>Total keseluruhan</span>
        <strong>{money(totalSemua)}</strong>
        <span>{groups.length} lembar rekapan siap dicetak</span>
      </div>
    </div>
  )
}
