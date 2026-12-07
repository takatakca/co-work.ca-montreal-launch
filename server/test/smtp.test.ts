import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { sendSmtp } from '../src/lib/smtp.js';

test('rejects header injection before connecting', async () => {
  await assert.rejects(sendSmtp({host:'127.0.0.1',port:1,user:'fixture',password:'fixture',secure:false},'sender@example.invalid','recipient@example.invalid','Subject\r\nBcc: other@example.invalid','body'), /Invalid message/);
});

test('refuses plaintext authentication if STARTTLS unavailable', async () => {
  const commands: string[] = [];
  const server = createServer(socket => {
    socket.write('220 localhost fixture\r\n');
    socket.on('data', chunk => {
      commands.push(chunk.toString());
      socket.write('250-localhost\r\n250 AUTH PLAIN\r\n');
    });
  });
  await new Promise<void>(resolve => server.listen(0,'127.0.0.1',resolve));
  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    await assert.rejects(sendSmtp({host:'127.0.0.1',port:address.port,user:'fixture',password:'fixture',secure:false},'sender@example.invalid','recipient@example.invalid','Subject','body'), /SMTP TLS required/);
    assert.deepEqual(commands,['EHLO localhost\r\n']);
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); }
});
