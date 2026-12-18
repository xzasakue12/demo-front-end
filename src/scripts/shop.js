const catalog = [
  [1,'Pulse One','ไร้สาย',3490,'ครอบหูนุ่ม ฟังต่อเนื่องได้ 35 ชั่วโมง เหมาะกับวันทำงานยาว ๆ'],
  [5,'Cloud Ivory','ไร้สาย',4290,'ฟองน้ำเนื้อนุ่ม ระบบตัดเสียงรบกวน และโหมดฟังเสียงรอบข้าง'],
  [4,'Arc Mini','อินเอียร์',1890,'เคสชาร์จขนาดพกพา จุกหูฟังสามขนาด สำหรับการเดินทาง'],
  [3,'Studio Copper','มีสาย',2690,'เสียงกลางชัด สายถักพร้อมหัวต่อ 3.5 มม. สำหรับการซ้อมดนตรี'],
  [0,'Focus Pro','ไร้สาย',5490,'เชื่อมต่อสองอุปกรณ์ สลับจากฟังเพลงไปประชุมได้ทันที'],
  [2,'Line 02','มีสาย',1290,'หูฟังแบบแนบหูน้ำหนักเบา เสียบสายแล้วฟังได้ทันที ไม่ต้องชาร์จ']
].map(([id,name,type,price,description])=>({id,name,type,price,description}))
const $ = selector=>document.querySelector(selector)
const money = value=>'฿'+value.toLocaleString('en-US')
const dialog=$('dialog')
const storageKey='waveform-basket-v1'
let filter='ทั้งหมด'
let cart={}
try {
  const saved=JSON.parse(localStorage.getItem(storageKey))
  for(const {id} of catalog){
    if(Number.isInteger(saved?.[id]) && saved[id]>0 && saved[id]<=99) cart[id]=saved[id]
  }
} catch {}
function update(){
  $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
  try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}
}
function render(){
  const order=Number($('#sort').value)
  $('#products').innerHTML=catalog.filter(p=>filter==='ทั้งหมด'||p.type===filter)
    .sort((a,b)=>order*(a.price-b.price)).map(p=>`
    <article><button class="photo" data-action="view" data-id="${p.id}" aria-label="ดู ${p.name}"><img src="${p.id===1?'images/pulse.webp':'images/'+p.id+'.jpg'}" alt="${p.name}"></button>
    <div class="row"><div><span class="muted">${p.type}</span><h3>${p.name}</h3><strong>${money(p.price)}</strong></div>
    <button class="add" data-action="add" data-id="${p.id}" aria-label="เพิ่ม ${p.name} ลงตะกร้า">+</button></div></article>`).join('')
}
function show(title,body){
  $('#panel').innerHTML='<h2 id="title" tabindex="-1">'+title+'</h2>'+body
  if(!dialog.open)dialog.showModal()
  $('#title').focus()
}
function basket(review=false){
  const items=catalog.filter(p=>cart[p.id])
  if(!items.length)return show('ตะกร้ายังว่าง','<button class="black" data-action="browse">เลือกหูฟัง</button>')
  const rows=items.map(({id,name,price})=>`<div class="row item"><div><b>${name}</b><br>${money(price*cart[id])}</div>
  ${review?'× '+cart[id]:`<div class="qty"><button data-action="minus" data-id="${id}" aria-label="ลด ${name}">−</button> ${cart[id]} <button data-action="add" data-id="${id}" aria-label="เพิ่ม ${name}" ${cart[id]>=99?'disabled':''}>+</button></div>`}</div>`).join('')
  const total=items.reduce((sum,p)=>sum+p.price*cart[p.id],0)
  show(review?'ตรวจสอบคำสั่งซื้อ':'ตะกร้าของคุณ',rows+`<p class="row">ยอดรวม <b>${money(total)}</b></p>
  <span class="muted">ร้านค้าจำลอง ไม่มีการชำระเงินหรือจัดส่งจริง</span>
  <button class="black" data-action="${review?'finish':'review'}">${review?'ยืนยันคำสั่งซื้อจำลอง':'ตรวจสอบรายการ'} →</button>
  <button data-action="${review?'cart':'browse'}">${review?'แก้ไขตะกร้า':'เลือกสินค้าต่อ'}</button>`)
}
$('#filters').innerHTML=['ทั้งหมด',...new Set(catalog.map(p=>p.type))].map(t=>`<button data-action="filter" aria-pressed="${filter===t}">${t}</button>`).join('')
$('#sort').onchange=render
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]')
  if(!button)return
  const {action,id}=button.dataset
  const p=catalog.find(item=>item.id===Number(id))
  switch(action){
    case 'filter':
      filter=button.textContent
      for(const el of $('#filters').children)el.setAttribute('aria-pressed',el===button)
      render()
      break
    case 'view':
      show(p.name,`<img class="detail" src="${p.id===1?'images/pulse.webp':'images/'+id+'.jpg'}" alt="${p.name}"><p>${p.type} · ${p.description}</p><button class="black" data-action="add" data-id="${id}">เพิ่มลงตะกร้า　${money(p.price)}</button>`)
      break
    case 'guide':show('เลือกแบบไหนดี?','<p><b>ไร้สาย</b> เคลื่อนไหวสะดวก เหมาะกับการทำงาน</p><p><b>มีสาย</b> ต่อกับอุปกรณ์ที่มีช่องหูฟังได้โดยไม่ต้องชาร์จ</p><p><b>อินเอียร์</b> น้ำหนักเบา พกง่ายสำหรับเดินทาง</p><button class="black" data-action="browse">ดูสินค้า</button>');break
    case 'browse':dialog.close();$('#shop').scrollIntoView();break
    case 'add':
    case 'minus':
      cart[id]=Math.min(99,(cart[id]||0)+(action==='add'?1:-1))
      if(!cart[id])delete cart[id]
      update()
      basket()
      break
    case 'cart':basket();break
    case 'review':basket(true);break
    case 'finish':cart={};update();show('สั่งซื้อจำลองสำเร็จ','<p>ไม่มีการตัดเงินหรือจัดส่งสินค้า</p><button class="black" data-action="browse">กลับไปที่ร้าน</button>');break
  }
})
update()
render()