import { test } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/lib/env.js';
import { sendNotification } from '../src/lib/cowork-notify.js';
test('tenant notification is generic, skips replay and tolerates SMTP failure', async () => {
 const old = {...env};
 try {
 Object.assign(env,{smtpHost:'smtp.example.invalid',smtpPort:587,smtpUser:'fixture',smtpPassword:'fixture',notificationFrom:'from@example.invalid',adminEmails:['admin@example.invalid']});
 let calls=0;
 const deliver: Parameters<typeof sendNotification>[1] = async (_config,from,to,subject,html) => {
 calls++; assert.equal(from,'from@example.invalid'); assert.equal(to,'admin@example.invalid');
 assert.match(subject,/New inquiry/); assert.match(html,/secure administration/);
 };
 assert.equal(await sendNotification(true,deliver),'skipped');
 assert.equal(await sendNotification(false,deliver),'sent');
 assert.equal(calls,1);
 assert.equal(await sendNotification(false,async()=>{throw new Error('fixture');}),'failed');
 env.smtpHost='';
 assert.equal(await sendNotification(false,deliver),'skipped');
 assert.equal(calls,1);
 } finally { Object.assign(env,old); }
});
