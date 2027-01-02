'use strict'
const root=document.querySelector('#app'),base='https://yougaoren.com/cookbook/'
const offline=!!window.BOOK, params=new URLSearchParams(location.search)
const page=offline?Number(params.get('dish')):Number(document.body.dataset.dish)
let lang=params.get('lang')||'both'
if(!['zh','en','both'].includes(lang)) lang='both'
let data,selected=Number(params.get('group'))||0,sort=params.get('sort')||'default',query=params.get('q')||''
const t=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+' · '+en
const pair=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'<span class="en" lang="en">'+en+'</span>'
const groups=[['全部','All'],['先试这几道','Start here'],['20 分钟内','Quick meals'],['麻辣菜','Mala'],['凉拌','Cold dishes'],['蒸锅','Steamed'],['炒菜','Stir-fries'],['煮炖','Soups & braises'],['电饭煲','Rice cooker'],['空气炸锅','Air fryer'],['面食小吃','Noodles & snacks'],['宝宝菜','Toddlers'],['亲子同锅饭','Family rice meals'],['家常精选','Home favourites']]
const kid=r=>r.n>=151&&r.n<=190, family=r=>r.n>=181&&r.n<=190, favourite=r=>r.n>=191&&r.n<=217
const mala=r=>r.n>=101&&r.n<=150
const allergens={E:['蛋','egg'],S:['大豆','soy'],M:['牛奶','milk'],W:['小麦','wheat'],F:['鱼','fish'],C:['甲壳类（虾）','crustaceans (shrimp)'],O:['燕麦（核对含麸质谷物标识）','oats (check gluten labeling)']}
function childNote(r){
 const codes=r&&r.allergen!=='-'?[...r.allergen]:[]
 const risk=codes.length?'<p><b>'+t('留意过敏原','Allergen alert')+'</b>　'+pair(codes.map(k=>allergens[k][0]).join('、'),codes.map(k=>allergens[k][1]).join(', '))+'</p>':''
 return '<div class="guide child"><b>'+((r?family(r):selected===12)?t('亲子同锅饭 · 2 位大人和 1 名 2–3 岁孩子','Family rice meals · 2 adults and 1 child aged 2–3'):t('宝宝菜 · 2–3 岁','Toddlers · Ages 2–3'))+'</b>'+risk+'<p>'+pair('用量是整次制作量，先少量盛出，按孩子食欲添。给孩子的部分先盛出，大人再另调味。','Amounts are for the whole batch. Start small and follow your child’s appetite. Set aside their portion before seasoning the rest.')+'</p><details><summary>'+t('上桌前检查','Before serving')+'</summary><p>'+pair('让孩子坐直，成人全程看护。按咀嚼能力剪短、切小或压碎，检查硬块、鱼刺、骨头和外壳，搅匀试温。示意图里的食物大小不代表入口大小。','Seat children upright and supervise throughout. Snip, cut or mash to suit chewing ability. Remove hard pieces, bones and shells. Stir and test temperature. The illustration does not show bite sizes.')+'</p><p>'+pair('过敏原提示仅供参考，逐项检查配料表和交叉接触警示，已知过敏的食材不要用。米饭用新鲜熟饭，乳品选巴氏杀菌产品，肉蛋鱼虾彻底煮熟。','Check all ingredients and cross-contact warnings even if there is no alert. Avoid known allergens. Use freshly cooked rice and pasteurized dairy. Cook meat, eggs, fish and shrimp through.')+'</p><a target="_blank" rel="noopener" href="https://www.fhs.gov.hk/'+(lang==='en'?'english':'tc_chi')+'/health_info/child/12185.html">'+t('香港卫生署','Hong Kong DH')+' ↗</a>　<a target="_blank" rel="noopener" href="https://www.nhs.uk/best-start-in-life/baby/weaning/safe-weaning/preparing-food-safely/">NHS ↗</a></details></div>'
}
const groupOrder=[0,1,13,12,11,2,3,4,5,6,7,8,9,10]

const group=r=>family(r)?12:kid(r)?11:r.n>140&&r.n<=150||r.g===10?10:[0,4,5,8,9,7,6][r.g]
const label=g=>t(...groups[g])
const time=r=>t(r.time+' 分钟',r.time+' min')
const photo=r=>offline?window.PHOTOS[r.n-1]:'img/'+r.n+'.webp?v=home209'
const url=(n,share=false)=>{
 const p=new URLSearchParams({lang})
 if(offline&&!share&&n)p.set('dish',n)
 if(!n||!share){if(selected)p.set('group',selected);if(query)p.set('q',query);if(sort!=='default')p.set('sort',sort)}
 return (share?base:offline?location.href.split(/[?#]/)[0]: './')+(n&&(!offline||share)?n+'.html':'')+'?'+p
}
if(!groups[selected])selected=0
function remember(){
 const u=new URL(location.href)
 u.search=new URL(url(page),location.href).search
 try{history.replaceState(null,'',u)}catch{}
}
const picks=[1,55,12,51,71,81,3,22,61,101,2,13,52,53,72,73,113,116,120,123,140,149]
function rank(r){if(selected===13)return r.n>=210?r.n-210:r.n;if(kid(r))return 120000+r.n;let i=picks.indexOf(r.n);return i<0?1000+group(r)*10000+Number(r.time):i}
function order(a,b){return (sort==='time'?a.time-b.time:sort==='number'?a.n-b.n:rank(a)-rank(b))||a.n-b.n}
function header(){
 document.documentElement.lang=lang==='en'?'en':'zh-CN'
 root.innerHTML='<header><a href="'+(offline?base+'../':'../')+'">← '+t('有高人','Yougaoren')+'</a><div class="language">'+[['zh','中文'],['both','双语'],['en','English']].map(([k,s])=>'<button data-lang="'+k+'" aria-pressed="'+(lang===k)+'" class="'+(lang===k?'active':'')+'">'+s+'</button>').join('')+'</div></header><main></main><footer class="note">'+pair('参考下厨房改编，宝宝菜按 2–3 岁调整了食材与做法。图片为 AI 成品示意图。原谱和分享链接需联网打开。','Inspired by Xiachufang. Toddler ingredients and methods are adapted for ages 2–3. AI-generated serving illustrations. Source and shared links require internet access.')+'</footer>'
 root.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{const y=scrollY;lang=b.dataset.lang;remember();render();scrollTo(0,y)})
}
const guide=()=>'<div class="guide"><details><summary>'+t('量勺、火候与熟度','Measures, heat & doneness')+'</summary><p>'+pair('亲子饭为两大一小，其他家常菜约两人份，宝宝菜按整次制作量。1 汤匙为 15 毫升，1 茶匙为 5 毫升。用时为估算，解冻及长时间泡发需提前安排。上汽指锅内持续冒汽。微沸时汤面只有小泡。','Family meals serve two adults and a toddler. Other recipes serve about two, except toddler recipes which give batch amounts. 1 tbsp is 15 ml and 1 tsp is 5 ml. Times are estimates. Allow extra time for thawing and long soaks. Start steaming times at steady steam. A gentle simmer shows small bubbles.')+'</p><p>'+pair('生熟工具分开。肉类最厚处中心至少 75°C，测温避开骨头。贝类中心达 90°C 并保持 90 秒，或沸水煮至开壳后再煮 3 至 5 分钟，弃掉未开口的。电饭煲遵守设备水位和适用程序。','Separate raw and cooked utensils. Check meat reaches at least 75°C in the thickest part away from bone. Cook bivalves to 90°C for 90 seconds or boil for 3–5 minutes after shells open. Discard unopened shells. Observe cooker fill levels and supported programs.')+' <a target="_blank" rel="noopener" href="https://www.cfs.gov.hk/tc_chi/consumer_zone/safefood_all/five_keys_apply_cook.html">'+t('食安中心','Hong Kong CFS')+' ↗</a></p></details><details><summary>'+t('麻辣入门','Cooking with Sichuan pepper & chili')+'</summary>'+[
['麻味来自花椒，辣味来自辣椒。第一次先放一半干辣椒，怕麻就把花椒粉留到最后试加。火锅底料和豆瓣都含盐，尝熟汤后再调盐。','Peppercorns add a numbing tingle, chilies add heat. Start with half the chilies and adjust ground pepper at the end. Hot pot base and chili bean paste are salty. Taste cooked broth first.'],
['水汽多、咕嘟响时先让水分散去，锅底只剩细密油泡时更容易煸香。转小火，把豆瓣推散，等油变橘红再加汤。锅先离火，沿边慢加，防止飞溅。','Let moisture evaporate until bubbling becomes a fine sizzle. Turn low and spread out the bean paste until the oil turns orange-red. Remove from heat and slowly add broth down the side to limit splashes.'],
['整粒花椒冷油小火下锅，出香加干辣椒，刚变深红就下主菜。花椒粉和花椒油晚放更香。若已焦苦，换掉香料和油。','Warm whole peppercorns gently from cold oil. Add chilies when fragrant and the main ingredient when chilies turn deep red. Add ground pepper or pepper oil late. Replace burnt spices and oil.'],
['太辣时用无盐清汤替换部分红汤，干锅则加焯熟沥干的菜，凉拌菜可换碗后少量加回原汁。','If too spicy, replace some broth with unsalted stock. Add cooked drained vegetables to dry pots. Lift cold dishes out and add the dressing back sparingly.']
].map(x=>'<p>'+pair(...x)+'</p>').join('')+'</details></div>'
function menu(){
 document.title=t('今天吃什么','What’s for Dinner?')+' | Yougaoren'
 document.querySelector('main').innerHTML='<div class="over">YOUGAOREN　/　'+t('217 道家常菜','217 RECIPES')+'</div><h1>'+pair('今天吃什么','What’s for Dinner?')+'</h1><p>'+pair('从容易上手的菜开始。每道都讲做法、原因和补救方法。','Start with approachable dishes. Each recipe explains the steps, why they work and how to fix common problems.')+'</p><div id="advice"></div><div class="bar"><input type="search" id="q" aria-label="'+t('搜索','Search')+'" placeholder="'+t('菜名或食材','Dish or ingredient')+'"><select id="category" aria-label="'+t('分类','Category')+'">'+groupOrder.map(i=>'<option value="'+i+'">'+label(i)+'</option>').join('')+'</select><select id="sort" aria-label="'+t('排序','Sort')+'">'+[['default',t('推荐','Top picks')],['time',t('用时','Time')],['number',t('编号','Number')]].map(([k,s])=>'<option value="'+k+'">'+s+'</option>').join('')+'</select></div><nav class="tools"></nav><p id="stats" class="note" aria-live="polite"></p><div class="grid"></div>'
 const q=document.querySelector('#q'),chooser=document.querySelector('#sort'),category=document.querySelector('#category'); category.value=selected;category.onchange=()=>{selected=+category.value;remember();cards()}
 q.value=query;chooser.value=sort
 q.oninput=()=>{query=q.value;cards();remember()}
 chooser.onchange=()=>{sort=chooser.value;cards();remember()}
 cards()
}
function matches(){
 let key=query.trim().toLowerCase().replaceAll('西红柿','番茄').replaceAll('马铃薯','土豆').split(/\s+/)
 return data.filter(r=>(!selected||selected===1&&r.f||selected===2&&r.time<=20||selected===3&&mala(r)||selected===13&&favourite(r)||selected===group(r))&&key.every(w=>[r.n,r.id,favourite(r)?groups[13].join(" "):"",r.name,r.en.name,kid(r)?'宝宝菜 幼儿 2岁 3岁 toddler baby kids':'' ,r.ing,...r.en.items,...groups[group(r)],mala(r)?'麻辣 mala':''].join(' ').toLowerCase().includes(w))).sort(order)
}
function cards(){
 const found=matches()
 const advice=document.querySelector('#advice'),mode=String(selected)
 if(advice.dataset.mode!==mode){
  advice.dataset.mode=mode
  const shortcuts=[[13,'家常精选 · 27 道','27 home favourites'],[12,'亲子同锅饭 · 10 道','10 family rice meals'],[11,'宝宝菜 · 2–3 岁 · 30 道','Ages 2–3 · 30 recipes']]
  advice.innerHTML=selected===11||selected===12?childNote():selected===13?'<div class="guide">'+pair('按下厨房链接整理的家常版，点进每道菜可查看原链接。','Home adaptations with a link to each original on Xiachufang.')+'</div>'+guide():(selected===0?shortcuts.map(([i,z,e])=>'<a class="btn kidlink" href="?group='+i+'&lang='+lang+'">'+t(z,e)+' →</a> ').join(''):'')+guide()
 }
 document.querySelector('#category').value=selected;const nav=document.querySelector('nav')
 nav.innerHTML=groupOrder.map(i=>'<button class="'+(selected===i?'active':'')+'" aria-pressed="'+(selected===i)+'">'+label(i)+'</button>').join('')
 Array.from(nav.children).forEach((b,i)=>b.onclick=()=>{selected=groupOrder[i];remember();cards()})
 document.querySelector('#stats').textContent=t(found.length+' 道菜',found.length+' recipes')
 document.querySelector('.grid').innerHTML=found.map((r,i)=>'<a class="card" href="'+url(r.n)+'"><img loading="'+(i<6?'eager':'lazy')+'" width="260" height="260" style="height:auto" alt="" src="'+photo(r)+'"><section><small>'+String(r.n).padStart(3,'0')+'　'+label(group(r))+'</small><h3>'+pair(r.name,r.en.name)+'</h3></section><p class="note">'+time(r)+(mala(r)?'　'+t('麻辣','Mala'):kid(r)?'　'+t('2–3 岁','Ages 2–3'):'')+'</p></a>').join('')||'<button class="empty">'+t('没有匹配项，清除筛选','No matches. Clear filters')+'</button>'
 const empty=document.querySelector('.empty');if(empty)empty.onclick=()=>{selected=0;query='';remember();menu()}
}
const checks=new Set()
function recipe(r){
 let en=r.en
 if(!selected&&!query&&(kid(r)||favourite(r)))selected=favourite(r)?13:group(r)
 document.title=t(r.name,en.name)+' | '+t('今天吃什么','What’s for Dinner?')+' | Yougaoren'
 let sorted=matches();if(sorted.length<2||!sorted.includes(r))sorted=data.filter(x=>!kid(r)||kid(x)).sort(order);let idx=sorted.indexOf(r),previous=sorted.at(idx-1),next=sorted[(idx+1)%sorted.length]
 const line=(id,html)=>'<label><input type="checkbox" value="'+id+'" '+(checks.has(id)?'checked':'')+'>'+html+'</label>'
 const name=x=>pair(x.name,x.en.name)
 document.querySelector('main').innerHTML='<div class="detail"><div class="row"><a class="btn" href="'+url(0)+'">← '+t('菜单','Menu')+'</a><div class="tools"><button id="copy">'+t('复制链接','Copy link')+'</button><button id="share" class="primary">'+t('分享','Share')+' ↗</button></div></div><p role="status" id="feedback"></p><div class="hero"><img fetchpriority="high" src="'+photo(r)+'" alt=""><div><small>#'+r.n+'　'+label(group(r))+'</small><h1>'+name(r)+'</h1><p>'+(family(r)?t('两大一小','2 adults + 1 child'):kid(r)?t('2–3 岁','Ages 2–3'):t('约 2 人份','Serves 2'))+'　'+time(r)+'</p><p class="note">'+t('AI 成品示意图','AI illustration')+'</p></div></div>'+(kid(r)?childNote(r):'')+'<div class="columns"><aside class="pantry"><h2>'+t('备料','Ingredients')+'</h2><p class="note">'+pair('1 汤匙 15 毫升，1 茶匙 5 毫升','1 tbsp = 15 ml, 1 tsp = 5 ml')+'</p><div id="items">'+r.ing.split('、').map((x,i)=>line('i'+i,'<span class="copy">'+pair(x,en.items[i])+'</span>')).join('')+'</div></aside><section class="steps"><h2>'+t('跟着做','Method')+'</h2>'+r.steps.map((s,i)=>'<div class="step">'+line('s'+i,'<span class="number">'+(i+1)+'</span><span class="copy">'+pair(s,en.steps[i])+'</span>')+(r.why[i]?'<div class="reason"><b>'+t('为什么这样做','Why this works')+'</b>'+pair(r.why[i],en.why[i])+'</div>':'')+'</div>').join('')+'<div class="fix"><b>'+t('怎么补救','Troubleshooting')+'</b>'+pair(r.fix,en.fix)+'</div><p class="note">'+pair('时间按食材厚度调整，肉类测温避开骨头，中心至少 75°C。','Adjust time for thickness. Check meat reaches at least 75°C away from bone.')+'</p>'+(favourite(r)?'<p class="note">'+(r.checkedSource?pair('已核对下厨房原谱。用量和时间按家用量勺与设备估算，另补充了火候判断和补救方法。','Checked against the original. Quantities and times are home cooking estimates. Cues and troubleshooting have been added.'):pair('根据原谱调整用量和步骤。','Adapted quantities and instructions.'))+'</p>':'')+'<a href="https://'+(favourite(r)?'www':'m')+'.xiachufang.com/recipe/'+r.id+'/" target="_blank" rel="noopener">'+(kid(r)?t('下厨房灵感来源（做法有调整）','Xiachufang inspiration (adapted)'):t('下厨房参考菜谱','Xiachufang source (Chinese)'))+' ↗</a></section></div>'+(kid(r)?'':guide())+'<nav class="foot"><a href="'+url(previous.n)+'">← '+name(previous)+'</a><a href="'+url(next.n)+'">'+name(next)+' →</a></nav></div>'
 const link=url(r.n,true),msg=document.querySelector('#feedback')
 async function copy(){try{await navigator.clipboard.writeText(link);msg.textContent=t('链接已复制','Link copied')}catch{msg.innerHTML='<input id="manual" readonly aria-label="URL">';let input=msg.firstChild;input.value=link;input.select()}}
 document.querySelector('#copy').onclick=copy
 document.querySelector('#share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:document.title,url:link});return}catch(e){if(e.name==='AbortError')return}}await copy()}
 document.querySelector('main').onchange=e=>{const c=e.target;if(c.checked)checks.add(c.value);else checks.delete(c.value)}
}
function render(){header();if(page&&data[page-1])recipe(data[page-1]);else menu()}
async function start(){
 const [zh,en]=offline?window.BOOK:await Promise.all(['zh','en'].map(async s=>{const r=await fetch('./'+s+'.json?v=jan217');if(!r.ok)throw Error(r.status);return r.json()}))
 data=zh.map((r,i)=>({...r,en:en[i]}));render()
}
start().catch(e=>{console.error(e);root.textContent='载入失败，请刷新重试。 Could not load recipes. Please refresh.'})
