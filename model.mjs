export const catalogue = Object.freeze([
{id:'northbound', title:'Northbound', kind:'Film', genre:'Adventure', year:2026, description:'Two estranged siblings cross a remote mountain pass to deliver a mysterious package.'},
{id:'signal', title:'The Last Signal', kind:'Series', genre:'Mystery', year:2025, description:'A radio operator deciphers an unexplained transmission in a quiet coastal town.'},
{id:'paper', title:'Paper Moon Atlas', kind:'Animation', genre:'Fantasy', year:2026, description:'A young mapmaker discovers an island that changes its shape every night.'},
{id:'after', title:'After the Rain', kind:'Film', genre:'Drama', year:2024, description:'A retired gardener and a displaced musician rebuild a neglected community space.'},
{id:'orbit', title:'Orbit House', kind:'Series', genre:'Science fiction', year:2026, description:'Six residents share an unusual apartment above a futuristic city.'},
{id:'tiny', title:'Tiny Giants', kind:'Animation', genre:'Comedy', year:2025, description:'The inhabitants of a miniature workshop attempt a very large invention.'}
]);
export function filterCatalogue(query='',kind='All',savedOnly=false,saved=new Set()){
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return catalogue.filter(x=>(kind==='All'||x.kind===kind)&&(!savedOnly||saved.has(x.id))&&words.every(word=>[x.title,x.kind,x.genre,x.year,x.description].join(' ').toLowerCase().includes(word)));
}
export function parseSaved(value){try{let items=JSON.parse(value);return new Set(Array.isArray(items)?items.filter(id=>catalogue.some(x=>x.id===id)):[]);}catch{return new Set();}}

export const WATCHLIST_KEY='popaura-saved-v1';
export function readWatchlist(storage, fallback=new Set()){
 try{
  return {saved:parseSaved(storage.getItem(WATCHLIST_KEY)),persistent:true};
 }catch{return {saved:new Set(fallback),persistent:false};}
}
export function toggleWatchlist(id, previous, storage, persistent=true){
 if(!catalogue.some(x=>x.id===id))throw new RangeError('Unknown catalogue item');
 // Read the most recent storage value immediately before modifying it, so stale
 // tabs do not routinely replace changes made elsewhere.
 const current=persistent?readWatchlist(storage,previous):{saved:new Set(previous),persistent:false};
 if(current.saved.has(id))current.saved.delete(id);else current.saved.add(id);
 try{
  storage.setItem(WATCHLIST_KEY,JSON.stringify([...current.saved]));
  return {saved:current.saved,persistent:true};
 }catch{return {saved:current.saved,persistent:false};}
}