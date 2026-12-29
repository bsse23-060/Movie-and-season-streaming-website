import test from 'node:test';import assert from 'node:assert/strict';import {filterCatalogue,parseSaved} from './model.mjs';
test('catalogue and search',()=>{assert.equal(filterCatalogue().length,9);assert.deepEqual(filterCatalogue('  LAST   mystery ').map(x=>x.id),['signal']);assert.equal(filterCatalogue('unknown').length,0);assert.equal(filterCatalogue('', 'Animation').length,2);});
test('saved items and malformed storage',()=>{const saved=parseSaved('["signal","signal","unknown"]');assert.equal(saved.size,1);assert.deepEqual(filterCatalogue('','All',true,saved).map(x=>x.id),['signal']);assert.equal(parseSaved('{broken').size,0);assert.equal(parseSaved('null').size,0);assert.equal(filterCatalogue('','Film',true,saved).length,0);});

import { readFileSync } from 'node:fs';
test('offline demonstration has no remote resources or playback surfaces',()=>{
 const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
 const html=read('./index.html');
 for (const directive of ["default-src 'self'","script-src 'self'","frame-src 'none'","media-src 'none'","object-src 'none'","connect-src 'none'"]) {
   assert.ok(html.includes(directive), 'Missing policy: '+directive);
 }
 assert.doesNotMatch(html, /<(?:iframe|video|audio|embed|object)\b/i);
 for(const match of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)){
   assert.match(match[1], /^\.\//, 'Resource must be relative');
   assert.doesNotThrow(()=>readFileSync(new URL(match[1]==='./'?'./index.html':match[1], import.meta.url)));
 }
 for(const name of ['./catalogue.mjs','./model.mjs','./catalogue.css']){
   const asset=read(name);
   assert.doesNotMatch(asset, /https?:\/\/|(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/i);
   if(name.endsWith('.css'))assert.doesNotMatch(asset,/url\s*\(/i);
 }
});

import { WATCHLIST_KEY, readWatchlist, toggleWatchlist } from './model.mjs';
test('watchlist changes use the latest cross-tab storage and preserve previous state',()=>{
 let raw='["signal"]';const storage={getItem:key=>{assert.equal(key,WATCHLIST_KEY);return raw;},setItem:(key,value)=>{assert.equal(key,WATCHLIST_KEY);raw=value;}};
 const stale=new Set();const result=toggleWatchlist('paper',stale,storage);
 assert.deepEqual([...result.saved],['signal','paper']);assert.equal(result.persistent,true);assert.equal(stale.size,0);
 assert.deepEqual([...toggleWatchlist('signal',result.saved,storage).saved],['paper']);
 assert.throws(()=>toggleWatchlist('unknown',new Set(),storage),RangeError);
});
test('blocked storage falls back without silently claiming persistence',()=>{
 const storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 const read=readWatchlist(storage,new Set(['signal']));
 assert.equal(read.persistent,false);assert.deepEqual([...read.saved],['signal']);
 const result=toggleWatchlist('paper',read.saved,storage,false);
 assert.equal(result.persistent,false);assert.deepEqual([...result.saved],['signal','paper']);
 assert.equal(read.saved.size,1);
});
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
test('the Pages exporter emits only the offline catalogue and supported routes',()=>{
 const result=spawnSync(process.execPath,[fileURLToPath(new URL("../scripts/build-pages.mjs",import.meta.url))],{encoding:"utf8"});assert.equal(result.status,0,result.stderr);
 const root=new URL('../dist/catalogue/',import.meta.url);
 const read=name=>readFileSync(new URL(name,root),'utf8');
 const expected=['.nojekyll','404.html','README.md','catalogue.css','catalogue.mjs','favicon.svg','index.html','model.mjs','search'];
 assert.deepEqual(readdirSync(root).sort(),expected.sort());
 assert.deepEqual(readdirSync(new URL('search/',root)),['index.html']);
 for(const [file,prefix] of [['index.html','./'],['search/index.html','../'],['404.html','/Movie-and-season-streaming-website/']]){
  assert.ok(read(file).includes('src="'+prefix+'catalogue.mjs"'));
  assert.doesNotMatch(read(file),/<(?:iframe|video|audio|embed|object)\b/i);
 }
 assert.match(read('README.md'),/https:\/\/bsse23-060\.github\.io\/Movie-and-season-streaming-website\//);
});
import {readView,writeView,SORTS} from './model.mjs';
test('punctuation and accents do not stop factual metadata searches; sorted lists are independent',()=>{
 assert.deepEqual(filterCatalogue('science-fiction, óRbit!').map(x=>x.id),['orbit']);
 assert.deepEqual(filterCatalogue('','Film',false,new Set(),SORTS[1]).map(x=>x.id),['northbound','after','loc-00694408','loc-00694433','loc-00694220']);
 assert.deepEqual(filterCatalogue('','All',false,new Set(),SORTS[2]).map(x=>x.id),['loc-00694408','after','northbound','orbit','paper','loc-00694220','signal','loc-00694433','tiny']);
 assert.equal(filterCatalogue()[0].id,'northbound');
});
test('view params round-trip bounded searches, valid filters, and preserve unrelated parameters',()=>{
 const base='https://example.test/search/?x=1#anchor';
 const u=writeView(base,{query:'  radio mystery  ',kind:'Series',sort:SORTS[2]});
 assert.deepEqual(readView(u),{query:'radio mystery',kind:'Series',sort:SORTS[2],collection:'All titles'});
 assert.equal(u.searchParams.get('x'),'1');assert.equal(u.hash,'#anchor');
 assert.deepEqual(readView('https://example.test/?kind=bad&sort=bad'),{query:'',kind:'All',sort:SORTS[0],collection:'All titles'});
 assert.equal(readView(base.split('#')[0]+'&q='+'x'.repeat(250)).query.length,200);
});

test('archival records, fictional collection, watchlist intersection and share links',()=>{
 const archive='Film archive', fiction='Fictional collection';
 const ids=(q,kind,savedOnly,saved,collection)=>filterCatalogue(q,kind,savedOnly,saved,SORTS[0],collection).map(x=>x.id);
 assert.deepEqual(ids('1906 san francisco','Film',false,new Set(),archive),['loc-00694408','loc-00694433']);
 assert.deepEqual(ids('western','Film',true,new Set(['loc-00694220','signal']),archive),['loc-00694220']);
 assert.deepEqual(ids('','Series',false,new Set(),archive),[]);
 assert.equal(ids('','All',false,new Set(),fiction).length,6);
 const u=writeView('https://example.test/?other=1',{query:'',kind:'All',sort:SORTS[0],collection:archive});
 assert.equal(readView(u).collection,archive); assert.equal(u.searchParams.get('other'),'1');
 u.searchParams.set('collection','future'); assert.equal(readView(u).collection,'All titles');
});
