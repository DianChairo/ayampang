/**
 * index.js — Runner utama
 *
 * Mode pakai:
 *   node src/index.js            -> jalankan semua tugas (faucet + stake + check-in)
 *   node src/index.js --faucet   -> hanya faucet
 *   node src/index.js --stake    -> hanya staking
 *   node src/index.js --checkin  -> hanya check-in
 *   node src/index.js --loop     -> loop tiap 24 jam (cocok untuk daily check-in)
 */
const config = require('./utils/config');
const logger = require('./utils/logger');
const { getWallets, shortAddr, sleep } = require('./utils/wallet');
const { claimFaucet } = require('./faucet');
const { stake } = require('./stake');
const { dailyCheckin } = require('./checkin');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function parseArgs() {
  const args = process.argv.slice(2);
  return {
    faucet: args.includes('--faucet'),
    stake: args.includes('--stake'),
    checkin: args.includes('--checkin'),
    all: args.includes('--all') || args.length === 0,
    loop: args.includes('--loop'),
  };
}

async function runOnce(flags) {
  const wallets = getWallets();
  logger.info(`==== Mulai runner untuk ${wallets.length} wallet ====`);

  for (const w of wallets) {
    const address = await w.getAddress();
    logger.info(`--- Memproses wallet ${shortAddr(address)} ---`);

    if (flags.all || flags.faucet) {
      await claimFaucet(w);
      await sleep(config.delay);
    }

    if (flags.all || flags.stake) {
      await stake(w);
      await sleep(config.delay);
    }

    if ((flags.all || flags.checkin) && config.task.authToken) {
      await dailyCheckin(config.task.authToken, address);
      await sleep(config.delay);
    } else if (flags.all || flags.checkin) {
      logger.warn('TASK_AUTH_TOKEN kosong, lewati check-in');
    }
  }

  logger.info('==== Runner selesai ====');
}

async function main() {
  const flags = parseArgs();
  logger.info(`Konfigurasi: RPC=${config.rpcUrl} ChainId=${config.chainId || 'auto'}`);
  logger.info(`Flags: ${JSON.stringify(flags)}`);

  if (flags.loop) {
    // Loop tiap 24 jam
    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        await runOnce(flags);
      } catch (e) {
        logger.error(`Iterasi gagal: ${e.message}`);
      }
      logger.info(`Tidur ${ONE_DAY_MS / 1000}s sebelum iterasi berikutnya...`);
      await sleep(ONE_DAY_MS);
    }
  } else {
    await runOnce(flags);
  }
}

main().catch((e) => {
  logger.error(e.stack || e.message);
  process.exit(1);
});
