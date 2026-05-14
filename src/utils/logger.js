/**
 * Logger sederhana dengan timestamp & warna ANSI
 */
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

function ts() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function fmt(color, level, msg) {
  return `${colors.gray}[${ts()}]${colors.reset} ${color}[${level}]${colors.reset} ${msg}`;
}

const logger = {
  info: (m) => console.log(fmt(colors.cyan, 'INFO', m)),
  success: (m) => console.log(fmt(colors.green, 'OK  ', m)),
  warn: (m) => console.log(fmt(colors.yellow, 'WARN', m)),
  error: (m) => console.log(fmt(colors.red, 'ERR ', m)),
  debug: (m) => {
    if (process.env.DEBUG === 'true') {
      console.log(fmt(colors.magenta, 'DBUG', m));
    }
  },
  step: (m) => console.log(fmt(colors.blue, 'STEP', m)),
};

module.exports = logger;
