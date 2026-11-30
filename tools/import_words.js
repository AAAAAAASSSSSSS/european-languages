// Compiles data/words-input.txt -> data/worddata3.js (one line per entry; see the header of that file).
const fs=require("fs"),path=require("path"),vm=require("vm"),R=path.join(__dirname,"..");
const ctx={window:{}};ctx.window=ctx;vm.createContext(ctx);
for(const f of["worddata","worddata2"])vm.runInContext(fs.readFileSync(path.join(R,"data",f+".js"),"utf8"),ctx);
const out={},sp=s=>{const i=s.indexOf(":");return[s.slice(0,i).trim(),s.slice(i+1).trim()]};
const used=k=>{const u={};for(const S of[ctx.WORDDATA||{},ctx.WORDDATA2||{}])if(S[k])for(const[l,c]of Object.entries(S[k].clusters))u[l]=c;return u};
const L="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for(const raw of fs.readFileSync(path.join(R,"data","words-input.txt"),"utf8").split(/\r?\n/)){
 if(!raw.trim()||raw.trim()[0]==="#")continue;
 const[key,node,form,root,chain,bor,url,tip]=raw.split("|").map(x=>(x||"").trim());
 const d=out[key]=out[key]||{clusters:{},entries:[]},ex=used(key),[rl,rf]=sp(root);
 let letter=Object.keys(ex).find(l=>ex[l].lang===rl&&ex[l].form===rf)||Object.keys(d.clusters).find(l=>d.clusters[l].lang===rl&&d.clusters[l].form===rf);
 if(!letter){letter=[...L].find(l=>!ex[l]&&!d.clusters[l]);d.clusters[letter]={lang:rl,form:rf}}
 const ch=chain?chain.split(" > ").map(s=>{const b=s.endsWith("!");const[l,f]=sp(b?s.slice(0,-1):s);return b?[l,f,1]:[l,f]}):[];
 d.entries.push([node,form,letter,ch,+bor||0,[new URL(url).href,tip]]);
}
for(const d of Object.values(out))for(const l of Object.keys(d.clusters))if(!d.entries.some(e=>e[2]===l))delete d.clusters[l];
fs.writeFileSync(path.join(R,"data","worddata3.js"),"// WORDDATA3: generated from data/words-input.txt by tools/import_words.js. Do not edit by hand.\nwindow.WORDDATA3="+JSON.stringify(out,null,0).replace(/\},"/g,'},\n"')+";\n");
console.log("worddata3.js:",Object.keys(out).length,"words,",Object.values(out).reduce((a,d)=>a+d.entries.length,0),"entries");
