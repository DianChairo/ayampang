/**
 * stake.js — Delegate / stake $SRW ke validator
 *
 * Catatan: ABI di bawah ini adalah pola umum staking precompile/contract.
 * Sesuaikan nama fungsi & signature dengan kontrak resmi SimpleChain.
 * Ganti `STAKING_ABI` jika tim SimpleChain memberikan ABI berbeda.
 */
const { Contract, parseEther, formatEther } = require('ethers');
const config = require('./utils/config');
const logger = require('./utils/logger');
const { getWallets, shortAddr, sleep } = require('./utils/wallet');

// ABI generic staking — sesuaikan dengan kontrak SimpleChain bila berbeda
const STAKING_ABI = [
  'function delegate(address validator) public payable',
  'function stake(address validator, uint256 amount) public payable',
  'function balanceOf(address account) view returns (uint256)',
];

async function stake(wallet) {
  const address = await wallet.getAddress();
  logger.step(`Staking: ${shortAddr(address)} -> validator ${shortAddr(config.staking.validator)}`);

  if (!config.staking.contract || config.staking.contract === '0x0000000000000000000000000000000000000000') {
    logger.error('STAKING_CONTRACT belum di-set di .env');
    return false;
  }
  if (!config.staking.validator || config.staking.validator === '0x0000000000000000000000000000000000000000') {
    logger.error('VALIDATOR_ADDRESS belum di-set di .env');
    return false;
  }

  try {
    const balance = await wallet.provider.getBalance(address);
    logger.info(`Saldo ${shortAddr(address)}: ${formatEther(balance)} SRW`);

    const amountWei = parseEther(String(config.staking.amount));
    if (balance < amountWei) {
      logger.warn(`Saldo kurang dari ${config.staking.amount} SRW, lewati staking`);
      return false;
    }

    const contract = new Contract(config.staking.contract, STAKING_ABI, wallet);

    let tx;
    try {
      // Coba fungsi delegate(address) payable terlebih dahulu
      tx = await contract.delegate(config.staking.validator, { value: amountWei });
    } catch (e1) {
      logger.debug(`delegate() gagal: ${e1.message}, mencoba stake(address,uint256) ...`);
      tx = await contract.stake(config.staking.validator, amountWei, { value: amountWei });
    }

    logger.info(`Tx terkirim: ${tx.hash}`);
    const receipt = await tx.wait();
    logger.success(
      `Staking OK ${shortAddr(address)} block=${receipt.blockNumber} hash=${tx.hash}`,
    );
    return true;
  } catch (err) {
    logger.error(`Staking error ${shortAddr(address)}: ${err.shortMessage || err.message}`);
    return false;
  }
}

async function main() {
  const wallets = getWallets();
  logger.info(`Mulai staking untuk ${wallets.length} wallet`);

  for (const w of wallets) {
    await stake(w);
    await sleep(config.delay);
  }

  logger.info('Selesai staking.');
}

if (require.main === module) {
  main().catch((e) => {
    logger.error(e.stack || e.message);
    process.exit(1);
  });
}

module.exports = { stake };
