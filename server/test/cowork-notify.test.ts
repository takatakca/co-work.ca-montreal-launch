import { test } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/lib/env.js';
import { sendNotification } from '../src/lib/cowork-notify.js';
const A='aaaaaaaa-0000-4000-8000-000000000001';
const B='bbbbbbbb-0000-4000-8000-000000000002';
test('tenant notification is generic, scoped, skips replay and tolerates SMTP failure', async () => {
 const old = {...env};
 try {
 Object.assign(env,{coworkApiOnly:true,coworkTenantId:A,coworkSmtpTenantId:A,coworkSmtpRecipient:'cowork@example.invalid',smtpHost:'smtp.example.invalid',smtpPort:587,smtpUser:'fixture',smtpPassword:'fixture',notificationFrom:'from@example.invalid',adminEmails:['legacy@example.invalid']});
 let calls=0;
 const deliver: Parameters<typeof sendNotification>[2] = async (_config,from,to,subject,html) => {
 calls++; assert.equal(from,'from@example.invalid'); assert.equal(to,'cowork@example.invalid');
 assert.match(subject,/New inquiry/); assert.match(html,/secure administration/);
 };
 assert.equal(await sendNotification(A,true,deliver),'skipped');
 assert.equal(await sendNotification(B,false,deliver),'skipped');
 assert.equal(await sendNotification(A,false,deliver),'sent');
 assert.equal(calls,1);
 assert.equal(await sendNotification(A,false,async()=>{throw new Error('fixture');}),'failed');
 env.coworkSmtpTenantId=B;
 assert.equal(await sendNotification(A,false,deliver),'skipped');
 env.coworkSmtpTenantId=A;
 for(const recipient of ['', 'a@example.invalid,b@example.invalid', 'a@example.invalid\r\nBcc: x@example.invalid']) {
   env.coworkSmtpRecipient=recipient;
   assert.equal(await sendNotification(A,false,deliver),'skipped');
 }
 env.coworkSmtpRecipient='cowork@example.invalid';
 env.coworkApiOnly=false;
 assert.equal(await sendNotification(A,false,deliver),'skipped');
 env.coworkApiOnly=true;
 env.smtpHost='';
 assert.equal(await sendNotification(A,false,deliver),'skipped');
 assert.equal(calls,1);
 } finally { Object.assign(env,old); }
});
