import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Clock3,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { Badge, Card, PageHead, StatCard } from '../components/ui.jsx'
import {
  daysAgo,
  formatDate,
  hitungHPP,
  money,
  periodLabel,
  shortMoney,
  todayISO,
  totalPenjualan,
} from '../data.js'
import { useStore } from '../store.jsx'

const toneOf = (status) => {
  if (status === 'Lunas') return 'green'
  if (status === 'Sebagian') return 'amber'
  return 'red'
}

export default function Dashboard() {
  const { sales, payments, products, malls, marketers, recipes, materials, settings } = useStore()

  const totalOf = (sale) => totalPenjualan(sale, products)
  const paidFor = (id) =>
    payments.filter((payment) => payment.salesId === id).reduce((sum, payment) => sum + payment.nominal, 0)

  const omsetHariIni = sales
    .filter((sale) => sale.tanggal === todayISO())
    .reduce((sum, sale) => sum + totalOf(sale), 0)
  const omsetPeriode = sales.reduce((sum, sale) => sum + totalOf(sale), 0)
  const piutang = sales
    .filter((sale) => sale.metode === 'Hutang' && sale.status !== 'Lunas')
    .reduce((sum, sale) => sum + Math.max(totalOf(sale) - paidFor(sale.id), 0), 0)
  const hppTotal = sales.reduce(
    (sum, sale) =>
      sum +
      (sale.items || []).reduce(
        (itemSum, item) => itemSum + item.terjual * hitungHPP(item.produkId, recipes, materials),
        0,
      ),
    0,
  )
  const totalGaji = marketers.reduce((sum, marketer) => sum + marketer.gaji, 0)
  const laba = omsetPeriode - hppTotal - totalGaji

  const chart = Array.from({ length: 7 }, (_, index) => {
    const date = daysAgo(6 - index)
    return {
      date,
      label: formatDate(date, { weekday: 'short' }),
      value: sales.filter((sale) => sale.tanggal === date).reduce((sum, sale) => sum + totalOf(sale), 0),
    }
  })
  const chartMax = Math.max(...chart.map((item) => item.value), 1)

  const tagihan = sales
    .filter((sale) => sale.metode === 'Hutang' && sale.status !== 'Lunas')
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .slice(0, 4)

  const metode = [
    { label: 'Hutang', value: sales.filter((sale) => sale.metode === 'Hutang').length, tone: 'orange' },
    { label: 'Cash', value: sales.filter((sale) => sale.metode === 'Cash').length, tone: 'green' },
    { label: 'Cash TF', value: sales.filter((sale) => sale.metode === 'Cash TF').length, tone: 'blue' },
    { label: 'QRIS Manual', value: sales.filter((sale) => sale.metode === 'QRIS Manual').length, tone: 'purple' },
  ]
  const metodeTotal = sales.length || 1

  const mallName = (id) => malls.find((mall) => mall.id === id)?.nama || '-'
  const marketerName = (id) => marketers.find((marketer) => marketer.id === id)?.nama || '-'

  return (
    <div className="page page-dashboard">
      <PageHead
        title={`Selamat pagi, ${settings.owner}`}
        description={`Ringkasan operasional ${settings.namaBisnis} · Periode ${periodLabel()}`}
        action={
          <Link to="/penjualan" className="button button-primary">
            <Plus size={17} /> Input Penjualan
          </Link>
        }
      />

      <div className="hero-banner">
        <div>
          <span className="hero-tag">RINGKASAN HARI INI</span>
          <h2>Semua catatan penjualan, bahan, dan tagihan dalam satu tempat.</h2>
          <p>
            Omzet hari ini <strong>{money(omsetHariIni)}</strong> dari {sales.filter((sale) => sale.tanggal === todayISO()).length} transaksi yang sudah dicatat marketing.
          </p>
          <div className="hero-actions">
            <Link to="/tutup-buku" className="button button-light"><BookOpen size={16} /> Tutup Buku</Link>
            <Link to="/pembayaran" className="button button-ghost-light"><Wallet size={16} /> Lihat Tagihan</Link>
          </div>
        </div>
        <div className="hero-orbit">
          <div className="orbit-card">
            <span>Omzet periode ini</span>
            <strong>{shortMoney(omsetPeriode)}</strong>
            <small>akumulasi seluruh penjualan</small>
          </div>
          <div className="orbit-card orbit-card-2">
            <span>Laba bersih</span>
            <strong>{shortMoney(laba)}</strong>
            <small>setelah HPP & gaji</small>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon={Wallet} label="Omzet hari ini" value={money(omsetHariIni)} hint="transaksi tercatat hari ini" tone="orange" />
        <StatCard icon={Clock3} label="Piutang belum dibayar" value={money(piutang)} hint={`${tagihan.length} tagihan perlu ditagih`} tone="red" />
        <StatCard icon={TrendingUp} label="Laba bersih" value={money(laba)} hint="omzet - HPP - gaji marketing" tone="green" />
        <StatCard icon={Users} label="Marketing aktif" value={marketers.length} hint={`${malls.length} mall / toko tercatat`} tone="blue" />
      </div>

      <div className="dashboard-grid">
        <Card
          title="Omset 7 hari terakhir"
          subtitle="Perbandingan penjualan harian dari semua marketing"
          action={<Link to="/laporan" className="link-action">Lihat laporan <ArrowRight size={15} /></Link>}
        >
          <div className="bar-chart">
            {chart.map((item) => (
              <div className="bar-item" key={item.date}>
                <div className="bar-track">
                  <div className="bar-fill" style={{ height: `${Math.max((item.value / chartMax) * 100, 4)}%` }} title={money(item.value)} />
                </div>
                <span>{item.label}</span>
                <small>{shortMoney(item.value)}</small>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Komposisi pembayaran" subtitle="Metode bayar yang dipakai customer">
          <div className="composition">
            {metode.map((item) => (
              <div className="composition-row" key={item.label}>
                <div className="composition-meta">
                  <span className={`dot dot-${item.tone}`} />
                  <span>{item.label}</span>
                  <strong>{item.value} transaksi</strong>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill progress-${item.tone}`} style={{ width: `${(item.value / metodeTotal) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="composition-note">
            <Boxes size={16} />
            <span>Pembayaran QRIS & TF masih dicatat manual, integrasi gateway menyusul.</span>
          </div>
        </Card>
      </div>

      <div className="dashboard-grid dashboard-grid-bottom">
        <Card
          title="Tagihan yang perlu ditagih"
          subtitle="Diurutkan dari penjualan terlama"
          action={<Link to="/pembayaran" className="link-action">Kelola tagihan <ArrowRight size={15} /></Link>}
        >
          <div className="mini-list">
            {tagihan.map((sale) => (
              <div className="mini-row" key={sale.id}>
                <div className="mini-icon mini-icon-orange"><Clock3 size={17} /></div>
                <div className="mini-info">
                  <strong>{mallName(sale.mallId)} · {sale.toko}</strong>
                  <span>{marketerName(sale.marketingId)} · {formatDate(sale.tanggal)}</span>
                </div>
                <div className="mini-amount">
                  <strong>{money(Math.max(totalOf(sale) - paidFor(sale.id), 0))}</strong>
                  <Badge tone={toneOf(sale.status)}>{sale.status}</Badge>
                </div>
              </div>
            ))}
            {!tagihan.length && <p className="muted-center">Semua tagihan sudah lunas.</p>}
          </div>
        </Card>

        <Card
          title="Penjualan terbaru"
          subtitle="Catatan terakhir yang masuk dari marketing"
          action={<Link to="/penjualan" className="link-action">Semua penjualan <ArrowRight size={15} /></Link>}
        >
          <div className="mini-list">
            {sales.slice(0, 4).map((sale) => (
              <div className="mini-row" key={sale.id}>
                <div className="mini-icon mini-icon-blue"><ShoppingBag size={17} /></div>
                <div className="mini-info">
                  <strong>{mallName(sale.mallId)} · {sale.toko}</strong>
                  <span>{marketerName(sale.marketingId)} · {formatDate(sale.tanggal)}</span>
                </div>
                <div className="mini-amount"><strong>{money(totalOf(sale))}</strong><span className="mini-method">{sale.metode}</span></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
