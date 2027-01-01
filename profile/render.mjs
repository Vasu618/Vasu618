import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
mkdirSync('profile/cards',{recursive:true})
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const {portrait,paths}=read('profile/assets.json')
const {days,langs,stars,repos,commits,prs,issues}=read('data.json')
const font={J:[31,2,2,2,2,18,12],Y:[17,17,10,4,4,4,4],O:[14,17,17,17,17,17,14],T:[31,4,4,4,4,4,4],I:[31,4,4,4,4,4,31],B:[30,17,17,30,17,17,30],A:[14,17,17,31,17,17,17],S:[15,16,16,14,1,1,30],U:[17,17,17,17,17,17,14]}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const sum=a=>a.reduce((x,y)=>x+y,0)
let streak=0,best=0,last=-1
days.forEach(([,n],i)=>{streak=n?streak+1:0;if(streak>best){best=streak;last=i}})
const offset=new Date(days[0][0]).getUTCDay()
const languages=Object.entries(langs).sort((a,b)=>b[1]-a[1])
const totals=languages.slice(0,4).concat([['Other',sum(languages.slice(4).map(x=>x[1]))]])
const pct=totals.map(([,v])=>100*v/sum(Object.values(langs)))
const sizes=pct.map(Math.floor)
pct.map((v,i)=>[v-sizes[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,100-sum(sizes)).forEach(([,i])=>sizes[i]++)
const themes={
 dark:['#0b111a','#243346','#f2f7fd','#a4b7ce','#55e6bc','#73bcff','#bcabff','#ffc477','#ed92b8','#1b2b3c'],
 light:['#f6f9fd','#d2dfeb','#122337','#455c74','#00765e','#095fae','#7150b1','#a54a07','#ac3767','#dae5ef']
}
for(const [theme,palette] of Object.entries(themes)){
const [bg,border,fg,muted,mint,blue,violet,gold,pink,dim]=palette
const accents=[mint,blue,violet,gold,pink]
const rect=(x,y,w,h,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(x,y,s,size=18,c=fg,weight=500,mono=false,anchor='start')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" font-family="${mono?'Menlo,Consolas,monospace':'Arial,Helvetica,sans-serif'}">${esc(s)}</text>`
const label=(x,y,s,c=mint)=>txt(x,y,s,15,c,700,true)
const motion=(s,i=0,kind='rise')=>`<g class="${kind}" style="animation-delay:${Math.round(i*1000)}ms">${s}</g>`
const svg=(name,title,h,body,w=900)=>{
const css=`@keyframes rise{0%{opacity:.1;transform:translateY(6px)}12%,93%{opacity:1;transform:translateY(0)}100%{opacity:.1}}@keyframes glow{0%,100%{opacity:.14}12%,92%{opacity:1}}@keyframes flip{0%,100%{transform:scaleX(.15);opacity:.1}12%,91%{transform:scaleX(1);opacity:1}}@media(prefers-reduced-motion:no-preference){.rise,.flip,.glow{animation:rise 12s ease both infinite}.glow{animation-name:glow}.flip{animation-name:flip;transform-box:fill-box;transform-origin:center}}`
writeFileSync(`profile/cards/${name}-${theme}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title><style>${css}</style><rect x=".6" y=".6" width="${w-1.2}" height="${h-1.2}" rx="16" stroke="${border}" fill="${bg}"/>${body}</svg>\n`)
}
const pixel=(x,y,w)=>`M${x} ${y}h${w}v${w}h-${w}z`
const path=(d,c)=>`<path fill="${c}" d="${d}"/>`
let blocks=Array(16).fill('')
for(let i=0;i<1600;i++)blocks[parseInt(portrait[i],16)]+=pixel(25+i%40*5,24+Math.floor(i/40)*5,4.5)
let colors=['101923','142636','193548','20455a','25556b','286581','32788d','368f9c','40a3a5','49b6ad','5dceb9','75dfbf','95edcb','b3f4d8','d4f9e9','eefffa']
let hero=rect(21,20,208,208,'#0b111a',9)+blocks.map((d,i)=>path(d,'#'+colors[i])).join('')
hero+=label(258,53,'VASU618   /   DATA ENGINEERING + ML')
let grid='',lit=Array(10).fill(''),col=0
for(let ch of 'JYOTI BASU'){
 if(ch===' '){col+=3;continue}
 font[ch].forEach((row,y)=>{for(let x=0;x<5;x++){
 const cell=pixel(258+(col+x)*10,81+y*10,8.5)
 grid+=cell
 if(row&(16>>x))lit[(col*3+x*7+y*11)%10]+=cell
 }})
 col+=6
}
hero+=path(grid,dim)+lit.map((d,i)=>motion(path(d,i%3?mint:fg),i*.095,'glow')).join('')
hero+=txt(258,192,'Python developer  /  Data pipelines and ML applications',21,fg,600)+txt(258,221,'B.Tech Computer Science   ·   IILM University   ·   2028',17,muted)
svg('header','Jyoti Basu • Python developer • Data engineering and machine learning',248,hero)
let log=label(30,36,'ABOUT   /   git log')+txt(867,36,'main',15,muted,600,true,'end')
const bio=['I turn live events into pipelines, APIs, and dashboards.','I build models for demand forecasting and causal inference.','My SQL copilot turns plain English into validated, read-only queries.']
bio.forEach((s,i)=>{let y=71+i*35;log+=motion((i<2?rect(40,y,2,35,border):'')+rect(35,y-6,12,12,accents[i],3)+txt(67,y+6,s,19),i*.21)})
svg('about','About Jyoti Basu',173,log)
let stack=label(30,36,'TOOLKIT')
paths.forEach(([name,d],i)=>{let x=26+i*107;stack+=motion(rect(x,55,97,89,dim,9)+`<path fill="${[blue,mint,violet,gold][i%4]}" transform="translate(${x+31} 68) scale(1.45)" d="${d}"/>`+txt(x+48,128,name,14,fg,600,false,'middle'),i*.09,'flip')})
svg('stack','Python, PostgreSQL, Kafka, FastAPI, Docker, TensorFlow, scikit-learn and Next.js',164,stack)

const work=[
['Current','Stream live Bluesky events and rank','accounts in the observed network.','Kafka  /  PostgreSQL  /  FastAPI'],
['SQL Copilot','Turn plain English into validated SQL','and explain the query results.','Python  /  SQLGlot  /  Next.js'],
['Causal Impact','Compare observed results against a','Bayesian estimate of the alternative.','Python  /  statsmodels  /  TypeScript'],
['Demand Forecasting','Forecast next-day demand from','900,000+ retail transactions.','TensorFlow  /  Keras  /  Streamlit']]
work.forEach(([title,a,b,tools],i)=>{
 let c=accents[i],s=label(24,33,'0'+(i+1)+'   /   REPOSITORY',c)+txt(415,35,'↗',23,c,600,false,'end')
 for(let j=0;j<6;j++)s+=motion(rect(327+j*15,69-[0,1,0,2,1,3][j]*6,10,10,c),j*.09,'glow')
 s+=txt(24,78,title,26,fg,700)+txt(24,111,a,18)+txt(24,135,b,18)+txt(24,172,tools,14,c,600,true)
 svg('project'+i,title,195,s,442)
})
let stats=label(30,36,'GITHUB   /   PUBLIC ACTIVITY')+txt(868,36,'Through '+days.at(-1)[0],15,muted,500,true,'end')
let measures=commits==null?[[sum(days.map(x=>x[1])),'Contributions'],[days.filter(x=>x[1]).length,'Active days'],[best,'Best streak'],[stars,'Stars'],[repos,'Repositories']]:[[commits,'Commits'],[prs,'Pull requests'],[issues,'Issues'],[stars,'Stars'],[repos,'Repositories']]
measures.forEach(([v,s],i)=>{
 let x=30+i*170
 stats+=txt(x,91,v,32,fg,700)+txt(x,122,s,16,muted)
 const count=v?Math.min(8,Math.ceil(Math.log2(v+1))):0
 for(let k=0;k<8;k++)stats+=motion(rect(x+129,114-k*8,14,6,k<count?accents[i]:dim,1),i*.09+k*.05,'glow')
})
stats+=txt(30,156,'Activity over 365 days   ·   Stars and repositories are current totals for active, original public repos.',15,muted)
svg('stats','GitHub statistics',177,stats)
let lang=label(30,35,'LANGUAGES   /   CODE BYTES')
for(let i=0,k=0;i<5;i++){
 for(let j=0;j<sizes[i];j++,k++)lang+=motion(rect(30+k%25*13,58+Math.floor(k/25)*13,10,10,accents[i]),k*.009,'glow')
 let x=395+i%2*250,y=63+Math.floor(i/2)*30
 lang+=rect(x,y-11,12,12,accents[i])+txt(x+21,y,totals[i][0],16)+txt(x+218,y,sizes[i]+'%',16,fg,600,true,'end')
}
lang+=txt(30,143,'Each square represents 1% of bytes across non-archived public repositories, excluding forks.',15,muted)
svg('languages','Language mix by repository bytes',166,lang)
let chart=label(30,34,'CONTRIBUTIONS   /   365 DAYS')+txt(868,34,`${sum(days.map(a=>a[1]))} contributions   ·   ${best}-day best streak`,16,fg,600,false,'end')
days.forEach(([d,v],i)=>{
 let col=Math.floor((i+offset)/7),x=30+col*15.7,y=60+(i+offset)%7*15.7,win=i<=last&&i>last-best
 let tile=rect(x,y,12.5,12.5,win?gold:v?mint:dim)
 chart+=v?motion(`<g opacity="${win?1:Math.min(1,.38+.12*v)}">${tile}</g>`,win?(i+best-last)*.09:col*.012,'glow'):tile
})
chart+=txt(30,197,days[0][0],14,muted,500,true)+txt(869,197,days.at(-1)[0],14,muted,500,true,'end')+rect(341,186,11,11,gold)+txt(362,197,'Longest active streak',15,muted)
svg('streak','Daily contributions and longest streak',218,chart)
let foot=label(28,39,'$ git push origin main')+txt(870,39,'Everything up-to-date',15,muted,600,true,'end')
for(let j=0;j<31;j++)foot+=motion(rect(270+12*j,28,9,11,mint),j*.045,'glow')
svg('footer','git push origin main',65,foot)
;['LinkedIn','GitHub','LeetCode solutions'].forEach((n,i)=>svg('link'+i,n,58,rect(22,23,11,11,accents[i])+txt(48,35,n,18,fg,600)+txt(255,36,'↗',21,accents[i]),290))
}
