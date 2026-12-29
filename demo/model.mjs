export const catalogue = Object.freeze([
{id:'northbound', title:'Northbound', kind:'Film', genre:'Adventure', year:2026, description:'Two estranged siblings cross a remote mountain pass to deliver a mysterious package.'},
{id:'signal', title:'The Last Signal', kind:'Series', genre:'Mystery', year:2025, description:'A radio operator deciphers an unexplained transmission in a quiet coastal town.'},
{id:'paper', title:'Paper Moon Atlas', kind:'Animation', genre:'Fantasy', year:2026, description:'A young mapmaker discovers an island that changes its shape every night.'},
{id:'after', title:'After the Rain', kind:'Film', genre:'Drama', year:2024, description:'A retired gardener and a displaced musician rebuild a neglected community space.'},
{id:'orbit', title:'Orbit House', kind:'Series', genre:'Science fiction', year:2026, description:'Six residents share an unusual apartment above a futuristic city.'},
{id:'tiny', title:'Tiny Giants', kind:'Animation', genre:'Comedy', year:2025, description:'The inhabitants of a miniature workshop attempt a very large invention.'},
{id:'loc-00694220',record:'00694220',title:'The Great Train Robbery',kind:'Film',genre:'Western',year:1903,description:'Edwin S. Porter follows a train robbery and its pursuit in this early American Western.'},
{id:'loc-00694408',record:'00694408',title:'A Trip Down Market Street Before the Fire',kind:'Film',genre:'Documentary',year:1906,description:'A cable-car camera moves through downtown San Francisco shortly before the April earthquake.'},
{id:'loc-00694433',record:'00694433',title:'The San Francisco Disaster',kind:'Film',genre:'Documentary',year:1906,description:'Panoramic views document damaged streets and a refugee camp after the San Francisco earthquake.'}
]);
export const SORTS=Object.freeze(['Catalogue order','Newest first','Title A–Z']);
export const KINDS=Object.freeze(['All','Film','Series','Animation']);
export const COLLECTIONS=Object.freeze(['All titles','Film archive','Fictional collection']);
const collectionOf=x=>x.record?COLLECTIONS[1]:COLLECTIONS[2];
const normalize=value=>String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function filterCatalogue(query='',kind='All',savedOnly=false,saved=new Set(),sort=SORTS[0],collection=COLLECTIONS[0]){
 const words=normalize(query).split(/\s+/).filter(Boolean);
 const items=catalogue.filter(x=>(collection===COLLECTIONS[0]||collectionOf(x)===collection)&&(kind==='All'||x.kind===kind)&&(!savedOnly||saved.has(x.id))&&words.every(word=>normalize([x.title,x.kind,x.genre,x.year,x.description].join(' ')).includes(word)));
 if(sort===SORTS[1])items.sort((a,b)=>b.year-a.year||a.title.localeCompare(b.title,'en'));
 if(sort===SORTS[2])items.sort((a,b)=>a.title.localeCompare(b.title,'en'));
 return items;
}
export function readView(href){
 const q=new URL(href).searchParams;
 return {collection:COLLECTIONS.includes(q.get('collection'))?q.get('collection'):COLLECTIONS[0],query:(q.get('q')||'').slice(0,200),kind:KINDS.includes(q.get('kind'))?q.get('kind'):'All',sort:SORTS.includes(q.get('sort'))?q.get('sort'):SORTS[0]};
}
export function writeView(href,{query,kind,sort,collection=COLLECTIONS[0]}){
 const u=new URL(href);
 for(const [key,value,fallback] of [['collection',collection,COLLECTIONS[0]],['q',query.trim().slice(0,200),''],['kind',kind,'All'],['sort',sort,SORTS[0]]]){
  if(value===fallback)u.searchParams.delete(key);else u.searchParams.set(key,value);
 }
 return u;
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