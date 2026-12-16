/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";

interface Sparepart {
  item_id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  description?: string;
}

interface StockTransaction {
  transaction_id: number;
  sparepart_id: number;
  sparepart_name: string;
  transaction_type: string;
  quantity: number;
  note: string | null;
  created_at: string;
}

export default function Home() {
  const [activePage, setActivePage] = useState("dashboard");
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editPart, setEditPart] = useState<Sparepart | null>(null);

  const [editFormData, setEditFormData] = useState({
    name: "",
    category: "",
    stock: 0,
    price: 0,
    description: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    stock: 0,
    price: 0,
    description: "",
  });

  const [message, setMessage] = useState("");
  // STATE TRANSAKSI STOK
const [showStockForm, setShowStockForm] = useState(false);

const [stockFormData, setStockFormData] = useState({
  sparepart_id: "",
  transaction_type: "masuk",
  quantity: 1,
  note: "",
});

const [stockHistory, setStockHistory] = useState<StockTransaction[]>([]);
const [loadingHistory, setLoadingHistory] = useState(false);

// FILTER DAN PENCARIAN RIWAYAT TRANSAKSI
const [searchHistory, setSearchHistory] = useState("");
const [filterTransaction, setFilterTransaction] = useState("semua");

// PAGINATION RIWAYAT TRANSAKSI
const [currentHistoryPage, setCurrentHistoryPage] = useState(1);
const [itemsPerPage] = useState(10);
  // LOGIN JWT
  const [token, setTosken] = useState("");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [registerName, setRegisterName] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerInfo, setRegisterInfo] = useState("");

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  // Memeriksa token ketika halaman dibuka
  useEffect(() => {
    const savedToken = sessionStorage.getItem("token");
    if (savedToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from sessionStorage after mount
      setTosken(savedToken);
    }
  }, []);

  // Mengambil data sparepart dari FastAPI
  useEffect(() => {
    async function fetchSpareparts() {
      try {
        const response = await fetch(`${API_URL}/items`);

        if (!response.ok) {
          throw new Error("Gagal mengambil data sparepart");
        }

        const data = await response.json();
        setSpareparts(data.items);
      } catch {
        setError("Tidak dapat terhubung ke API FastAPI.");
      } finally {
        setLoading(false);
      }
    }

    fetchSpareparts();
  }, [API_URL]);

    // MEMUAT RIWAYAT TRANSAKSI SAAT DASHBOARD DIBUKA
  useEffect(() => {
    async function loadHistory() {
      setLoadingHistory(true);

      try {
        const response = await fetch(`${API_URL}/stock/history`);

        if (!response.ok) {
          throw new Error("Gagal mengambil riwayat transaksi");
        }

        const data = await response.json();
        setStockHistory(data.history);
      } catch (err) {
        console.error("Gagal memuat riwayat:", err);
      } finally {
        setLoadingHistory(false);
      }
    }

    loadHistory();
  }, [API_URL]);

  // LOGIN
  const handleLogin = async () => {
    try {
      setLoginError("");

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login gagal");
      }

      sessionStorage.setItem("token", data.access_token);
      setTosken(data.access_token);
      setPassword("");
    } catch (error) {
      setLoginError(
        error instanceof Error ? error.message : "Login gagal"
      );
    }
  };

  // LOGOUT
  const handleLogout = () => {
    sessionStorage.removeItem("token");
    setTosken("");
    setEditPart(null);
    setShowForm(false);
    setMessage("");
  };

  // DELETE SPAREPART
async function handleDeleteSparepart(item_id: string) {
  const konfirmasi = window.confirm(
    "Apakah Anda yakin ingin menghapus sparepart ini?"
  );

  if (!konfirmasi) return;

  setMessage("");

  try {
    const itemId = Number(item_id);

    const response = await fetch(`${API_URL}/items/${itemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${responseText}`);
    }

    setSpareparts((prev) =>
      prev.filter((part) => part.item_id !== item_id)
    );

    setMessage("Sparepart berhasil dihapus!");
  } catch (err) {
    console.error("Error Delete Sparepart:", err);

    setMessage(
      err instanceof Error
        ? err.message
        : "Gagal menghapus sparepart."
    );
  }
}
  // EDIT SPAREPART
  async function handleEditSparepart(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!editPart) return;

    setMessage("");

    try {
      const itemId = Number(editPart.item_id);

      if (Number.isNaN(itemId)) {
        throw new Error(`ID sparepart tidak valid: ${editPart.item_id}`);
      }

      const response = await fetch(`${API_URL}/items/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editFormData),
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${responseText}`);
      }

      setSpareparts((prev) =>
        prev.map((part) =>
          Number(part.item_id) === itemId
            ? {
                ...part,
                ...editFormData,
              }
            : part
        )
      );

      setMessage("Sparepart berhasil diperbarui!");
      setEditPart(null);
    } catch (err) {
      console.error("Error Edit Sparepart:", err);

      setMessage(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui sparepart."
      );
    }
  }

  // TAMBAH SPAREPART
  async function handleAddSparepart(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Gagal menambahkan sparepart");
      }

      const result = await response.json();

      setSpareparts((prev) => [
        ...prev,
        {
          item_id: result.item_id,
          ...result.item,
        },
      ]);

      setMessage("Sparepart berhasil ditambahkan!");

      setFormData({
        name: "",
        category: "",
        stock: 0,
        price: 0,
        description: "",
      });

      setShowForm(false);
    } catch (err) {
      console.error("Error Add Sparepart:", err);
      setMessage("Gagal menambahkan sparepart.");
    }
  }
  // TRANSAKSI STOK MASUK DAN KELUAR
  async function handleStockTransaction(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    const type = stockFormData.transaction_type;
    const endpoint = type === "masuk" ? "/stock/in" : "/stock/out";

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sparepart_id: Number(stockFormData.sparepart_id),
          quantity: Number(stockFormData.quantity),
          note: stockFormData.note,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Transaksi gagal");
      }

      setMessage(result.message);

      // Memperbarui data sparepart
      const itemResponse = await fetch(`${API_URL}/items`);
      const itemData = await itemResponse.json();
      setSpareparts(itemData.items);

      // Reset form
      setStockFormData({
        sparepart_id: "",
        transaction_type: "masuk",
        quantity: 1,
        note: "",
      });

      setShowStockForm(false);

      // Memperbarui riwayat transaksi
      const historyResponse = await fetch(`${API_URL}/stock/history`);
      const historyData = await historyResponse.json();
      setStockHistory(historyData.history);

    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Transaksi gagal"
      );
    }
  }

  // Tutup modal dengan Escape
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowForm(false);
        setEditPart(null);
        setShowStockForm(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // PENCARIAN
  const filteredParts = spareparts.filter(
    (part) =>
      part.name.toLowerCase().includes(search.toLowerCase()) ||
      part.item_id.toLowerCase().includes(search.toLowerCase())
  );

  // FILTER RIWAYAT TRANSAKSI
const filteredHistory = stockHistory.filter((transaction) => {
  const cocokJenis =
    filterTransaction === "semua" ||
    transaction.transaction_type === filterTransaction;

  const cocokPencarian =
    transaction.sparepart_name
      .toLowerCase()
      .includes(searchHistory.toLowerCase()) ||
    (transaction.note || "")
      .toLowerCase()
      .includes(searchHistory.toLowerCase());

  return cocokJenis && cocokPencarian;
});
// PERHITUNGAN PAGINATION RIWAYAT
const totalHistoryPages = Math.ceil(
  filteredHistory.length / itemsPerPage
);

const startHistoryIndex =
  (currentHistoryPage - 1) * itemsPerPage;

const paginatedHistory = filteredHistory.slice(
  startHistoryIndex,
  startHistoryIndex + itemsPerPage
);
  // STATISTIK
  const totalSparepart = spareparts.length;

  const totalStok = spareparts.reduce(
    (total, part) => total + part.stock,
    0
  );

  const stokMenipis = spareparts.filter(
    (part) => part.stock <= 10
  ).length;
  // TOTAL TRANSAKSI HARI INI
  const totalTransaksiHariIni = stockHistory.filter((transaction) => {
  const tanggalTransaksi = new Date(transaction.created_at);
  const tanggalHariIni = new Date();

  return (
    tanggalTransaksi.getDate() === tanggalHariIni.getDate() &&
    tanggalTransaksi.getMonth() === tanggalHariIni.getMonth() &&
    tanggalTransaksi.getFullYear() === tanggalHariIni.getFullYear()
  );
  }).length;
  // TOTAL NILAI INVENTARIS
   const totalNilaiInventaris = spareparts.reduce(
    (total, part) => total + part.stock * part.price,
    0
  );

  // FORMAT RUPIAH
  const formatRupiah = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);

  const slugify = (s: string) =>
    s.toLowerCase().trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  // Nama file foto: /images/products/<slug>.(jpg|png|webp)
  // Contoh: "Oli Mesin MPX 1 1L" -> oli-mesin-mpx-1-1l.jpg
  const productImage = (name: string) => `/images/products/${slugify(name)}.jpg`;

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const src = img.getAttribute("src") || "";
    // coba ekstensi lain sebelum fallback
    if (src.endsWith(".jpg")) { img.src = src.replace(/\.jpg$/, ".png"); return; }
    if (src.endsWith(".png")) { img.src = src.replace(/\.png$/, ".webp"); return; }
    img.style.display = "none";
    (img.nextElementSibling as HTMLElement | null)?.classList.remove("hidden");
  };

  // TAMPILAN LOGIN / DAFTAR
  if (!token) {
    return (
      <div className="h-screen bg-neutral-100 flex items-center justify-center p-4 overflow-hidden">
        <div className="w-full max-w-5xl h-full max-h-[720px] bg-white rounded-2xl border border-neutral-200 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="relative hidden lg:block bg-neutral-900">
            <img src="/images/login-motor.jpg" alt="Sparepart motor" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-900/50 to-neutral-900/20" />
            <div className="relative h-full flex flex-col justify-between p-8 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">SK</div>
                <span className="text-lg font-semibold tracking-tight">SparepartKu</span>
              </div>
              <div className="max-w-md">
                <p className="text-primary-400 text-xs font-semibold tracking-wider uppercase mb-2">Sistem Inventaris</p>
                <h2 className="text-3xl font-bold leading-tight mb-3 text-balance">Kelola sparepart motor dengan lebih rapi.</h2>
                <p className="text-neutral-200 text-sm leading-relaxed">Pantau stok, harga, dan transaksi suku cadang dalam satu dashboard.</p>
              </div>
              <p className="text-xs text-neutral-300">? 2026 SparepartKu</p>
            </div>
          </div>

          <div className="flex items-center justify-center p-6 sm:p-8 overflow-y-auto">
            <div className="w-full max-w-sm">
              <div className="flex items-center gap-3 mb-6 lg:hidden">
                <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">SK</div>
                <span className="text-base font-semibold text-neutral-900">SparepartKu</span>
              </div>

              <div className="mb-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-primary-600 uppercase mb-2">Selamat datang</p>
                <h1 className="text-2xl font-bold text-neutral-900">{authMode === "login" ? "Masuk ke akun" : "Buat akun baru"}</h1>
                <p className="text-neutral-500 mt-1.5 text-sm">{authMode === "login" ? "Masuk untuk mengelola inventaris sparepart motor." : "Daftarkan akun untuk akses sistem inventaris."}</p>
              </div>

              {authMode === "login" ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5" htmlFor="login-username">Username</label>
                    <input id="login-username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] text-neutral-800 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500" placeholder="Masukkan username" autoComplete="username" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5" htmlFor="login-password">Password</label>
                    <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] text-neutral-800 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500" placeholder="Masukkan password" autoComplete="current-password" />
                  </div>
                  {loginError && (<div className="bg-primary-50 text-primary-700 border border-primary-200 p-3 rounded-lg text-sm" role="alert">{loginError}</div>)}
                  <button onClick={handleLogin} className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 min-h-[44px] rounded-lg font-semibold transition-colors">Masuk</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5" htmlFor="reg-name">Nama lengkap</label>
                    <input id="reg-name" type="text" value={registerName} onChange={(e) => setRegisterName(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] text-neutral-800 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500" placeholder="Nama lengkap" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5" htmlFor="reg-username">Username</label>
                    <input id="reg-username" type="text" value={registerUsername} onChange={(e) => setRegisterUsername(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] text-neutral-800 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500" placeholder="Buat username" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1.5" htmlFor="reg-password">Password</label>
                    <input id="reg-password" type="password" value={registerPassword} onChange={(e) => setRegisterPassword(e.target.value)} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] text-neutral-800 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500" placeholder="Buat password" />
                  </div>
                  {registerInfo && (<div className="bg-neutral-50 text-neutral-700 border border-neutral-200 p-3 rounded-lg text-sm" role="status">{registerInfo}</div>)}
                  <button onClick={() => setRegisterInfo("Pendaftaran akun baru dikelola oleh administrator. Silakan hubungi admin untuk membuat akun.")} className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 min-h-[44px] rounded-lg font-semibold transition-colors">Daftar</button>
                </div>
              )}

              <p className="mt-6 text-sm text-neutral-600">
                {authMode === "login" ? (<>Belum punya akun? <button type="button" onClick={() => { setAuthMode("register"); setLoginError(""); setRegisterInfo(""); }} className="text-primary-600 hover:text-primary-700 font-medium underline-offset-4 hover:underline">Daftar</button></>) : (<>Sudah punya akun? <button type="button" onClick={() => { setAuthMode("login"); setRegisterInfo(""); }} className="text-primary-600 hover:text-primary-700 font-medium underline-offset-4 hover:underline">Masuk</button></>)}
              </p>
              <p className="text-neutral-400 text-xs mt-8">? 2026 SparepartKu</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categories = Array.from(new Set(spareparts.map((p) => p.category).filter(Boolean)));
  const visibleParts = activePage === "dashboard" ? filteredParts.slice(0, 8) : filteredParts;

  // DASHBOARD
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* TOP BAR */}
      <div className="bg-neutral-900 text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4">
          <p className="text-neutral-300">Sistem manajemen inventaris sparepart</p>
          <p className="text-neutral-300 hidden sm:block">Login sebagai <span className="text-white font-medium">{username}</span></p>
        </div>
      </div>

      {/* HEADER */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">SK</div>
              <div>
                <p className="text-lg font-bold leading-tight text-neutral-900">SparepartKu</p>
                <p className="text-[11px] text-neutral-500 tracking-wide uppercase">Sparepart & Inventaris</p>
              </div>
            </div>

            <div className="flex-1 max-w-md mx-0 md:mx-6">
              <label className="sr-only" htmlFor="search-header">Cari sparepart</label>
              <input
                id="search-header"
                type="text"
                placeholder="Cari sparepart..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-4 py-2.5 min-h-[44px] text-sm outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-neutral-600">Administrator</span>
              <button
                onClick={handleLogout}
                className="border border-neutral-300 hover:border-primary-600 hover:text-primary-600 text-neutral-700 px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                Keluar
              </button>
            </div>
          </div>

          {/* NAV */}
          <nav className="flex gap-1 overflow-x-auto border-t border-neutral-100 -mb-px">
            {[
              { id: "dashboard", label: "Beranda" },
              { id: "sparepart", label: "Data Sparepart" },
              { id: "transaksi", label: "Transaksi" },
              { id: "laporan", label: "Laporan" },
              { id: "pengaturan", label: "Pengaturan" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 ${
                  activePage === item.id
                    ? "border-primary-600 text-primary-600"
                    : "border-transparent text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* MESSAGE */}
        {message && (
          <div className="bg-white border border-primary-200 text-primary-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-start justify-between gap-4">
            <span>{message}</span>
            <button onClick={() => setMessage("")} className="text-neutral-400 hover:text-neutral-700" aria-label="Tutup pesan">Tutup</button>
          </div>
        )}

        {/* HERO / BANNER */}
        {activePage === "dashboard" && (
          <section className="relative bg-neutral-900 text-white rounded-2xl overflow-hidden mb-8">
            <div className="absolute inset-0">
              <img
                src="/images/hero-motor.jpg"
                alt="Motorcycle sparepart workshop"
                className="w-full h-full object-cover opacity-25"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-900/95 to-neutral-900/60" />
            </div>
            <div className="relative grid grid-cols-1 lg:grid-cols-2">
              <div className="p-8 md:p-10 flex flex-col justify-center">
                <p className="text-primary-400 text-sm font-semibold tracking-wider uppercase mb-3">Katalog & Inventaris</p>
                <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4 text-balance">
                  Sparepart motor, terkelola dengan rapi.
                </h1>
                <p className="text-neutral-300 max-w-lg mb-6 leading-relaxed">
                  Pantau stok, harga, dan transaksi sparepart motor dalam satu sistem yang cepat dan mudah dipakai.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setActivePage("sparepart")}
                    className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 min-h-[44px] rounded-lg font-medium text-sm transition-colors"
                  >
                    Lihat data sparepart
                  </button>
                  <button
                    onClick={() => { setMessage(""); setShowStockForm(true); }}
                    className="border border-white/30 hover:border-white hover:bg-white/10 text-white px-5 py-3 min-h-[44px] rounded-lg font-medium text-sm transition-colors"
                  >
                    Catat transaksi
                  </button>
                </div>
              </div>
              <div className="p-8 md:p-10 flex items-center">
                <div className="w-full grid grid-cols-2 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                    <p className="text-neutral-300 text-xs uppercase tracking-wide">Total sparepart</p>
                    <p className="text-3xl font-bold mt-2">{loading ? "..." : totalSparepart}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                    <p className="text-neutral-300 text-xs uppercase tracking-wide">Total stok</p>
                    <p className="text-3xl font-bold mt-2">{loading ? "..." : totalStok}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                    <p className="text-neutral-300 text-xs uppercase tracking-wide">Stok menipis</p>
                    <p className="text-3xl font-bold mt-2 text-primary-300">{loading ? "..." : stokMenipis}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                    <p className="text-neutral-300 text-xs uppercase tracking-wide">Transaksi hari ini</p>
                    <p className="text-3xl font-bold mt-2">{loadingHistory ? "..." : totalTransaksiHariIni}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
        {/* KATEGORI */}
        {activePage === "dashboard" && (
          <section className="mb-10">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Kategori</p>
                <h2 className="text-2xl font-bold text-neutral-900">Cari berdasarkan kategori</h2>
              </div>
            </div>
            {categories.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setSearch("")}
                  className={`px-4 py-2 rounded-full text-sm border ${search === "" ? "bg-primary-600 text-white border-primary-600" : "bg-white text-neutral-700 border-neutral-300 hover:border-primary-600 hover:text-primary-600"}`}
                >
                  Semua
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSearch(cat)}
                    className={`px-4 py-2 rounded-full text-sm border ${search.toLowerCase() === cat.toLowerCase() ? "bg-primary-600 text-white border-primary-600" : "bg-white text-neutral-700 border-neutral-300 hover:border-primary-600 hover:text-primary-600"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">Kategori akan muncul setelah ada data sparepart.</p>
            )}
          </section>
        )}

        {/* PRODUK / SPAREPART GRID (DASHBOARD) */}
        {activePage === "dashboard" && (
          <section className="mb-10">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Daftar sparepart</p>
                <h2 className="text-2xl font-bold text-neutral-900">Sparepart tersedia</h2>
              </div>
              <button onClick={() => setActivePage("sparepart")} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                Lihat semua
              </button>
            </div>

            {loading ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-neutral-500">Memuat data sparepart...</div>
            ) : error ? (
              <div className="bg-primary-50 border border-primary-200 text-primary-700 p-4 rounded-xl">{error}</div>
            ) : visibleParts.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-neutral-500">
                {spareparts.length === 0 ? "Belum ada data sparepart." : "Sparepart tidak ditemukan."}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleParts.map((part) => {
                  const status = part.stock <= 10 ? "Stok menipis" : "Tersedia";
                  return (
                    <div key={part.item_id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow duration-200">
                      <div className="bg-neutral-100 aspect-[4/3] border-b border-neutral-200 overflow-hidden">
                        <img
                          src={productImage(part.name)}
                          alt={part.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={handleImgError}
                        />
                        <div className="hidden w-full h-full items-center justify-center text-center px-4">
                          <div>
                            <div className="w-14 h-14 mx-auto rounded-full bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 font-bold text-lg mb-2">
                              {(part.category || part.name || "S").charAt(0).toUpperCase()}
                            </div>
                            <p className="text-xs text-neutral-500 uppercase tracking-wide">{part.category || "Sparepart"}</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 flex flex-col gap-2 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-neutral-500">SP{part.item_id.padStart(3, "0")}</p>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status === "Tersedia" ? "bg-green-50 text-green-700 border border-green-200" : "bg-orange-50 text-orange-700 border border-orange-200"}`}>
                            {status}
                          </span>
                        </div>
                        <h3 className="font-semibold text-neutral-900 leading-snug line-clamp-2">{part.name}</h3>
                        <p className="text-xs text-neutral-500">{part.category || "Sparepart"}</p>
                        <div className="flex items-center justify-between gap-2 mt-auto pt-2">
                          <p className="text-primary-600 font-bold">{formatRupiah(part.price)}</p>
                          <span className="text-xs text-neutral-500">Stok: {part.stock}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* RINGKASAN TRANSAKSI (DASHBOARD) */}
        {activePage === "dashboard" && (
          <section className="bg-white border border-neutral-200 rounded-xl p-6 mb-8">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Aktivitas</p>
                <h2 className="text-xl font-bold text-neutral-900">Riwayat transaksi terbaru</h2>
              </div>
              <button onClick={() => setActivePage("transaksi")} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                Lihat semua
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th scope="col" className="py-3 pr-4 font-medium">Tanggal</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Sparepart</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Jenis</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingHistory ? (
                    <tr><td colSpan={4} className="py-6 text-center text-neutral-500">Memuat riwayat transaksi...</td></tr>
                  ) : stockHistory.length === 0 ? (
                    <tr><td colSpan={4} className="py-6 text-center text-neutral-500">Belum ada riwayat transaksi.</td></tr>
                  ) : (
                    stockHistory.slice(0, 5).map((t) => (
                      <tr key={t.transaction_id} className="border-b border-neutral-100">
                        <td className="py-3 pr-4 text-neutral-600">{new Date(t.created_at).toLocaleString("id-ID")}</td>
                        <td className="py-3 pr-4 font-medium text-neutral-900">{t.sparepart_name}</td>
                        <td className="py-3 pr-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${t.transaction_type === "masuk" ? "bg-green-50 text-green-700 border border-green-200" : "bg-orange-50 text-orange-700 border border-orange-200"}`}>
                            {t.transaction_type === "masuk" ? "Masuk" : "Keluar"}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-semibold">{t.quantity}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {/* MODAL TRANSAKSI STOK */}
        {showStockForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
            <div className="bg-white rounded-xl border border-neutral-200 p-6 w-full max-w-lg">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-bold text-neutral-900">Transaksi stok</h3>
                  <p className="text-sm text-neutral-500 mt-1">Catat barang masuk atau keluar.</p>
                </div>
                <button onClick={() => setShowStockForm(false)} className="text-neutral-400 hover:text-neutral-700 text-sm">Tutup</button>
              </div>
              <form onSubmit={handleStockTransaction} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Pilih sparepart</label>
                  <select required value={stockFormData.sparepart_id} onChange={(e) => setStockFormData({ ...stockFormData, sparepart_id: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500">
                    <option value="">Pilih sparepart</option>
                    {spareparts.map((part) => (
                      <option key={part.item_id} value={part.item_id}>{part.name} (Stok: {part.stock})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Jenis transaksi</label>
                  <select value={stockFormData.transaction_type} onChange={(e) => setStockFormData({ ...stockFormData, transaction_type: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500">
                    <option value="masuk">Stok masuk</option>
                    <option value="keluar">Stok keluar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Jumlah</label>
                  <input type="number" min="1" required value={stockFormData.quantity} onChange={(e) => setStockFormData({ ...stockFormData, quantity: Number(e.target.value) })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" placeholder="Masukkan jumlah" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Catatan</label>
                  <textarea value={stockFormData.note} onChange={(e) => setStockFormData({ ...stockFormData, note: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" placeholder="Contoh: Pembelian dari supplier" rows={3} />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowStockForm(false)} className="px-4 py-3 min-h-[44px] rounded-lg border border-neutral-300 hover:bg-neutral-50 text-sm font-medium">Batal</button>
                  <button type="submit" className="px-5 py-3 min-h-[44px] bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm">Simpan transaksi</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL EDIT */}
        {editPart && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
            <div className="bg-white rounded-xl border border-neutral-200 p-6 w-full max-w-lg">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-bold text-neutral-900">Edit sparepart</h3>
                  <p className="text-sm text-neutral-500 mt-1">Perbarui data sparepart yang dipilih.</p>
                </div>
                <button onClick={() => setEditPart(null)} className="text-neutral-400 hover:text-neutral-700 text-sm">Tutup</button>
              </div>
              <form onSubmit={handleEditSparepart} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Nama sparepart</label>
                  <input type="text" required value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Kategori</label>
                  <input type="text" required value={editFormData.category} onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-neutral-700">Stok</label>
                    <input type="number" min="0" required value={editFormData.stock} onChange={(e) => setEditFormData({ ...editFormData, stock: Number(e.target.value) })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-neutral-700">Harga</label>
                    <input type="number" min="0" required value={editFormData.price} onChange={(e) => setEditFormData({ ...editFormData, price: Number(e.target.value) })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Deskripsi</label>
                  <textarea value={editFormData.description} onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" rows={3} />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setEditPart(null)} className="px-4 py-3 min-h-[44px] rounded-lg border border-neutral-300 hover:bg-neutral-50 text-sm font-medium">Batal</button>
                  <button type="submit" className="px-5 py-3 min-h-[44px] bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm">Simpan perubahan</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL TAMBAH */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
            <div className="bg-white rounded-xl border border-neutral-200 p-6 w-full max-w-lg">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-bold text-neutral-900">Tambah sparepart</h3>
                  <p className="text-sm text-neutral-500 mt-1">Masukkan data sparepart baru.</p>
                </div>
                <button onClick={() => setShowForm(false)} className="text-neutral-400 hover:text-neutral-700 text-sm">Tutup</button>
              </div>
              <form onSubmit={handleAddSparepart} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Nama sparepart</label>
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" placeholder="Nama sparepart" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Kategori</label>
                  <input type="text" required value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" placeholder="Kategori sparepart" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-neutral-700">Stok</label>
                    <input type="number" required min="0" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-neutral-700">Harga</label>
                    <input type="number" required min="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" placeholder="Harga sparepart" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-neutral-700">Deskripsi</label>
                  <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" placeholder="Deskripsi sparepart" rows={3} />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="px-4 py-3 min-h-[44px] rounded-lg border border-neutral-300 hover:bg-neutral-50 text-sm font-medium">Batal</button>
                  <button type="submit" className="px-5 py-3 min-h-[44px] bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium text-sm">Simpan</button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* DATA SPAREPART */}
        {activePage === "sparepart" && (
          <section className="bg-white border border-neutral-200 rounded-xl p-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
              <div>
                <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Inventaris</p>
                <h2 className="text-2xl font-bold text-neutral-900">Data sparepart</h2>
                <p className="text-neutral-500 text-sm mt-1">Kelola daftar persediaan suku cadang.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => { setMessage(""); setShowStockForm(true); }} className="border border-neutral-300 hover:border-primary-600 hover:text-primary-600 text-neutral-800 px-5 py-3 rounded-lg font-medium text-sm">
                  Catat transaksi stok
                </button>
                <button onClick={() => { setMessage(""); setShowForm(true); }} className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 min-h-[44px] rounded-lg font-medium text-sm">
                  Tambah sparepart
                </button>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-neutral-700 mb-1" htmlFor="search-sparepart">Cari sparepart</label>
              <input id="search-sparepart" type="text" placeholder="Nama atau kode sparepart..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full md:w-96 border border-neutral-300 rounded-lg px-4 py-3 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-500" />
            </div>

            {error && <div className="bg-primary-50 border border-primary-200 text-primary-700 p-4 rounded-lg mb-4 text-sm">{error}</div>}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th scope="col" className="py-3 pr-4 font-medium">Kode</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Nama sparepart</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Kategori</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Stok</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Harga</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Status</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} className="py-8 text-center text-neutral-500">Memuat data sparepart...</td></tr>
                  ) : (
                    filteredParts.map((part) => {
                      const status = part.stock <= 10 ? "Stok menipis" : "Tersedia";
                      return (
                        <tr key={part.item_id} className="border-b border-neutral-100 hover:bg-neutral-50">
                          <td className="py-4 pr-4 font-medium text-neutral-900">SP{part.item_id.padStart(3, "0")}</td>
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <img src={productImage(part.name)} alt={part.name} className="w-10 h-10 rounded-lg object-cover border border-neutral-200 bg-neutral-100 flex-shrink-0" loading="lazy" onError={handleImgError} />
                              <span className="font-medium text-neutral-900">{part.name}</span>
                            </div>
                          </td>
                          <td className="py-4 pr-4 text-neutral-600">{part.category}</td>
                          <td className="py-4 pr-4 font-semibold">{part.stock}</td>
                          <td className="py-4 pr-4">{formatRupiah(part.price)}</td>
                          <td className="py-4 pr-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status === "Tersedia" ? "bg-green-50 text-green-700 border border-green-200" : "bg-orange-50 text-orange-700 border border-orange-200"}`}>
                              {status}
                            </span>
                          </td>
                          <td className="py-4 pr-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setEditPart(part);
                                  setEditFormData({ name: part.name, category: part.category, stock: part.stock, price: part.price, description: part.description || "" });
                                  setMessage("");
                                }}
                                className="px-3 py-2 min-h-[44px] rounded-lg border border-neutral-300 text-neutral-700 hover:border-primary-600 hover:text-primary-600 text-sm font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteSparepart(part.item_id)}
                                className="px-3 py-2 min-h-[44px] rounded-lg border border-neutral-300 text-neutral-700 hover:border-primary-600 hover:text-primary-600 text-sm font-medium"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                  {!loading && filteredParts.length === 0 && (
                    <tr><td colSpan={7} className="py-8 text-center text-neutral-500">Sparepart tidak ditemukan.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* HALAMAN TRANSAKSI */}
        {activePage === "transaksi" && (
          <section className="bg-white border border-neutral-200 rounded-xl p-6">
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
              <div>
                <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Stok</p>
                <h2 className="text-2xl font-bold text-neutral-900">Riwayat transaksi</h2>
                <p className="text-neutral-500 text-sm mt-1">Catatan aktivitas stok masuk dan stok keluar.</p>
              </div>
              <button onClick={() => { setMessage(""); setShowStockForm(true); }} className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 rounded-lg font-medium text-sm self-start">
                Catat transaksi stok
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-5">
              <div className="w-full md:flex-1">
                <label className="block text-sm font-medium text-neutral-700 mb-1" htmlFor="search-history">Cari transaksi</label>
                <input id="search-history" type="text" placeholder="Nama sparepart atau catatan..." value={searchHistory} onChange={(e) => { setSearchHistory(e.target.value); setCurrentHistoryPage(1); }} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500" />
              </div>
              <div className="w-full md:w-56">
                <label className="block text-sm font-medium text-neutral-700 mb-1" htmlFor="filter-history">Jenis transaksi</label>
                <select id="filter-history" value={filterTransaction} onChange={(e) => { setFilterTransaction(e.target.value); setCurrentHistoryPage(1); }} className="w-full border border-neutral-300 rounded-lg px-4 py-3 min-h-[44px] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 bg-white">
                  <option value="semua">Semua transaksi</option>
                  <option value="masuk">Stok masuk</option>
                  <option value="keluar">Stok keluar</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th scope="col" className="py-3 pr-4 font-medium">Tanggal</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Nama sparepart</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Jenis</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Jumlah</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Catatan</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingHistory ? (
                    <tr><td colSpan={5} className="py-8 text-center text-neutral-500">Memuat riwayat transaksi...</td></tr>
                  ) : filteredHistory.length > 0 ? (
                    paginatedHistory.map((transaction) => (
                      <tr key={transaction.transaction_id} className="border-b border-neutral-100 hover:bg-neutral-50">
                        <td className="py-4 pr-4 text-neutral-600">{new Date(transaction.created_at).toLocaleString("id-ID")}</td>
                        <td className="py-4 pr-4 font-medium text-neutral-900">{transaction.sparepart_name}</td>
                        <td className="py-4 pr-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${transaction.transaction_type === "masuk" ? "bg-green-50 text-green-700 border border-green-200" : "bg-orange-50 text-orange-700 border border-orange-200"}`}>
                            {transaction.transaction_type === "masuk" ? "Stok masuk" : "Stok keluar"}
                          </span>
                        </td>
                        <td className="py-4 pr-4 font-semibold">{transaction.quantity}</td>
                        <td className="py-4 pr-4 text-neutral-500">{transaction.note || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={5} className="py-8 text-center text-neutral-500">{stockHistory.length === 0 ? "Belum ada riwayat transaksi." : "Transaksi tidak ditemukan."}</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
              <p className="text-sm text-neutral-500">
                Menampilkan {filteredHistory.length > 0 ? startHistoryIndex + 1 : 0} - {Math.min(startHistoryIndex + itemsPerPage, filteredHistory.length)} dari {filteredHistory.length} transaksi
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentHistoryPage((prev) => Math.max(prev - 1, 1))} disabled={currentHistoryPage <= 1} className="px-4 py-2 min-h-[44px] rounded-lg border border-neutral-300 text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50">Sebelumnya</button>
                <span className="px-3 py-2 text-sm text-neutral-600">Halaman {totalHistoryPages === 0 ? 0 : currentHistoryPage} dari {totalHistoryPages}</span>
                <button onClick={() => setCurrentHistoryPage((prev) => Math.min(prev + 1, totalHistoryPages))} disabled={currentHistoryPage >= totalHistoryPages} className="px-4 py-2 min-h-[44px] rounded-lg border border-neutral-300 text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50">Berikutnya</button>
              </div>
            </div>
          </section>
        )}
        {/* HALAMAN LAPORAN */}
        {activePage === "laporan" && (
          <section className="bg-white border border-neutral-200 rounded-xl p-6">
            <div className="mb-6">
              <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Ringkasan</p>
              <h2 className="text-2xl font-bold text-neutral-900">Laporan inventaris</h2>
              <p className="text-neutral-500 text-sm mt-1">Ringkasan data persediaan sparepart.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <div className="border border-neutral-200 rounded-xl p-5">
                <p className="text-neutral-500 text-sm">Total sparepart</p>
                <p className="text-3xl font-bold mt-2 text-neutral-900">{totalSparepart}</p>
              </div>
              <div className="border border-neutral-200 rounded-xl p-5">
                <p className="text-neutral-500 text-sm">Total stok</p>
                <p className="text-3xl font-bold mt-2 text-neutral-900">{totalStok}</p>
              </div>
              <div className="border border-neutral-200 rounded-xl p-5">
                <p className="text-neutral-500 text-sm">Stok menipis</p>
                <p className="text-3xl font-bold mt-2 text-primary-600">{stokMenipis}</p>
              </div>
              <div className="border border-neutral-200 rounded-xl p-5">
                <p className="text-neutral-500 text-sm">Nilai inventaris</p>
                <p className="text-2xl font-bold mt-2 text-neutral-900">{formatRupiah(totalNilaiInventaris)}</p>
              </div>
            </div>
          </section>
        )}

        {/* HALAMAN PENGATURAN */}
        {activePage === "pengaturan" && (
          <section className="bg-white border border-neutral-200 rounded-xl p-6">
            <div className="mb-6">
              <p className="text-primary-600 text-xs font-semibold tracking-wider uppercase mb-1">Sistem</p>
              <h2 className="text-2xl font-bold text-neutral-900">Pengaturan</h2>
              <p className="text-neutral-500 text-sm mt-1">Informasi sistem SparepartKu.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="border border-neutral-200 rounded-xl p-5">
                <h3 className="font-semibold text-lg mb-4 text-neutral-900">Informasi aplikasi</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Nama aplikasi</span><span className="font-medium text-neutral-900">SparepartKu</span></div>
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Versi</span><span className="font-medium text-neutral-900">1.0</span></div>
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Frontend</span><span className="font-medium text-neutral-900">Next.js</span></div>
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Backend</span><span className="font-medium text-neutral-900">FastAPI</span></div>
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Database</span><span className="font-medium text-neutral-900">SQLite</span></div>
                </div>
              </div>
              <div className="border border-neutral-200 rounded-xl p-5">
                <h3 className="font-semibold text-lg mb-4 text-neutral-900">Informasi administrator</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Username</span><span className="font-medium text-neutral-900">{username}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Status</span><span className="text-green-700 font-medium">Aktif</span></div>
                  <div className="flex justify-between gap-4"><span className="text-neutral-500">Hak akses</span><span className="font-medium text-neutral-900">Administrator</span></div>
                </div>
              </div>
            </div>
            <div className="border border-neutral-200 rounded-xl p-5 mt-5">
              <h3 className="font-semibold text-lg mb-3 text-neutral-900">Konfigurasi API</h3>
              <p className="text-sm text-neutral-500 mb-2">Alamat API yang digunakan oleh aplikasi:</p>
              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 break-all text-sm font-mono text-neutral-800">{API_URL}</div>
            </div>
          </section>
        )}

        <footer className="border-t border-neutral-200 mt-10 pt-6 pb-2 text-sm text-neutral-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p>© 2026 SparepartKu. Sistem manajemen inventaris sparepart.</p>
          <p>API: {API_URL}</p>
        </footer>
      </main>
    </div>
  );
}

