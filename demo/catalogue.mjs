import { filterCatalogue, parseSaved } from './model.mjs';
const get=id=>document.getElementById(id);
let saved;
try{saved=parseSaved(localStorage.getItem('popaura-saved-v1'));}catch{saved=new Set();}
let kind='All',savedOnly=false;
function element(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;}
function render(){
 const items=filterCatalogue(get('query').value,kind,savedOnly,saved);
 get('count').textContent=String(saved.size);
 get('saved').setAttribute('aria-pressed',String(savedOnly));
 get('status').textContent=items.length?items.length+' '+(items.length===1?'title':'titles'):'No matching titles. Try another search or format.';
 get('results').replaceChildren();
 for(const x of items){
  const card=element('article',null,'card');
  const art=element('div',x.title.split(' ').filter(w=>w.length>2).slice(0,2).map(w=>w[0]).join(''),'art');art.setAttribute('aria-hidden','true');
  const body=element('div',null,'card-body');const h=element('h3',x.title);
  const action=element('button',saved.has(x.id)?'Saved — remove':'Save to watchlist');action.type='button';action.dataset.id=x.id;action.setAttribute('aria-pressed',String(saved.has(x.id)));action.setAttribute('aria-label',(saved.has(x.id)?'Remove ':'Save ')+x.title);
  action.addEventListener('click',()=>{if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id);try{localStorage.setItem('popaura-saved-v1',JSON.stringify([...saved]));}catch{}render();const next=[...get('results').querySelectorAll('button')].find(b=>b.dataset.id===x.id);(next||get('saved')).focus();});
  body.append(h,element('p',x.kind+' / '+x.genre+' / '+x.year,'meta'),element('p',x.description,'description'),action);card.append(art,body);get('results').append(card);
 }
}
get('query').addEventListener('input',render);
get('filters').addEventListener('change',e=>{if(e.target.name==='kind'){kind=e.target.value;render();}});
get('saved').addEventListener('click',()=>{savedOnly=!savedOnly;render();});
render();
