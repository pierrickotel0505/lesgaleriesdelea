(async function(i){
const base='https://raw.githubusercontent.com/pierrickotel0505/lesgaleriesdelea/a045e5cc0864a8c77386b271a95cde024802f689/';
const it=(await (await fetch(base+'items.json')).json())[i];
const key=await crypto.subtle.importKey('raw',new Uint8Array(window.__k.match(/../g).map(h=>parseInt(h,16))),'AES-GCM',false,['decrypt']);
const b=new Uint8Array(await (await fetch(base+'p'+i+'.bin')).arrayBuffer());
const pdf=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12)));
function put(inp,f){const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));}
put(document.querySelectorAll('input[type=file]')[0],new File([pdf],it.file,{type:'application/pdf'}));
for(let t=0;t<40&&!/kb|mb/i.test(document.getElementById('ebook_files').innerText);t++) await new Promise(r=>setTimeout(r,1000));
const img=await (await fetch(base+'c'+i+'.jpg')).blob();
put(document.querySelectorAll('input[type=file]')[1],new File([img],it.key+'-cover.jpg',{type:'image/jpeg'}));
for(let t=0;t<30&&![...document.querySelectorAll('#upload_product_images_box img')].some(x=>/s3\.amazonaws/.test(x.src));t++) await new Promise(r=>setTimeout(r,1000));
function setv(name,v){const e=document.querySelector(`[name="${name}"]`);const proto=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
setv('p_name',it.name); setv('p_price','7'); setv('seo_description',it.seo);
Quill.find(document.querySelector('.ql-editor').parentElement).clipboard.dangerouslyPasteHTML(it.html);
const ok=/kb|mb/i.test(document.getElementById('ebook_files').innerText) && [...document.querySelectorAll('#upload_product_images_box img')].some(x=>/s3\.amazonaws/.test(x.src));
return JSON.stringify({name:it.name, ok});
})
