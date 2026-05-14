/**
 * Loader konfigurasi dari .env
 */
require('dotenv').config();

function required(name, value) {
  if (!value || value.trim() === '') {
    throw new Error(`Variabel environment "${name}" wajib diisi di file .env`);
  }
  return value.trim();
}

function getPrivateKeys() {
  const raw = process.env.PRIVATE_KEYS || '';
  return raw
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
}

const config = {
  privateKeys: getPrivateKeys(),
  rpcUrl: process.env.RPC_URL || 'https://testnet-rpc.simplechain.com',
  chainId: process.env.CHAIN_ID ? Number(process.env.CHAIN_ID) : undefined,

  faucet: {
    apiUrl: process.env.FAUCET_API_URL || 'https://www.simplechain.com/api/faucet',
    captchaToken: process.env.FAUCET_CAPTCHA_TOKEN || '',
  },

  staking: {
    contract: process.env.STAKING_CONTRACT || '',
    validator: process.env.VALIDATOR_ADDRESS || '',
    amount: process.env.STAKE_AMOUNT || '1',
  },

  task: {
    apiUrl: process.env.TASK_API_URL || 'https://task.simplechain.com/api',
    authToken: process.env.TASK_AUTH_TOKEN || '',
  },

  delay: Number(process.env.DELAY_BETWEEN_WALLETS || 5000),
  debug: process.env.DEBUG === 'true',
};

config.required = required;

module.exports = config;
