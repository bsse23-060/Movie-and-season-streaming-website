import test from 'node:test';import assert from 'node:assert/strict';import {filterCatalogue,parseSaved} from './model.mjs';
test('catalogue and search',()=>{assert.equal(filterCatalogue().length,6);assert.deepEqual(filterCatalogue('  LAST   mystery ').map(x=>x.id),['signal']);assert.equal(filterCatalogue('unknown').length,0);assert.equal(filterCatalogue('', 'Animation').length,2);});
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
   assert.doesNotMatch(asset, /https?:\/\/|(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(|url\s*\(/i);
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