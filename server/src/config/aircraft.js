
export const CABINS = {
  BUSINESS: {first:1,last:3,columns:['A','B','C','D'],layout:'2-2'},
  ECONOMY: {first:4,last:20,columns:['A','B','C','D','E','F'],layout:'3-3'}
};

export function seatCabin(seatNo) {
  const match = /^(\d{1,2})([A-F])$/.exec(String(seatNo || '').toUpperCase());
  if (!match) return null;
  const row=Number(match[1]),column=match[2];
  if (`${row}${column}`!==String(seatNo).toUpperCase()) return null;
  return Object.entries(CABINS).find(([,c])=>row>=c.first && row<=c.last && c.columns.includes(column))?.[0] || null;
}