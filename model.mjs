export const VERSION=1, TZ='Asia/Kolkata';
export const CATEGORIES=['Academic','Workshop','Community','Opportunity','Administrative'];
const idRE=/^[a-zA-Z0-9_-]{1,80}$/;
const clean=(v,n=1000)=>{if(typeof v!=='string'||v.length>n||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v))throw Error('Invalid or oversized text.');return v.trim()};
const req=(v,n)=>{const s=clean(v,n);if(!s)throw Error('Both languages and source evidence are required.');return s};
export function safeURL(v=''){v=clean(v,1000);if(!v)return '';let u;try{u=new URL(v)}catch{throw Error('Public source link must be a valid HTTPS URL.')}if(u.protocol!=='https:'||u.username||u.password||!u.hostname)throw Error('Only HTTPS links without credentials are allowed.');return u.href}
export function istUTC(day,time){if(!/^20\d{2}-\d{2}-\d{2}$/.test(day)||!/^\d{2}:\d{2}$/.test(time))throw Error('Use a valid date and 24-hour time.');const [y,m,d]=day.split('-').map(Number),[h,min]=time.split(':').map(Number);const ms=Date.UTC(y,m-1,d,h,min);const dt=new Date(ms);if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d||dt.getUTCHours()!==h||dt.getUTCMinutes()!==min)throw Error('Invalid date or time.');return new Date(ms-330*60000).toISOString()}
function actions(a){if(!Array.isArray(a)||a.length>12)throw Error('Use up to twelve bilingual action steps.');return a.map(x=>({en:req(x.en,180),bn:req(x.bn,180)}))}
export function validateData(s){if(!s||typeof s!=='object')throw Error('Notice must be an object.');if(!CATEGORIES.includes(s.category))throw Error('Select a category.');const day=req(s.day,10), time=req(s.time,5);istUTC(day,time);
 const sourceRef=req(s.sourceRef,240), evidence=req(s.evidence,2000);
 return {titleEn:req(s.titleEn,160),titleBn:req(s.titleBn,160),summaryEn:req(s.summaryEn,1400),summaryBn:req(s.summaryBn,1400),category:s.category,day,time,venueEn:req(s.venueEn,180),venueBn:req(s.venueBn,180),actions:actions(s.actions),sourceRef,sourceLink:safeURL(s.sourceLink||''),evidence,internal:clean(s.internal||'',1200)}}
const copy=x=>JSON.parse(JSON.stringify(x));
const stamp=()=>new Date().toISOString();
export function createNotice(state,data,id='n-'+crypto.randomUUID()){if(!idRE.test(id)||state.notices.some(n=>n.id===id))throw Error('Invalid notice identifier.');const d=validateData(data);return {...state,notices:[...state.notices,{id,published:null,versions:[{revision:1,data:d,created:stamp(),approval:null}]}]}}
export const latest=n=>n.versions.at(-1);
export function getNotice(state,id){const n=state.notices.find(x=>x.id===id);if(!n)throw Error('Notice not found.');return n}
function replace(state,id,fn){return {...state,notices:state.notices.map(n=>n.id===id?fn(copy(n)):n)}}
export function revise(state,id,data){const n=getNotice(state,id),d=validateData(data);if(JSON.stringify(d)===JSON.stringify(latest(n).data))throw Error('No changes to save.');return replace(state,id,x=>({...x,versions:[...x.versions,{revision:latest(x).revision+1,data:d,created:stamp(),approval:null}]}))}
export function approve(state,id,attested){getNotice(state,id);if(attested!==true)throw Error('Confirm that a human checked both languages and source evidence.');return replace(state,id,n=>{const v=latest(n);if(v.approval)throw Error('This version is already approved.');v.approval={at:stamp()};return n})}
export function publish(state,id){const n=getNotice(state,id);if(!latest(n).approval)throw Error('Approve this exact version before publishing.');return replace(state,id,x=>({...x,published:latest(x).revision}))}
export function withdraw(state,id){getNotice(state,id);return replace(state,id,n=>({...n,published:null}))}
const PUBLIC=['titleEn','titleBn','summaryEn','summaryBn','category','day','time','venueEn','venueBn','actions','sourceLink'];
export function publicItem(n){if(!n.published)return null;const v=n.versions.find(x=>x.revision===n.published);if(!v?.approval)return null;const out={id:n.id,revision:v.revision};for(const k of PUBLIC)out[k]=copy(v.data[k]);return out}
export function makeDigest(state){return {kind:'noticequay-public-digest',schema:1,created:stamp(),items:state.notices.map(publicItem).filter(Boolean).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))}}
export function validateDigest(s){if(!s||s.kind!=='noticequay-public-digest'||s.schema!==1||!Array.isArray(s.items)||s.items.length>250)throw Error('Not a supported public digest.');const seen=new Set();const items=s.items.map(x=>{if(!idRE.test(x.id)||seen.has(x.id)||!Number.isInteger(x.revision)||x.revision<1)throw Error('Invalid or duplicate notice identity.');seen.add(x.id);const d=validateData({...x,sourceRef:'Imported public package',evidence:'Public package only',internal:''});const out={id:x.id,revision:x.revision};for(const k of PUBLIC)out[k]=copy(d[k]);return out});return {kind:'noticequay-public-digest',schema:1,created:stamp(),items}}
export function noticeStatus(n){const v=latest(n);return n.published===v.revision?'Published':v.approval?'Approved':n.published?'Revision pending':'Draft'}
export function diff(a,b){const keys=Object.keys(b.data);return keys.flatMap(k=>JSON.stringify(a?.data[k])===JSON.stringify(b.data[k])?[]:[{field:k,before:a?.data[k]??null,after:b.data[k]}])}
export function importDraft(state,s){if(!s||s.kind!=='noticequay-draft'||s.schema!==1)throw Error('Use a NoticeQuay draft template (schema 1).');return createNotice(state,validateData(s.notice))}
const icsEscape=s=>s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
function fold(line){let out='',part='',n=0;const e=new TextEncoder();for(const ch of line){const len=e.encode(ch).length;if(n+len>75){out+=part+'\r\n';part=' ';n=1}part+=ch;n+=len}return out+part}
const basic=s=>s.replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
export function makeICS(items){const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NoticeQuay//Local action digest//EN','CALSCALE:GREGORIAN'];for(const x of items){const utc=basic(istUTC(x.day,x.time)),now=basic(stamp());if(!idRE.test(x.id))throw Error('Invalid calendar identifier.');lines.push('BEGIN:VEVENT','UID:'+x.id+'@noticequay.local','SEQUENCE:'+x.revision,'DTSTAMP:'+now,'DTSTART:'+utc,'SUMMARY:'+icsEscape(x.titleEn+' / '+x.titleBn),'LOCATION:'+icsEscape(x.venueEn+' / '+x.venueBn),'DESCRIPTION:'+icsEscape(x.summaryEn+'\n'+x.summaryBn+(x.sourceLink?'\n'+safeURL(x.sourceLink):'')),'END:VEVENT')}lines.push('END:VCALENDAR');return lines.map(fold).join('\r\n')+'\r\n'}
export const emptyState=()=>({schema:1,notices:[]});
export function fixture(){
 let s=emptyState();
 const make=(id,category,day,time,titleEn,titleBn,summaryEn,summaryBn,venueEn,venueBn,actEn,actBn,sourceRef,evidence)=>({titleEn,titleBn,summaryEn,summaryBn,category,day,time,venueEn,venueBn,actions:[{en:actEn,bn:actBn}],sourceRef,evidence,sourceLink:'',internal:'Synthetic rehearsal note. Not for student export.'});
 let a=make('lab','Workshop','2027-01-12','10:00','Intro to cloud lab','ক্লাউড ল্যাব পরিচিতি','Practice creating a storage bucket in a supervised, beginner-friendly session. Bring a laptop.','প্রশিক্ষকের সঙ্গে স্টোরেজ বাকেট তৈরির অনুশীলন। ল্যাপটপ আনুন।','Studio 2','স্টুডিও ২','Bring a charged laptop and check login before the session.','চার্জ করা ল্যাপটপ আনুন এবং আগে লগইন পরীক্ষা করুন।','Fictional workshop circular W-01','12 January 2027, 10:00 IST, Studio 2. Bring a laptop.');
 s=createNotice(s,a,'lab');s=approve(s,'lab',true);s=publish(s,'lab');
 s=revise(s,'lab',{...a,venueEn:'Studio 4',venueBn:'স্টুডিও ৪',evidence:'Revision W-01B: venue changed to Studio 4; time unchanged.'});
 let b=make('poster','Community','2027-01-09','16:30','Volunteer poster review','স্বেচ্ছাসেবকদের পোস্টার পর্যালোচনা','Bring the draft poster and review text contrast together.','খসড়া পোস্টার আনুন এবং লেখার কনট্রাস্ট একসঙ্গে যাচাই করুন।','Media desk','মিডিয়া ডেস্ক','Bring one poster draft.','একটি খসড়া পোস্টার আনুন।','Fictional team memo M-02','Poster review: 9 January, 16:30 IST at the media desk.');
 s=createNotice(s,b,'poster');s=approve(s,'poster',true);s=publish(s,'poster');
 let c=make('brief','Academic','2027-01-15','12:00','Project brief hand-in','প্রজেক্ট ব্রিফ জমা','Submit a one-page outline of your proposed project.','প্রস্তাবিত প্রজেক্টের এক পাতার রূপরেখা জমা দিন।','Learning desk','লার্নিং ডেস্ক','Prepare a one-page outline.','এক পাতার রূপরেখা তৈরি করুন।','Fictional academic draft A-03','15 January, noon IST, learning desk; one-page outline.');
 s=createNotice(s,c,'brief');return s
}
