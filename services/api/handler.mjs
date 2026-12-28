import {evaluate,review,products,policy,scenarios,model} from './engine.mjs';
export async function api(req){
 const url=new URL(req.url); const path=url.pathname;
 const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(req.method==='GET'){
  if(path==='/health'||path==='/api/v1/system')return reply({status:'ok',runtime:'server worker',mode:'isolated simulation',noPayments:true});
  if(path==='/api/v1/products')return reply(products);
  if(path==='/api/v1/policies')return reply(policy);
  if(path==='/api/v1/models')return reply(model);
  if(path==='/api/v1/scenarios')return reply(scenarios.map(([name,input,expected],i)=>({id:i,name,input,expected})));
 }
 if(req.method==='POST'){
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply({error:'JSON required'},415);
  const raw=await req.text(); if(raw.length>24000)return reply({error:'Payload too large'},413);
  let body;try{body=JSON.parse(raw)}catch{return reply({error:'Invalid JSON'},400)}
  if(!body||typeof body!=='object'||Array.isArray(body))return reply({error:'Object required'},400);
  try{
   if(path==='/api/v1/returns/evaluate')return reply(evaluate(body));
   if(path==='/api/v1/scenarios/run'){let s=scenarios[body.id];if(!s)return reply({error:'Scenario not found'},404);const result=evaluate(s[1]);return reply({name:s[0],expected:s[2],actual:result.status,result,pass:s[2]===result.status})}
   if(path==='/api/v1/reviews/simulate')return reply(review(body.record??{},body.action,body.note));
  }catch(e){return reply({error:e.message},400)}
 }
 return reply({error:'Not found'},404)
}
