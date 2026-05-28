#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(scriptDir, '..');

const urls = {
  apiHealth: process.env.OP_API_HEALTH_URL ?? 'http://localhost:3333/health',
  webHealth: process.env.OP_WEB_HEALTH_URL ?? 'http://localhost:3000/dashboard',
  app: process.env.OP_APP_URL ?? 'http://localhost:3000/dashboard',
};

const noOpen = process.argv.includes('--no-open') || process.env.OP_NO_OPEN === 'true';
const runOnce = process.argv.includes('--once') || process.env.OP_RUN_ONCE === 'true';

const baseEnv = {
  ...process.env,
  API_URL: process.env.API_URL || 'http://localhost:3333',
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333',
  APP_URL: process.env.APP_URL || 'http://localhost:3000',
  MOCK_EXTERNAL_SERVICES: process.env.MOCK_EXTERNAL_SERVICES || 'true',
  DEV_USER_EMAIL: process.env.DEV_USER_EMAIL || 'admin@op.local',
};

const generateEnv = {
  ...baseEnv,
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://op:op@localhost:5432/op?schema=public',
  DIRECT_URL: process.env.DIRECT_URL || 'postgresql://op:op@localhost:5432/op?schema=public',
};

const apiEnv = {
  ...baseEnv,
  PORT: process.env.PORT || '3333',
};

const children = new Set();
let shuttingDown = false;
const useWindowsShell = process.platform === 'win32';

function platformCommand(name) {
  return process.platform === 'win32' ? `${name}.cmd` : name;
}

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function commandWorks(command, args) {
  return new Promise((resolveCommand) => {
    let child;
    try {
      child = spawn(command, args, {
        cwd: rootDir,
        shell: useWindowsShell,
        stdio: 'ignore',
        windowsHide: true,
      });
    } catch {
      resolveCommand(false);
      return;
    }

    child.on('error', () => resolveCommand(false));
    child.on('exit', (code) => resolveCommand(code === 0));
  });
}

async function resolvePackageRunner() {
  const pnpm = platformCommand('pnpm');
  if (await commandWorks(pnpm, ['--version'])) {
    return { command: pnpm, prefix: [] };
  }

  const corepack = platformCommand('corepack');
  if (await commandWorks(corepack, ['pnpm', '--version'])) {
    return { command: corepack, prefix: ['pnpm'] };
  }

  throw new Error(
    'pnpm nao foi encontrado. Instale com "corepack enable" ou "npm install -g pnpm".',
  );
}

function runnerArgs(runner, args) {
  return [...runner.prefix, ...args];
}

async function runStep(runner, label, args, env = baseEnv) {
  console.log(`\n> ${label}`);
  await new Promise((resolveStep, rejectStep) => {
    const child = spawn(runner.command, runnerArgs(runner, args), {
      cwd: rootDir,
      env,
      shell: useWindowsShell,
      stdio: 'inherit',
      windowsHide: false,
    });

    child.on('error', rejectStep);
    child.on('exit', (code) => {
      if (code === 0) {
        resolveStep();
        return;
      }

      rejectStep(new Error(`${label} falhou com codigo ${code}.`));
    });
  });
}

async function runStepWithRetry(runner, label, args, env = baseEnv, attempts = 2) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await runStep(runner, label, args, env);
      return;
    } catch (error) {
      if (attempt === attempts) {
        throw error;
      }

      console.log(`> ${label} falhou. Tentando novamente em 2s...`);
      await sleep(2000);
    }
  }
}

function writePrefixed(label, chunk, state) {
  state.buffer += chunk.toString();
  const lines = state.buffer.split(/\r?\n/);
  state.buffer = lines.pop() ?? '';

  for (const line of lines) {
    if (line.trim().length > 0) {
      console.log(`[${label}] ${line}`);
    }
  }
}

function startServer(runner, label, args, env) {
  console.log(`\n> Subindo ${label}`);
  const child = spawn(runner.command, runnerArgs(runner, args), {
    cwd: rootDir,
    env,
    shell: useWindowsShell,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: false,
  });

  const stdoutState = { buffer: '' };
  const stderrState = { buffer: '' };

  child.stdout.on('data', (chunk) => writePrefixed(label, chunk, stdoutState));
  child.stderr.on('data', (chunk) => writePrefixed(label, chunk, stderrState));

  child.on('error', (error) => {
    if (!shuttingDown) {
      console.error(`[${label}] ${error.message}`);
      void shutdown(1);
    }
  });

  child.on('exit', (code, signal) => {
    children.delete(child);
    if (!shuttingDown) {
      const reason = signal ? `sinal ${signal}` : `codigo ${code}`;
      console.error(`[${label}] processo encerrado com ${reason}.`);
      void shutdown(code ?? 1);
    }
  });

  children.add(child);
  return child;
}

async function isHttpReady(url) {
  try {
    const response = await fetch(url, { method: 'GET' });
    return response.status >= 200 && response.status < 500;
  } catch {
    return false;
  }
}

async function readJson(url) {
  try {
    const response = await fetch(url, { method: 'GET' });
    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

async function waitForHttp(label, url, timeoutMs = 120000) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    if (await isHttpReady(url)) {
      console.log(`> ${label} pronto em ${url}`);
      return;
    }
    await sleep(1000);
  }

  throw new Error(`${label} nao respondeu em ${Math.round(timeoutMs / 1000)}s.`);
}

function openBrowser(url) {
  let command;
  let args;

  if (process.platform === 'win32') {
    command = 'cmd';
    args = ['/c', 'start', '', url];
  } else if (process.platform === 'darwin') {
    command = 'open';
    args = [url];
  } else {
    command = 'xdg-open';
    args = [url];
  }

  const child = spawn(command, args, {
    cwd: rootDir,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });

  child.on('error', () => {
    console.log(`> Nao consegui abrir o navegador automaticamente. Acesse ${url}`);
  });
  child.unref();
}

function stopChild(child) {
  if (!child.pid || child.killed) {
    return;
  }

  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
      windowsHide: true,
    });
    return;
  }

  child.kill('SIGTERM');
}

async function shutdown(exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  if (children.size > 0) {
    console.log('\n> Encerrando servidores locais...');
    for (const child of children) {
      stopChild(child);
    }
    await sleep(600);
  }

  process.exit(exitCode);
}

process.on('SIGINT', () => void shutdown(0));
process.on('SIGTERM', () => void shutdown(0));

async function main() {
  console.log('OP Distribuidora - run local');
  console.log(`Projeto: ${rootDir}`);

  const runner = await resolvePackageRunner();

  if (!existsSync(resolve(rootDir, 'node_modules'))) {
    await runStep(runner, 'Instalando dependencias', ['install']);
  }

  const apiAlreadyReady = await isHttpReady(urls.apiHealth);
  const webAlreadyReady = await isHttpReady(urls.webHealth);

  if (apiAlreadyReady) {
    console.log(`> API ja esta respondendo em ${urls.apiHealth}`);
  } else {
    await runStepWithRetry(runner, 'Gerando Prisma Client', ['db:generate'], generateEnv);
  }

  if (!apiAlreadyReady || !webAlreadyReady) {
    await runStep(runner, 'Compilando pacotes compartilhados', ['libs:build']);
  }

  if (apiAlreadyReady || (await isHttpReady(urls.apiHealth))) {
    console.log(`> Usando API em ${urls.apiHealth}`);
  } else {
    startServer(runner, 'api', ['--filter', '@op/api', 'dev'], apiEnv);
  }

  await waitForHttp('API', urls.apiHealth);
  const apiHealth = await readJson(urls.apiHealth);
  const webEnv = {
    ...baseEnv,
    OP_USE_LOCAL_FALLBACKS:
      process.env.OP_USE_LOCAL_FALLBACKS ||
      (apiHealth?.database === 'not_configured' ? 'true' : 'false'),
  };

  if (webAlreadyReady || (await isHttpReady(urls.webHealth))) {
    console.log(`> Usando Web em ${urls.webHealth}`);
  } else {
    startServer(runner, 'web', ['--filter', '@op/web', 'dev'], webEnv);
  }

  await waitForHttp('Web', urls.webHealth);

  if (noOpen) {
    console.log(`\n> Ambiente local pronto em ${urls.app}`);
  } else {
    openBrowser(urls.app);
    console.log(`\n> Ambiente local aberto em ${urls.app}`);
  }

  if (runOnce) {
    await shutdown(0);
    return;
  }

  console.log('> Pressione Ctrl+C para encerrar API e Web.');

  await new Promise(() => {});
}

main().catch(async (error) => {
  console.error(`\nErro: ${error.message}`);
  await shutdown(1);
});
