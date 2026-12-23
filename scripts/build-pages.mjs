import {copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
const source=fileURLToPath(new URL("../demo/",import.meta.url));
const target=fileURLToPath(new URL("../dist/catalogue/",import.meta.url));
const files=["index.html","catalogue.css","catalogue.mjs","model.mjs","favicon.svg"];
const allowed=new Set([...files,"search","404.html",".nojekyll","README.md"]);
const base="/Movie-and-season-streaming-website/";
mkdirSync(target,{recursive:true});
for(const entry of readdirSync(target,{withFileTypes:true})){
 if(!allowed.has(entry.name)||entry.isSymbolicLink()||(entry.name==="search"?!entry.isDirectory():!entry.isFile()))throw new Error("Unexpected export entry: "+entry.name);
}
mkdirSync(join(target,"search"),{recursive:true});
for(const entry of readdirSync(join(target,"search"),{withFileTypes:true})){
 if(entry.name!=="index.html"||!entry.isFile()||entry.isSymbolicLink())throw new Error("Unexpected search export entry");
}
for(const file of files)copyFileSync(join(source,file),join(target,file));
const html=readFileSync(join(source,"index.html"),"utf8");
const routes=(prefix)=>html.replace(/\b(src|href)="\.\//g,(_, attr)=>attr+'="'+prefix);
writeFileSync(join(target,"search","index.html"),routes("../"));
writeFileSync(join(target,"404.html"),routes(base));
writeFileSync(join(target,".nojekyll"),"");
copyFileSync(fileURLToPath(new URL("../README.md",import.meta.url)),join(target,"README.md"));
console.log("Static catalogue export ready at dist/catalogue");