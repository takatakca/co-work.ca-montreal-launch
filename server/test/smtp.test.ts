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

import { createServer as createTlsServer } from 'node:tls';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('implicit TLS authenticates and accepts message with trusted fixture CA', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cowork-smtp-'));
  const key = join(dir,'key.pem'), cert = join(dir,'cert.pem');
  let server: ReturnType<typeof createTlsServer> | undefined;
  try {
    execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost'],{stdio:'ignore'});
    const commands: string[] = [];
    let accepted = false;
    server = createTlsServer({key:readFileSync(key),cert:readFileSync(cert)},socket=>{
      socket.write('220 localhost fixture\r\n');
      let pending='', data=false;
      socket.on('data',chunk=>{
        pending+=chunk.toString();
        let i:number;
        while((i=pending.indexOf('\r\n'))>=0){
          const line=pending.slice(0,i);pending=pending.slice(i+2);
          if(data){if(line==='.') {data=false;accepted=true;socket.write('250 accepted\r\n');}continue;}
          commands.push(line);
          if(line.startsWith('EHLO '))socket.write('250-localhost\r\n250 AUTH PLAIN\r\n');
          else if(line==='AUTH PLAIN '+Buffer.from('\0fixture\0fixture').toString('base64'))socket.write('235 authenticated\r\n');
          else if(line.startsWith('MAIL FROM:')||line.startsWith('RCPT TO:'))socket.write('250 ok\r\n');
          else if(line==='DATA'){data=true;socket.write('354 continue\r\n');}
          else if(line==='QUIT')socket.end('221 bye\r\n');
          else socket.write('550 rejected\r\n');
        }
      });
    });
    await new Promise<void>(resolve=>server!.listen(0,resolve));
    const addr=server.address();assert.ok(addr&&typeof addr!=='string');
    const {spawn}=await import('node:child_process');
    const child=spawn(process.execPath,['--import','tsx','--input-type=module','-e',
      "import {sendSmtp} from './src/lib/smtp.ts'; await sendSmtp({host:'localhost',port:"+addr.port+",user:'fixture',password:'fixture',secure:true},'sender@example.invalid','recipient@example.invalid','Fixture','<p>fixture</p>');"],
      {env:{...process.env,NODE_EXTRA_CA_CERTS:cert},stdio:'ignore'});
    const code=await new Promise<number|null>((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});
    assert.equal(code,0);assert.equal(accepted,true);assert.ok(commands.some(c=>c.startsWith('AUTH PLAIN ')));
  } finally {if(server)await new Promise<void>(resolve=>server!.close(()=>resolve()));rmSync(dir,{recursive:true,force:true});}
});
