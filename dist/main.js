const $ = id=>document.getElementById(id)
$('menu').onclick=()=>{
 const open=$('nav').classList.toggle('open')
 $('menu').setAttribute('aria-expanded',open)
 $('menu').textContent=open?'× Close':'☰ Menu'
}
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pct = x=>+(100*x).toFixed(1)+'%'
const route=new URL(location.hash.slice(1)||'/',location.origin)
const param=route.searchParams
const path=route.pathname
window.addEventListener('hashchange',()=>location.reload())
const out = $('content')
const link = (url,label)=>`<a class="button" href="#${url}">${label}</a>`
const heading = (title,desc,buttons='')=>`<div class="heading row"><div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div><div class="end row">${buttons}</div></div>`
const table = (titles,rows)=>`<div class="table"><table><thead><tr>${titles.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((x,i)=>'<td data-label="'+titles[i]+'">'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const pages=[
 ['/','Overview','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
 ['/datasets','Datasets','M3 6q9-7 18 0v12q-9 7-18 0z M3 6q9 7 18 0 M3 12q9 7 18 0'],
 ['/import','Import file','M12 3v12 M7 8l5-5 5 5 M3 14v6h18v-6'],
 ['/evaluate','Evaluate','M6 4l14 8-14 8z'],
 ['/cases','Test cases','M3 6l2 2 4-5 M12 6h9 M3 16l2 2 4-5 M12 16h9'],
 ['/history','Run history','M3 10a9 9 0 1 1 1 7 M3 4v6h6 M12 7v6l4 2'],
 ['/compare','Compare runs','M4 5h6v14H4z M14 9h6v10h-6z'],
 ['/guide','How it works','M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3z M12 6v15']
]
let active=({'/editor':'/datasets','/results':'/history'})[path]||path
document.querySelector('nav').innerHTML=pages.map(([url,name,d],i)=>
 (['WORKSPACE','','','','ANALYSIS','','','HELP'][i]?'<label>'+['WORKSPACE','','','','ANALYSIS','','','HELP'][i]+'</label>':'')+
 `<a href="#${url}" class="${active===url?'active':''}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>${name}</a>`).join('')
const title=({'/editor':'Dataset editor','/results':'Run details'})[path]||pages.find(p=>p[0]===active)[1]
document.title=title+' · EvalForge AI'
$('crumb').textContent='Workspace  /  '+title
async function api(url,body){
 if(hosted)return webApi(url,body)
 const res=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
 const data=await res.json()
 if(!res.ok)throw Error(data.detail||'Request failed')
 return data
}
function download(data,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const date=ms=>new Date(ms).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
const runTable=rows=>table(['Dataset','Run','Questions','Hybrid recall','Started',''],rows.map(x=>[
 `<a href="#/results?id=${x.id}">${esc(x.name)}</a>`,'#'+x.id,x.n,pct(x.score)+' @'+x.k,date(x.created),`<a href="#/results?id=${x.id}">View</a>`]))
const metrics=[['recall','Recall'],['mrr','MRR'],['f1','Answer F1'],['exact','Exact match']]
function delta(d){
 return `<em class="${d<0?'warn':d===0?'gray':''}">${d>0?'+':''}${+(100*d).toFixed(1)} pp</em>`
}
function dashboard(r,history,id){
 const {suite:s,runs:[a,b]}=r,n=s.cases.length,k=s.k
 const found=b.rows.filter(x=>x.rank).length
 const chart=metrics.map(([key,label])=>`<div class="group">${[a,b].map((v,i)=>`<div class="${i?'':'blue'}" title="${i?'Hybrid':'BM25'} ${pct(v[key])}" style="height:${pct(v[key])}"></div>`).join('')}<small>${label}</small></div>`).join('')
 const cards=metrics.slice(0,3).map(([key,label])=>`<article><p>Hybrid ${label}${key==='f1'?'':'@'+k}</p><strong>${pct(b[key])}</strong>${delta(b[key]-a[key])} <small>vs BM25 · ${pct(a[key])}</small></article>`).join('')
 const info=`Run #${id} · ${s.name} · ${n} questions · Top ${k}`
 out.innerHTML=heading(path==='/'?'Evaluation overview':'Run #'+id,info,`<button id="export">Export JSON</button>`+link('/evaluate?run='+id,'Run again'))+
 `<div class="cards">${cards}</div><div class="split"><section><div class="row"><h2>Pipeline performance</h2><small class="end"><i class="key blue"></i>BM25 &nbsp; <i class="key"></i>Hybrid</small></div>
 <div class="chart">${[0,25,50,75,100].map(x=>`<small class="axis" style="bottom:${x}%">${x}%</small>`).join('')}${chart}</div></section>
 <section><h2>Retrieval coverage</h2><p>Expected passage in hybrid top ${k}</p>
 <div class="ring" style="background:conic-gradient(var(--green) ${pct(b.recall)},#f3ce9f 0)"><div>${found} / ${n}<small>Found</small></div></div>
 <div class="row" style="justify-content:center"><a href="#/cases?id=${id}">All cases</a> · <a href="#/cases?id=${id}&miss=1">${n-found} missed</a></div></section></div>`+
 (path==='/'?`<section><div class="row"><h2>Recent runs</h2><a class="end" href="#/history">View history</a></div>${runTable(history.slice(0,4))}</section>`:
 `<section><h2>Run configuration</h2><p>${s.weight??60}% ${esc(s.embedding||'character TF-IDF')} · ${100-(s.weight??60)}% BM25 · ${date(r.created)}</p>
 ${table(['Pipeline','Answer method','Mean answer time','Exact match'],r.runs.map((x,i)=>[i?'Hybrid':'BM25',esc(x.model),x.ms.toFixed(3)+' ms',pct(x.exact)]))}</section>`)+
 `<p>${s.model?'Model answers':'Offline sentence extraction'} · Scores measure retrieval and wording overlap. <a href="#/guide">Read the metrics guide</a></p>`
 const recommendation=found<n?'Review the '+(n-found)+' missed source'+(n-found===1?'':'s')+' before changing the model. Try a higher K or rewrite the query using a synonym.':b.mrr<1?'All sources were found. Check the lower-ranked passages and tune the search weight.':'Every source ranked first. Test on new questions before drawing conclusions.'
 out.querySelector('.split').insertAdjacentHTML('afterend',`<div class="note"><b>Next experiment</b><p>${recommendation}</p><a href="#/cases?id=${id}${found<n?'&miss=1':''}">Inspect evidence</a></div>`)
 $('export').onclick=()=>download(r,'evalforge-'+id)
}
function cases(r,id){
 const {suite:s,runs:[a,b]}=r
 out.innerHTML=heading('Test cases','#'+id+' · '+s.name,link('/results?id='+id,'Run details'))+
 '<section><div class="row"><input type="search" id="query" placeholder="Find a question…" aria-label="Search questions"><select id="filter" aria-label="Filter cases"><option>All questions</option><option>Hybrid misses</option><option>Hybrid gains</option><option>Hybrid regressions</option><option>Answer F1 below 50%</option><option>Review flags</option></select><p id="count"></p></div><div id="rows"></div></section>'
 function show(){
 const items=s.cases.map(([q,ref,source],i)=>{
 const x=a.rows[i],y=b.rows[i]
 if(!q.toLowerCase().includes($('query').value.toLowerCase())||![true,!y.rank,!x.rank&&y.rank,x.rank&&!y.rank,y.f1<.5,!!y.review][$('filter').selectedIndex])return ''
 return `<details class="item"><summary>${y.rank?'<em>Found</em>':'<em class="warn">Missed</em>'} &nbsp; ${esc(q)} &nbsp; <small>Hybrid F1 · ${pct(y.f1)}</small></summary>
 <p>Reference answer · <b>${esc(ref)}</b></p><p>Expected passage · ${esc(s.documents[source])}</p><div class="grid">${[x,y].map((v,j)=>`<article><h3>${j?'Hybrid':'BM25'} · Rank ${v.rank||'—'}</h3><p>${esc(v.pred||'No answer')}</p><small>F1 ${pct(v.f1)} · ${v.ms} ms</small>${v.review?`<div class="note">${esc(v.review)}</div>`:""}<hr>${v.hits.map(h=>`<p><b>${esc(h)} ${h===source?'✓':''}</b> · ${esc(s.documents[h])}</p>`).join('')}</article>`).join('')}</div></details>`
 }).filter(Boolean)
 $('rows').innerHTML=items.join('')||'<p>No matching questions. Try another filter.</p>'
 $('count').textContent=items.length+' of '+s.cases.length
 }
 $('filter').selectedIndex=param.has('miss')?1:0
 $('filter').onchange=$('query').oninput=show;show()
}

async function datasets(){
 const data=await api('/datasets-api')
 out.innerHTML=heading('Datasets','Build a question set or reuse a saved version.',link('/import','Import PDF or text')+link('/editor','＋ Create dataset'))+
 `<section><h2>Dataset library</h2>${table(['Name','Passages','Questions','Actions'],data.map(d=>[esc(d.name)+(d.id?' #'+d.id:' <em>Sample</em>'),Object.keys(d.documents).length,d.cases.length,
 `<div class="row"><a href="#/evaluate?dataset=${d.id}">Evaluate</a> · <a href="#/editor?id=${d.id}">Edit a copy</a> · <a href="#" data-save="${d.id}">Export</a></div>`]))}</section><p>Editing creates a new copy. Previous results stay unchanged.</p>`
 document.querySelectorAll('[data-save]').forEach(a=>a.onclick=e=>{
 e.preventDefault()
 const {id,...d}=data.find(x=>x.id===+a.dataset.save)
 download(d,'dataset-'+id)
 })
}
async function editor(draft=null){
 out.innerHTML=heading('Dataset editor','Add at least two passages and one question. You can also import a JSON template.',link('/datasets','Back to datasets'))+
 `<section><div class="row"><h2>1. Dataset</h2><a class="end" href="/sample.json" download="sample.json">Download template ↓</a></div>
 <label>Dataset name<input id="name" maxlength="100" placeholder="Example: Returns policy"></label>
 <label>Import JSON (optional)<input id="file" type="file" accept=".json"></label></section>
 <section><h2>2. Source passages</h2><p>Give each passage a short, unique name.</p><div id="docs"></div><button id="addDoc">＋ Add passage</button></section>
 <section><h2>3. Questions and answers</h2><p>Select the passage containing the expected answer.</p><div id="qa"></div><button id="addQ">＋ Add question</button></section>
 <div class="actions row"><p id="error" role="alert"></p><button class="primary end" id="save">Save and continue</button></div>`
 const list=id=>Array.from($(id).children)
 let seq=0
 function sync(){
 const opts=list('docs').map((el,i)=>`<option value="${el.id}">${esc(el.querySelector('input').value.trim()||'Passage '+(i+1))}</option>`).join('')
 for(const row of list('qa')){
 const select=row.querySelector('select'),prev=select.value
 select.innerHTML='<option value="">Choose a passage</option>'+opts
 select.value=prev
 }}
 function add(type,html){
 const box=document.createElement('div')
 box.className='item';box.id='entry'+seq++
 box.innerHTML=html+'<button class="end">Remove</button>'
 $(type).appendChild(box)
 box.querySelector('button').onclick=()=>{box.remove();sync()}
 return box
 }
 function doc(name='',value=''){
 const el=add('docs',`<label>Passage name<input value="${esc(name)}" placeholder="e.g. refunds"></label><label>Text<textarea>${esc(value)}</textarea></label>`)
 el.querySelector('input').oninput=sync
 sync()
 }
 function question(q='',a='',source=''){
 const el=add('qa',`<label>Question<input value="${esc(q)}"></label><div class="grid"><label>Expected answer<input value="${esc(a)}"></label><label>Source passage<select></select></label></div>`)
 sync()
 el.querySelector('select').value=list('docs').find(x=>x.querySelector('input').value===source)?.id||''
 }
 function fill(d){
 if(!d||typeof d.name!=='string'||!d.documents||Array.isArray(d.documents)||typeof d.documents!=='object'||Object.keys(d.documents).length>500||!Array.isArray(d.cases)||d.cases.length>200||d.cases.some(x=>!Array.isArray(x)||x.length!==3))throw Error('Use the JSON template format.')
 $('name').value=d.name;$('docs').replaceChildren();$('qa').replaceChildren()
 Object.entries(d.documents).forEach(pair=>doc(...pair))
 d.cases.forEach(c=>question(...c))
 }
 if(draft) fill(draft)
 else if(param.has('id')) fill((await api('/datasets-api')).find(x=>x.id===+param.get('id')))
 else {doc();doc();question()}
 $('addDoc').onclick=()=>doc();$('addQ').onclick=()=>question()
 $('file').onchange=async e=>{
 try{const f=e.target.files[0];if(!f)return
 if(f.size>2200000)throw Error('File is too large.')
 fill(JSON.parse(await f.text()));$('error').textContent=''
 }catch(err){$('error').textContent=err.message}}
 $('save').onclick=async()=>{
 try{
 const docs=list('docs').map(x=>[x.querySelector('input').value.trim(),x.querySelector('textarea').value.trim()])
 const documents=Object.fromEntries(docs)
 if(Object.keys(documents).length!==docs.length)throw Error('Passage names must be unique.')
 const cases=list('qa').map(x=>[...Array.from(x.querySelectorAll('input'),i=>i.value.trim()),$(x.querySelector('select').value)?.querySelector('input').value.trim()||''])
 $('save').disabled=true
 const d=await api('/datasets-api',{name:$('name').value.trim(),documents,cases})
 location.href='#/evaluate?dataset='+d.id
 }catch(e){$('error').textContent=e.message;$('save').disabled=false}
 }
}
async function evaluatePage(){
 const sets=await api('/datasets-api')
 const copy=param.has('run')?(await api('/runs/'+Number(param.get('run')))).suite:null
 if(copy)sets.unshift({...copy,id:-1})
 out.innerHTML=heading('New evaluation','Compare BM25 against hybrid search on the same questions.')+
 `<section><div class="row"><h2>1. Choose a dataset</h2><a class="end" href="#/editor">＋ Create dataset</a></div>
 <select id="set" aria-label="Dataset">${sets.map(x=>`<option value="${x.id}">${esc(x.name)} ${x.id===-1?'(previous run)':x.id?'#'+x.id:'(sample)'}</option>`).join('')}</select><p id="info"></p></section>
 <section><h2>2. Search settings</h2><div class="grid">
 <label>Passages per question (K)<select id="k"></select></label>
 <label>Hybrid balance<input type="range" min="0" max="100" step="5" id="weight" value="${copy?.weight??60}"><small id="ratio"></small></label></div>
 <details><summary>Optional AI models</summary><p>Leave blank for local sentence extraction. Model names enable requests to your configured server. This can share data and incur charges. <a href="#/guide" target="_blank">Setup guide ↗</a></p>
 ${[['model','Chat model A'],['challenger','Chat model B (defaults to A)'],['embedding','Embedding model']].map(([id,label])=>`<label>${label}<input id="${id}" value="${esc(copy?.[id]||'')}"></label>`).join('')}<button id="check">Test model A</button><p id="status"></p></details></section>
 <div class="note" id="mode"></div><div class="row"><button class="primary" id="start">▷ Run evaluation</button><p id="error" role="alert"></p></div>`
 if(hosted){
  const pane=$('model').closest('details')
  pane.innerHTML=`<summary>Answer method</summary><label>Generation<select id="model"><option value="">Extract a sentence</option><option value="Browser AI">Built-in browser AI</option></select></label><input type="hidden" id="embedding"><input type="hidden" id="challenger"><p>Browser AI requires an installed Prompt API model. Your data stays in this browser.</p><button id="check">Test browser AI</button><p id="status"></p>`
  $('model').value=copy?.model||''
 }else{
  $('embedding').placeholder='apple-english or an installed model'
  $('model').placeholder='apple-local or an installed model'
  $('embedding').parentElement.insertAdjacentHTML('afterend','<button id="semantic">Use Mac English embeddings</button>')
  $('semantic').onclick=()=>{$('embedding').value='apple-english';mode()}
 }
 modelCheck("model")
 const dataset=()=>sets.find(x=>x.id===+$('set').value)
 if(param.has('dataset')&&sets.some(x=>x.id===+param.get('dataset')))$('set').value=param.get('dataset')
 function info(){
 const d=dataset(),n=Object.keys(d.documents).length
 $('info').textContent=n+' passages · '+d.cases.length+' questions'
 $('k').innerHTML=Array.from({length:Math.min(10,n)},(_,i)=>'<option>'+(i+1)+'</option>').join('')
 $('k').value=Math.min(copy?.k||2,n)
 }
 function mode(){
 const w=+$('weight').value
 $('ratio').textContent=(100-w)+'% BM25 + '+w+'% '+($('embedding').value?'embeddings':'character TF-IDF')
 $('mode').textContent=$('model').value||$('embedding').value||$('challenger').value?'Model connection enabled. Review the settings before running.':'Offline mode · No API key needed. Scores use extracted sentences.'
 }
 $('set').onchange=info;info()
 for(const key of ['weight','model','challenger','embedding'])$(key).oninput=mode
 mode()
 $('start').onclick=async()=>{
 const {name,documents,cases}=dataset()
 $('start').disabled=true;$('start').textContent='Running both pipelines…';$('error').textContent=''
 try{
 const r=await api('/runs',{name,documents,cases,k:+$('k').value,weight:+$('weight').value,model:$('model').value.trim(),challenger:$('challenger').value.trim(),embedding:$('embedding').value.trim()})
 location.href='#/results?id='+r.id
 }catch(e){$('error').textContent=e.message;$('start').disabled=false;$('start').textContent='Try again'}
 }
}

async function compare(rows){
 out.innerHTML=heading('Compare runs','See how changes affect hybrid retrieval and answers.')
 if(rows.length<2){
 out.innerHTML+='<section><h2>One more run needed</h2><p>Try the same dataset with K set to 1. Then compare both runs here.</p>'+link('/evaluate?run='+rows[0].id,'Set up second run')+'</section>'
 return
 }
 out.innerHTML+=`<section class="grid">${['Baseline','Candidate'].map((label,i)=>`<label>${label}<select id="run${i}">${rows.map((r,j)=>`<option value="${r.id}" ${j===1-i?'selected':''}>#${r.id} · ${esc(r.name)} · K=${r.k}</option>`).join('')}</select></label>`).join('')}</section><div id="comparison"></div>`
 async function update(){
 const ids=[$('run0').value,$('run1').value]
 const [a,b]=await Promise.all(ids.map(id=>api('/runs/'+id)))
 if(ids[0]!==$('run0').value||ids[1]!==$('run1').value)return
 const digest=s=>JSON.stringify([s.cases,s.documents])
 const same=digest(a.suite)===digest(b.suite)
 const [x,y]=[a.runs[1],b.runs[1]]
 const changed=x.rows.map((r,i)=>[i,r.rank,y.rows[i]?.rank]).filter(([,m,n])=>m!==n)
 $('comparison').innerHTML=ids[0]===ids[1]?'<p>Select two different runs.</p>':
 `<div class="note">${same?'Same questions and passages. Compare K, weights and models before attributing any change.':'Different datasets. Score changes are hidden because the inputs differ.'}</div>
 <section><h2>Hybrid comparison</h2>${table(['Metric','Baseline','Candidate','Change'],[
 ['Top K',a.suite.k,b.suite.k,'—'],['Vector weight',(a.suite.weight??60)+'%',(b.suite.weight??60)+'%','—'],
 ['Vector method',esc(a.suite.embedding||'TF-IDF'),esc(b.suite.embedding||'TF-IDF'),'—'],
 ['Answer model',esc(x.model),esc(y.model),'—'],
 ...metrics.map(([key,label])=>[label,pct(x[key]),pct(y[key]),same?delta(y[key]-x[key]):'—']),
 ['Mean answer time',x.ms.toFixed(3)+' ms',y.ms.toFixed(3)+' ms','—']])}</section>`+
 (same?`<section><h2>Changed retrieval ranks · ${changed.length}</h2>${changed.length?table(['Question','Before','After'],changed.map(([i,m,n])=>[esc(a.suite.cases[i][0]),m||'Miss',n||'Miss'])):'<p>Both runs ranked all reference passages identically.</p>'}</section>`:'')
 }
 $('run0').onchange=$('run1').onchange=update;await update()
}
function modelCheck(field){
 $('check').onclick=async()=>{
 const model=$(field).value.trim()
 if(!model){$('status').textContent='Enter a chat model name first.';return}
 $('check').disabled=true
 $('status').textContent='Checking the model…'
 try{
 await api('/check-model',{model})
 $('status').textContent='Model responded successfully.'
 }catch(e){$('status').textContent=e.message}
 finally{$('check').disabled=false}
 }
}
function importPage(){
 out.innerHTML=heading('Import a document','Turn a PDF or text file into a dataset you can review.')+
 `<section><h2>1. Select a document</h2><p>Use a trusted PDF with selectable text (up to 40 pages) or a UTF-8 text file. Maximum 5 MB.</p>
 <input id="doc" aria-label="Source file" type="file" accept=".pdf,.txt,.md">
 <label>Maximum questions<input id="limit" type="number" min="1" max="12" value="5"></label>
 <p>One draft per selected passage. Short files may produce fewer questions.</p></section>
 <section><h2>2. Choose a drafting method</h2>
 <label>Question style<select id="kind"><option value="local">Fill in the blank · Offline</option><option value="ai">Factual questions · Connected model</option></select></label>
 <div id="online" hidden><p>Selected passages will be sent to your configured model server. This may incur charges. The connection test sends a short test prompt only.</p>
 <label>Chat model<input id="chat" placeholder="Installed model name"></label><button id="check">Test connection</button><p id="status"></p></div>
 <div class="note">Review the drafts and rewrite questions in your own words before benchmarking. Copied wording can inflate retrieval scores.</div>
 <button class="primary" id="draft">Create drafts</button><p role="alert" id="error"></p></section>`
 $('kind').onchange=()=>{$('online').hidden=$('kind').value==='local'}
 if(hosted){
 $('online').innerHTML='<p>Requires an installed browser Prompt API model. Passages stay in this browser.</p><input type="hidden" id="chat" value="Browser AI"><button id="check">Test browser AI</button><p id="status"></p>'
 }else $('chat').placeholder='apple-local or your model name'
 modelCheck('chat')
 $('draft').onclick=async()=>{
 const btn=$('draft')
 try{
 const file=$('doc').files[0],model=$('kind').value==='ai'?$('chat').value.trim():''
 if(!file||!/[.](pdf|txt|md)$/i.test(file.name)||file.size>5242880)throw Error('Select a PDF, TXT or MD file up to 5 MB.')
 if($('kind').value==='ai'&&!model)throw Error('Enter a model name first.')
 if(!$('limit').checkValidity()||!$('limit').value)throw Error('Choose 1 to 12 questions.')
 btn.disabled=true;btn.textContent='Preparing drafts…';$('error').textContent=''
 const bytes=new Uint8Array(await file.arrayBuffer())
 let encoded=''
 for(let i=0;i<bytes.length;i+=16384)encoded+=String.fromCharCode(...bytes.subarray(i,i+16384))
 const data=await api('/draft',{file:btoa(encoded),filename:file.name,count:+$('limit').value,model})
 await editor(data)
 $('crumb').textContent='Workspace / Review drafts'
 window.scrollTo(0,0)
 }catch(e){$('error').textContent=e.message}
 finally{btn.disabled=false;btn.textContent='Create drafts'}
 }
}
async function init(){
 if(path==='/import')return importPage()

 if(path==='/guide'){
 out.innerHTML=heading('How it works','A short walkthrough of your first experiment.')+
 `<section><h2>Try a two-run experiment</h2><p>1. Open <a href="#/evaluate">Evaluate</a> and use the sample dataset with K = 2. The first launch already creates this run.</p>
 <p>2. Run again with K = 1. Keep the default answer method.</p>
 <p>3. Open <a href="#/compare">Compare runs</a> to see which passages dropped out. Expand a question in Test cases to read the evidence.</p></section>
 <section><h2>What the scores mean</h2><p><b>BM25</b> matches whole words. <b>Hybrid</b> combines BM25 with short character sequences or optionally with embeddings. The balance slider controls the contribution of each.</p>
 <p><b>Recall@K</b> measures how often the expected passage appears in the first K results. <b>MRR@K</b> gives full credit for first place, half for second, and zero for a miss.</p>
 <p><b>Answer F1</b> measures shared words. <b>Exact match</b> requires the same normalized words in order. Neither score establishes truth. Offline mode quotes a sentence, so a short correct answer may still score low.</p>
 <p><b>pp</b> means percentage points. Mean answer time excludes search. No evidence produces an empty answer.</p></section>
 <section><h2>Document review</h2><p>Use Import file to draft questions. Open Test cases Review flags to find hybrid misses, missing answers or numbers absent from evidence. Flags are heuristics. Read the source to judge factual accuracy.</p></section><section><h2>Connect a model</h2><p>Use a running OpenAI-compatible server. The default address is http://localhost:11434/v1. Enter its installed chat model name in Evaluate Optional AI models. Leave B empty to use the same model for both pipelines.</p>
 <p>Remote endpoints use LLM_BASE_URL and LLM_API_KEY from the server environment. They receive passages and questions. Runs and datasets are stored locally in history.sqlite. Exported JSON includes source text.</p></section>`
 if(hosted)out.lastElementChild.innerHTML='<h2>Browser workspace</h2><p>Runs and datasets are saved in this browser on this device. Export before clearing site data. The optional built-in AI requires an available Prompt API model. Extractive mode works without a model.</p>'
 return}
 if(path==='/datasets')return datasets()
 if(path==='/editor')return editor()
 if(path==='/evaluate')return evaluatePage()
 let rows=await api('/summary')
 if(!rows.length){await api('/runs',await api('/sample'));rows=await api('/summary')}
 if(path==='/compare')return compare(rows)
 if(path==='/history'){
 out.innerHTML=heading('Run history','Your last 100 evaluations, newest first.',link('/compare','Compare runs'))+'<section><input type="search" id="search" placeholder="Search by dataset or run number" aria-label="Search runs"><div id="list"></div></section>'
 $('search').oninput=()=>{$('list').innerHTML=runTable(rows.filter(x=>(x.name+' #'+x.id).toLowerCase().includes($('search').value.toLowerCase())))}
 $('search').oninput();return
 }
 const id=Number(param.get('id'))||rows[0].id
 const r=await api('/runs/'+id)
 if(path==='/cases')return cases(r,id)
 dashboard(r,rows,id)
}
init().catch(e=>out.innerHTML='<section><h2>Could not open this page</h2><p>'+esc(e.message)+'</p><a href="#/">Return to overview</a></section>')

