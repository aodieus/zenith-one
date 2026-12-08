const UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36','Accept':'*/*'};
const U=[
'https://www.net-empregos.com/rssfeed.asp','https://www.net-empregos.com/rss.asp','https://www.net-empregos.com/rss/','https://www.net-empregos.com/rss.xml',
'https://www.expressoemprego.pt/rss','https://emprego.sapo.pt/rss',
'https://www.olx.pt/api/v1/offers/?offset=0&limit=5&query=hotel%20setubal',
'https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json',
'https://www.ine.pt/ine/json_indicador/pindica.jsp?op=2&varcd=0012598&lang=PT',
'https://www.mun-setubal.pt/feed/','https://www.mun-setubal.pt/agenda/feed/','https://setubalnarede.pt/feed/','https://www.setubalnarede.pt/feed/',
'https://www.seg-social.pt/calendario-de-pagamentos'];
for(const u of U){try{const r=await fetch(u,{headers:UA});const t=await r.text();console.log('PROBE',r.status,u,(r.headers.get('content-type')||'').slice(0,40),t.length,JSON.stringify(t.slice(0,300)));}catch(e){console.log('PROBE ERR',u,e.message);}}
