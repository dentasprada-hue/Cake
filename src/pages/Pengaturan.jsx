import { useState } from 'react'
import { CalendarDays, CreditCard, MessageCircle, RotateCcw, ShieldCheck, Store, Upload } from 'lucide-react'
import { Badge, Card, Field, PageHead } from '../components/ui.jsx'
import { periodLabel } from '../data.js'
import { useStore } from '../store.jsx'

const accessRows = [
  { modul: 'Dashboard', owner: true, marketing: true, dapur: true },
  { modul: 'Penjualan harian', owner: true, marketing: true, dapur: false },
  { modul: 'Pembayaran & tagihan', owner: true, marketing: true, dapur: false },
  { modul: 'Tutup buku & cetak', owner: true, marketing: true, dapur: false },
  { modul: 'Bahan & dapur', owner: true, marketing: false, dapur: true },
  { modul: 'Laporan laba', owner: true, marketing: false, dapur: false },
  { modul: 'Master data & pengaturan', owner: true, marketing: false, dapur: false },
]

export default function Pengaturan() {
  const { settings, updateSettings, resetData, notify } = useStore()
  const [form, setForm] = useState({ ...settings })

  const simpanProfil = (event) => {
    event.preventDefault()
    updateSettings({ namaBisnis: form.namaBisnis, owner: form.owner, telepon: form.telepon, alamat: form.alamat })
  }

  const simpanPeriode = (event) => {
    event.preventDefault()
    updateSettings({ tanggalMulai: Number(form.tanggalMulai), tanggalAkhir: Number(form.tanggalAkhir) })
  }

  const simpanWa = (event) => {
    event.preventDefault()
    updateSettings({ nomorWa: form.nomorWa, notifWa: form.notifWa })
  }

  return (
    <div className="page">
      <PageHead title="Pengaturan" description="Profil bisnis, periode tagihan, notifikasi, dan persiapan integrasi pembayaran." />

      <div className="settings-grid">
        <Card title="Profil bisnis" subtitle="Ditampilkan di kop cetakan dan dashboard">
          <form className="form-grid" onSubmit={simpanProfil}>
            <Field label="Nama bisnis" className="field-full"><input className="input" value={form.namaBisnis} onChange={(event) => setForm({ ...form, namaBisnis: event.target.value })} /></Field>
            <Field label="Nama owner"><input className="input" value={form.owner} onChange={(event) => setForm({ ...form, owner: event.target.value })} /></Field>
            <Field label="Telepon"><input className="input" value={form.telepon} onChange={(event) => setForm({ ...form, telepon: event.target.value })} /></Field>
            <Field label="Alamat" className="field-full"><input className="input" value={form.alamat} onChange={(event) => setForm({ ...form, alamat: event.target.value })} /></Field>
            <div className="form-foot"><button type="submit" className="button button-primary">Simpan Profil</button></div>
          </form>
        </Card>

        <Card title="Periode penagihan" subtitle="Potongan tanggal untuk tutup buku & tagihan">
          <form className="form-grid" onSubmit={simpanPeriode}>
            <Field label="Tanggal mulai"><input className="input" type="number" min="1" max="28" value={form.tanggalMulai} onChange={(event) => setForm({ ...form, tanggalMulai: event.target.value })} /></Field>
            <Field label="Tanggal akhir"><input className="input" type="number" min="1" max="28" value={form.tanggalAkhir} onChange={(event) => setForm({ ...form, tanggalAkhir: event.target.value })} /></Field>
            <div className="period-preview"><CalendarDays size={17} /><span>Contoh periode berjalan: <strong>{periodLabel()}</strong></span></div>
            <div className="form-foot"><button type="submit" className="button button-primary">Simpan Periode</button></div>
          </form>
        </Card>

        <Card title="Notifikasi WhatsApp" subtitle="Kirim ringkasan order & pembayaran ke owner">
          <form className="form-grid" onSubmit={simpanWa}>
            <Field label="Nomor WhatsApp"><input className="input" value={form.nomorWa} onChange={(event) => setForm({ ...form, nomorWa: event.target.value })} /></Field>
            <div className="toggle-row">
              <div><strong>Kirim notifikasi</strong><small>Order baru & bukti bayar masuk</small></div>
              <button type="button" className={`toggle ${form.notifWa ? 'on' : ''}`} onClick={() => setForm({ ...form, notifWa: !form.notifWa })} aria-label="Ubah notifikasi"><span /></button>
            </div>
            <div className="form-foot"><button type="submit" className="button button-primary">Simpan Notifikasi</button></div>
          </form>
        </Card>

        <Card title="Integrasi pembayaran" subtitle="QRIS gateway & auto settlement">
          <div className="integration-box">
            <div className="integration-status"><CreditCard size={18} /> <Badge tone="amber">Mode manual</Badge></div>
            <p>Bukti TF dan QRIS saat ini diinput manual. Saat backend aktif, webhook gateway akan mencatat status <strong>Paid</strong> otomatis, lalu dana di-<em>settle</em> ke rekening pusat dan ditandai <strong>Settled</strong>.</p>
            <div className="integration-steps">
              <span>1. Daftar rekening & KYC gateway</span>
              <span>2. Buat QRIS per marketing</span>
              <span>3. Pasang webhook ke backend</span>
              <span>4. Rekonsiliasi mutasi bank</span>
            </div>
            <button type="button" className="button button-outline" disabled>Aktifkan saat backend tersedia</button>
          </div>
        </Card>

        <Card title="Import data lama" subtitle="3 periode spreadsheet yang sudah ada">
          <div className="dropzone">
            <Upload size={28} />
            <strong>Tarik file CSV / XLSX ke sini</strong>
            <p>Format: tanggal, marketing, mall, toko, produk, jumlah, metode, status</p>
            <button type="button" className="button button-outline" onClick={() => notify('Import akan tersedia bersama backend', 'error')}>Pilih File</button>
          </div>
        </Card>

        <Card title="Hak akses" subtitle="Pratinjau pembagian menu per peran">
          <div className="table-wrap">
            <table className="table table-compact">
              <thead><tr><th>Modul</th><th className="text-center">Owner</th><th className="text-center">Marketing</th><th className="text-center">Dapur</th></tr></thead>
              <tbody>
                {accessRows.map((row) => (
                  <tr key={row.modul}>
                    <td>{row.modul}</td>
                    {[row.owner, row.marketing, row.dapur].map((allowed, index) => (
                      <td className="text-center" key={index}>{allowed ? <span className="check-yes">✓</span> : <span className="check-no">–</span>}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Card className="danger-card">
        <div className="danger-row">
          <div className="master-info-icon master-info-red"><RotateCcw size={19} /></div>
          <div><h4>Kembalikan data contoh</h4><p>Hapus semua perubahan di browser dan kembalikan ke data awal untuk keperluan demo.</p></div>
          <button type="button" className="button button-danger" onClick={() => { if (window.confirm('Kembalikan semua data ke kondisi awal?')) resetData() }}><ShieldCheck size={16} /> Reset Data</button>
        </div>
      </Card>

      <div className="settings-foot">
        <Store size={15} /> {settings.namaBisnis} · Frontend demo · Data tersimpan di browser perangkat ini
        <MessageCircle size={15} /> {form.nomorWa}
      </div>
    </div>
  )
}
