// Run after branches are merged and the server is started: node src/scripts/smoke.js
const base=process.env.BASE_URL || 'http://localhost:5000/api';
async function get(path) {
  const response=await fetch(base+path);
  const body=await response.json();
  if(!response.ok) throw new Error(`${path}: ${JSON.stringify(body)}`);
  return body;
}
const health=await get('/health');
const airports=await get('/airports?q=del');
if(health.ok!==true || !airports.airports.some(a=>a.code==='DEL')) throw new Error('Health or airport check failed');
const date=new Date(Date.now()+3*86400000+330*60000).toISOString().slice(0,10);
const result=await get(`/flights/search?from=DEL&to=BLR&date=${date}&passengers=1&class=ECONOMY`);
if(!Array.isArray(result.flights) || !result.flights.length) throw new Error('Search returned no demo flights');
console.log('Smoke checks passed:',result.flights.length,'DEL to BLR flights');
