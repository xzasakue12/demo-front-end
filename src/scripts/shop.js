const catalog = [
  [1,'Pulse One','ไร้สาย',3490,'ครอบหูอะลูมิเนียมปัดลาย ไดรเวอร์ไทเทเนียม 40 มม. ฟังต่อเนื่องได้ 35 ชั่วโมง'],
  [5,'Cloud Ivory','ไร้สาย',4290,'ฟองน้ำเนื้อนุ่ม ระบบตัดเสียงรบกวน และโหมดฟังเสียงรอบข้าง'],
  [4,'Arc Mini','อินเอียร์',1890,'เคสชาร์จขนาดพกพา จุกหูฟังสามขนาด สำหรับการเดินทาง'],
  [3,'Studio Copper','มีสาย',2690,'เสียงกลางชัด สายถักพร้อมหัวต่อ 3.5 มม. สำหรับการซ้อมดนตรี'],
  [0,'Focus Pro','ไร้สาย',5490,'เชื่อมต่อสองอุปกรณ์ สลับจากฟังเพลงไปประชุมได้ทันที'],
  [2,'Line 02','มีสาย',1290,'หูฟังแบบแนบหูน้ำหนักเบา เสียบสายแล้วฟังได้ทันที ไม่ต้องชาร์จ']
].map(([id,name,type,price,description])=>({id,name,type,price,description}))
const $ = selector=>document.querySelector(selector)
const money = value=>'฿'+value.toLocaleString('en-US')
const dialog=$('dialog')
const storageKey='waveform-basket-v2'
let filter='ทั้งหมด'
let activeFinish='Graphite Black'
let cart={}

window.addEventListener('waveform:finish',e=>{
  if(e.detail?.label)activeFinish=e.detail.label
})

try {
  const saved=JSON.parse(localStorage.getItem(storageKey))
  if(saved && typeof saved==='object'){
    for(const [key,qty] of Object.entries(saved)){
      const [idStr]=key.split('::')
      const found=catalog.find(item=>item.id===Number(idStr))
      if(found && Number.isInteger(qty) && qty>0 && qty<=99) cart[key]=qty
    }
  }
} catch {}

function keyFor(id, finish){
  return Number(id)===1 ? `1::${finish||activeFinish}` : String(id)
}
function parseKey(key){
  const [idStr, finish]=key.split('::')
  const product=catalog.find(item=>item.id===Number(idStr))
  return product ? {...product, key, finish: finish||''} : null
}
function update(){
  $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
  try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}
}
function render(){
  const order=Number($('#sort').value)
  $('#products').innerHTML=catalog.filter(p=>filter==='ทั้งหมด'||p.type===filter)
    .sort((a,b)=>order*(a.price-b.price)).map(p=>`
    <article><button class="photo" data-action="view" data-id="${p.id}" aria-label="ดู ${p.name}"><img src="${p.id===1?'images/pulse.webp':'images/'+p.id+'.jpg'}" alt="${p.name}"></button>
    <div class="row meta"><div><span class="muted">${p.type}</span><h3>${p.name}</h3><strong>${money(p.price)}</strong></div>
    <button class="add" data-action="add" data-id="${p.id}" aria-label="เพิ่ม ${p.name} ลงตะกร้า">＋</button></div></article>`).join('')
}
function show(title,body){
  $('#panel').innerHTML='<small class="eyebrow">WAVEFORM STUDIO</small><h2 id="title" tabindex="-1">'+title+'</h2>'+body
  if(!dialog.open)dialog.showModal()
  $('#title').focus()
}
function basket(review=false){
  const items=Object.entries(cart).map(([k,qty])=>{
    const item=parseKey(k)
    return item ? {...item, qty} : null
  }).filter(Boolean)
  if(!items.length)return show('ตะกร้าของคุณยังว่าง','<p class="muted">เลือกหูฟังที่สนใจจากคอลเลกชันหรือปรับแต่งสี Pulse One ด้านบน</p><button class="black" data-action="browse">เลือกดูหูฟัง</button>')
  const rows=items.map(({key,name,finish,price,qty})=>`<div class="row item"><div><b>${name}</b>${finish?`<span class="variant">${finish}</span>`:''}<br><span class="price-sub">${money(price*qty)}</span></div>
  ${review?`<span class="qty-static">× ${qty}</span>`:`<div class="qty"><button data-action="minus" data-key="${key}" aria-label="ลด ${name}">−</button><span>${qty}</span><button data-action="add-key" data-key="${key}" aria-label="เพิ่ม ${name}" ${qty>=99?'disabled':''}>+</button></div>`}</div>`).join('')
  const total=items.reduce((sum,p)=>sum+p.price*p.qty,0)
  show(review?'ตรวจสอบคำสั่งซื้อ':'ตะกร้าของคุณ',rows+`<div class="summary"><p class="row total"><span>ยอดรวม</span><b>${money(total)}</b></p>
  <span class="muted">ร้านค้าตัวอย่าง ไม่มีการชำระเงินหรือจัดส่งจริง</span>
  <button class="black" data-action="${review?'finish':'review'}">${review?'ยืนยันคำสั่งซื้อจำลอง':'ตรวจสอบรายการ'} →</button>
  <button class="ghost" data-action="${review?'cart':'browse'}">${review?'แก้ไขตะกร้า':'เลือกสินค้าต่อ'}</button></div>`)
}
$('#filters').innerHTML=['ทั้งหมด',...new Set(catalog.map(p=>p.type))].map(t=>`<button data-action="filter" aria-pressed="${filter===t}">${t}</button>`).join('')
$('#sort').onchange=render
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]')
  if(!button)return
  const {action,id,key,finish}=button.dataset
  const p=catalog.find(item=>item.id===Number(id))
  switch(action){
    case 'filter':
      filter=button.textContent
      for(const el of $('#filters').children)el.setAttribute('aria-pressed',el===button)
      render()
      break
    case 'view':
      show(p.name,`<img class="detail" src="${p.id===1?'images/pulse.webp':'images/'+id+'.jpg'}" alt="${p.name}"><p class="desc">${p.type} · ${p.description}</p>${p.id===1?`<p class="muted">สีที่เลือกอยู่: ${activeFinish}</p>`:''}<button class="black" data-action="add" data-id="${id}">เพิ่มลงตะกร้า　${money(p.price)}</button>`)
      break
    case 'guide':show('เลือกแบบไหนดี?','<p class="desc"><b>ไร้สาย</b> เคลื่อนไหวสะดวก เหมาะกับการทำงานและดูหนัง</p><p class="desc"><b>มีสาย</b> ต่อกับอุปกรณ์ที่มีช่องหูฟังได้โดยไม่ต้องชาร์จ</p><p class="desc"><b>อินเอียร์</b> น้ำหนักเบา พกง่ายสำหรับการเดินทาง</p><button class="black" data-action="browse">ดูคอลเลกชัน</button>');break
    case 'browse':dialog.close();$('#shop').scrollIntoView({behavior:'smooth'});break
    case 'add': {
      const k=keyFor(id, finish)
      cart[k]=Math.min(99,(cart[k]||0)+1)
      update()
      basket()
      break
    }
    case 'add-key':
    case 'minus': {
      if(!key)break
      cart[key]=Math.min(99,(cart[key]||0)+(action==='add-key'?1:-1))
      if(!cart[key])delete cart[key]
      update()
      basket()
      break
    }
    case 'cart':basket();break
    case 'review':basket(true);break
    case 'finish':cart={};update();show('สั่งซื้อจำลองสำเร็จ','<p class="desc">บันทึกคำสั่งซื้อตัวอย่างเรียบร้อยแล้ว ไม่มีการตัดเงินหรือจัดส่งสินค้าจริง</p><button class="black" data-action="browse">กลับไปที่คอลเลกชัน</button>');break
  }
})
update()
render()
