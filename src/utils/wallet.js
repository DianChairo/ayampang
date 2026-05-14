/**
 * Helper untuk membuat instance ethers Wallet & Provider
 */
const { JsonRpcProvider, Wallet } = require('ethers');
const config = require('./config');

function getProvider() {
  return new JsonRpcProvider(config.rpcUrl, config.chainId);
}

function getWallets() {
  const provider = getProvider();
  if (!config.privateKeys.length) {
    throw new Error('PRIVATE_KEYS belum di-set di .env');
  }
  return config.privateKeys.map((pk) => new Wallet(pk, provider));
}

function shortAddr(addr) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

module.exports = { getProvider, getWallets, shortAddr, sleep };
