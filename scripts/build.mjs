import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const asset=(p,type,binary=false)=>({type,body:binary?fs.readFileSync(p).toString('base64'):read(p),binary});
const assets={'/':asset('apps/web/index.html','text/html; charset=utf-8'),'/style.css':asset('apps/web/style.css','text/css; charset=utf-8'),'/app.js':asset('apps/web/app.js','text/javascript; charset=utf-8'),'/catalog.png':asset('assets/products/catalog.png','image/png',true)};
let engine=read('services/api/engine.mjs').replace(/^import model[^\n]*\n/,'const model = '+read('ml/model.json')+';\n').replaceAll('export const ','const ').replaceAll('export function ','function ').replace('export {model};','');
let handler=read('services/api/handler.mjs').replace(/^import[^\n]*\n/,'').replace('export async function api','async function api');
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',engine+'\n'+handler+'\nconst assets='+JSON.stringify(assets)+';\n'+`export default {async fetch(req){const p=new URL(req.url).pathname;if(p.startsWith('/api/')||p==='/health')return api(req);const a=assets[p];if(!a)return new Response('Not found',{status:404});const body=a.binary?Uint8Array.from(atob(a.body),c=>c.charCodeAt(0)):a.body;return new Response(body,{headers:{'Content-Type':a.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':p==='/'?'no-cache':'public,max-age=3600','Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'"}})}};`);
console.log('Built worker:',fs.statSync('dist/server/index.js').size,'bytes');
