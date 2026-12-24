import {execFileSync} from 'node:child_process';
import {readFileSync, mkdirSync, writeFileSync, lstatSync, readdirSync, existsSync, rmSync} from 'node:fs';
import {dirname, extname} from 'node:path';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';

const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.ico':'image/x-icon'};
const paths=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const files=new Map();
const font='tt-hoves-pro-vf-trial.woff2';
const sharedFont='/assets/fonts/'+font;
const panelFont='/panel/assets/'+font;
const preview=process.argv[2]==='serve' && existsSync('../Panel/public/index.html');
if(!preview){
  const tree=execFileSync('git',['write-tree'],{encoding:'utf8'}).trim();
  assert.equal(execFileSync('git',['rev-parse',tree+':panel'],{encoding:'utf8'}).trim(),readFileSync('tools/panel-tree.txt','utf8').trim(),'Publish Panel from its own repository');
  execFileSync('git',['diff','--exit-code','--','panel']);
}
if(preview){
  for(const name of readdirSync('../Panel/public',{recursive:true})){
    const path=name.replaceAll('\\','/');
    if(!/^(index\.html|list\.js|styles\.css|assets\/[\w-]+\.(svg|woff2|webp|jpg|png))$/.test(path))continue;
    assert(lstatSync('../Panel/public/'+path).isFile());
    files.set('/panel/'+path,readFileSync('../Panel/public/'+path));
  }
}
for(const path of paths){
  if(preview&&path.startsWith('panel/'))continue;
  if(/^(?:\.github\/|tools\/|\.githooks\/|AGENTS\.md$|HANDOFF\.md$|\.gitattributes$|\.gitignore$)/.test(path)) continue;
  assert(path==='CNAME'||path==='.nojekyll'||(types[extname(path)]&&!/(^|\/)(\.|backend\/|docs\/|node_modules\/)/.test(path)),path);
  assert(lstatSync(path).isFile(),path);
  files.set('/'+path,readFileSync(path));
  if(path.endsWith('.js')) execFileSync(process.execPath,['--check',path]);
}
// Keep both repositories self-contained. Share the browser cache only for identical fonts.
const reuseFont=files.has(sharedFont)&&files.get(panelFont)?.equals(files.get(sharedFont));
function pageData(path,data){
  if(!reuseFont || (path!=='/panel/index.html' && path!=='/panel/styles.css'))return data;
  // Avoid cached CSS that still requests the old Panel font URL.
  return Buffer.from(data.toString().replaceAll('"assets/'+font+'"','"'+sharedFont+'"')
    .replace('href="styles.css?v=', 'href="styles.css?v=shared-'));
}
if(reuseFont){
  for(const path of ['/panel/index.html','/panel/styles.css']){
    const data=pageData(path,files.get(path));
    assert(data.includes(sharedFont),path);
    files.set(path,data);
  }
  files.delete(panelFont);
}
assert.equal(files.get('/CNAME').toString().trim(),'ezerski.design');
for(const p of ['/.nojekyll','/index.html','/panel/index.html','/desk/index.html']) assert(files.has(p),p);
assert.match(files.get('/desk/index.html').toString(),/url=\.\.\/panel\//i);
assert.match(files.get('/index.html').toString(),/href="\/panel\/"/);
function resolve(path){return path.endsWith('/')?path+'index.html':path}
for(const [path,data] of files){
  if(!/\.(html|css)$/.test(path)) continue;
  for(const [,link] of data.toString().matchAll(/(?:\b(?:src|href)=["']|url\(["']?)([^"')\s]+)/gi)){
    const u=new URL(link,'https://ezerski.design'+path);
    if(u.origin==='https://ezerski.design') assert(files.has(resolve(decodeURIComponent(u.pathname))),path+' -> '+link);
  }
}
console.log('Site checked',files.size,'files');
if(process.argv[2]==='build'){
  rmSync('_site',{recursive:true,force:true});
  mkdirSync('_site');
  for(const [path,data] of files){
    mkdirSync(dirname('_site'+path),{recursive:true});
    writeFileSync('_site'+path,data);
  }
}
if(process.argv[2]==='serve') createServer((req,res)=>{
  try{
    const path=resolve(decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    const source=preview&&path.startsWith('/panel/')?'../Panel/public/'+path.slice(7):'.'+path;
    if(files.has(path)) return res.writeHead(200,{'Content-Type':types[extname(path)]||'text/plain','Cache-Control':'no-store'}).end(pageData(path,readFileSync(source)));
  }catch{}
  res.writeHead(404).end();
}).listen(3001,'127.0.0.1',()=>console.log('http://127.0.0.1:3001/'));
