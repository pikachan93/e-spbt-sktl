"use strict";
// Secure private Apps Script portal: the URL is not an access credential.
// Individual records remain behind Apps Script authorization.
const SPBT_WEB_APP = "https://script.google.com/a/macros/moe-dl.edu.my/s/AKfycbzpX5TxQRCHRUfKBgNI-NodCdDKKVlXzuPgKQwIuWLpD_a4veTzTmkUjzv5PWmKC2N6Ww/exec";
const CONNECTED_PAGES = new Set(["students","search","loans","returns","inventory","damage","reports","pledge","printing","settings","opr"]);
function secureModuleUrl(id){
  if(!CONNECTED_PAGES.has(id))throw new Error("Modul belum diaktifkan.");
  const url=new URL(SPBT_WEB_APP);
  url.searchParams.set("page",id);
  return url.href;
}
function openSecureModule(id){
  const url=secureModuleUrl(id);
  // Navigate in the same tab from GitHub; open a secure top-level tab from an embedded portal.
  if(window.self===window.top)window.location.assign(url);
  else window.open(url,"_blank","noopener,noreferrer");
}
const $ = (id) => document.getElementById(id);
const modules = [
  {id:"dashboard",title:"Dashboard",icon:"🏠",desc:"Ringkasan pengurusan SPBT sekolah"},
  {id:"students",title:"Pengurusan Murid",icon:"📋",desc:"Maklumat murid Tahun 1 hingga Tahun 6",features:["Carian nama murid serta tapisan tahun dan kelas","Semakan profil dan semua buku yang diterima","Tambah dan kemas kini murid oleh pengguna berkuasa","Cetak senarai murid"]},
  {id:"loans",title:"Agihan Buku Teks",icon:"📚",desc:"Rekod buku teks yang diterima oleh murid",features:["Pilih murid mengikut tahun dan kelas","Masukkan kod asal atau imbas QR buku","Rekod penerimaan tambahan dan buku aktiviti","Semak pertindihan kod sebelum menyimpan","Cetak rekod agihan"]},
  {id:"returns",title:"Pemulangan Buku",icon:"🔄",desc:"Semak buku yang telah atau belum dipulangkan",features:["Semak rekod pinjaman asal murid","Imbas QR satu demi satu atau masukkan kod secara manual","Tandakan keadaan buku dan tarikh pemulangan","Amaran buku bukan milik peminjam dan pemulangan berganda","Cetak senarai pemulangan"]},
  {id:"search",title:"Carian Kod Buku",icon:"🔎",desc:"Kenal pasti naskhah dan peminjam berdasarkan kod",features:["Taip kod asal buku","Imbas QR menggunakan kamera telefon","Muat naik gambar QR daripada galeri telefon","Paparkan tajuk, peminjam, kelas dan status pinjaman","Cetak maklumat buku"]},
  {id:"inventory",title:"Inventori Buku",icon:"🗄️",desc:"Pengurusan naskhah buku dan stok SPBT",features:["Daftar stok dengan kod unik naskhah","Semak tajuk buku, buku dipinjam dan stok tersedia","Rekod buku baharu dan pelupusan","Jana dan cetak label QR berdasarkan kod asal buku"]},
  {id:"damage",title:"Buku Hilang / Rosak",icon:"⚠️",desc:"Pemantauan tanggungan buku murid",features:["Rekod buku hilang atau rosak","Semak tindakan penggantian dan rekod harga","Cetak senarai tanggungan"]},
  {id:"pledge",title:"Surat Akur Janji",icon:"📝",desc:"Janaan surat pinjaman buku teks",features:["Format surat mengikut dokumen asal sekolah","Tarik nama murid, tajuk, harga dan kod buku daripada pangkalan data","Cetak individu, kelas, tahun atau keseluruhan sekolah"]},
  {id:"reports",title:"Laporan SPBT",icon:"📊",desc:"Rumusan agihan buku dan laporan pengurusan",features:["Tapisan sesi akademik, tahun dan kelas","Laporan agihan, pemulangan, inventori dan tanggungan","Cetak serta eksport PDF dan Excel"]},
  {id:"opr",title:"Laporan OPR",icon:"📄",desc:"Jana dan urus laporan satu muka surat bagi aktiviti SPBT",features:["300 contoh ayat objektif, kekuatan dan kelemahan","Simpan laporan dan gambar dalam portal admin","Pratonton, cetak dan simpan PDF"]},
  {id:"activities",title:"Aktiviti SPBT",icon:"📸",desc:"Dokumentasi bergambar program dan aktiviti sekolah"},
  {id:"printing",title:"Pusat Cetakan",icon:"🖨️",desc:"Pusat sehenti cetakan dokumen SPBT",features:["Cetak Surat Akur Janji","Cetak agihan, pemulangan, inventori dan laporan","Pratonton PDF dan pilihan kertas A4","Eksport Excel serta cetak pelekat QR"]},
  {id:"settings",title:"Tetapan Sistem",icon:"⚙️",desc:"Pentadbiran dan konfigurasi e-SPBT SKTL",features:["Kawalan akses Admin SPBT dan Guru","Sesi akademik, naik kelas dan arkib rekod","Pengurusan hebahan dan galeri","Sandaran, pemulihan serta log perubahan"]},
];
// Public aggregate snapshot only. No individual records, credentials or endpoint keys.
const snapshot=[
  {year:1,students:40,received:0,coded:0,activity:0},
  {year:2,students:22,received:16,coded:157,activity:112},
  {year:3,students:35,received:26,coded:258,activity:183},
  {year:4,students:50,received:38,coded:372,activity:38},
  {year:5,students:33,received:28,coded:353,activity:27},
  {year:6,students:45,received:41,coded:497,activity:41}
];
const sum=(key)=>snapshot.reduce((a,b)=>a+b[key],0);
const format=(n)=>Number(n).toLocaleString("en-MY");
const colors=[
  ["#91ddff","#087ddd","#0655ac","#073a8e"],
  ["#dca7ff","#b947ed","#8a0bbd","#5c0986"],
  ["#8df6a8","#15b95e","#079445","#056333"],
  ["#ffe5a2","#fda917","#e0770c","#a74e0a"],
  ["#ff99ab","#f44964","#dc1240","#9b1032"]
];
const metricData=[
  ["Jumlah Murid",format(sum("students")),"👥"],
  ["Jumlah Agihan",format(sum("coded")+sum("activity")),"📚"],
  ["Buku Berkod",format(sum("coded")),"📖"],
  ["Buku Dipulangkan","—","✅"],
  ["Hilang / Rosak","—","⚠️"]
];
function create(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function btn(text,cls,fn){const b=create("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;}
function setup(){
  const connection=document.querySelector(".connection-status");
  if(connection){
    const dot=connection.querySelector("span");
    connection.replaceChildren();
    if(dot){dot.style.background="#18894a";dot.style.boxShadow="0 0 0 3px #c9edcf";connection.appendChild(dot);}
    connection.appendChild(document.createTextNode(CONNECTED_PAGES.size+" modul tersedia · Akses admin"));
  }
  for(const m of modules){
    const nav=btn("", "nav-btn",()=>navigate(m.id));nav.dataset.nav=m.id;
    nav.append(create("span","nav-icon",m.icon),create("span","",m.title));nav.firstChild.setAttribute("aria-hidden","true");$("nav").append(nav);
    if(m.id!=="dashboard"){
      const b=btn("","module-card",()=>navigate(m.id));b.dataset.module=m.id;
      b.append(create("span","module-icon",m.icon),create("span","",m.title));b.firstChild.setAttribute("aria-hidden","true");$("modules").append(b);
    }
  }
  metricData.forEach((m,i)=>{
    const box=create("div","metric");["edge","light","base","dark"].forEach((x,j)=>box.style.setProperty("--"+x,colors[i][j]));
    const icon=create("span","metric-icon",m[2]);icon.setAttribute("aria-hidden","true");
    const info=create("div");info.append(create("span","metric-label",m[0]),create("strong","",m[1]));box.append(icon,info);$("metrics").append(box);
  });
  const barColors=[["#6ab7ff","#1659c6"],["#96e177","#1a9a3c"],["#ffe778","#e0aa09"],["#ffc471","#ee770b"],["#ff91a4","#d91d4a"],["#c882ff","#8a35d4"]];
  const max=Math.max(...snapshot.map(s=>s.coded+s.activity),1);
  snapshot.forEach((s,i)=>{
    const r=create("div","chart-row");const bg=create("div","bar-bg");const bar=create("div","bar");bar.style.width=(100*(s.coded+s.activity)/max)+"%";bar.style.setProperty("--barlight",barColors[i][0]);bar.style.setProperty("--bar",barColors[i][1]);bg.append(bar);r.append(create("span","","Tahun "+s.year),bg,create("span","chart-value",format(s.coded+s.activity)));$("chart").append(r);
  });
  $("mobileToggle").addEventListener("click",()=>{const open=$("sidebar").classList.toggle("open");$("mobileToggle").setAttribute("aria-expanded",String(open));});
  document.querySelector("[data-page=activities]").addEventListener("click",()=>navigate("activities"));
  $("galleryPrev").addEventListener("click",()=>stepGallery(-1));$("galleryNext").addEventListener("click",()=>stepGallery(1));$("galleryPlay").addEventListener("click",togglePlay);
  $("closePhoto").addEventListener("click",()=>$("photoDialog").close());$("photoDialog").addEventListener("click",e=>{if(e.target===$("photoDialog"))$("photoDialog").close();});
  window.addEventListener("resize",()=>{renderGallery();});
  window.addEventListener("hashchange",()=>renderPage(location.hash.slice(1)||"dashboard",false));
  renderGallery();resetTimer();renderPage(location.hash.slice(1)||"dashboard",false);
}
let currentPage="dashboard";
function navigate(id){
  if(CONNECTED_PAGES.has(id)){openSecureModule(id);return;}
  if(currentPage!==id)location.hash=id;
  renderPage(id,true);
}
function renderPage(id,focus){
  const m=modules.find(x=>x.id===id)||modules[0];currentPage=m.id;
  $("pageTitle").textContent=m.title;$("pageDesc").textContent=m.desc;
  $("dashboardView").hidden=m.id!=="dashboard";$("moduleView").hidden=m.id==="dashboard";
  document.querySelectorAll(".nav-btn").forEach(b=>{const active=b.dataset.nav===m.id;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
  $("sidebar").classList.remove("open");$("mobileToggle").setAttribute("aria-expanded","false");
  if(m.id!=="dashboard")renderModule(m);
  if(focus){$("main").focus({preventScroll:true});$("main").scrollIntoView({block:"start",behavior:"instant"});}
}
function statusNote(text){return create("p","pending",text);}
function renderModule(m){
  const panel=create("article","module-detail");const heading=create("div","module-heading");const icon=create("span","module-icon",m.icon);icon.setAttribute("aria-hidden","true");
  const info=create("div");info.append(create("h3","",m.title),create("p","",m.desc));heading.append(icon,info);panel.append(heading);
  if(CONNECTED_PAGES.has(m.id)){
    panel.append(statusNote("Modul ini telah disambungkan melalui portal Apps Script yang dilindungi. Gunakan akaun admin yang telah didaftarkan."));
    const list=create("ul","feature-list");
    const features=({opr:["Cipta dan sunting laporan OPR","300 cadangan ayat, simpan gambar, cetak atau PDF","Eksport gambar yang diluluskan untuk galeri"],returns:["Rekod pemulangan mengikut kod dan keadaan","Semak status dan cetak / eksport CSV"],inventory:["Daftar stok fizikal berkod","Semak stok, buku pinjaman dan pemulangan"],damage:["Rekod kehilangan, kerosakan dan penyelesaian","Cetak atau eksport senarai tanggungan"],reports:["Laporan langsung sesi 2027","Tapisan tahun dan kelas; cetak dan eksport CSV"],pledge:["Draf akur janji berdasarkan rekod agihan","Cetak individu atau mengikut kelas / tahun"],printing:["Pautan dokumen dan senarai untuk cetakan","Simpan PDF melalui dialog cetakan"],settings:["Sandaran rekod JSON untuk admin","Sesi 2027; arkib dan naik kelas belum diaktifkan"]})[m.id]|| (m.id==="students"
      ?["Carian dan tapisan murid","Lihat buku dan status agihan","Cetak senarai atau rekod individu"]
      :m.id==="loans"?["Agihan tambahan semua tahun","Masukkan kod secara manual, pengimbas USB, kamera atau gambar QR","Semak kod pendua dan simpan pada sel kosong"]:["Carian kod asal secara manual","Semakan peminjam serta kod berulang","Cetak hasil carian"]);
    features.forEach(x=>list.append(create("li","",x)));panel.append(list);
    const actions=create("div","actions");
    actions.append(btn("Buka modul sebenar","primary",()=>openSecureModule(m.id)));
    panel.append(actions);
  }
  else if(m.id==="activities"){renderActivities(panel);}
  else{
    panel.append(statusNote("Modul ini belum disambungkan ke Google Sheets. Fungsi penyimpanan, carian rekod sebenar dan kawalan akses akan diaktifkan pada fasa seterusnya."));
    const list=create("ul","feature-list");m.features.forEach(x=>list.append(create("li","",x)));panel.append(list);
    if(m.id==="reports"||m.id==="printing"){
      panel.append(create("h3","","Ringkasan daripada semakan Excel"),create("p","empty-note","Gambaran awal; bukan rekod terkini. Tiada maklumat peribadi murid."));
      panel.append(snapshotTable());
      const actions=create("div","actions");actions.append(btn("Cetak ringkasan","primary",()=>window.print()));panel.append(actions);
    }
    if(m.id==="search"){
      const form=create("div","photo-form");form.append(create("label","","Kod QR buku sedia ada"),create("p","empty-note","Contoh kod yang pernah diuji: BM T6 13/34/26. Kod asal ini boleh digunakan selepas sambungan sistem siap."));panel.append(form);
    }
  }
  const back=create("div","actions");back.append(btn("← Kembali ke Dashboard","secondary",()=>navigate("dashboard")));panel.append(back);$("moduleView").replaceChildren(panel);
}
function snapshotTable(){
  const wrap=create("div","table-wrap"),table=create("table","data-table");
  function row(parent,values,tag){const tr=create("tr");values.forEach(v=>tr.append(create(tag,"",v)));parent.append(tr);}
  const head=create("thead"),body=create("tbody"),foot=create("tfoot");
  row(head,["Tahun","Murid","Ada rekod","Buku berkod","Buku aktiviti","Jumlah agihan"],"th");
  snapshot.forEach(s=>row(body,["Tahun "+s.year,s.students,s.received,s.coded,s.activity,s.coded+s.activity].map(x=>typeof x==="number"?format(x):x),"td"));
  row(foot,["Jumlah",sum("students"),sum("received"),sum("coded"),sum("activity"),sum("coded")+sum("activity")].map(x=>typeof x==="number"?format(x):x),"td");
  table.append(head,body,foot);wrap.append(table);return wrap;
}
// Public gallery manifest; local edits are never published automatically.
const schoolPhoto={src:"./sekolah.jpg",title:"SK Tanjung Labian",icon:"🏫",type:"school"};
let publishedGallery=[],draft=[],baseSignature="",galleryReady=false,galleryError="",draftConflict=false,draftDirty=false,editorOpen=false,galleryBusy=false;
const validPhotoPath=p=>typeof p==="string"&&/^aktiviti\/[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:jpg|jpeg|png|webp)$/i.test(p);
const galleryManifest=items=>items.map(x=>({src:x.path,title:x.title.trim()}));
const signature=items=>JSON.stringify(galleryManifest(items));
function galleryDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("espbt-sktl-gallery-v10",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("draft");
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
async function draftStorage(mode,value){
  const db=await galleryDB();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction("draft",mode==="get"?"readonly":"readwrite"),st=tx.objectStore("draft");
    const req=mode==="get"?st.get("gallery"):mode==="clear"?st.delete("gallery"):st.put(value,"gallery");
    tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
function resetDraft(){draft=publishedGallery.map(x=>({path:x.path,title:x.title}));baseSignature=signature(publishedGallery);draftConflict=false;draftDirty=false;}
function refreshActivities(){if(currentPage==="activities")renderModule(modules.find(m=>m.id==="activities"));}
async function loadPublishedGallery(){
  try{
    const response=await fetch("./aktiviti.json?v=10",{cache:"no-store"});
    const data=response.status===404?[]:response.ok?await response.json():null;
    if(!Array.isArray(data)||data.length>100||data.some(x=>!x||!validPhotoPath(x.src)||typeof x.title!=="string"||!x.title.trim()||x.title.length>120)||new Set(data.map(x=>x.src)).size!==data.length)throw new Error("Fail galeri tidak sah atau tidak dapat dibaca.");
    publishedGallery=data.map(x=>({path:x.src,src:"./"+x.src,title:x.title.trim(),icon:"📸",type:"published"}));
    resetDraft();
    try{
      const saved=await draftStorage("get");
      if(saved&&Array.isArray(saved.items)&&saved.items.length<=100&&saved.items.every(x=>x&&validPhotoPath(x.path)&&typeof x.title==="string"&&x.title.length<=120&&(!x.blob||x.blob instanceof Blob))&&new Set(saved.items.map(x=>x.path)).size===saved.items.length){
        if(signature(saved.items)===signature(publishedGallery)){await draftStorage("clear");}
        else{draft=saved.items;baseSignature=saved.base;draftConflict=baseSignature!==signature(publishedGallery);editorOpen=true;}
      }
    }catch(e){galleryError="Simpanan draf pada peranti tidak dapat dibaca. Eksport ZIP masih boleh digunakan.";}
    galleryReady=true;
  }catch(e){galleryError="Galeri asal tidak dapat dimuatkan. Muat semula halaman sebelum mengubah galeri.";}
  galleryIndex=0;renderGallery();refreshActivities();
}
let galleryIndex=0,timer=null,playing=!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function galleryItems(){return publishedGallery.length?publishedGallery:[schoolPhoto,{title:"Gambar aktiviti belum dimasukkan",icon:"📸"}];}
function showPhoto(item){
  if(!item.src)return;
  $("largePhoto").src=item.src;$("largePhoto").alt=item.title;$("photoCaption").textContent=item.title;
  $("photoDialog").showModal();
}
function galleryCard(item){
  const card=create(item.src?"button":"div","gallery-item");
  if(item.src){card.type="button";card.addEventListener("click",()=>showPhoto(item));const img=create("img");img.src=item.src;img.alt=item.title;img.loading="lazy";card.append(img);}
  else{const blank=create("div","gallery-placeholder",item.icon);blank.setAttribute("aria-hidden","true");card.append(blank);}
  card.append(create("div","gallery-caption",item.title));return card;
}
function renderGallery(){
  const items=galleryItems(),count=window.innerWidth<=650?2:3,visible=Math.min(count,items.length);
  galleryIndex=(galleryIndex+items.length)%items.length;
  $("galleryTrack").replaceChildren(...Array.from({length:visible},(_,i)=>galleryCard(items[(galleryIndex+i)%items.length])));
  $("galleryTrack").style.gridTemplateColumns="repeat("+visible+",minmax(0,1fr))";
  const dots=items.map((_,i)=>{const b=btn("","dot"+(i===galleryIndex?" active":""),()=>{galleryIndex=i;renderGallery();resetTimer();});b.setAttribute("aria-label","Lihat gambar "+(i+1));b.setAttribute("aria-pressed",String(i===galleryIndex));return b;});
  $("galleryDots").replaceChildren(...dots);$("galleryPlay").textContent=playing?"Jeda tayangan":"Mainkan tayangan";$("galleryPrev").disabled=items.length<2;$("galleryNext").disabled=items.length<2;
}
function stepGallery(step){galleryIndex+=step;renderGallery();resetTimer();}
function togglePlay(){playing=!playing;renderGallery();resetTimer();}
function resetTimer(){clearInterval(timer);if(playing)timer=setInterval(()=>{if(currentPage==="dashboard"&&!document.hidden&&!$("photoDialog").open){galleryIndex++;renderGallery();}},5000);}
function notify(message){$("toast").textContent=message;$("toast").hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$("toast").hidden=true,4000);}
// Files are resampled locally to JPEG, removing original embedded metadata.
async function prepareGalleryPhoto(file){
  if(!file||!file.type.startsWith("image/")||file.size>15*1024*1024)throw new Error("Pilih gambar sehingga 15 MB.");
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();
    await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("Gambar tidak dapat dibuka. Cuba JPG atau PNG."));img.src=url;});
    const ratio=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
    const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Gambar gagal diproses.")),"image/jpeg",0.8));
    const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
    return {path:"aktiviti/g-"+id+".jpg",title:"",blob};
  }finally{URL.revokeObjectURL(url);}
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function galleryCRC(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
async function galleryZip(entries){
  const enc=new TextEncoder(),chunks=[],central=[];let offset=0,cdsize=0;
  for(const [name,blob] of entries){
    const n=enc.encode(name),bytes=new Uint8Array(await blob.arrayBuffer()),crc=galleryCRC(bytes);
    const h=new Uint8Array(30),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);v.setUint16(26,n.length,true);
    const c=new Uint8Array(46),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,0x21,true);w.setUint32(16,crc,true);w.setUint32(20,bytes.length,true);w.setUint32(24,bytes.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);
    chunks.push(h,n,bytes);central.push(c,n);offset+=h.length+n.length+bytes.length;cdsize+=c.length+n.length;
  }
  const e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,cdsize,true);v.setUint32(16,offset,true);
  return new Blob([...chunks,...central,e],{type:"application/zip"});
}
async function galleryPackage(items){
  const entries=[["aktiviti.json",new Blob([JSON.stringify(galleryManifest(items),null,2)+"\n"],{type:"application/json"})]];
  for(const item of items)if(item.blob)entries.push([item.path,item.blob]);
  return galleryZip(entries);
}
async function saveGalleryDraft(){
  await draftStorage("put",{base:baseSignature,items:draft});draftDirty=false;
}
const markDirty=()=>{draftDirty=true;const label=$("galDraftState");if(label)label.textContent="Draf diubah · belum disimpan pada peranti";};
window.addEventListener("beforeunload",e=>{if(draftDirty){e.preventDefault();e.returnValue="";}});
let previewUrls=[];
function clearEditorPreviews(){previewUrls.forEach(u=>URL.revokeObjectURL(u));previewUrls=[];}
function inGalleryTask(fn){
  if(galleryBusy)return;
  galleryBusy=true;refreshActivities();
  Promise.resolve().then(fn).catch(e=>notify(e.message||"Operasi tidak berjaya.")).finally(()=>{galleryBusy=false;refreshActivities();});
}
function renderActivities(panel){
  clearEditorPreviews();
  panel.append(create("h3","","Galeri diterbitkan"));
  panel.append(create("p","empty-note",publishedGallery.length+" gambar aktiviti tersedia untuk semua pengunjung."));
  const grid=create("div","photo-grid");galleryItems().forEach(item=>grid.append(galleryCard(item)));panel.append(grid);
  if(galleryError)panel.append(statusNote(galleryError));
  if(!galleryReady){if(!galleryError)panel.append(statusNote("Memuatkan galeri…"));return;}
  const opener=btn(editorOpen?"Tutup pengurusan galeri":"🖼 Urus galeri aktiviti","primary",()=>{editorOpen=!editorOpen;refreshActivities();});opener.disabled=galleryBusy;panel.append(opener);
  if(!editorOpen)return;
  const editor=create("section","gal-editor");
  editor.append(create("h3","","Pengurusan galeri"),create("p","empty-note","Tambah, ganti, sunting kapsyen atau keluarkan gambar. Draf hanya pada peranti cikgu. Tiada perubahan awam sehingga fail ZIP dimuat naik ke GitHub."));
  const state=create("p","gal-state",draftDirty?"Draf diubah · belum disimpan pada peranti":"Draf semasa · "+draft.length+" gambar");state.id="galDraftState";state.setAttribute("role","status");editor.append(state);
  if(draftConflict)editor.append(statusNote("Galeri asal telah berubah sejak draf disimpan. Untuk mengelakkan rekod galeri terkini ditindih, muat semula galeri asal sebelum meneruskan.")); 
  const busy=galleryBusy||draftConflict;
  const addForm=create("div","photo-form");
  const file=create("input");file.type="file";file.multiple=true;file.accept="image/*";file.id="galAddFiles";file.disabled=busy||draft.length>=100;
  const label=create("label","","Pilih gambar aktiviti");label.htmlFor=file.id;
  const caption=create("input");caption.type="text";caption.maxLength=120;caption.placeholder="Contoh: Agihan buku teks Tahun 1";caption.disabled=busy;
  const add=btn("＋ Tambah gambar","primary",()=>{
    const files=Array.from(file.files),title=caption.value.trim();
    if(!files.length)return notify("Pilih gambar dahulu.");
    if(!title)return notify("Masukkan kapsyen aktiviti dahulu.");
    if(files.length+draft.length>100)return notify("Maksimum 100 gambar dalam galeri.");
    inGalleryTask(async()=>{const added=[];for(const f of files){const item=await prepareGalleryPhoto(f);item.title=title;added.push(item);}draft.push(...added);markDirty();notify(added.length+" gambar ditambah ke draf.");});
  });add.disabled=busy||draft.length>=100;
  const cl=create("label","","Kapsyen aktiviti");caption.id="galAddCaption";cl.htmlFor=caption.id;
  addForm.append(label,file,cl,caption,create("small","","JPG, PNG atau gambar yang disokong oleh pelayar · maksimum 15 MB setiap gambar · 100 gambar dalam galeri."),add);
  editor.append(addForm);
  const cards=create("div","gal-edit-grid");
  draft.forEach((item,i)=>{
    const card=create("article","gal-edit-card");
    const pic=create("img");pic.alt=item.title;pic.loading="lazy";
    if(item.blob){const u=URL.createObjectURL(item.blob);previewUrls.push(u);pic.src=u;}else{pic.src="./"+item.path;}
    const name=create("input");name.type="text";name.maxLength=120;name.value=item.title;name.setAttribute("aria-label","Kapsyen gambar "+(i+1));name.disabled=busy;name.addEventListener("input",()=>{item.title=name.value;pic.alt=name.value;markDirty();});
    const replace=create("input");replace.type="file";replace.accept="image/*";replace.hidden=true;replace.disabled=busy;
    replace.addEventListener("change",()=>{const f=replace.files[0];if(!f)return;inGalleryTask(async()=>{const p=await prepareGalleryPhoto(f);p.title=item.title;draft[i]=p;markDirty();notify("Gambar diganti dalam draf.");});});
    const replaceButton=btn("Ganti gambar","secondary",()=>replace.click());replaceButton.disabled=busy;
    const remove=btn("Keluarkan","gal-remove",()=>{if(confirm("Keluarkan gambar ini daripada galeri? Perubahan hanya pada draf dahulu.")){draft.splice(i,1);markDirty();refreshActivities();}});remove.disabled=busy;
    const row=create("div","gal-card-actions");row.append(replaceButton,remove);
    card.append(pic,name,create("small","empty-note",item.blob?"Gambar baharu / diganti":"Gambar sedia ada"),replace,row);cards.append(card);
  });
  if(!draft.length)cards.append(create("p","empty-note","Belum ada gambar aktiviti dalam draf."));
  editor.append(cards);
  const save=btn("💾 Simpan draf pada peranti","primary",()=>inGalleryTask(async()=>{await saveGalleryDraft();notify("Draf disimpan dalam pelayar ini.");}));save.disabled=busy;
  const reset=btn("Muat semula galeri asal","secondary",()=>{if(confirm("Buang semua perubahan draf pada peranti ini?"))inGalleryTask(async()=>{try{await draftStorage("clear");}catch(e){if(draftConflict)throw new Error("Draf bertindih tidak dapat dipadam. Semak tetapan storan pelayar.");}resetDraft();notify("Draf dikembalikan kepada galeri diterbitkan.");});});reset.disabled=galleryBusy;
  const controls=create("div","actions");controls.append(save,reset);editor.append(controls,create("p","empty-note","Simpan draf sebelum refresh. Draf hanya tersedia dalam pelayar/peranti ini dan boleh hilang jika storan pelayar dikosongkan."));
  const publish=create("div","photo-form gal-publish");
  publish.append(create("h3","","Terbitkan perubahan"),create("p","empty-note","Muat turun ZIP, ekstrak, kemudian muat naik aktiviti.json dan gambar baharu (jika ada) ke GitHub. Kekalkan folder dan gambar lama yang masih digunakan. Keluarkan gambar daripada senarai tidak memadam fail awam atau sejarah GitHub."));
  const consent=create("input");consent.type="checkbox";consent.id="galPublicConsent";consent.disabled=busy;
  const consentLabel=create("label","gal-consent");consentLabel.htmlFor=consent.id;consentLabel.append(consent,create("span","","Saya mengesahkan semua gambar dan kapsyen dibenarkan untuk paparan umum."));
  const download=btn("⬇ Muat turun pakej galeri (ZIP)","primary",()=>{
    if(!consent.checked)return notify("Sahkan kebenaran paparan umum.");
    if(draft.some(x=>!x.title.trim()))return notify("Isi semua kapsyen dahulu.");
    inGalleryTask(async()=>{
      const zip=await galleryPackage(draft),url=URL.createObjectURL(zip),a=create("a");a.href=url;a.download="Galeri_Aktiviti_SPBT.zip";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      notify("ZIP dijana. Ekstrak dan muat naik ke GitHub untuk menerbitkan.");
    });
  });download.disabled=true;consent.addEventListener("change",()=>download.disabled=busy||!consent.checked);
  publish.append(consentLabel,download);editor.append(publish);panel.append(editor);
}
setup();
loadPublishedGallery();
