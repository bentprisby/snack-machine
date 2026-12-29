const key='snacklab35-v1'
let m=JSON.parse(localStorage.getItem(key))||initial()
const app=document.querySelector('main'),dialog=document.querySelector('dialog')
const icons={
 tool:'M14 6a5 5 0 0 0-6 6l-6 6 4 4 6-6a5 5 0 0 0 6-6l-3 3-4-4z',
 back:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
 bag:'M4 8h16l1 13H3zM9 10V6a3 3 0 0 1 6 0v4',
 log:'M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4 0v5l3 2',
 arrow:'M4 12h16m-6-6 6 6-6 6'}
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`
function pack([id,,,qty,c,label,k]){
 const bar=k==='bar',cookie=k==='cookie'
 const shape=bar?'M3 20H77L75 37 77 54H3L5 37Z':'M13 3H67Q63 34 68 69H12Q17 34 13 3'
 const piece={
 chip:'<ellipse rx="10" ry="6" fill="#ffe578" stroke="#d89031"/><path d="M-7 0Q0 5 7-1" fill="none" stroke="#fff4bb"/>',
 puff:'<path d="M-6 2Q0-6 6 0" stroke="#ffca42" stroke-width="7" fill="none" stroke-linecap="round"/>',
 gum:'<circle r="6" stroke="#ffe863" stroke-width="5" fill="none"/>',
 pop:'<path fill="#ffffdb" d="M-7 0Q-10-7-3-6Q2-12 5-5Q13 0 6 4Q2 10-2 5Q-9 7-7 0"/>',
 nut:'<ellipse rx="8" ry="5" fill="#ffcf86" stroke="#ad622a"/>',
 cookie:'<circle r="11" fill="#efa958" stroke="#8a4728"/><path stroke="#673224" stroke-width="4" d="M-4-4h3M2 3h3M-4 5h2M4-5h2"/>'
 }[k]
 return `<svg class="pack" viewBox="0 0 80 74" aria-hidden="true"><defs><linearGradient id="g${id}"><stop stop-opacity=".25"/><stop offset=".19" stop-color="white" stop-opacity=".3"/><stop offset=".35" stop-color="white" stop-opacity="0"/><stop offset=".78" stop-opacity="0"/><stop offset="1" stop-opacity=".29"/></linearGradient></defs>
 <g transform="rotate(${bar?-12:-5} 40 36)"><path d="${shape}" fill="${c}"/><path d="${shape}" fill="url(#g${id})"/>
 <path stroke="white" opacity=".45" stroke-width="4" stroke-dasharray="1 2" d="${bar?'M6 21v32M74 21v32':'M14 6h52M14 66h52'}"/>
 ${bar?'':`<path d="M16 42Q35 49 65 35L66 61H14Z" fill="white" opacity=".18"/><ellipse cx="40" cy="16" rx="9" ry="3" fill="#fff6bb"/>`+[0,1,2].map(i=>`<g transform="translate(${29+11*i} ${i===1?54:48}) rotate(${i*48-28})">${piece}</g>`).join('')}
 <text x="40" y="${bar?43:34}" fill="white" stroke="#322135" stroke-width="2.5" paint-order="stroke" text-anchor="middle" font-family="Arial" font-size="17" font-weight="1000" font-style="italic" textLength="${bar?51:44}" lengthAdjust="spacingAndGlyphs">${label}</text></g></svg>`
}
function run(type,id,value){
 const e=act(m,type,id,value)
 if(!e)return
 localStorage.setItem(key,JSON.stringify(m));dialog.close();render()
 if(type==='buy'||type==='cancel'&&e.returned)popup(`<h2>${type==='buy'?'Enjoy your '+m.slots[e.id].name+'!':'Money returned'}</h2>${type==='buy'?pack(catalog.find(r=>r[0]===e.id)):''}<p>${type==='buy'?'Change':'Refund'} returned <b>${money(e.returned)}</b></p>`)
}
function popup(html){document.querySelector('#modal').innerHTML=html;dialog.showModal()}
function pick(id){
 if(!m.service)return run('pick',id)
 const s=m.slots[id]
 popup(`<h2>${id} · ${s.name}</h2><form onsubmit="event.preventDefault();run('save','${id}',{price:Math.round(this.price.value*100),qty:+this.qty.value})"><label>Price in dollars<input required name="price" type="number" min="1" max="5.50" step=".01" value="${(s.price/100).toFixed(2)}"></label><label>Stock after refill (up to 10)<input required name="qty" type="number" min="${s.qty}" max="10" value="${s.qty}"></label><button class="primary">Save changes</button></form>`)
}
function historyList(events){
 return events.map(e=>`<div class="event"><time>${new Date(e.time).toLocaleString()}</time>${e.message}<small>${e.from} → ${e.to}</small></div>`).join('')||'<p>No activity yet.</p>'
}
localStorage.setItem(key,JSON.stringify(m))
function simulator(){
 const s=m.slots[m.id],st=state(m),idle=st==='Idle'
 return `<div class="heading"><h1>Vending machine</h1><button onclick="run('${m.service?'exit':'enter'}')" ${!idle&&!m.service?'disabled title="Complete or cancel your order first"':''}>${icon('tool')}${m.service?'Exit service':'Service mode'}</button></div>
 <div class="layout"><section class="cabinet"><div class="marquee"><strong>Snackbox</strong><div class="vents"></div><span>● &nbsp;${m.service?'SERVICE':'ONLINE'}</span></div>
 <div class="grid">${catalog.map(row=>{
 const [id,name]=row,{qty,price}=m.slots[id]
 return `<button class="slot" onclick="pick('${id}')" aria-pressed="${id===m.id}" ${!qty&&!m.service?'disabled':''} title="${name} · ${qty} left"><small>${id}</small>${pack(row)}<span>${name}</span><b>${m.service?qty+' / 10':qty?money(price):'Sold out'}</b></button>`
 }).join('')}</div><div class="tray">▼ &nbsp; PICK UP HERE &nbsp; ▼</div></section>
 <aside><section class="panel">${m.service?`<h2>Service mode</h2><p>Choose a slot to refill it or edit its price. Each slot holds 10 snacks.</p><p>Randomizing replaces all 35 prices with amounts from $1 to $5.50 in 25¢ steps.</p><button class="primary" onclick="if(confirm('Replace all current prices?'))run('shuffle')">Randomize prices</button>`:
 `<div class="display"><div>YOUR CREDIT <em>● ${st}</em></div><strong>${money(m.credit)}</strong><span>${s?st==='Ready'?'Change due '+money(m.credit-s.price):'Insert '+money(s.price-m.credit)+' more':m.credit?'Choose a snack':'Select a snack or insert money'}</span></div>
 <h3>Insert money</h3><div class="coins">${[1,5,10,25,100,500].map(n=>`<button onclick="run('pay',null,${n})" ${m.credit+n>1000?'disabled':''}><i class="cash c${n}">${n<100?n:'$'}</i>${n<100?n+'¢':'$'+n/100}</button>`).join('')}</div>
 <p class="limit">Simulated cash · $10 credit limit</p>
 <div class="selection">${s?pack(catalog.find(r=>r[0]===m.id)):icon('bag')}<div><small>${s?m.id+' · '+s.qty+' left':'Selection'}</small><b>${s?s.name:'No snack selected'}</b></div><b>${s?money(s.price):'—'}</b></div>
 <button class="primary" onclick="run('buy')" ${st!=='Ready'?'disabled':''}>Buy snack ${icon('arrow')}</button>
 <button class="refund" onclick="run('cancel')" ${idle?'disabled':''}>${icon('back')} Cancel & refund</button>`}</section>
 <section class="panel activity"><div class="row"><b>${icon('log')} Activity</b><button onclick="popup('<h2>Activity log</h2>'+historyList(m.events))">View all</button></div>${historyList(m.events.slice(0,1))}</section></aside></div>`
}
function table(rows){return '<div class="scroll"><table>'+rows.map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table></div>'}
const docs={
 states:()=>`<h1>State machine</h1><p>Current state <b>${state(m)}</b>. The machine checks the credit and selected price after every payment or selection.</p>
 <section class="panel diagram">${['Idle → Selected → Ready → Idle','Idle → Funded → Ready → Idle','Idle → Service → Idle'].map((line,i)=>`<p>${['Pick first, pay enough, then buy','Pay first, pick an affordable snack, then buy','Enter service, update stock or prices, then exit'][i]}</p><div>${line.split(' → ').map(a=>`<b class="${a===state(m)?active:''}">${a}</b>`).join(' → ')}</div>`).join('')}</section>
 <h2>Transition matrix</h2><p>Read across from the current state. A dash means the action is blocked.</p>${table([
 ['From','Insert cash','Pick / switch','Buy','Cancel','Enter service','Edit / shuffle','Exit'],
 ['Idle','Funded','Selected','—','—','Service','—','—'],
 ['Funded','Funded','Check price','—','Idle','—','—','—'],
 ['Selected','Check price','Check price','—','Idle','—','—','—'],
 ['Ready','Ready','Check price','Idle','Idle','—','—','—'],
 ['Service','—','—','—','—','—','Service','Idle']])}
 <p><b>Check price</b> leads to Ready when credit covers the price and Selected otherwise. Sold-out picks and payments above the $10 credit limit leave the state unchanged.</p><p>Buying dispenses one item and returns excess credit. Cancel returns all credit. Both clear the selection immediately.</p>`,
 model:()=>`<h1>Data model</h1><p>One simulated machine owns 35 slots, one active session and a history of events. All amounts are integer US cents.</p>${table([
 ['Record','Fields','Rules'],
 ['Slot','Code (key), name, price, quantity','A1–E7 · $1–$5.50 · 0–10 units'],
 ['Session','Selected slot code (optional), credit, service flag','Credit ranges from 0 to 1,000 cents. State is derived.'],
 ['Event','Timestamp, type, slot code, amount, returned cash, ending credit, previous and next states, message','One entry per accepted action. Price and stock edits include old and new values.']])}
 <h2>Live inventory matrix</h2><p>Each cell shows price and stock on hand.</p>${table([['Row',1,2,3,4,5,6,7],...Array.from('ABCDE',r=>[r,...Array.from('1234567',c=>{const s=m.slots[r+c];return money(s.price)+'<br>'+s.qty+' left'})])])}
 <p>Data stays in this browser on this site. This demo assumes unlimited change and successful dispensing. Service access is open for testing.</p>`,
 stories:()=>`<h1>User stories</h1>${table([
 ['As a…','I want to…','So I can…','Acceptance criteria'],
 ['Customer','See snacks and prices','Compare options','All 35 slots show a code, name and price or sold-out status. Empty slots cannot be bought.'],
 ['Customer','Insert cash before or after picking','Pay in either order','Each accepted coin or bill increases credit. Any shortfall is shown.'],
 ['Customer','Switch snacks','Change my choice without losing credit','The new price determines whether Buy is enabled.'],
 ['Customer','Buy one snack','Get my snack and change','Stock drops by one. Change equals credit minus price. Credit resets to zero.'],
 ['Customer','Cancel before buying','Get all my money back','The selection clears, credit is refunded and inventory stays unchanged.'],
 ['Operator','Refill a slot','Make sold-out items available','Service opens only from Idle. Refilling to 1–10 units restores sales after exit.'],
 ['Operator','Update prices','Adjust what customers pay','Save a price from $1 to $5.50 or randomize all prices. Updates survive reload.'],
 ['Operator','Review activity','Check sales, refunds and edits','View all lists timestamped actions and state changes newest first.']])}`
}
const active='active'
function render(){
 const page=location.hash.slice(1)||'simulator'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle(active,a.hash==='#'+page))
 app.innerHTML=Object.hasOwn(docs,page)?'<article>'+docs[page]()+'</article>':simulator()
}
onhashchange=()=>{render();scrollTo(0,0)}
render()
