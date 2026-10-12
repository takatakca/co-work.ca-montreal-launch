#!/usr/bin/env node
/**
 * CO-WORK public cutover read-only acceptance.
 * NEVER changes DNS, hosting or customer data; does not assert full app readiness.
 * Node.js 22+, runs from GitHub Actions after a separately approved DNS change.
 */
import dns from 'node:dns/promises';

const apex='co-work.ca';
const expected=process.env.COWORK_EXPECTED_ORIGIN_A || '';
if(!/^(?:\d{1,3}\.){3}\d{1,3}$/.test(expected)) {
  throw Error('Set COWORK_EXPECTED_ORIGIN_A to the PREVIOUSLY VERIFIED Coolify public IPv4; do not guess.');
}
const failures=[];
function requireCheck(condition,message){if(!condition)failures.push(message);}
function sorted(x){return [...x].sort().join(', ');}
async function verifyDNS(){
  const [apexA,previewA,wwwCname,mx]=await Promise.all([
    dns.resolve4(apex),dns.resolve4('preview.'+apex),
    dns.resolveCname('www.'+apex).catch(e=>e.code==='ENODATA'?[]:Promise.reject(e)),
    dns.resolveMx(apex).catch(e=>e.code==='ENODATA'?[]:Promise.reject(e))
  ]);
  console.log('Public A @:',sorted(apexA),'preview:',sorted(previewA));
  requireCheck(apexA.includes(expected),'Apex A does not point at expected Coolify IPv4');
  requireCheck(previewA.includes(expected),'Preview no longer points at expected Coolify IPv4; inspect target');
  requireCheck(wwwCname.includes(apex),'www CNAME is not pointing to the apex; verify alternate intentional routing');
  const apexMx=mx.some(r=>r.exchange.replace(/\.$/,'').toLowerCase()===apex);
  requireCheck(!apexMx,'MX STILL POINTS AT APEX; changing web A silently changes delivery route');
  const nullMx=mx.length===1&&mx[0].priority===0&&mx[0].exchange==='.';
  console.log('Public MX:',JSON.stringify(mx),'null MX:',nullMx);
  // A domain deliberately using NO MAIL should generally publish null MX,
  // but do not rewrite MX automatically and do not assume no external mail.
  if(!nullMx)console.log('MAIL POLICY CHECK: operator must verify this MX remains intentionally independent from the website');
}
async function verifyHTTP(){
  const routes=['/','/fr/contact/','/healthz','/robots.txt','/sitemap.xml'];
  for(const host of [apex,'www.'+apex]){
    for(const route of routes){
      const url='https://'+host+route;
      try{
        const response=await fetch(url,{redirect:'follow',headers:{'User-Agent':'CO-WORK-ReadOnly-Production-Verification/1.0'},signal:AbortSignal.timeout(12000)});
        const final=new URL(response.url);
        requireCheck(response.ok,'HTTP status '+response.status+' for '+url);
        requireCheck([apex,'www.'+apex].includes(final.hostname),'Unexpected cross-domain redirect at '+url);
        if(route==='/'||route==='/fr/contact/'){
          const body=await response.text();
          requireCheck(/noindex/i.test(body),'Unverified launch currently indexable at '+url);
          requireCheck(route==='/' ? body.includes('Our platform is in preparation') : body.includes('Notre plateforme se prépare'),
            'Unexpected public content; release may be advertising unverified offices at '+url);
          requireCheck(!/C\$54|C\$408|"@type"\s*:\s*"CoworkingSpace"/i.test(body),'Unverified price/structured office claim at '+url);
        }
        console.log(url,'HTTP',response.status,'TLS valid');
      }catch(e){
        failures.push('HTTPS request failed for '+url+': '+(e instanceof Error?e.name:'network error'));
      }
    }
  }
}
try {await verifyDNS();await verifyHTTP();}catch(e){failures.push('Cutover preflight error: '+(e instanceof Error?e.message:'unknown'));}
if(failures.length){
  console.error('PUBLIC DNS / HTTPS CUTOVER VERIFICATION FAILED:');
  for(const item of failures)console.error('- '+item);
  process.exitCode=1;
}else{
  console.log('CO-WORK PUBLIC HOLDING-PAGE DNS/HTTPS VERIFICATION PASSED.');
  console.log('NOT A FULL OFFICE-PLATFORM GO-LIVE: real inventory, owner rights, API/DB, Auth and restoration still require approval.');
}
