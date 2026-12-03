// Run after merge and seed with the API running.
import assert from 'node:assert/strict';

const base=process.env.BASE_URL || 'http://localhost:5000/api';
async function request(path,token) {
  const response=await fetch(base+path,{headers:token?{Authorization:`Bearer ${token}`}:{}});
  return {status:response.status,body:await response.json()};
}
const unauth=await request('/auth/me');
assert.equal(unauth.status,401);
assert.equal(unauth.body.code,'UNAUTHENTICATED');
const missing=await request('/bookings/ABCDEF/status?lastName=Wrong');
assert.equal(missing.status,404);
assert.equal(missing.body.code,'NOT_FOUND');
const invalid=await request('/flights/search?from=DEL&to=DEL&date=2026-01-01');
assert.equal(invalid.status,400);
assert.equal(invalid.body.code,'VALIDATION_ERROR');
console.log('Auth, public PNR and search error contracts passed.');
