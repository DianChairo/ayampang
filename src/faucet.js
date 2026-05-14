/**
 * faucet.js — Klaim $SRW dari faucet SimpleChain
 *
 * Catatan: endpoint API faucet bisa berbeda antar versi. Buka
 * DevTools -> Network saat klaim manual di
 * https://www.simplechain.com/developer/faucet
 * lalu sesuaikan FAUCET_API_URL dan body request di bawah.
 */
const axios = require('axios');
const config = require('./utils/config');
const logger = require('./utils/logger');
const { getWallets, shortAddr, sleep } = require('./utils/wallet');

async function claimFaucet(wallet) {
  const address = await wallet.getAddress();
  logger.step(`Faucet: meminta SRW untuk ${shortAddr(address)}`);

  try {
    const payload = {
      address,
      // Beberapa faucet butuh field tambahan, contoh:
      // captcha: config.faucet.captchaToken,
      // chain: 'simplechain-testnet',
    };

    if (config.faucet.captchaToken) {
      payload.captcha = config.faucet.captchaToken;
    }

    const headers = {
      'Content-Type': 'application/json',
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      Origin: 'https://www.simplechain.com',
      Referer: 'https://www.simplechain.com/developer/faucet',
    };

    logger.debug(`POST ${config.faucet.apiUrl} payload=${JSON.stringify(payload)}`);

    const res = await axios.post(config.faucet.apiUrl, payload, {
      headers,
      timeout: 30000,
      validateStatus: () => true,
    });

    if (res.status >= 200 && res.status < 300) {
      logger.success(`Faucet OK ${shortAddr(address)} -> ${JSON.stringify(res.data)}`);
      return true;
    }

    logger.warn(
      `Faucet gagal ${shortAddr(address)} status=${res.status} body=${JSON.stringify(res.data)}`,
    );
    return false;
  } catch (err) {
    logger.error(`Faucet error ${shortAddr(address)}: ${err.message}`);
    return false;
  }
}

async function main() {
  const wallets = getWallets();
  logger.info(`Mulai klaim faucet untuk ${wallets.length} wallet`);

  for (const w of wallets) {
    await claimFaucet(w);
    await sleep(config.delay);
  }

  logger.info('Selesai klaim faucet.');
}

if (require.main === module) {
  main().catch((e) => {
    logger.error(e.stack || e.message);
    process.exit(1);
  });
}

module.exports = { claimFaucet };
