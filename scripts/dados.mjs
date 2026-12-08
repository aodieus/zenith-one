// Zenith One — robô diário: junta dados públicos num só ficheiro (dados/hoje.json).
// Só dados públicos. Nada pessoal entra aqui.
import fs from 'node:fs';
const UA={'User-Agent':'Mozilla/5.0 (ZenithOne bot)','Accept':'application/json, text/plain, */*'};
const out={v:1,at:new Date().toISOString(),fontes:{},combustiveis:null,mercados:[],cambios:[],euribor:[],inflacao:null,dormidas:null,noticias:{}};
async function get(u,{json=true,ms=20000,headers={}}={}){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{headers:{...UA,...headers},signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);return json?await r.json():await r.text();}finally{clearTimeout(t);}}
async function job(name,fn){const t0=Date.now();try{await fn();out.fontes[name]={ok:true,ms:Date.now()-t0};}catch(e){out.fontes[name]={ok:false,erro:String(e&&e.message||e).slice(0,120)};console.error(name,e);}}
const num=s=>typeof s==='number'?s:parseFloat(String(s||'').replace(/[^\d,.-]/g,'').replace(',','.'));
const r3=v=>Math.round(v*1000)/1000;
const HIST='dados/historico.json';const hist=fs.existsSync(HIST)?JSON.parse(fs.readFileSync(HIST,'utf8')):{comb:{}};
const today=new Date().toISOString().slice(0,10);

// ---- combustíveis (DGEG) — distrito de Setúbal ----
await job('combustiveis',async()=>{const API='https://precoscombustiveis.dgeg.gov.pt/api/PrecoComb';
 const L=(await get(API+'/PesquisarPostos?idDistrito=15&qtdPorPagina=99999&pagina=1')).resultado||[];if(!L.length)throw new Error('lista vazia');
 const conc=(process.env.CONCELHO||'Setúbal').toLowerCase();
 const mine=L.filter(p=>String(p.Municipio||'').trim().toLowerCase()===conc);
 const FUEL={gasoleo:/gas[oó]leo simples/i,gasolina:/gasolina simples 95/i};
 const prices={gasoleo:[],gasolina:[]};
 // a lista pode já trazer preços; se não, pede posto a posto (só os do concelho)
 const take=(p,fuels)=>{(fuels||[]).forEach(f=>{for(const k in FUEL){if(FUEL[k].test(f.TipoCombustivel||'')&&num(f.Preco)>0)prices[k].push({nome:String(p.Nome||'').trim(),marca:String(p.Marca||'').trim(),local:String((p.Morada&&p.Morada.Localidade)||p.Localidade||'').trim(),preco:r3(num(f.Preco)),at:f.DataAtualizacao||''});}});};
 const sample=mine[0]||{};
 if(sample.Combustiveis)mine.forEach(p=>take(p,p.Combustiveis));
 else if(sample.Preco!==undefined){mine.forEach(p=>take(p,[{TipoCombustivel:p.Combustivel,Preco:p.Preco,DataAtualizacao:p.DataAtualizacao}]));}
 else{for(const p of mine.slice(0,60)){try{const d=(await get(API+'/GetDadosPosto?id='+p.Id)).resultado;if(d)take(Object.assign({},p,d),d.Combustiveis);}catch(e){}}}
 const res={concelho:process.env.CONCELHO||'Setúbal',postos:mine.length,fonte:'DGEG'};
 for(const k in prices){const P=prices[k].sort((a,b)=>a.preco-b.preco);if(!P.length)continue;const avg=r3(P.reduce((s,x)=>s+x.preco,0)/P.length);res[k]={media:avg,min:P[0].preco,max:P[P.length-1].preco,n:P.length,baratos:P.slice(0,3)};
  hist.comb[k]=hist.comb[k]||{};hist.comb[k][today]=avg;const ds=Object.keys(hist.comb[k]).sort();const w=ds.filter(x=>x<=new Date(Date.now()-6.5*864e5).toISOString().slice(0,10)).pop();if(w)res[k].semana=r3(avg-hist.comb[k][w]);
  // manter só 400 dias
  ds.slice(0,-400).forEach(x=>delete hist.comb[k][x]);}
 if(!res.gasoleo&&!res.gasolina)throw new Error('sem preços (postos: '+mine.length+')');out.combustiveis=res;});
// ---- previsão da próxima semana (precocombustiveis.pt) ----
await job('previsao',async()=>{const h=await get('https://precocombustiveis.pt/proxima-semana/',{json:false});const clean=s=>s.replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim();const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const R=/<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;let m;const f={};while((m=R.exec(h))){const t=norm(clean(m[1]));if(!t.includes('proxima semana'))continue;const txt=clean(m[2]);const v=txt.match(/([+\-−–]?)\s*(\d+(?:[.,]\d+)?)\s*(?:€|cent)/i);let val=v?parseFloat(v[2].replace(',','.')):0;if(/cent/i.test(v&&v[0]||''))val=val/100;const w=norm(txt);if(v&&['-','−','–'].includes(v[1]))val=-val;else if(v&&v[1]!=='+'&&/desc|diminu/.test(w)&&!/sub|aument/.test(w))val=-val;
  for(const k of ['gasoleo','gasolina'])if(t.includes(k)&&f[k]===undefined)f[k]={var:r3(val),txt:txt.slice(0,160)};}
 if(!Object.keys(f).length)throw new Error('sem previsão');out.previsao=f;});
// ---- mercados (Yahoo Finance) ----
const SYMS=[['PSI20.LS','PSI'],['^GSPC','S&P 500'],['^STOXX50E','Euro Stoxx 50'],['BZ=F','Brent'],['GC=F','Ouro'],['BTC-EUR','Bitcoin']];
await job('mercados',async()=>{for(const [s,n] of SYMS){try{const j=await get('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?range=5d&interval=1d');const r=j.chart.result[0];const c=r.indicators.quote[0].close.filter(x=>x!=null);const last=r.meta.regularMarketPrice||c[c.length-1],prev=r.meta.chartPreviousClose&&c.length<2?r.meta.chartPreviousClose:c[c.length-2];
  out.mercados.push({s,n,v:last,d:prev?Math.round((last-prev)/prev*10000)/100:null,moeda:r.meta.currency,at:new Date((r.meta.regularMarketTime||0)*1000).toISOString()});}catch(e){console.error('mk',s,e.message);}}
 if(!out.mercados.length)throw new Error('sem mercados');});
// ---- câmbios (BCE via Frankfurter) ----
await job('cambios',async()=>{const a=new Date(Date.now()-10*864e5).toISOString().slice(0,10);const j=await get('https://api.frankfurter.dev/v1/'+a+'..?from=EUR&to=USD,BRL,GBP,CHF');const ks=Object.keys(j.rates).sort(),x=j.rates[ks.at(-1)],y=j.rates[ks.at(-2)]||x;for(const c in x)out.cambios.push({c,v:x[c],d:Math.round((x[c]-y[c])/y[c]*10000)/100,at:ks.at(-1)});});
// ---- Euribor (BCE) ----
await job('euribor',async()=>{for(const [m,k] of [['3','EURIBOR3MD_'],['6','EURIBOR6MD_'],['12','EURIBOR1YD_']]){const j=await get('https://data-api.ecb.europa.eu/service/data/FM/M.U2.EUR.RT.MM.'+k+'.HSTA?lastNObservations=2&format=jsondata');const o=Object.values(j.dataSets[0].series)[0].observations,ix=Object.keys(o).sort((a,b)=>a-b),tm=j.structure.dimensions.observation[0].values;out.euribor.push({m,v:o[ix.at(-1)][0],d:Math.round((o[ix.at(-1)][0]-o[ix[0]][0])*1000)/1000,at:tm.at(-1).id});}});
// ---- inflação PT e dormidas (Eurostat) ----
await job('inflacao',async()=>{const B='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/';let best=null;
 // índice novo (COICOP 2018): taxa anual = índice do mês ÷ índice de há 12 meses
 try{const j=await get(B+'prc_hicp_minr?geo=PT&coicop18=TOTAL&lastTimePeriod=13&format=JSON&lang=EN');const idx=j.dimension.time.category.index,tm=Object.keys(idx).sort();const a=j.value[idx[tm.at(-1)]],b=j.value[idx[tm[0]]];console.log('hicp minr',tm[0],b,tm.at(-1),a);if(a&&b&&tm.length>=13)best={v:Math.round((a/b-1)*1000)/10,at:tm.at(-1),src:'prc_hicp_minr'};}catch(e){console.log('hicp minr falhou',e.message);}
 const C=['prc_hicp_manr?geo=PT&coicop=CP00'];
 for(const c of C){try{const j=await get(B+c+'&lastTimePeriod=1&format=JSON&lang=EN');const at=Object.keys(j.dimension.time.category.index)[0],v=Object.values(j.value)[0];console.log('hicp',c,at,v);if(v!=null&&typeof v==='number'&&(!best||at>best.at))best={v,at,src:c.split('?')[0]};}catch(e){console.log('hicp falhou',c,e.message);}}
 if(!best)throw new Error('sem inflação');out.inflacao=best;});
await job('dormidas',async()=>{const j=await get('https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/tour_occ_nim?geo=PT&unit=NR&c_resid=TOTAL&nace_r2=I551-I553&lastTimePeriod=13&format=JSON&lang=EN');const idx=j.dimension.time.category.index,tm=Object.keys(idx).sort();out.dormidas={v:j.value[idx[tm.at(-1)]],ano:j.value[idx[tm[0]]]||null,at:tm.at(-1)};});
// ---- notícias (RSS) ----
const FEEDS={portugal:['https://www.rtp.pt/noticias/rss/pais','https://observador.pt/feed/'],economia:['https://eco.sapo.pt/feed/','https://www.jornaldenegocios.pt/rss'],mundo:['https://www.rtp.pt/noticias/rss/mundo','https://feeds.bbci.co.uk/portuguese/rss.xml','https://observador.pt/seccao/internacional/feed/'],hotelaria:['https://www.ambitur.pt/feed/','https://www.publituris.pt/feed']};
const dec=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&#8217;|&rsquo;/g,'’').replace(/&#8220;|&#8221;/g,'"').replace(/&#8211;|&#8212;/g,'–').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/<[^>]+>/g,'').trim();
const seen=new Set();for(const [k,U] of Object.entries(FEEDS))await job('rss:'+k,async()=>{let last;for(const u of U){try{await one(k,u);return;}catch(e){last=e;console.log('rss falhou',k,u,e.message);}}throw last;});
async function one(k,u){const x=await get(u,{json:false});const it=[...x.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].slice(0,5).map(m=>({t:dec((m[0].match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]),url:dec((m[0].match(/<link[^>]*>([\s\S]*?)<\/link>/i)||[])[1]),txt:dec((m[0].match(/<description[^>]*>([\s\S]*?)<\/description>/i)||[])[1]).replace(/\s+/g,' ').slice(0,700),at:(()=>{const x=(m[0].match(/<pubDate>([\s\S]*?)<\/pubDate>/i)||[])[1];try{return x?new Date(x).toISOString():null;}catch(e){return null;}})()})).filter(i=>i.t);const src=dec((x.match(/<channel>[\s\S]*?<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]).slice(0,40);if(!it.length)throw new Error('sem itens');if(seen.has(it[0].t))throw new Error('repetido');seen.add(it[0].t);out.noticias[k]={src,url:u,itens:it};}
// ---- emprego (Net-Empregos RSS) — distrito de Setúbal ----
const LOC=/set[uú]bal|palmela|sesimbra|barreiro|almada|seixal|montijo|alcochete|moita|gr[aâ]ndola|alc[aá]cer|santiago do cac[eé]m|sines|tr[oó]ia|azeit[aã]o|pinhal novo|costa da caparica|comporta|melides/i;
await job('emprego',async()=>{const c=new AbortController();setTimeout(()=>c.abort(),30000);const r=await fetch('https://www.net-empregos.com/rss.asp',{headers:UA,signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);const buf=await r.arrayBuffer();const x=new TextDecoder('latin1').decode(buf);
 const items=[...x.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map(m=>{const g=t=>dec((m[0].match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)<\\/'+t+'>','i'))||[])[1]);return{t:g('title'),url:g('link'),desc:g('description').slice(0,400),cat:g('category'),at:g('pubDate')};});
 const L=items.filter(i=>LOC.test(i.t+' '+i.desc+' '+i.cat)).map(i=>{const loc=(i.t.match(LOC)||(i.t+' '+i.desc).match(LOC));return{t:i.t,url:i.url,txt:i.desc.slice(0,400),cat:i.cat,loc:loc?loc[0]:'',at:i.at?new Date(i.at).toISOString():null};});
 console.log('emprego itens',items.length,'distrito',L.length,JSON.stringify(items[0]).slice(0,400));if(!items.length)throw new Error('sem itens');out.emprego={fonte:'Net-Empregos',total:items.length,itens:L.slice(0,150)};});
// ---- avisos IPMA (distrito de Setúbal) ----
await job('ipma',async()=>{const j=await get('https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json');const L=j.filter(w=>w.idAreaAviso==='STB'&&w.awarenessLevelID&&w.awarenessLevelID!=='green').map(w=>({tipo:w.awarenessTypeName,nivel:w.awarenessLevelID,de:w.startTime,ate:w.endTime,txt:w.text||''}));out.ipma={area:'Setúbal',avisos:L};});
// ---- renda mediana (INE, €/m², últimos 12 meses) ----
await job('renda',async()=>{let j;for(let k=0;k<3&&!j;k++){try{j=await get('https://www.ine.pt/ine/json_indicador/pindica.jsp?op=2&varcd=0012598&lang=PT',{ms:45000});}catch(e){console.log('renda tentativa',k,e.message,e.cause&&e.cause.code);await new Promise(r=>setTimeout(r,3000));}}if(!j)throw new Error('INE sem resposta');const D=(j[0]||{}).Dados||{};const per=Object.keys(D).sort();const find=(p,re,len)=>(D[p]||[]).find(x=>re.test(x.geodsg||'')&&(!len||String(x.geocod||'').length===len));
 let res=null;for(const p of per.slice().reverse()){const m=(D[p]||[]).filter(x=>/^set[uú]bal$/i.test(String(x.geodsg||'').trim()));const pt=(D[p]||[]).find(x=>/^portugal$/i.test(String(x.geodsg||'').trim()));if(m.length){const mun=m.sort((a,b)=>String(b.geocod).length-String(a.geocod).length)[0];res={periodo:p,setubal:parseFloat(String(mun.valor).replace(',','.')),portugal:pt?parseFloat(String(pt.valor).replace(',','.')):null,geocod:mun.geocod};break;}}
 console.log('renda',JSON.stringify(res),per.slice(-2));if(!res)throw new Error('sem Setúbal');out.renda=res;});
// ---- eventos e notícias da Câmara de Setúbal ----
await job('eventos',async()=>{let x='';for(const u of ['https://www.mun-setubal.pt/eventos/feed/','https://www.mun-setubal.pt/category/agenda/feed/','https://www.mun-setubal.pt/agenda-cultural/feed/','https://www.mun-setubal.pt/feed/?post_type=tribe_events','https://www.mun-setubal.pt/feed/']){try{const t=await get(u,{json:false});const n=(t.match(/<item[\s>]/g)||[]).length;console.log('eventos',u,n);if(n){x+=t;}}catch(e){console.log('eventos falhou',u,e.message);}}if(!x)throw new Error('sem feed');const it=[...x.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map(m=>({t:dec((m[0].match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]),url:dec((m[0].match(/<link[^>]*>([\s\S]*?)<\/link>/i)||[])[1]),cat:[...m[0].matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)].map(c=>dec(c[1])).join(', '),at:dec((m[0].match(/<pubDate>([\s\S]*?)<\/pubDate>/i)||[])[1])}));
 const EV=/agenda|concerto|festival|festa|espet[aá]culo|feira|m[uú]sica|teatro|exposi[cç][aã]o|cinema|evento|mercado|natal|fado|dan[cç]a|karaoke/i;const L=it.filter(i=>EV.test(i.t+' '+i.cat));const seen=new Set();out.eventos={fonte:'Câmara Municipal de Setúbal',itens:L.filter(i=>!seen.has(i.t)&&seen.add(i.t)).slice(0,6).map(i=>({t:i.t,url:i.url,cat:i.cat,at:i.at?new Date(i.at).toISOString():null}))};});
// ---- histórico dos combustíveis (para o gráfico) ----
out.combHist={};for(const k of ['gasoleo','gasolina']){const H=(hist.comb||{})[k]||{};out.combHist[k]=Object.keys(H).sort().slice(-60).map(d=>[d,H[d]]);}
fs.mkdirSync('dados',{recursive:true});fs.writeFileSync('dados/hoje.json',JSON.stringify(out,null,1));fs.writeFileSync(HIST,JSON.stringify(hist));
console.log(JSON.stringify(out.fontes,null,1));
