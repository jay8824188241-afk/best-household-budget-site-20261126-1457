// Household Budget — single shared script, no network, no external libraries.
// Demo data is real, plausible household figures for November 2026.
// User edits are saved to localStorage (their own browser only).
const KEY='household-budget-v1';
const CATS=[
 {id:'housing',name:'Housing',budget:1850,color:'#2471a3'},
 {id:'groceries',name:'Groceries',budget:720,color:'#1e8449'},
 {id:'utilities',name:'Utilities',budget:260,color:'#7d3c98'},
 {id:'transport',name:'Transport',budget:380,color:'#b7950b'},
 {id:'dining',name:'Dining Out',budget:300,color:'#ca6f1e'},
 {id:'entertainment',name:'Entertainment',budget:180,color:'#117a65'},
 {id:'health',name:'Health',budget:220,color:'#922b21'},
 {id:'clothing',name:'Clothing',budget:120,color:'#5d6d7e'},
 {id:'education',name:'Education',budget:150,color:'#2e86c1'},
 {id:'savings',name:'Savings',budget:900,color:'#117864'},
 {id:'misc',name:'Miscellaneous',budget:200,color:'#839192'}];
const MONTHS=[{id:'2026-06',label:'June 2026',income:6850,spent:4820},{id:'2026-07',label:'July 2026',income:6850,spent:4965},{id:'2026-08',label:'August 2026',income:7010,spent:5112},{id:'2026-09',label:'September 2026',income:6850,spent:4890},{id:'2026-10',label:'October 2026',income:6925,spent:5048},{id:'2026-11',label:'November 2026',income:6850,spent:4792}];
function seed(){return{month:'2026-11',income:[{src:'Primary salary — Alex',amt:5200},{src:'Partner salary — Sam',amt:1450},{src:'Freelance design',amt:200}],
tx:[
 {id:1,date:'2026-11-01',desc:'Rent — Maple Street apartment',cat:'housing',amt:1850},
 {id:2,date:'2026-11-02',desc:'Weekly groceries — FreshMart',cat:'groceries',amt:148.20},
 {id:3,date:'2026-11-03',desc:'Electricity bill',cat:'utilities',amt:96.40},
 {id:4,date:'2026-11-04',desc:'Bus + metro passes',cat:'transport',amt:120},
 {id:5,date:'2026-11-05',desc:'Dinner — Thai Garden',cat:'dining',amt:54.80},
 {id:6,date:'2026-11-07',desc:'Groceries — FreshMart',cat:'groceries',amt:132.55},
 {id:7,date:'2026-11-08',desc:'Cinema tickets (2)',cat:'entertainment',amt:32},
 {id:8,date:'2026-11-09',desc:'Petrol',cat:'transport',amt:58.30},
 {id:9,date:'2026-11-10',desc:'Internet + mobile',cat:'utilities',amt:89.00},
 {id:10,date:'2026-11-11',desc:'Pharmacy — prescriptions',cat:'health',amt:42.50},
 {id:11,date:'2026-11-12',desc:'Groceries — Green Grocer',cat:'groceries',amt:118.90},
 {id:12,date:'2026-11-13',desc:'Lunch with friends',cat:'dining',amt:38.40},
 {id:13,date:'2026-11-14',desc:'Kids swimming lessons',cat:'education',amt:150},
 {id:14,date:'2026-11-15',desc:'Transfer to savings',cat:'savings',amt:900},
 {id:15,date:'2026-11-16',desc:'Water bill',cat:'utilities',amt:52.75},
 {id:16,date:'2026-11-17',desc:'Groceries — FreshMart',cat:'groceries',amt:141.10},
 {id:17,date:'2026-11-18',desc:'Dentist check-up',cat:'health',amt:53.50},
 {id:18,date:'2026-11-19',desc:'Takeaway pizza',cat:'dining',amt:28.90},
 {id:19,date:'2026-11-20',desc:'Winter jacket',cat:'clothing',amt:88.00},
 {id:20,date:'2026-11-21',desc:'Streaming subscriptions',cat:'entertainment',amt:29.98},
 {id:21,date:'2026-11-22',desc:'Groceries — Green Grocer',cat:'groceries',amt:71.25},
 {id:22,date:'2026-11-23',desc:'Petrol',cat:'transport',amt:61.20},
 {id:23,date:'2026-11-24',desc:'Board games night',cat:'entertainment',amt:45.00},
 {id:24,date:'2026-11-25',desc:'Dinner — Noodle House',cat:'dining',amt:62.10},
 {id:25,date:'2026-11-26',desc:'Household supplies',cat:'misc',amt:84.60},
 {id:26,date:'2026-11-27',desc:'Gift — birthday present',cat:'misc',amt:79.40},
 {id:27,date:'2026-11-14',desc:'Car insurance (monthly)',cat:'transport',amt:72.50},
 {id:28,date:'2026-11-06',desc:'Coffee & bakery',cat:'dining',amt:90.75}],
goals:[
 {id:1,name:'Emergency fund',target:10000,saved:7850,note:'6 months of essential costs'},
 {id:2,name:'Family vacation — Japan',target:2400,saved:1620,note:'Flights + hotel, March 2027'},
 {id:3,name:'New car down payment',target:8000,saved:3200,note:'Replace the 2014 sedan'},
 {id:4,name:'Home renovation — kitchen',target:5000,saved:1150,note:'Cabinets + worktop'}]};}
function load(){try{const s=localStorage.getItem(KEY);if(s){const d=JSON.parse(s);if(d.budgets)CATS.forEach(c=>{if(d.budgets[c.id])c.budget=d.budgets[c.id];});return d;}}catch(e){}const d=seed();save(d);return d;}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
const fmt=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmt0=n=>'$'+Math.round(Number(n)).toLocaleString('en-US');
const catName=id=>(CATS.find(c=>c.id===id)||{name:id}).name;
const catColor=id=>(CATS.find(c=>c.id===id)||{color:'#999'}).color;
function spentByCat(d){const m={};CATS.forEach(c=>m[c.id]=0);d.tx.forEach(t=>{if(m[t.cat]!==undefined)m[t.cat]+=t.amt;});return m;}
function totalIncome(d){return d.income.reduce((a,b)=>a+b.amt,0);}
function totalSpent(d){return d.tx.reduce((a,b)=>a+b.amt,0);}
function donutSVG(d){const spent=spentByCat(d);const total=totalSpent(d)||1;let acc=0;const R=80,C=2*Math.PI*R;
 const segs=CATS.filter(c=>spent[c.id]>0).map(c=>{const frac=spent[c.id]/total;const dash=(frac*C).toFixed(1);const off=(-acc*C).toFixed(1);acc+=frac;return `<circle r="${R}" cx="100" cy="100" fill="none" stroke="${c.color}" stroke-width="34" stroke-dasharray="${dash} ${C.toFixed(1)}" stroke-dashoffset="${off}"/>`;}).join('');
 return `<svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Spending by category chart">${segs}<circle r="62" cx="100" cy="100" fill="#fff"/><text x="100" y="96" text-anchor="middle" font-size="16" font-weight="700">${fmt0(total)}</text><text x="100" y="116" text-anchor="middle" font-size="11" fill="#5d6d7e">spent in Nov</text></svg>`;}
function barsSVG(){const max=Math.max(...MONTHS.map(m=>m.spent),...MONTHS.map(m=>m.income));
 return `<svg viewBox="0 0 560 220" width="100%" height="220" role="img" aria-label="Monthly income vs spending bar chart">${MONTHS.map((m,i)=>{const x=20+i*90;const sh=m.spent/max*150;const ih=m.income/max*150;return `<rect x="${x}" y="${180-sh}" width="34" height="${sh}" fill="#2471a3"/><rect x="${x+38}" y="${180-ih}" width="34" height="${ih}" fill="#1e8449"/><text x="${x+36}" y="200" text-anchor="middle" font-size="11">${m.label.split(' ')[0]}</text><text x="${x+36}" y="216" text-anchor="middle" font-size="10" fill="#5d6d7e">${fmt0(m.spent)}</text>`;}).join('')}<text x="10" y="14" font-size="12" fill="#2471a3">■ Spending</text><text x="110" y="14" font-size="12" fill="#1e8449">■ Income</text></svg>`;}
function txRow(t,editable){return `<tr><td>${t.date}</td><td>${t.desc}</td><td>${catName(t.cat)}</td><td>${fmt(t.amt)}</td>${editable?`<td><button class="secondary" data-del="${t.id}">Delete</button></td>`:''}</tr>`;}
function renderCommon(d){
 document.querySelectorAll('[data-month-label]').forEach(el=>el.textContent='November 2026');
 const ms=document.getElementById('monthSelect'); if(ms){ms.value=d.month; ms.addEventListener('change',()=>{const m=MONTHS.find(x=>x.id===ms.value); if(m){document.querySelectorAll('[data-month-label]').forEach(el=>el.textContent=m.label); const inc=document.getElementById('sumIncome'); if(inc)inc.textContent=fmt0(m.income); const sp=document.getElementById('sumSpent'); if(sp)sp.textContent=fmt0(m.spent); const rem=document.getElementById('sumLeft'); if(rem)rem.textContent=fmt0(m.income-m.spent);}});}
}
document.addEventListener('DOMContentLoaded',()=>{
 const d=load(); const page=document.body.dataset.page||'dashboard'; renderCommon(d);
 const inc=totalIncome(d), spent=totalSpent(d), left=inc-spent;
 const set=(id,v)=>{const el=document.getElementById(id); if(el)el.textContent=v;};
 set('sumIncome',fmt0(inc)); set('sumSpent',fmt0(spent)); set('sumLeft',fmt0(left));
 set('sumRate',Math.round(spent/inc*100)+'%'); set('saveRate',Math.round((spentByCat(d).savings/inc)*100)+'%');
 const donut=document.getElementById('donut'); if(donut)donut.innerHTML=donutSVG(d);
 const bars=document.getElementById('bars'); if(bars)bars.innerHTML=barsSVG();
 const legend=document.getElementById('legend'); if(legend){const s=spentByCat(d); legend.innerHTML=CATS.map(c=>`<div class="row"><span><span style="color:${c.color}">●</span> ${c.name}</span><span>${fmt(s[c.id])} · ${Math.round(s[c.id]/spent*100)}%</span></div>`).join('');}
 const recent=document.getElementById('recentTx'); if(recent){recent.innerHTML=[...d.tx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8).map(t=>txRow(t,false)).join('');}
 // Planner
 const plan=document.getElementById('plannerList'); if(plan){const s=spentByCat(d); plan.innerHTML=CATS.map(c=>{const p=Math.min(100,Math.round(s[c.id]/c.budget*100));const over=s[c.id]>c.budget;return `<div class="card"><div class="row"><strong>${c.name}</strong><span>${fmt(s[c.id])} of ${fmt0(c.budget)}</span></div><div class="progress ${over?'over':''}"><div style="width:${p}%"></div></div><div class="muted">${p}% used · ${over?fmt(s[c.id]-c.budget)+' over budget':fmt(c.budget-s[c.id])+' left'}</div><label>Monthly budget ($)<input type="number" min="0" step="10" value="${c.budget}" data-budget="${c.id}"></label></div>`;}).join('');
  plan.addEventListener('change',e=>{const id=e.target.dataset.budget; if(!id)return; const c=CATS.find(x=>x.id===id); c.budget=Number(e.target.value)||0; d.budgets=d.budgets||{}; d.budgets[id]=c.budget; save(d); document.getElementById('budgetMsg').textContent='Budget saved — '+c.name+' is now '+fmt0(c.budget)+' per month.';});}
 // Transactions page
 const txTable=document.getElementById('txTable'); if(txTable){const draw=(filter)=>{const list=d.tx.filter(t=>!filter||t.cat===filter).sort((a,b)=>b.date.localeCompare(a.date)); txTable.innerHTML=list.map(t=>txRow(t,true)).join('')||'<tr><td colspan="5">No transactions in this category yet.</td></tr>'; set('txCount',list.length+' transactions · '+fmt(list.reduce((a,b)=>a+b.amt,0)));};
  draw(''); const f=document.getElementById('txFilter'); if(f)f.addEventListener('change',()=>draw(f.value));
  txTable.addEventListener('click',e=>{const id=e.target.dataset.del; if(!id)return; d.tx=d.tx.filter(t=>t.id!=id); save(d); location.reload();});
  const form=document.getElementById('addTx'); if(form)form.addEventListener('submit',e=>{e.preventDefault(); const fd=new FormData(form); d.tx.push({id:Date.now(),date:fd.get('date'),desc:fd.get('desc'),cat:fd.get('cat'),amt:Number(fd.get('amt'))}); save(d); location.reload();});}
 // Goals
 const gl=document.getElementById('goalList'); if(gl){const draw=()=>{gl.innerHTML=d.goals.map(g=>{const p=Math.round(g.saved/g.target*100);return `<div class="card"><h3>${g.name}</h3><p class="muted">${g.note}</p><div class="row"><span><strong>${fmt0(g.saved)}</strong> saved</span><span>Target ${fmt0(g.target)} · ${p}%</span></div><div class="goalbar"><div style="width:${Math.min(100,p)}%"></div></div><p>${fmt0(g.target-g.saved)} to go</p><form class="addSave" data-goal="${g.id}"><label>Add to this goal ($)<input type="number" min="1" step="5" value="50" required></label><button type="submit">Add savings</button></form></div>`;}).join('');};
  draw(); gl.addEventListener('submit',e=>{e.preventDefault(); const g=d.goals.find(x=>x.id==e.target.dataset.goal); g.saved+=Number(new FormData(e.target).get('amt')||e.target.querySelector('input').value); save(d); draw(); document.getElementById('goalMsg').textContent='Saved! '+g.name+' is now '+fmt0(g.saved)+' of '+fmt0(g.target)+'.';});
  const gf=document.getElementById('addGoal'); if(gf)gf.addEventListener('submit',e=>{e.preventDefault(); const fd=new FormData(gf); d.goals.push({id:Date.now(),name:fd.get('name'),target:Number(fd.get('target')),saved:Number(fd.get('saved'))||0,note:fd.get('note')||''}); save(d); location.reload();});}
 // Calculator
 const calc=document.getElementById('calcForm'); if(calc){const run=()=>{const incN=Number(document.getElementById('calcIncome').value)||0; set('cNeeds',fmt0(incN*0.5)); set('cWants',fmt0(incN*0.3)); set('cSave',fmt0(incN*0.2));};
  calc.addEventListener('input',run); run();
  const gf2=document.getElementById('goalCalc'); if(gf2){const run2=()=>{const t=Number(document.getElementById('gcTarget').value)||0,cur=Number(document.getElementById('gcCurrent').value)||0,mo=Number(document.getElementById('gcMonths').value)||1; set('gcResult','Save '+fmt0(Math.max(0,(t-cur)/mo))+' per month for '+mo+' months to reach '+fmt0(t)+'.');}; gf2.addEventListener('input',run2); run2();}}
 const reset=document.getElementById('resetDemo'); if(reset)reset.addEventListener('click',()=>{localStorage.removeItem(KEY); location.reload();});
});
