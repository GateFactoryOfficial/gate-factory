const $=id=>document.getElementById(id);
const models=GF_CATALOG.products.filter(m=>m.active);
const finishes=GF_CATALOG.colors.map(f=>[f.name,f.th,f.hex]);
let lang='th',selected=0,color=0,filter='All',mode='gate',photoUrl='';
const tr=(th,en)=>lang==='th'?th:en;
function renderCatalogue(){ $('filters').innerHTML='';['All','Open','Private'].forEach(f=>{let b=document.createElement('button');b.className='outline '+(filter===f?'active':'');b.textContent=tr(({All:'ทั้งหมด',Open:'โปร่ง',Private:'ทึบ'})[f],f);b.onclick=()=>{filter=f;renderCatalogue()};$('filters').append(b)});$('products').innerHTML='';models.forEach((m,i)=>{if(filter!=='All'&&m.category!==filter)return;let el=document.createElement('article');el.className='product';el.innerHTML=(m.image?'<img class="catalog-photo" alt="'+escapeText(m.name)+'" src="'+escapeText(m.image)+'">':gate(m,finishes[0][2]))+'<div class="info"><small>'+escapeText(m.id)+'</small><h3>'+escapeText(tr(m.th,m.name))+'</h3><small>'+tr('เหล็กกัลวาไนซ์ · ราคาโดยประมาณ','Galvanized steel · estimated rate')+'</small><p>฿'+m.rate.toLocaleString()+' / m²</p><button class="outline">'+tr('เลือกแบบนี้','Select this model')+'</button></div>';el.querySelector('button').onclick=()=>{selected=i;mode='gate';$('model').value=i;update();location.hash='studio'};$('products').append(el)});}
function value(id,lo,hi){let n=Number($(id).value);return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):lo}
function applyLimits(m){for(const [id,lo,hi] of [['width','minW','maxW'],['height','minH','maxH']]){const e=$(id);e.min=m.limits[lo];e.max=m.limits[hi];if(e.value!==''&&(Number(e.value)<e.min||Number(e.value)>e.max))e.value=value(id,+e.min,+e.max);}}
function update(){selected=Number($('model').value)||0;const m=models[selected];applyLimits(m);const w=value('width',m.limits.minW,m.limits.maxW),h=value('height',m.limits.minH,m.limits.maxH),q=Math.floor(value('qty',1,1000));$('preview').innerHTML=gate(m,finishes[color][2],w,h,!photoUrl,$('opening').value);if(photoUrl){let p=$('preview');p.style.inset='auto';p.style.width=$('scale').value+'%';p.style.left=$('posx').value+'%';p.style.top=$('posy').value+'%';p.style.transform='translate(-50%,-68%)'}else $('preview').removeAttribute('style');$('price').textContent='฿'+Math.round(w*h*q*m.rate).toLocaleString();$('area').textContent=(w*h).toFixed(2)+' m² × '+q+' = '+(w*h*q).toFixed(2)+' m²';$('bulkarea').textContent=(Math.floor(value('homes',1,1000))*value('unitarea',.1,100)).toFixed(2)+' m²';renderSummary();}
function renderSummary(){let m=models[selected],w=value('width',m.limits.minW,m.limits.maxW),h=value('height',m.limits.minH,m.limits.maxH),q=Math.floor(value('qty',1,1000));let body=mode==='bulk'?tr('จำนวนบ้าน: ','Homes: ')+Math.floor(value('homes',1,1000))+'\n'+tr('พื้นที่ต่อบ้าน: ','Area per home: ')+value('unitarea',.1,100)+' m²\n'+tr('พื้นที่รวม: ','Total area: ')+$('bulkarea').textContent:tr('แบบ: ','Model: ')+m.id+' '+tr(m.th,m.name)+'\n'+tr('สี: ','Finish: ')+tr(finishes[color][1],finishes[color][0])+'\n'+tr('ระบบ: ','Opening: ')+$('opening').selectedOptions[0].textContent+'\n'+w+' × '+h+' m · '+q+' '+tr('บาน','gates')+'\n'+tr('พื้นที่รวม: ','Total area: ')+(w*h*q).toFixed(2)+' m²\n'+tr('ราคาประเมิน: ','Estimated price: ')+$('price').textContent;$('summary').textContent=tr('ชื่อ / บริษัท: ','Name / company: ')+($('customer').value||'—')+'\n'+body+'\n'+tr('หมายเหตุ: ','Notes: ')+($('notes').value||'—')+'\n\n'+tr('ข้อมูลเบื้องต้น ไม่มีบริการติดตั้ง สามารถจัดส่งได้ในกรุงเทพและปริมณฑล (มีบริการค่าส่ง 3,000 บาท)','Preliminary request quotation. Installation excluded. Delivery is optional (Bangkok Metropolitan Region with 3,000 thb fee)');}
function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-th]').forEach(e=>{let s=e.dataset[lang];e.replaceChildren(...s.split('<br>').flatMap((part,i)=>i?[document.createElement('br'),document.createTextNode(part)]:[document.createTextNode(part)]))});$('lang').textContent=lang==='th'?'EN':'TH';$('model').innerHTML=models.map((m,i)=>'<option value="'+i+'">'+escapeText(m.id)+' · '+escapeText(tr(m.th,m.name))+'</option>').join('');$('model').value=selected;$('colors').innerHTML='';finishes.forEach((f,i)=>{let b=document.createElement('button');b.type='button';b.className='swatch '+(i===color?'active':'');b.style.background=f[2];b.title=tr(f[1],f[0]);b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===color);b.onclick=()=>{color=i;mode='gate';translate()};$('colors').append(b)});renderCatalogue();update();}
$('heroart').innerHTML=gate(models[0],'#303633',4.6,1.8);$('lang').onclick=()=>{lang=lang==='th'?'en':'th';translate()};$('config').addEventListener('input',()=>{mode='gate';update()});$('config').onsubmit=e=>{e.preventDefault();mode='gate';update();location.hash='quote'};['homes','unitarea','posx','posy','scale'].forEach(id=>$(id).oninput=update);['customer','notes'].forEach(id=>$(id).oninput=renderSummary);$('bulkquote').onclick=()=>{mode='bulk';update();location.hash='quote'};$('photo').onchange=()=>{let f=$('photo').files[0];if(!f||!f.type.startsWith('image/'))return;if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=URL.createObjectURL(f);$('house').src=photoUrl;$('house').hidden=false;$('photoControls').hidden=false;update()};$('removePhoto').onclick=()=>{URL.revokeObjectURL(photoUrl);photoUrl='';$('house').hidden=true;$('photo').value='';$('photoControls').hidden=true;update()};$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('summary').textContent);$('status').textContent=tr('คัดลอกแล้ว','Copied. Ready to paste into Messenger.')}catch{let r=document.createRange();r.selectNodeContents($('summary'));getSelection().removeAllRanges();getSelection().addRange(r);$('status').textContent=tr('เลือกข้อความแล้ว กรุณาคัดลอก','Text selected; copy manually.')}};$('print').onclick=()=>window.print();translate();

window.addEventListener('beforeprint', () => {
    document.getElementById('print-model')?.remove();

    if (mode !== 'gate') return;

    const model = $('scene').cloneNode(true);
    model.id = 'print-model';

    model.querySelector('#house').removeAttribute('id');

    const preview = model.querySelector('#preview');
    preview.removeAttribute('id');
    preview.classList.add('print-preview');

    // V3 — Prevent duplicate SVG IDs in print preview

const idMap = new Map();

preview.querySelectorAll('[id]').forEach(el => {

    const oldId = el.id;
    const newId = 'print-' + oldId;

    idMap.set(oldId, newId);

    el.id = newId;
});

preview.querySelectorAll('*').forEach(el => {

    for (const attr of Array.from(el.attributes)) {

        let value = attr.value;

        value = value.replace(
            /url\(#([^)]+)\)/g,
            (match, id) => idMap.has(id)
                ? 'url(#' + idMap.get(id) + ')'
                : match
        );

        if (
            ['href', 'xlink:href'].includes(attr.name) &&
            value.startsWith('#')
        ) {

            const id = value.slice(1);

            if (idMap.has(id)) {
                value = '#' + idMap.get(id);
            }
        }

        if (value !== attr.value) {
            attr.value = value;
        }
    }
});

    $('summary').after(model);
});

window.addEventListener('afterprint', () => {
    document.getElementById('print-model')?.remove();
});
