const DB_NAME = "knex-manual-library";
const STORE = "manuals";
let currentManualId = null;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, {keyPath:"id"});
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function allManuals() {
  const db = await openDB();
  return new Promise((resolve,reject) => {
    const req = db.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result.sort((a,b)=>a.name.localeCompare(b.name)));
    req.onerror = () => reject(req.error);
  });
}
async function saveManual(manual) {
  const db = await openDB();
  return new Promise((resolve,reject) => {
    const tx = db.transaction(STORE,"readwrite");
    tx.objectStore(STORE).put(manual);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
async function removeManual(id) {
  const db = await openDB();
  return new Promise((resolve,reject) => {
    const tx = db.transaction(STORE,"readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}
const $ = id => document.getElementById(id);
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  setTimeout(()=>$("toast").classList.remove("show"),2400);
}
async function renderList() {
  const manuals = await allManuals();
  $("manualList").replaceChildren();
  $("count").textContent = `${manuals.length} ${manuals.length===1?"manual":"manuals"}`;
  $("empty").hidden = manuals.length > 0;
  for (const manual of manuals) {
    const card = document.createElement("div"); card.className="manual-card";
    const book=document.createElement("div");book.className="book";book.textContent="▤";
    const open=document.createElement("button");open.className="manual-open";open.textContent=manual.name;
    open.addEventListener("click",()=>openManual(manual));
    const actions=document.createElement("div");actions.className="card-actions";
    const del=document.createElement("button");del.textContent="✕";del.setAttribute("aria-label","Delete "+manual.name);
    del.addEventListener("click",async()=>{if(confirm(`Delete “${manual.name}” from this iPad?`)){await removeManual(manual.id);renderList();}});
    actions.append(del);card.append(book,open,actions);$("manualList").append(card);
  }
}
$("fileInput").addEventListener("change",async event=>{
  const files=[...event.target.files];
  if(!files.length)return;
  let imported=0;
  for(const file of files){
    try{
      const html=await file.text();
      await saveManual({id:crypto.randomUUID(),name:file.name.replace(/\\.html?$/i,""),fileName:file.name,html,added:Date.now()});
      imported++;
    }catch(e){console.error(e);}
  }
  event.target.value="";
  await renderList();
  toast(`Imported ${imported} ${imported===1?"manual":"manuals"}`);
});
function buildManualHTML(source) {
  const parser=new DOMParser();
  const doc=parser.parseFromString(source,"text/html");
  let viewport=doc.querySelector('meta[name="viewport"]');
  if(!viewport){viewport=doc.createElement("meta");viewport.name="viewport";doc.head.append(viewport);}
  viewport.content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes";
  const style=doc.createElement("style");
  style.textContent=`html,body{max-width:100%!important}img{max-width:100%!important;height:auto!important}#knex-gallery{position:fixed;inset:0;background:rgba(0,0,0,.98);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;touch-action:pan-y}#knex-gallery img{max-width:100%;max-height:88%;width:auto;height:auto;object-fit:contain;pointer-events:none}#knex-gallery button{position:absolute;border:0;border-radius:10px;background:rgba(255,255,255,.2);color:white;z-index:2}#knex-gallery .close{top:28px;right:18px;width:44px;height:44px;font-size:24px}#knex-gallery .prev,#knex-gallery .next{top:50%;transform:translateY(-50%);width:44px;height:64px;font-size:38px}#knex-gallery .prev{left:8px}#knex-gallery .next{right:8px}#knex-gallery .count{position:absolute;bottom:25px;color:white;font:16px -apple-system,sans-serif}`;
  doc.head.append(style);
  const script=doc.createElement("script");
  script.textContent=`(()=>{let imgs=[],idx=0,overlay=null,startX=0;function collect(){imgs=[...document.images].filter(i=>{let r=i.getBoundingClientRect();return (i.naturalWidth||i.width)>=150&&(i.naturalHeight||i.height)>=100&&r.width>=80&&r.height>=60})}function close(){overlay?.remove();overlay=null}function show(n){if(!imgs.length)return;idx=(n+imgs.length)%imgs.length;overlay.querySelector("img").src=imgs[idx].currentSrc||imgs[idx].src;overlay.querySelector(".count").textContent=(idx+1)+" of "+imgs.length}function open(img){collect();idx=imgs.indexOf(img);if(idx<0){imgs=[img];idx=0}overlay=document.createElement("div");overlay.id="knex-gallery";overlay.innerHTML='<img alt="Instruction image"><button class="close">✕</button><button class="prev">‹</button><button class="next">›</button><div class="count"></div>';document.body.append(overlay);overlay.querySelector(".close").onclick=close;overlay.querySelector(".prev").onclick=()=>show(idx-1);overlay.querySelector(".next").onclick=()=>show(idx+1);overlay.addEventListener("touchstart",e=>startX=e.changedTouches[0].screenX,{passive:true});overlay.addEventListener("touchend",e=>{let d=e.changedTouches[0].screenX-startX;if(Math.abs(d)>45)show(idx+(d<0?1:-1))},{passive:true});show(idx)}document.addEventListener("click",e=>{let img=e.target.closest("img");if(!img||overlay)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();open(img)},true);window.addEventListener("load",()=>setTimeout(collect,700));setTimeout(collect,1500)})();`;
  doc.body.append(script);
  return "<!doctype html>\n"+doc.documentElement.outerHTML;
}
async function openManual(manual) {
  currentManualId=manual.id;
  $("readerTitle").textContent=manual.name;
  $("manualFrame").srcdoc=buildManualHTML(manual.html);
  $("reader").hidden=false;
  document.body.style.overflow="hidden";
}
function closeReader() {
  $("reader").hidden=true;
  $("manualFrame").srcdoc="";
  currentManualId=null;
  document.body.style.overflow="";
}
$("backButton").addEventListener("click",closeReader);
$("deleteButton").addEventListener("click",async()=>{
  const manual=(await allManuals()).find(m=>m.id===currentManualId);
  if(manual&&confirm(`Delete “${manual.name}” from this iPad?`)){
    await removeManual(manual.id);closeReader();renderList();
  }
});
if("serviceWorker" in navigator) {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error));
}
renderList();
