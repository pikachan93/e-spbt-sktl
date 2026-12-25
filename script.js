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
// Photos added here are local previews only; no upload, remote storage, or published personal data.
let ownPhotos=[];
const schoolPhoto={src:"./sekolah.jpg",title:"SK Tanjung Labian",icon:"🏫",type:"school"};
let publishedGallery=[];
async function loadPublishedGallery(){
  try {
    const response=await fetch("./aktiviti.json?v=9",{cache:"no-store"});
    if(!response.ok)return;
    const data=await response.json();
    if(!Array.isArray(data))return;
    publishedGallery=data.filter(x=>x&&typeof x.src==="string"&&/^aktiviti\/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp)$/i.test(x.src)&&typeof x.title==="string"&&x.title.trim()).slice(0,100).map(x=>({src:"./"+x.src,title:x.title.trim().slice(0,120),icon:"📸",type:"published"}));
    galleryIndex=0;renderGallery();if(currentPage==="activities")renderModule(modules.find(m=>m.id==="activities"));
  }catch(e){/* Keep the school photo if the gallery file is not available. */}
}
let galleryIndex=0,timer=null,playing=!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function galleryItems(){return ownPhotos.length?ownPhotos:publishedGallery.length?publishedGallery:[schoolPhoto,{title:"Gambar aktiviti belum dimasukkan",icon:"📸"}];}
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
function renderActivities(panel){
  panel.append(statusNote(publishedGallery.length?"Galeri aktiviti sekolah.":"Gambar aktiviti belum dimasukkan. Foto yang diluluskan untuk paparan umum boleh diterbitkan melalui fail aktiviti.json di GitHub."));
  const grid=create("div","photo-grid");galleryItems().forEach(item=>grid.append(galleryCard(item)));panel.append(grid);
  const form=create("form","photo-form");const file=create("input");file.type="file";file.accept="image/*";file.multiple=true;file.id="photoFiles";const title=create("input");title.type="text";title.placeholder="Contoh: Agihan buku teks";title.id="photoTitle";title.maxLength=100;
  const l1=create("label","","Pilih gambar aktiviti");l1.htmlFor=file.id;const l2=create("label","","Nama aktiviti (pilihan)");l2.htmlFor=title.id;
  const submit=create("button","primary","Tambah ke pratonton galeri");submit.type="submit";
  form.append(l1,file,l2,title,create("small","","Maksimum 12 gambar untuk pratonton. Tidak dihantar ke GitHub, Google Drive atau Google Sheets dan akan hilang apabila halaman dimuat semula."),submit);
  form.addEventListener("submit",e=>{
    e.preventDefault();const candidates=Array.from(file.files).filter(f=>f.type.startsWith("image/")&&f.size<=15*1024*1024);
    if(!candidates.length){notify("Pilih sekurang-kurangnya satu gambar sah (maksimum 15 MB setiap fail).");return;}
    const available=12-ownPhotos.length;if(available<=0){notify("Had 12 gambar telah dicapai. Kosongkan pratonton dahulu.");return;}
    candidates.slice(0,available).forEach((f,i)=>ownPhotos.push({src:URL.createObjectURL(f),title:title.value.trim()||f.name, type:"preview",icon:"📸"}));
    galleryIndex=0;renderGallery();notify("Gambar dimasukkan ke pratonton sementara.");renderModule(modules.find(m=>m.id==="activities"));
  });
  panel.append(form);
  if(ownPhotos.length)panel.append(btn("Kosongkan gambar pratonton","secondary",()=>{ownPhotos.forEach(p=>URL.revokeObjectURL(p.src));ownPhotos=[];galleryIndex=0;renderGallery();renderModule(modules.find(m=>m.id==="activities"));notify("Pratonton telah dikosongkan.");}));
}
setup();
loadPublishedGallery();
