import chalk from 'chalk';

const SEP = chalk.dim('─'.repeat(56));
const THIN = chalk.dim('─'.repeat(40));

function pretty(obj: unknown): string {
  return JSON.stringify(obj, null, 2);
}

export function logRequest(endpoint: string, body: Record<string, unknown>): void {
  console.log('');
  console.log(SEP);
  console.log(chalk.cyan.bold(`[REQ] ${endpoint}`));
  console.log(SEP);
  console.log(chalk.dim(pretty(body)));
  console.log(SEP);
}

export function logResponse(plaintext: unknown): void {
  console.log('');
  console.log(chalk.yellow.bold('Response:'));
  console.log(chalk.dim(pretty(plaintext)));
  console.log(THIN);
}

export function logInfo(msg: string): void {
  console.log(chalk.blue(`[*] ${msg}`));
}

export function logError(msg: string): void {
  console.log(chalk.red(`[X] ${msg}`));
}

export function logWarn(msg: string): void {
  console.log(chalk.yellow(`[!] ${msg}`));
}
