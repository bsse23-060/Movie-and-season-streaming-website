import { filterCatalogue, parseSaved, WATCHLIST_KEY, readWatchlist, toggleWatchlist, readView, writeView } from './model.mjs';
const get=id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch{}
let {saved,persistent}=readWatchlist(storage);
const initial=readView(location.href);
let kind=initial.kind,savedOnly=false;
get('query').value=initial.query;
get('sort').value=initial.sort;
get('collection').value=initial.collection;
get('filters').querySelectorAll('input').forEach(el=>el.checked=el.value===kind);
function element(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;}
function render(){
 const previousFocus=document.activeElement?.dataset?.id;
 const items=filterCatalogue(get('query').value,kind,savedOnly,saved,get('sort').value,get('collection').value);
 const address=writeView(location.href,{query:get('query').value,kind,sort:get('sort').value,collection:get('collection').value});
 if(address.href!==location.href)history.replaceState(null,'',address);
 get('count').textContent=String(saved.size);
 get('saved').setAttribute('aria-pressed',String(savedOnly));
 get('storage-note').textContent=persistent?'Watchlist saved in this browser.':'Watchlist is temporary because browser storage is unavailable.';
 get('status').textContent=items.length?items.length+' '+(items.length===1?'title':'titles'):savedOnly&&!saved.size?'Your watchlist is empty. Switch off Saved to browse titles.':'No matching titles. Clear the filters to start again.';
 get('results').replaceChildren();
 for(const x of items){
  const card=element('article',null,'card');
  const art=element('div',x.title.split(' ').filter(w=>w.length>2).slice(0,2).map(w=>w[0]).join(''),'art');art.setAttribute('aria-hidden','true');
  const body=element('div',null,'card-body');const h=element('h3',x.title);
  const action=element('button',saved.has(x.id)?'Saved - remove':'Save to watchlist');action.type='button';action.dataset.id=x.id;action.setAttribute('aria-pressed',String(saved.has(x.id)));action.setAttribute('aria-label','Watchlist: '+x.title);
  action.addEventListener('click',()=>{({saved,persistent}=toggleWatchlist(x.id,saved,storage,persistent));render();});
  body.append(element('p',x.record?'FILM ARCHIVE · LOC '+x.record:'FICTIONAL COLLECTION','collection-label'));
  body.append(h,element('p',x.kind+' / '+x.genre+' / '+x.year,'meta'),element('p',x.description,'description'),action);card.append(art,body);get('results').append(card);
 }
 if(previousFocus){const next=[...get('results').querySelectorAll('button')].find(b=>b.dataset.id===previousFocus);(next||get('saved')).focus();}
}
get('query').addEventListener('input',render);
get('collection').addEventListener('change',render);
get('sort').addEventListener('change',render);
get('filters').addEventListener('change',e=>{if(e.target.name==='kind'){kind=e.target.value;render();}});
get('saved').addEventListener('click',()=>{savedOnly=!savedOnly;render();});
get('reset').addEventListener('click',()=>{get('query').value='';kind='All';get('sort').selectedIndex=0;get('collection').selectedIndex=0;savedOnly=false;get('filters').querySelector('[value="All"]').checked=true;render();get('query').focus();});
window.addEventListener('storage',event=>{
 if(persistent&&event.storageArea===storage&&(event.key===WATCHLIST_KEY||event.key===null)){
  saved=parseSaved(event.newValue);render();
 }
});
render();