#!/usr/bin/env node
// Indexability audit over dist/ (run by `npm test`). The sitemap must list exactly the pages that are
// indexable: every sitemap URL has a page, no noindex and a self-referencing canonical; every page
// without noindex is in the sitemap; hreflang pairs point at each other and share the same index state;
// internal page links end in "/" (no redirect hop) and resolve to a built page.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const D='dist', S='https://sapfde.com';
const walk=(d)=>readdirSync(d).flatMap(f=>{const p=join(d,f);return statSync(p).isDirectory()?(f==='pagefind'?[]:walk(p)):[p]});
const pages=walk(D).filter(f=>f.endsWith('.html')&&!f.endsWith('404.html'));
const locs=[...readFileSync(join(D,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const urlOf=(f)=>S+'/'+f.slice(D.length+1).replace(/index\.html$/,'');
const info={};
for(const f of pages){const h=readFileSync(f,'utf8');const u=urlOf(f);
 info[u]={noindex:/name="robots" content="[^"]*noindex/.test(h),canon:(h.match(/rel="canonical" href="([^"]+)"/)||[])[1],alts:[...h.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m=>[m[1],m[2]]),links:[...h.matchAll(/href="(\/[^"#?]*)/g)].map(m=>m[1])};}
const problems=[];
for(const l of locs){const i=info[l]; if(!i)problems.push('sitemap URL without page '+l); else{ if(i.noindex)problems.push('noindex in sitemap '+l); if(i.canon!==l)problems.push('canonical mismatch '+l+' -> '+i.canon);}}
for(const [u,i] of Object.entries(info)){ if(!i.noindex&&!locs.includes(u))problems.push('indexable but not in sitemap '+u);
 if(!i.noindex&&i.canon!==u)problems.push('canonical not self '+u+' '+i.canon);
 const en=i.alts.find(([l])=>l==='en')?.[1]; const xd=i.alts.filter(([l])=>l==='x-default');
 if(en && (xd.length!==1 || xd[0][1]!==en || !info[en])) problems.push('x-default must point to English equivalent '+u);
 if(!en && xd.length) problems.push('unexpected x-default without English equivalent '+u);
 for(const [l,h] of i.alts){ if(l==='x-default')continue; const o=info[h]; if(!o)problems.push('hreflang target missing '+u+' -> '+h); else if(!o.alts.some(([,hh])=>hh===u))problems.push('hreflang not reciprocal '+u+' -> '+h); if(o&&o.noindex!==i.noindex)problems.push('hreflang pair mixed index '+u+' <-> '+h);}
 for(const l of i.links){ if(l.startsWith('/_astro')||l.startsWith('/pagefind'))continue; const last=l.split('/').pop(); if(!l.endsWith('/')&&!last.includes('.'))problems.push('link without trailing slash '+u+' -> '+l); else if(l.endsWith('/')&&!existsSync(join(D,l,'index.html')))problems.push('broken link '+u+' -> '+l);}}

// Pages that must never be indexed, and feeds that are not pages.
for (const u of ['/search/', '/es/buscar/']) if (!info[S + u]?.noindex) problems.push('search page must be noindex ' + u);
if (locs.some((l) => l.endsWith('.xml'))) problems.push('a feed is listed in the sitemap');
const headers = readFileSync(join(D, '_headers'), 'utf8');
for (const f of ['/rss.xml', '/es/rss.xml']) if (!headers.includes(`${f}\n  X-Robots-Tag: noindex`)) problems.push('feed without X-Robots-Tag noindex ' + f);
const unique = [...new Set(problems)];
if (unique.length) { console.error(unique.join('\n')); process.exit(1); }
console.log(`Indexability: ${locs.length} URLs in the sitemap, ${Object.values(info).filter((i) => i.noindex).length} pages noindex. No problems found.`);
