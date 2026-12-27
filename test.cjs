const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'companions-'))
try{
fs.cpSync(path.join(__dirname,'demo'),dir,{recursive:true})
for(const fixed of [false,true]){
 if(fixed){
 fs.appendFileSync(path.join(dir,'.env.example'),'APP_URL=\n')
 fs.writeFileSync(path.join(dir,'guide.md'),'# Guide')
 fs.writeFileSync(path.join(dir,'README.md'),fs.readFileSync(path.join(dir,'README.md'),'utf8').replace('run dev','start')+'Configure .env and check expected output.\n')
 }
 for(const {name,source} of require('./.claude-plugin/marketplace.json').plugins){
 assert.equal(require(source+'/.claude-plugin/plugin.json').name,name)
 assert(fs.existsSync(path.join(__dirname,source,'skills/check/SKILL.md')))
 let data=require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,source,'check.cjs')],{cwd:dir,encoding:'utf8'})
 if(name==='onboardscore'){
 const [score,...rest]=data.split('\n')
 assert.equal(JSON.parse(score).score,fixed?6:4)
 data=rest.join('\n')
 }
 assert.equal(JSON.parse(data).issues.length,fixed?0:name==='onboardscore'?2:1)
 console.log('PASS',name,fixed?'fixed':'broken')
 }
}
}finally{fs.rmSync(dir,{recursive:true,force:true})}
