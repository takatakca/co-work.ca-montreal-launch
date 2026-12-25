import { connect as tcpConnect, type Socket } from 'node:net';
import { connect as tlsConnect, type TLSSocket } from 'node:tls';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';

type Config = { host: string; port: number; user: string; password: string; secure: boolean };
const mailbox = (s: string) => /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+$/.test(s);
const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');

export function reader(socket: Socket) {
  let pending = '', lines: string[] = [], wake: (() => void) | undefined, failed = false;
  const signal = () => { const fn = wake; wake = undefined; fn?.(); };
  const data = (chunk: Buffer) => {
    pending += chunk.toString('utf8');
    if (pending.length > 65536) { failed = true; socket.destroy(); signal(); return; }
    let i: number;
    while ((i = pending.indexOf('\r\n')) >= 0) {
      lines.push(pending.slice(0, i)); pending = pending.slice(i + 2);
      if (lines.length > 256) { failed = true; socket.destroy(); break; }
    }
    signal();
  };
  const fail = () => { failed = true; signal(); };
  socket.on('data', data); socket.on('error', fail); socket.on('close', fail);
  return {
    async reply(expected: number[]) {
      const result: string[] = [];
      let replyCode: string | undefined;
      for (;;) {
        while (!lines.length && !failed) await new Promise<void>(resolve => { wake = resolve; });
        if (!lines.length && failed) throw new Error('SMTP connection failed');
        const line = lines.shift()!;
        if (line.includes('\r') || line.includes('\n') || line.includes('\0') ||
            !/^\d{3}[ -]/.test(line) || !expected.includes(Number(line.slice(0, 3)))) throw new Error('SMTP rejected command');
        const code = line.slice(0, 3);
        if (replyCode !== undefined && code !== replyCode) throw new Error('SMTP inconsistent multiline response');
        replyCode = code;
        result.push(line);
        if (result.length > 100) throw new Error('SMTP response too long');
        if (line[3] === ' ') return result.join('\n');
      }
    },
    detach() { socket.removeListener('data', data); socket.removeListener('error', fail); socket.removeListener('close', fail); },
  };
}

export async function sendSmtp(config: Config, from: string, to: string, subject: string, html: string) {
  if (!mailbox(from) || !mailbox(to) || /[\r\n]/.test(subject) || subject.length > 200) throw new Error('Invalid message');
  const options = { host: config.host, port: config.port };
  const tlsOptions = { servername: config.host, rejectUnauthorized: true, minVersion: 'TLSv1.2' as const };
  let socket: Socket | TLSSocket = config.secure ? tlsConnect({ ...options, ...tlsOptions }) : tcpConnect(options);
  const timeout = (s: Socket) => s.setTimeout(15000, () => s.destroy(new Error('SMTP timeout')));
  timeout(socket);
  let read = reader(socket);
  const deadline = setTimeout(() => socket.destroy(new Error('SMTP deadline')), 45000);
  const cmd = async (line: string, codes: number[]) => { socket.write(line + '\r\n'); return read.reply(codes); };
  try {
    await once(socket, config.secure ? 'secureConnect' : 'connect');
    await read.reply([220]);
    let caps = await cmd('EHLO localhost', [250]);
    if (!config.secure) {
      if (!/^250[ -]STARTTLS\b/im.test(caps)) throw new Error('SMTP TLS required');
      await cmd('STARTTLS', [220]);
      read.detach();
      socket = tlsConnect({ socket, ...tlsOptions });
      timeout(socket); read = reader(socket);
      await once(socket, 'secureConnect');
      caps = await cmd('EHLO localhost', [250]);
    }
    if (!/^250[ -]AUTH[ =].*\bPLAIN\b/im.test(caps)) throw new Error('SMTP AUTH PLAIN required');
    await cmd('AUTH PLAIN ' + b64('\0' + config.user + '\0' + config.password), [235]);
    await cmd('MAIL FROM:<' + from + '>', [250]);
    await cmd('RCPT TO:<' + to + '>', [250, 251]);
    await cmd('DATA', [354]);
    const body = b64(html).match(/.{1,76}/g)?.join('\r\n') ?? '';
    const encodedSubject = Array.from(subject).reduce<string[]>((parts, char) => {
      const last = parts[parts.length - 1];
      if (last !== undefined && Buffer.byteLength(last + char) <= 36) parts[parts.length - 1] = last + char;
      else parts.push(char);
      return parts;
    }, []).map(part => '=?UTF-8?B?' + b64(part) + '?=').join('\r\n ');
    const message = ['From: ' + from, 'To: ' + to, 'Subject: ' + encodedSubject,
      'Date: ' + new Date().toUTCString(), 'Message-ID: <' + randomUUID() + '@' + from.split('@')[1] + '>',
      'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', body].join('\r\n');
    await cmd(message + '\r\n.', [250]);
    socket.end('QUIT\r\n');
  } finally { clearTimeout(deadline); socket.destroy(); }
}
