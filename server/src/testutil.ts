// Starts the real server process on a free port, for the end-to-end tests.
import { spawn } from 'node:child_process';
import { createServer, AddressInfo } from 'node:net';

// Asks the operating system for a port nobody uses right now.
function freePort(): Promise<number> {
  return new Promise((ok) => {
    const probe = createServer();
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address() as AddressInfo;
      probe.close(() => ok(port));
    });
  });
}

export async function startServer() {
  const port = await freePort();
  const child = spawn(process.execPath, ['--import', 'tsx', 'src/index.ts'], {
    cwd: new URL('..', import.meta.url).pathname,
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  process.on('exit', () => child.kill()); // never leave a server behind, even when a test fails
  await new Promise<void>((ok, fail) => {
    child.stdout!.on('data', (d) => String(d).includes('listening') && ok());
    child.on('exit', (code) => fail(new Error(`the server exited early (code ${code})`)));
  });
  return { port, url: `ws://127.0.0.1:${port}`, stop: () => child.kill() };
}
