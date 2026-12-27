const fs=require('node:fs'), p=require('node:path')
const mode=p.basename(__dirname), root=fs.realpathSync('.')
const files=new Map(), issues=[]
let skipped=0
function walk(dir){
 for(const f of fs.readdirSync(dir,{withFileTypes:true})){
  const a=p.join(dir,f.name), rel=p.relative(root,a)
  if(['scriptcheck','onboardscore'].includes(mode)&&!/^readme\.md$|^package\.json$/i.test(rel))continue
  if(f.isDirectory()&&!['node_modules','.git','dist','build','coverage','.venv','vendor','.next'].includes(f.name)) walk(a)
  else if(f.isFile() && (/\.(md|[cm]?[jt]sx?)$/i.test(f.name)||['.env.example','package.json'].includes(rel))){
   if(mode==='linksweep'&&!/\.md$/i.test(rel))continue
   if(mode==='envcheck'&&rel!=='.env.example'&&!/\.[cm]?[jt]sx?$/i.test(rel))continue
   if(fs.statSync(a).size>1000000){skipped++;continue}
   files.set(rel,fs.readFileSync(a,'utf8'))
  }
 }
}
walk(root)
const readme=[...files.keys()].find(x=>/^readme\.md$/i.test(x))
const doc=files.get(readme)||''
function add(file,line,message){issues.push({file,line,message})}
if(mode==='envcheck'){
 const keys=new Set(Array.from((files.get('.env.example')||'').matchAll(/^\s*(?:export\s+)?(\w+)\s*=/gm),m=>m[1]))
 for(const [file,s] of files)if(/\.[cm]?[jt]sx?$/i.test(file))s.split('\n').forEach((l,i)=>{
 for(const m of l.matchAll(/\b(?:process|import\.meta)\.env\.([A-Za-z_]\w*)/g))
 if(!keys.has(m[1])&&!['NODE_ENV','MODE','DEV','PROD','SSR','BASE_URL'].includes(m[1]))add(file,i+1,m[1]+' absent from .env.example')
 })
}
if(mode==='linksweep'){
 for(const [file,s] of files)if(/\.md$/i.test(file)){
 let fence=false
 s.split('\n').forEach((l,i)=>{
 if(/^\s*(```|~~~)/.test(l)){fence=!fence;return}
 if(fence)return
 for(const m of l.matchAll(/\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g)){
 let target=m[1].split(/[?#]/)[0]
 if(!target||/^(?:[a-z]+:|\/)/i.test(target))continue
 try{target=decodeURIComponent(target)}catch{add(file,i+1,'Malformed URL');continue}
 const rel=p.relative(root,p.resolve(p.dirname(file),target))
 if(rel.startsWith('..')||p.isAbsolute(rel))continue
 let a=root
 for(const part of rel.split(p.sep).filter(Boolean)){
 a=p.join(a,part)
 const stat=fs.lstatSync(a,{throwIfNoEntry:false})
 if(!stat){add(file,i+1,'Missing local target '+target);break}
 if(stat.isSymbolicLink())break
 }
 }
 })
 }
}
if(mode==='scriptcheck'){
 if(!readme||!files.has('package.json'))throw Error('Requires root README.md and package.json')
 const scripts=JSON.parse(files.get('package.json')).scripts||{}
 doc.split('\n').forEach((l,i)=>{
 for(const m of l.matchAll(/\b(?:npm|pnpm|yarn|bun)\s+run\s+([\w:@./-]+)/g))
 if(!Object.hasOwn(scripts,m[1]))add(readme,i+1,'No root script named '+m[1])
 })
}
if(mode==='onboardscore'){
 const checks={'Root README':!!doc.trim(),'Prerequisites':/prerequisites|requirements|node(?:\.js)?\s*(?:v|>=)?\s*\d/i.test(doc),'Install command':/\b(?:(?:npm|pnpm|bun|yarn) (?:install|ci|i)|pip install)\b/.test(doc),'Configuration guidance':/\.env|environment variable|no configuration/i.test(doc),'Run command':/\b(?:npm|pnpm|yarn|bun) (?:run \S+|start|dev)\b/.test(doc),'Verification':/localhost|expected output|\b(?:npm|pnpm|yarn|bun) (?:run )?test\b/i.test(doc)}
 for(const [key,ok] of Object.entries(checks))if(!ok)add(readme||'README.md',null,'No signal for '+key)
 console.log(JSON.stringify({score:6-issues.length,outOf:6,checks}))
}
console.log(JSON.stringify({mode,skippedLargeFiles:skipped,issues},null,2))
