// "Is the online server really working?" in one command. Two pretend players
// connect over the network, one makes a room, the other joins it, one move is
// played, then both leave. Run it against the live server:
//   npm run smoke                              (wss://rosadots.mifarosa.com)
//   npm run smoke -- wss://other.example.com
import { ClientMsg, ServerMsg } from '../../protocol';

const STEP_TIMEOUT_MS = 10_000;

class Player {
  private seen: ServerMsg[] = [];
  private ws: WebSocket;
  constructor(url: string, readonly name: string) {
    this.ws = new WebSocket(url);
    this.ws.onmessage = (e) => this.seen.push(JSON.parse(String(e.data)) as ServerMsg);
  }
  connected() {
    return new Promise<void>((ok, fail) => {
      this.ws.onopen = () => ok();
      this.ws.onerror = () => fail(new Error(`${this.name} could not connect`));
    });
  }
  send(m: ClientMsg) {
    this.ws.send(JSON.stringify(m));
  }
  // Waits for the next message of this type that arrives after `from`.
  async next<T extends ServerMsg['t']>(t: T, from = 0): Promise<Extract<ServerMsg, { t: T }>> {
    const until = Date.now() + STEP_TIMEOUT_MS;
    while (Date.now() < until) {
      const found = this.seen.slice(from).find((m) => m.t === t || m.t === 'error');
      if (found?.t === 'error') throw new Error(`the server answered ${this.name} with an error: ${found.reason}`);
      if (found) return found as Extract<ServerMsg, { t: T }>;
      await new Promise((r) => setTimeout(r, 25));
    }
    throw new Error(`${this.name} waited ${STEP_TIMEOUT_MS / 1000}s for "${t}" and got nothing`);
  }
  mark() {
    return this.seen.length;
  }
  close() {
    this.ws.close();
  }
}

export async function runSmoke(url: string, say: (line: string) => void): Promise<void> {
  const started = Date.now();
  const a = new Player(url, 'player A');
  const b = new Player(url, 'player B');
  try {
    await Promise.all([a.connected(), b.connected()]);
    say(`✓ connected to ${url}`);

    a.send({ t: 'create', size: 4, turnSeconds: 0, color: 'pembe' });
    const room = await a.next('joined');
    say(`✓ room created: ${room.code}`);

    const markA = a.mark();
    b.send({ t: 'join', code: room.code, color: 'mavi' });
    await b.next('joined');
    const game = await a.next('game', markA);
    say(`✓ second player joined (A is seat ${game.seat}, game starts empty: ${game.moves.length === 0})`);

    const markB = b.mark();
    a.send({ t: 'move', move: { kind: 'h', r: 0, c: 0 } });
    const seen = await b.next('game', markB);
    if (seen.moves.length !== 1) throw new Error('the move did not reach the second player');
    say('✓ a move travelled from A to B');

    a.send({ t: 'leave' });
    b.send({ t: 'leave' });
    say(`✓ done in ${Date.now() - started} ms`);
  } finally {
    a.close();
    b.close();
  }
}

if (process.argv[1]?.endsWith('smoke.ts')) {
  const url = process.argv[2] ?? 'wss://rosadots.mifarosa.com';
  runSmoke(url, console.log)
    .then(() => process.exit(0))
    .catch((e: Error) => {
      console.error(`✗ ${e.message}`);
      console.error('Hints: DNS A record for the domain? ports 80/443 open? `journalctl -u rosadots-server -f` on the server.');
      process.exit(1);
    });
}
