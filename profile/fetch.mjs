import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const dir=fileURLToPath(new URL('./data/',import.meta.url));
const cfg=JSON.parse(await fs.readFile(new URL('./config.json',import.meta.url),'utf8'));
const token=process.env.PROFILE_TOKEN||process.env.GITHUB_TOKEN;
if(!token){console.log('No token: skipping GitHub fetch.');process.exit(0)}
async function gql(query,variables){const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'profile-cards'},body:JSON.stringify({query,variables})});const data=await r.json();if(!r.ok||data.errors?.length)throw Error(data.errors?.map(x=>x.message).join('; ')||r.status);return data.data}
const to=new Date();const from=new Date(to);from.setUTCDate(from.getUTCDate()-364);
const query=`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){followers{totalCount} contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}`;
const u=(await gql(query,{login:cfg.username,from:from.toISOString(),to:to.toISOString()})).user;
if(!u)throw Error('GitHub user not found');
const col=u.contributionsCollection;
let cursor=null,stars=0,repos=0;const langs=new Map();
do{const res=(await gql(`query($login:String!,$cursor:String){user(login:$login){repositories(first:50,after:$cursor,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){pageInfo{hasNextPage endCursor}nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`,{login:cfg.username,cursor})).user.repositories;
for(const repo of res.nodes){repos++;stars+=repo.stargazerCount;for(const e of repo.languages.edges){const a=langs.get(e.node.name)||{name:e.node.name,color:e.node.color,bytes:0};a.bytes+=e.size;langs.set(a.name,a)}}
cursor=res.pageInfo.hasNextPage?res.pageInfo.endCursor:null;
}while(cursor);
let languages=[...langs.values()].sort((a,b)=>b.bytes-a.bytes);if(languages.length>8){languages=[...languages.slice(0,7),{name:'Other',color:'#888888',bytes:languages.slice(7).reduce((a,b)=>a+b.bytes,0)}]}
const data={commits:col.totalCommitContributions,prs:col.totalPullRequestContributions,issues:col.totalIssueContributions,calendar:col.contributionCalendar,stars,repos,followers:u.followers.totalCount,languages};
await fs.mkdir(dir,{recursive:true});await fs.writeFile(dir+'github.json',JSON.stringify(data,null,2)+'\n');console.log('Public GitHub data fetched.');
