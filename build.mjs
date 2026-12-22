import './src/city.ts'
import './src/chrome.ts'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync,cpSync,mkdirSync} from 'node:fs'
import './src/gigs.ts'
mkdirSync('dist',{recursive:true})
rmSync('dist/audio.js',{force:true})
for(const name of ['turf','horizon','diary','specs','living','perks2','district','careers','employment','social','threads','routines','catalog','goals','campaign','combat','rules','content','legacy','chrome','city','gigs','engine','save'])writeFileSync('dist/'+name+'.js',stripTypeScriptTypes(readFileSync('src/'+name+'.ts','utf8')).replace(/[ \t]+$/gm,'').replaceAll('.ts\'','.js\''))
cpSync('web','dist',{recursive:true})
// Give every module in a release the same cache key, including transitive imports.
import {createHash} from 'node:crypto'
import {readdirSync,rmSync,copyFileSync} from 'node:fs'
const files=readdirSync('dist').filter(n=>n.endsWith('.js')||n==='index.html'||n==='style.css').sort()
const hash=createHash('sha256')
for(const file of files)hash.update(readFileSync('dist/'+file))
const release=hash.digest('hex').slice(0,16)
// CDNs may ignore query strings. Relative imports stay inside one immutable folder.
// Keep root modules for old clients and the source-based test harness.
const folder='release-'+release
for(const name of readdirSync('dist')){
 if(/^release-[0-9a-f]{16}$/.test(name)&&name!==folder)rmSync('dist/'+name,{recursive:true})
}
mkdirSync('dist/'+folder,{recursive:true})
for(const file of files){
 const path='dist/'+file
 if(file==='index.html'){
  const html=readFileSync(path,'utf8').replace('./app.js','./'+folder+'/app.js').replace('href="style.css"','href="'+folder+'/style.css"')
  writeFileSync(path,html)
 }else if(file==='style.css'){
  writeFileSync('dist/'+folder+'/'+file,readFileSync(path,'utf8').replaceAll("url('","url('../"))
 }else if(file!=='boot.js')copyFileSync(path,'dist/'+folder+'/'+file)
}
