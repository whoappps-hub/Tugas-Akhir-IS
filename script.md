# Script Presentasi UAS — SparepartKu

## 1. Pembukaan
"Assalamualaikum wr. wb. / Selamat pagi/siang, Bapak/Ibu dosen dan teman-teman. Pada kesempatan ini kami dari kelompok 2 akan mempresentasikan project UAS kami yang berjudul **SparepartKu**."

## 2. Latar Belakang & Tujuan
- Pengelolaan stok sparepart di bengkel/toko kecil sering masih manual (catat di buku), sehingga rawan salah hitung, stok menipis tidak terpantau, dan riwayat keluar-masuk barang sulit dilacak.
- **Tujuan:** membuat sistem manajemen inventaris sparepart yang memudahkan pencatatan data barang, pemantauan stok, dan pencatatan transaksi stok secara terpusat.

## 3. Gambaran Umum Aplikasi
"SparepartKu adalah aplikasi web untuk mengelola inventaris sparepart. Aplikasi ini punya dua bagian: **backend (API)** dan **frontend (tampilan web)** yang saling terhubung lewat REST API."

Fitur utama:
- Login administrator (autentikasi JWT).
- Dashboard ringkasan: total sparepart, total stok, stok menipis, transaksi hari ini, dan riwayat transaksi terbaru.
- CRUD data sparepart (tambah, lihat, ubah, hapus).
- Transaksi stok masuk dan stok keluar (stok otomatis bertambah/berkurang).
- Riwayat transaksi dengan pencarian, filter jenis (masuk/keluar), dan pagination.
- Laporan inventaris (total sparepart, total stok, stok menipis, total nilai inventaris).

## 4. Teknologi yang Digunakan
**Backend (`API - FAST-API/`):**
- Python + **FastAPI** (framework REST API).
- **SQLite** (`sparepartku.db`) sebagai database.
- **SQLAlchemy** sebagai ORM (penghubung kode Python ke database).
- **JWT (python-jose)** untuk autentikasi token login.
- **Passlib + bcrypt** untuk hash password.
- Uvicorn sebagai server ASGI.

**Frontend (`frontend/`):**
- **Next.js 16** (React 19) + TypeScript.
- Tailwind CSS untuk styling.
- Fetch API untuk komunikasi ke backend.

## 5. Arsitektur Sistem
"Arsitekturnya sederhana: frontend mengirim request HTTP ke API FastAPI, lalu FastAPI memproses dan membaca/menulis data ke database SQLite."

Alur:
1. User membuka web (Next.js) di browser.
2. Frontend memanggil endpoint API (mis. `GET /items`, `POST /login`).
3. Backend memvalidasi request (dan token JWT untuk endpoint yang dilindungi).
4. Backend akses database SQLite lewat SQLAlchemy, lalu mengembalikan response JSON.
5. Frontend menampilkan data ke pengguna.

## 6. Struktur Data (Database)
Dua tabel utama (di `models.py`):
- **`spareparts`**: `id`, `name`, `category`, `stock`, `price`, `description`.
- **`stock_transactions`**: `id`, `sparepart_id`, `transaction_type` (masuk/keluar), `quantity`, `note`, `created_at`.

Jadi data barang dan riwayat pergerakan stok dipisah: stok saat ini ada di `spareparts`, jejak perubahannya ada di `stock_transactions`.

## 7. Penjelasan API (Backend)
Endpoint utama (di `main.py`):

- `POST /login` — menerima username & password, verifikasi bcrypt, lalu mengembalikan **access token JWT**.
- `GET /me` — cek identitas user dari token (endpoint dilindungi JWT).
- `GET /items` — ambil semua sparepart.
- `GET /items/{item_id}` — ambil detail satu sparepart.
- `POST /items` — tambah sparepart baru.
- `PUT /items/{item_id}` — ubah data sparepart (**butuh JWT**).
- `DELETE /items/{item_id}` — hapus sparepart (**butuh JWT**).
- `POST /stock/in` — catat stok masuk, menambah `stock` dan menyimpan transaksi.
- `POST /stock/out` — catat stok keluar, memvalidasi stok cukup, mengurangi `stock`, dan menyimpan transaksi.
- `GET /stock/history` — ambil riwayat transaksi stok (terbaru dulu).

Catatan keamanan: password tidak disimpan polos, tapi dalam bentuk hash bcrypt. Token JWT dipakai sebagai bukti autentikasi saat akses endpoint yang dilindungi.

## 8. Penjelasan Frontend
Halaman utama (`frontend/app/page.tsx`) mengatur tampilan berbasis state (`activePage`):
- **Halaman Login**: form username/password, simpan token ke `sessionStorage`.
- **Beranda/Dashboard**: kartu statistik, kategori, daftar sparepart, dan 5 transaksi terbaru.
- **Data Sparepart**: tabel data + tombol tambah/edit/hapus + pencarian.
- **Transaksi**: riwayat transaksi dengan filter jenis, pencarian, dan pagination (10 data per halaman).
- **Laporan**: ringkasan total sparepart, total stok, stok menipis, nilai inventaris (`stok x harga`).
- **Pengaturan**: info aplikasi dan akun.

Komunikasi ke API memakai `fetch` ke `API_URL` (default `http://127.0.0.1:8000`, bisa diatur lewat `NEXT_PUBLIC_API_URL`).

## 9. Alur Demo (yang dipraktikkan saat presentasi)
1. **Login** — masuk sebagai admin (username: `kelompok2`), tunjukkan jika salah password ditolak.
2. **Dashboard** — tunjukkan ringkasan angka (total sparepart/stok/stok menipis).
3. **Tambah sparepart** — isi form, simpan, data muncul di tabel.
4. **Edit & hapus** — ubah satu data, lalu hapus (konfirmasi) untuk menunjukkan CRUD lengkap.
5. **Transaksi stok masuk** — pilih sparepart, tambah jumlah, tunjukkan stok bertambah.
6. **Transaksi stok keluar** — kurangi stok, tunjukkan validasi kalau stok tidak cukup.
7. **Riwayat transaksi** — tunjukkan filter masuk/keluar, pencarian, dan pagination.
8. **Laporan** — tunjukkan nilai inventaris terhitung otomatis.

## 10. Penutup
"Dengan SparepartKu, pencatatan sparepart dan pergerakan stok jadi lebih rapi dan mudah dipantau karena data tersimpan terpusat di database dan bisa diakses lewat satu aplikasi web. Ke depan, pengembangan bisa ditambah: manajemen multi-user/role, relasi foreign key transaksi ke sparepart, dan laporan export."

"Demikian presentasi dari kami. Terima kasih atas perhatiannya. Wassalamualaikum wr. wb."

---

## Catatan teknis (untuk tanya jawab)
- **Cara menjalankan backend:** install dependency (`pip install -r requirements.txt`) lalu `uvicorn main:app --reload` di folder `API - FAST-API`.
- **Cara menjalankan frontend:** `npm install` lalu `npm run dev` di folder `frontend`.
- **Akun demo:** username `kelompok2`, password `uas.is`.
- **Batasan yang diketahui:** autentikasi masih single-user (hardcoded), CORS masih mengizinkan origin lokal tertentu, dan endpoint tambah/list/stok belum semuanya diwajibkan JWT (bisa jadi perbaikan berikutnya).
