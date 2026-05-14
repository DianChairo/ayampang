/**
 * checkin.js — Daily check-in di task.simplechain.com
 *
 * Cara dapat token:
 *  1. Login manual di https://task.simplechain.com (connect wallet ChainBox)
 *  2. Buka DevTools (F12) -> tab Application
 *  3. Cari Authorization / Bearer token di LocalStorage atau Cookie
 *  4. Salin nilainya ke TASK_AUTH_TOKEN di .env
 *
 * Endpoint /checkin di bawah merupakan tebakan generik. Lihat DevTools -> Network
 * saat klik tombol "Check-in" untuk mendapatkan path & body yang benar.
 */
const axios = require('axios');
const config = require('./utils/config');
const logger = require('./utils/logger');
const { getWallets, shortAddr, sleep } = require('./utils/wallet');

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    Origin: 'https://task.simplechain.com',
    Referer: 'https://task.simplechain.com/',
    Authorization: token.startsWith('Bearer') ? token : `Bearer ${token}`,
  };
}

async function getProfile(token) {
  const url = `${config.task.apiUrl}/user/profile`;
  const res = await axios.get(url, {
    headers: authHeaders(token),
    timeout: 20000,
    validateStatus: () => true,
  });
  return res;
}

async function dailyCheckin(token, address) {
  const url = `${config.task.apiUrl}/task/checkin`;
  logger.step(`Check-in harian untuk ${shortAddr(address)}`);

  try {
    const res = await axios.post(
      url,
      { address },
      {
        headers: authHeaders(token),
        timeout: 20000,
        validateStatus: () => true,
      },
    );

    if (res.status >= 200 && res.status < 300) {
      logger.success(`Check-in OK ${shortAddr(address)} -> ${JSON.stringify(res.data)}`);
      return true;
    }

    // Banyak API mengembalikan 4xx kalau sudah check-in hari ini — anggap success lunak
    if (
      res.status === 400 ||
      res.status === 409 ||
      JSON.stringify(res.data).toLowerCase().includes('already')
    ) {
      logger.warn(`Sudah check-in hari ini (${res.status})`);
      return true;
    }

    logger.warn(`Check-in gagal status=${res.status} body=${JSON.stringify(res.data)}`);
    return false;
  } catch (err) {
    logger.error(`Check-in error ${shortAddr(address)}: ${err.message}`);
    return false;
  }
}

async function listTasks(token) {
  const url = `${config.task.apiUrl}/task/list`;
  const res = await axios.get(url, {
    headers: authHeaders(token),
    timeout: 20000,
    validateStatus: () => true,
  });
  if (res.status >= 200 && res.status < 300) {
    logger.info(`Daftar tugas: ${JSON.stringify(res.data)}`);
  } else {
    logger.debug(`Gagal ambil daftar tugas (${res.status})`);
  }
}

async function main() {
  if (!config.task.authToken) {
    logger.error('TASK_AUTH_TOKEN belum di-set di .env');
    process.exit(1);
  }

  const wallets = getWallets();
  logger.info(`Mulai check-in untuk ${wallets.length} wallet`);

  for (const w of wallets) {
    const address = await w.getAddress();
    await dailyCheckin(config.task.authToken, address);
    if (config.debug) {
      await listTasks(config.task.authToken);
    }
    await sleep(config.delay);
  }

  logger.info('Selesai check-in.');
}

if (require.main === module) {
  main().catch((e) => {
    logger.error(e.stack || e.message);
    process.exit(1);
  });
}

module.exports = { dailyCheckin, getProfile, listTasks };
