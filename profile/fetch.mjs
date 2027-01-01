import {writeFileSync} from 'node:fs'
const token = process.env.GITHUB_TOKEN
if (!token) throw Error('Set GITHUB_TOKEN to read the GitHub GraphQL API')
const end = new Date(), start = new Date(end)
start.setUTCDate(end.getUTCDate()-364)
start.setUTCHours(0,0,0,0)
const query = `query($after:String,$from:DateTime!,$to:DateTime!) {
 user(login:"Vasu618") {
  contributionsCollection(from:$from,to:$to) {
   totalCommitContributions totalIssueContributions totalPullRequestContributions
   contributionCalendar {weeks {contributionDays {date contributionCount}}}
  }
  repositories(first:25,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER],isFork:false) {
   pageInfo {endCursor hasNextPage}
   nodes {isArchived stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
  }
 }
}`
let after=null, c, repos=0, stars=0
const langs = {}
do {
 const res=await fetch('https://api.github.com/graphql',{
  method:'POST', headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:JSON.stringify({query,variables:{after,from:start.toISOString(),to:end.toISOString()}})
 })
 if(!res.ok) throw Error('GitHub API returned '+res.status)
 const {data,errors}=await res.json()
 if(errors?.length) throw Error(errors.map(e=>e.message).join('; '))
 c=data.user.contributionsCollection
 const page=data.user.repositories
 for(const r of page.nodes) {
  if(r.isArchived) continue
  repos++
  stars+=r.stargazerCount
  for(const {size,node} of r.languages.edges) langs[node.name]=(langs[node.name]||0)+size
 }
 after=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null
} while(after)
const days=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount])).filter(([d])=>d>=start.toISOString().slice(0,10)&&d<=end.toISOString().slice(0,10))
if(days.length!==365 || !repos || !Object.keys(langs).length) throw Error('Incomplete results. Keeping last good cards.')
writeFileSync('data.json',JSON.stringify({days,repos,stars,langs,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions}))
