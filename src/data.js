export const money = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

export const shortMoney = (value) => {
  const n = Number(value) || 0
  if (n >= 1000000000) return `${(n / 1000000000).toFixed(1)} M`
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)} jt`
  if (n >= 1000) return `${(n / 1000).toFixed(0)} rb`
  return String(n)
}

export const todayISO = () => new Date().toISOString().slice(0, 10)

export const daysAgo = (days) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().slice(0, 10)
}

export const formatDate = (iso, options) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(
    'id-ID',
    options || { day: '2-digit', month: 'short', year: 'numeric' },
  )

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export const periodLabel = () => {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 25)
  if (now.getDate() < 25) start.setMonth(start.getMonth() - 1)
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 20)
  const fmt = { day: 'numeric', month: 'short', year: 'numeric' }
  return `${start.toLocaleDateString('id-ID', fmt)} – ${end.toLocaleDateString('id-ID', fmt)}`
}

export const isOldBill = (iso) => {
  const date = new Date(`${iso}T00:00:00`)
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 25)
  if (now.getDate() < 25) start.setMonth(start.getMonth() - 1)
  return date < start
}

export const materials = [
  { id: 'b1', nama: 'Tepung Terigu', satuan: 'gram', harga: 12, supplier: 'PT Segitiga' },
  { id: 'b2', nama: 'Gula Pasir', satuan: 'gram', harga: 16, supplier: 'PT Gulaku' },
  { id: 'b3', nama: 'Telur Ayam', satuan: 'gram', harga: 60, supplier: 'Kang Telur' },
  { id: 'b4', nama: 'Mentega', satuan: 'gram', harga: 90, supplier: 'PT Anchor' },
  { id: 'b5', nama: 'Susu Full Cream', satuan: 'ml', harga: 18, supplier: 'PT Ultra' },
  { id: 'b6', nama: 'Pasta Vanili', satuan: 'ml', harga: 500, supplier: 'Toko Bahan' },
  { id: 'b7', nama: 'Cokelat Bubuk', satuan: 'gram', harga: 110, supplier: 'PT Tulip' },
  { id: 'b8', nama: 'Keju Parut', satuan: 'gram', harga: 150, supplier: 'PT Kraft' },
]

export const products = [
  { id: 'p1', nama: 'Kue Cokelat Basah', kategori: 'Whole Cake', harga: 25000, warna: 'cokelat' },
  { id: 'p2', nama: 'Cupcake Vanila', kategori: 'Cupcake', harga: 18000, warna: 'vanila' },
  { id: 'p3', nama: 'Cheesecake Original', kategori: 'Cheesecake', harga: 32000, warna: 'keju' },
  { id: 'p4', nama: 'Brownie Cokelat', kategori: 'Brownies', harga: 22000, warna: 'cokelat' },
  { id: 'p5', nama: 'Tart Buah Segar', kategori: 'Tart', harga: 35000, warna: 'buah' },
]

export const recipes = [
  { produkId: 'p1', porsi: 10, items: [{ bahanId: 'b1', qty: 250 }, { bahanId: 'b2', qty: 150 }, { bahanId: 'b3', qty: 200 }, { bahanId: 'b4', qty: 150 }, { bahanId: 'b7', qty: 100 }, { bahanId: 'b5', qty: 100 }] },
  { produkId: 'p2', porsi: 12, items: [{ bahanId: 'b1', qty: 220 }, { bahanId: 'b2', qty: 160 }, { bahanId: 'b3', qty: 240 }, { bahanId: 'b4', qty: 120 }, { bahanId: 'b6', qty: 10 }, { bahanId: 'b5', qty: 120 }] },
  { produkId: 'p3', porsi: 8, items: [{ bahanId: 'b8', qty: 300 }, { bahanId: 'b1', qty: 180 }, { bahanId: 'b2', qty: 120 }, { bahanId: 'b4', qty: 180 }, { bahanId: 'b3', qty: 160 }] },
  { produkId: 'p4', porsi: 16, items: [{ bahanId: 'b7', qty: 200 }, { bahanId: 'b4', qty: 220 }, { bahanId: 'b2', qty: 200 }, { bahanId: 'b3', qty: 240 }, { bahanId: 'b1', qty: 160 }] },
  { produkId: 'p5', porsi: 8, items: [{ bahanId: 'b1', qty: 260 }, { bahanId: 'b4', qty: 200 }, { bahanId: 'b2', qty: 140 }, { bahanId: 'b8', qty: 120 }, { bahanId: 'b5', qty: 150 }] },
]

export const malls = [
  { id: 'm1', nama: 'Mall PIM', kota: 'Jakarta Barat', urutan: 1 },
  { id: 'm2', nama: 'Mall of Indonesia', kota: 'Jakarta Utara', urutan: 2 },
  { id: 'm3', nama: 'Grand Galaxy Park', kota: 'Bekasi', urutan: 3 },
  { id: 'm4', nama: 'Gandaria City', kota: 'Jakarta Selatan', urutan: 4 },
  { id: 'm5', nama: 'Pacific Place', kota: 'Jakarta Selatan', urutan: 5 },
  { id: 'm6', nama: 'Plaza Senayan', kota: 'Jakarta Pusat', urutan: 6 },
  { id: 'm7', nama: 'Senayan City', kota: 'Jakarta Pusat', urutan: 7 },
]

export const marketers = [
  { id: 'mk1', nama: 'Rina Aprilia', telepon: '0812-1000-1101', gaji: 2500000, mallIds: ['m1', 'm2'] },
  { id: 'mk2', nama: 'Dwi Anggraini', telepon: '0812-1000-1102', gaji: 2500000, mallIds: ['m3', 'm4'] },
  { id: 'mk3', nama: 'Sari Dewi', telepon: '0812-1000-1103', gaji: 2750000, mallIds: ['m5', 'm6'] },
  { id: 'mk4', nama: 'Andi Pratama', telepon: '0812-1000-1104', gaji: 2300000, mallIds: ['m7'] },
]

export const toko = [
  'Toko Aulia Fashion',
  'Butik Melati',
  'Ruang Kado',
  'Toko Cantik',
  'Gift Corner',
  'Butik Nara',
  'Toko Bahagia',
]

export const hitungHPP = (produkId, recipeList = recipes, materialList = materials) => {
  const recipe = recipeList.find((item) => item.produkId === produkId)
  if (!recipe) return 0
  const biaya = recipe.items.reduce((total, item) => {
    const bahan = materialList.find((m) => m.id === item.bahanId)
    return total + item.qty * (bahan?.harga || 0)
  }, 0)
  return Math.round(biaya / recipe.porsi)
}

export const totalPenjualan = (sale, productList = products) =>
  (sale.items || []).reduce((total, item) => {
    const product = productList.find((p) => p.id === item.produkId)
    return total + item.terjual * (product?.harga || 0)
  }, 0)

export const totalDibawa = (sale) =>
  (sale.items || []).reduce((total, item) => total + Number(item.dibawa || 0), 0)

export const totalTerjual = (sale) =>
  (sale.items || []).reduce((total, item) => total + Number(item.terjual || 0), 0)

const sale = (id, offset, marketingId, mallId, namaToko, items, metode, status) => ({
  id,
  tanggal: daysAgo(offset),
  marketingId,
  mallId,
  toko: namaToko,
  items,
  metode,
  status,
  catatan: '',
})

export const seed = {
  sales: [
    sale('SL-001', 0, 'mk1', 'm1', 'Toko Aulia Fashion', [{ produkId: 'p1', dibawa: 12, terjual: 8 }, { produkId: 'p2', dibawa: 20, terjual: 15 }], 'Hutang', 'Belum Bayar'),
    sale('SL-002', 0, 'mk2', 'm3', 'Butik Melati', [{ produkId: 'p4', dibawa: 18, terjual: 12 }, { produkId: 'p3', dibawa: 8, terjual: 5 }], 'Cash', 'Lunas'),
    sale('SL-003', 0, 'mk3', 'm5', 'Gift Corner', [{ produkId: 'p5', dibawa: 10, terjual: 6 }], 'QRIS Manual', 'Lunas'),
    sale('SL-004', 1, 'mk1', 'm2', 'Ruang Kado', [{ produkId: 'p3', dibawa: 10, terjual: 7 }, { produkId: 'p2', dibawa: 16, terjual: 9 }], 'Cash TF', 'Lunas'),
    sale('SL-005', 1, 'mk4', 'm7', 'Toko Cantik', [{ produkId: 'p1', dibawa: 10, terjual: 4 }], 'Hutang', 'Sebagian'),
    sale('SL-006', 2, 'mk2', 'm4', 'Butik Nara', [{ produkId: 'p4', dibawa: 20, terjual: 17 }], 'Hutang', 'Belum Bayar'),
    sale('SL-007', 3, 'mk3', 'm6', 'Toko Bahagia', [{ produkId: 'p5', dibawa: 8, terjual: 8 }, { produkId: 'p2', dibawa: 12, terjual: 5 }], 'Cash', 'Lunas'),
    sale('SL-008', 5, 'mk1', 'm1', 'Toko Aulia Fashion', [{ produkId: 'p1', dibawa: 14, terjual: 10 }], 'Hutang', 'Belum Bayar'),
    sale('SL-009', 9, 'mk2', 'm3', 'Butik Melati', [{ produkId: 'p3', dibawa: 10, terjual: 6 }], 'Cash TF', 'Lunas'),
    sale('SL-010', 33, 'mk3', 'm5', 'Gift Corner', [{ produkId: 'p4', dibawa: 24, terjual: 20 }], 'Hutang', 'Sebagian'),
  ],
  payments: [
    { id: 'BY-001', tanggal: daysAgo(0), salesId: 'SL-004', marketingId: 'mk1', mallId: 'm2', toko: 'Ruang Kado', nominal: 390000, metode: 'Cash TF', status: 'Settled', bukti: 'bukti_tf_ruang_kado.jpg' },
    { id: 'BY-002', tanggal: daysAgo(0), salesId: 'SL-003', marketingId: 'mk3', mallId: 'm5', toko: 'Gift Corner', nominal: 210000, metode: 'QRIS Manual', status: 'Settled', bukti: 'bukti_qris_gift_corner.png' },
    { id: 'BY-003', tanggal: daysAgo(1), salesId: 'SL-005', marketingId: 'mk4', mallId: 'm7', toko: 'Toko Cantik', nominal: 100000, metode: 'Cash TF', status: 'Paid', bukti: 'bukti_tf_toko_cantik.jpg' },
    { id: 'BY-004', tanggal: daysAgo(2), salesId: 'SL-007', marketingId: 'mk3', mallId: 'm6', toko: 'Toko Bahagia', nominal: 330000, metode: 'Cash', status: 'Settled', bukti: '' },
    { id: 'BY-005', tanggal: daysAgo(12), salesId: 'SL-010', marketingId: 'mk3', mallId: 'm5', toko: 'Gift Corner', nominal: 220000, metode: 'Cash TF', status: 'Settled', bukti: 'bukti_tf_lama.jpg' },
  ],
  purchases: [
    { id: 'BL-001', tanggal: daysAgo(1), bahan: 'Tepung Terigu', qty: 25000, satuan: 'gram', harga: 12, supplier: 'PT Segitiga', struk: 'struk_terigu.jpg' },
    { id: 'BL-002', tanggal: daysAgo(2), bahan: 'Mentega', qty: 5000, satuan: 'gram', harga: 90, supplier: 'PT Anchor', struk: 'struk_mentega.jpg' },
    { id: 'BL-003', tanggal: daysAgo(3), bahan: 'Telur Ayam', qty: 12000, satuan: 'gram', harga: 60, supplier: 'Kang Telur', struk: 'struk_telur.jpg' },
    { id: 'BL-004', tanggal: daysAgo(6), bahan: 'Keju Parut', qty: 3000, satuan: 'gram', harga: 150, supplier: 'PT Kraft', struk: 'struk_keju.jpg' },
    { id: 'BL-005', tanggal: daysAgo(8), bahan: 'Cokelat Bubuk', qty: 4000, satuan: 'gram', harga: 110, supplier: 'PT Tulip', struk: '' },
  ],
  usages: [
    { id: 'BK-001', tanggal: daysAgo(0), bahan: 'Tepung Terigu', qty: 2500, satuan: 'gram', adonan: 'Adonan pagi', produk: 'Kue Cokelat Basah', keterangan: '10 loyang' },
    { id: 'BK-002', tanggal: daysAgo(0), bahan: 'Telur Ayam', qty: 2000, satuan: 'gram', adonan: 'Adonan pagi', produk: 'Cupcake Vanila', keterangan: '12 cup' },
    { id: 'BK-003', tanggal: daysAgo(1), bahan: 'Keju Parut', qty: 1200, satuan: 'gram', adonan: 'Adonan siang', produk: 'Cheesecake Original', keterangan: '8 loyang' },
    { id: 'BK-004', tanggal: daysAgo(2), bahan: 'Cokelat Bubuk', qty: 1800, satuan: 'gram', adonan: 'Adonan pagi', produk: 'Brownie Cokelat', keterangan: '16 potong' },
    { id: 'BK-005', tanggal: daysAgo(3), bahan: 'Mentega', qty: 1600, satuan: 'gram', adonan: 'Adonan sore', produk: 'Tart Buah Segar', keterangan: '8 loyang' },
  ],
  settings: {
    namaBisnis: 'Faris Kue',
    owner: 'Faris',
    telepon: '0812-3456-7890',
    alamat: 'Jakarta, Indonesia',
    tanggalMulai: 25,
    tanggalAkhir: 20,
    nomorWa: '0812-3456-7890',
    notifWa: true,
    modePembayaran: 'manual',
  },
}
