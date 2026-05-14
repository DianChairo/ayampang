# SimpleChain Testnet Bot 🐔

Bot Node.js untuk otomatisasi tugas testnet **SimpleChain** ($SRW) — bagian dari program *Community Airdrop 15%*.

> ⚠️ **DISCLAIMER**: Script ini untuk edukasi & otomatisasi tugas pribadi. Risiko kehilangan akses wallet 100% di tangan Anda. **JANGAN PERNAH** menggunakan private key wallet utama Anda. Buat wallet baru khusus testnet.

---

## ✨ Fitur

- 🔌 Connect wallet ChainBox via private key (RPC EVM)
- 💧 Auto klaim **faucet** $SRW
- 🔐 Auto **stake** ke validator pilihan (min 1 SRW)
- 📅 Auto **daily check-in** di `task.simplechain.com`
- 🔁 Mode loop 24 jam untuk check-in harian
- 👥 Support multi-wallet (pisah dengan koma di `.env`)

---

## 📋 Prasyarat

1. **Node.js** v18 atau lebih baru — cek dengan `node -v`
2. **ChainBox Wallet** sudah terpasang di Chrome
   👉 [Install ChainBox](https://chromewebstore.google.com/detail/chainbox/fafipkjpodjefcmagnidcibkhlgajann)
3. Sudah register di [task.simplechain.com](https://task.simplechain.com)
4. Private key dari wallet ChainBox (export dari menu wallet)

---

## 🚀 Instalasi

```bash
# Clone repo
git clone https://github.com/DianChairo/ayampang.git
cd ayampang

# Install dependencies
npm install

# Salin template config
cp .env.example .env

# Edit .env, isi PRIVATE_KEYS, RPC_URL, dll
nano .env
```

---

## ⚙️ Konfigurasi `.env`

| Variabel | Wajib | Keterangan |
|----------|-------|------------|
| `PRIVATE_KEYS` | ✅ | Private key wallet (boleh banyak, pisah koma) |
| `RPC_URL` | ✅ | RPC SimpleChain testnet |
| `CHAIN_ID` | ⬜ | Chain ID testnet (opsional, auto-detect) |
| `FAUCET_API_URL` | ✅ | Endpoint faucet (lihat DevTools saat klaim manual) |
| `FAUCET_CAPTCHA_TOKEN` | ⬜ | Token captcha bila diperlukan |
| `STAKING_CONTRACT` | ✅ | Alamat smart contract staking |
| `VALIDATOR_ADDRESS` | ✅ | Alamat validator tujuan delegate |
| `STAKE_AMOUNT` | ✅ | Jumlah SRW yang di-stake (default `1`) |
| `TASK_API_URL` | ✅ | Base URL API task.simplechain.com |
| `TASK_AUTH_TOKEN` | ✅ | Bearer token (ambil dari DevTools setelah login) |
| `DELAY_BETWEEN_WALLETS` | ⬜ | Jeda antar wallet (ms), default `5000` |
| `DEBUG` | ⬜ | `true` untuk log verbose |

### Cara ambil `TASK_AUTH_TOKEN`

1. Login ke [task.simplechain.com](https://task.simplechain.com) di Chrome
2. Buka **DevTools** (`F12`) → tab **Application**
3. Lihat **Local Storage** → `task.simplechain.com`
4. Cari key seperti `token` / `accessToken` / `auth`
5. Salin nilainya ke `TASK_AUTH_TOKEN` di `.env`

> Alternatif: tab **Network** → klik tombol check-in manual → lihat header `Authorization: Bearer ...` → copy.

### Cara ambil `FAUCET_API_URL` & body request

1. Buka [www.simplechain.com/developer/faucet](https://www.simplechain.com/developer/faucet)
2. **DevTools** → tab **Network** → klik **Request Faucet**
3. Lihat request POST yang muncul, salin URL-nya ke `FAUCET_API_URL`
4. Bila body berbeda dari `{ address }`, edit `src/faucet.js` bagian `payload`

---

## 🛠️ Cara Pakai

```bash
# Jalankan SEMUA tugas (faucet + stake + check-in)
npm run all

# Atau spesifik:
npm run faucet     # hanya klaim faucet
npm run stake      # hanya stake ke validator
npm run checkin    # hanya daily check-in

# Mode loop (auto check-in tiap 24 jam) — cocok di VPS / screen / pm2
node src/index.js --checkin --loop
```

### Contoh menjalankan dengan pm2

```bash
npm i -g pm2
pm2 start src/index.js --name ayampang -- --checkin --loop
pm2 save
pm2 logs ayampang
```

---

## 📂 Struktur Folder

```
ayampang/
├── src/
│   ├── index.js          # runner utama
│   ├── faucet.js         # klaim faucet
│   ├── stake.js          # delegate ke validator
│   ├── checkin.js        # daily check-in
│   └── utils/
│       ├── config.js     # loader .env
│       ├── logger.js     # logger berwarna
│       └── wallet.js     # provider & wallet helper
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 📝 Daftar Tugas Airdrop SimpleChain

- [x] Connect wallet ChainBox baru
- [ ] Connect akun social di profil (X, Discord, Telegram) — **harus manual**
- [x] Request faucet $SRW
- [x] Stake $SRW ke validator (min 1 SRW)
- [ ] Selesaikan social tasks — **harus manual**
- [x] Check-in harian
- 📌 SimpleChain raised **$15M** untuk RWA Layer 1, **15%** supply untuk komunitas

> ✅ = otomatisasi tersedia di bot ini
> ⬜ = perlu klik manual di browser (karena butuh OAuth / sign tweet, dsb)

---

## 🛡️ Tips Keamanan

- Selalu **buat wallet baru** khusus testnet, jangan pakai wallet utama
- Jangan commit file `.env` ke git (sudah masuk `.gitignore`)
- Simpan backup seed phrase di tempat aman & offline
- Periksa alamat `STAKING_CONTRACT` & `VALIDATOR_ADDRESS` dari sumber **resmi** SimpleChain
- Hati-hati phishing: domain resmi adalah `simplechain.com` & `task.simplechain.com`

---

## ❓ Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `insufficient funds for gas` | Klaim faucet dulu sebelum stake |
| `STAKING_CONTRACT belum di-set` | Isi alamat kontrak staking di `.env` |
| `401 Unauthorized` saat check-in | Token expired, ambil ulang dari DevTools |
| `delegate() gagal` | Bot otomatis fallback ke `stake()`, bila masih gagal cek ABI di explorer SimpleChain |
| Faucet error 403/429 | Tambahkan `FAUCET_CAPTCHA_TOKEN`, atau tunggu cooldown |

---

## 📜 Lisensi

MIT — bebas dipakai & dimodifikasi. Jangan lupa kasih ⭐ di repo bila bermanfaat 😄
