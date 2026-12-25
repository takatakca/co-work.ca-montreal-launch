import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { sendSmtp, reader } from '../src/lib/smtp.js';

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

import { createServer as createTlsServer, TLSSocket, createSecureContext } from 'node:tls';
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

test('STARTTLS upgrades before AUTH and accepts message', {timeout:60000}, async () => {
  const dir=mkdtempSync(join(tmpdir(),'cowork-starttls-'));
  const key=join(dir,'key.pem'),cert=join(dir,'cert.pem');
  const sockets=new Set<import('node:net').Socket>();
  const commands:string[]=[];
  let accepted=false;
  const server=createServer(raw=>{
    sockets.add(raw);raw.on('error',()=>{});
    raw.write('220 localhost fixture\r\n');
    let pending='';
    const plain=(chunk:Buffer)=>{
      pending+=chunk.toString();
      let i:number;
      while((i=pending.indexOf('\r\n'))>=0){
        const line=pending.slice(0,i);pending=pending.slice(i+2);
        commands.push('plain:'+line);
        if(line.startsWith('EHLO '))raw.write('250-localhost\r\n250 STARTTLS\r\n');
        else if(line==='STARTTLS'){
          raw.removeListener('data',plain);
          raw.write('220 ready\r\n',()=>{
            const secure=new TLSSocket(raw,{isServer:true,secureContext:createSecureContext({key:readFileSync(key),cert:readFileSync(cert)})});
            sockets.add(secure);secure.on('error',()=>{});
            let buf='',data=false;
            secure.on('data',chunk=>{
              buf+=chunk.toString();let j:number;
              while((j=buf.indexOf('\r\n'))>=0){
                const l=buf.slice(0,j);buf=buf.slice(j+2);
                if(data){if(l==='.') {data=false;accepted=true;secure.write('250 accepted\r\n');}continue;}
                commands.push('tls:'+l);
                if(l.startsWith('EHLO '))secure.write('250-localhost\r\n250 AUTH PLAIN\r\n');
                else if(l==='AUTH PLAIN '+Buffer.from('\0fixture\0fixture').toString('base64'))secure.write('235 authenticated\r\n');
                else if(l.startsWith('MAIL FROM:')||l.startsWith('RCPT TO:'))secure.write('250 ok\r\n');
                else if(l==='DATA'){data=true;secure.write('354 continue\r\n');}
                else if(l==='QUIT')secure.end('221 bye\r\n');
                else secure.write('550 rejected\r\n');
              }
            });
          });return;
        }else raw.write('550 rejected\r\n');
      }
    };raw.on('data',plain);
  });
  try{
    execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost'],{stdio:'ignore'});
    await new Promise<void>(resolve=>server.listen(0,resolve));
    const addr=server.address();assert.ok(addr&&typeof addr!=='string');
    const {spawn}=await import('node:child_process');
    const child=spawn(process.execPath,['--import','tsx','--input-type=module','-e',
      "import {sendSmtp} from './src/lib/smtp.ts'; await sendSmtp({host:'localhost',port:"+addr.port+",user:'fixture',password:'fixture',secure:false},'sender@example.invalid','recipient@example.invalid','Fixture','<p>fixture</p>');"],
      {env:{...process.env,NODE_EXTRA_CA_CERTS:cert},stdio:'ignore'});
    const code=await new Promise<number|null>((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});
    assert.equal(code,0);assert.equal(accepted,true);
    assert.deepEqual(commands.filter(c=>c.startsWith('plain:')),['plain:EHLO localhost','plain:STARTTLS']);
    assert.ok(commands.some(c=>c.startsWith('tls:AUTH PLAIN ')));
  }finally{for(const socket of sockets)socket.destroy();if(server.listening)await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(dir,{recursive:true,force:true});}
});

import { Socket } from 'node:net';

test('buffered final SMTP acceptance survives immediate close', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    socket.emit('data', Buffer.from('250 queued\r\n'));
    socket.emit('close', false);
    assert.equal(await replies.reply([250]), '250 queued');
    await assert.rejects(replies.reply([250]), /SMTP connection failed/);
  } finally { replies.detach(); socket.destroy(); }
});

test('connection close without complete final acceptance fails closed', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    socket.emit('data', Buffer.from('250-queued\r\n'));
    socket.emit('close', false);
    await assert.rejects(replies.reply([250]), /SMTP connection failed/);
  } finally { replies.detach(); socket.destroy(); }
});

test('multiline SMTP reply rejects inconsistent codes even when both are expected', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    socket.emit('data', Buffer.from('250-first\r\n251 final\r\n'));
    await assert.rejects(replies.reply([250, 251]), /SMTP inconsistent multiline response/);
  } finally { replies.detach(); socket.destroy(); }
});

test('multiline SMTP reply accepts consistent codes', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    socket.emit('data', Buffer.from('250-first\r\n250 final\r\n'));
    const response = await replies.reply([250, 251]);
    assert.match(response, /250 final/);
  } finally { replies.detach(); socket.destroy(); }
});

test('fragmented multiline SMTP replies reject mismatched final codes', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    const pending = replies.reply([250, 251]);
    socket.emit('data', Buffer.from('250-first\r'));
    socket.emit('data', Buffer.from('\n25'));
    socket.emit('data', Buffer.from('1 final\r\n'));
    await assert.rejects(pending, /SMTP inconsistent multiline response/);
  } finally { replies.detach(); socket.destroy(); }
});

test('SMTP reply code is scoped to one complete reply, not the connection', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    socket.emit('data', Buffer.from('250-first\r\n250 final\r\n251 next\r\n'));
    assert.equal(await replies.reply([250, 251]), '250-first\n250 final');
    assert.equal(await replies.reply([250, 251]), '251 next');
  } finally { replies.detach(); socket.destroy(); }
});

for (const [label, separator] of [['LF', '\n'], ['CR', '\r'], ['NUL', '\0']] as const) {
  test('rejects embedded ' + label + ' inside SMTP reply text', async () => {
    const socket = new Socket();
    const replies = reader(socket);
    try {
      socket.emit('data', Buffer.from('250 accepted' + separator + '550 refused\r\n'));
      await assert.rejects(replies.reply([250]), /SMTP rejected command/);
    } finally { replies.detach(); socket.destroy(); }
  });
}

test('accepts a CRLF terminator split across two buffers', async () => {
  const socket = new Socket();
  const replies = reader(socket);
  try {
    const pending = replies.reply([250]);
    socket.emit('data', Buffer.from('250 queued\r'));
    socket.emit('data', Buffer.from('\n'));
    assert.equal(await pending, '250 queued');
  } finally { replies.detach(); socket.destroy(); }
});
