const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "milhas-pelo-mundo-v01";
const defaults = [
  {code:"FLN",name:"Florianópolis"},{code:"NVT",name:"Navegantes"},
  {code:"CWB",name:"Curitiba"},{code:"POA",name:"Porto Alegre"},
  {code:"GRU",name:"São Paulo/Guarulhos"},{code:"VCP",name:"Campinas"},
  {code:"GIG",name:"Rio de Janeiro"}
];
let state = loadState();
let tripType = "oneway";
let legCount = 2;
let deferredPrompt = null;

function loadState(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {airports:defaults,favorites:[]}; }
  catch { return {airports:defaults,favorites:[]}; }
}
function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function toast(message){
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2600);
}
function renderAirports(){
  $("airportChips").innerHTML="";
  state.airports.forEach(a=>{
    const chip=document.createElement("span"); chip.className="chip";
    chip.innerHTML=`<span>${escapeHtml(a.code)} · ${escapeHtml(a.name)}</span><button type="button" aria-label="Remover ${escapeHtml(a.code)}">×</button>`;
    chip.querySelector("button").addEventListener("click",()=>{
      state.airports=state.airports.filter(x=>x.code!==a.code); saveState(); renderAirports(); renderOriginSelect(); toast("Aeroporto removido.");
    });
    $("airportChips").appendChild(chip);
  });
}
function renderOriginSelect(){
  const select=$("originAirport"); const old=select.value;
  select.innerHTML=state.airports.map(a=>`<option value="${escapeHtml(a.code)}">${escapeHtml(a.code)} — ${escapeHtml(a.name)}</option>`).join("");
  if(old && state.airports.some(a=>a.code===old)) select.value=old;
  $("originSpecificWrap").classList.toggle("hidden",$("originMode").value!=="specific");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

document.querySelectorAll(".trip-tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".trip-tab").forEach(b=>b.classList.toggle("active",b===btn));
  tripType=btn.dataset.trip;
  $("returnDateWrap").classList.toggle("hidden",tripType!=="roundtrip");
  $("multiLegs").classList.toggle("hidden",tripType!=="multi");
}));
$("originMode").addEventListener("change",renderOriginSelect);
$("destinationMode").addEventListener("change",()=>{
  $("destinationValueWrap").classList.toggle("hidden",$("destinationMode").value==="world");
  $("destinationValue").placeholder=$("destinationMode").value==="airport"?"Ex.: LIS, MIA, CDG":"Ex.: Portugal, Europa, América do Norte";
});
$("addAirport").addEventListener("click",()=>{
  const code=$("airportCode").value.trim().toUpperCase();
  const name=$("airportName").value.trim();
  if(!/^[A-Z]{3}$/.test(code)){toast("Informe um código IATA de três letras.");return;}
  if(!name){toast("Informe o nome ou a cidade do aeroporto.");return;}
  if(state.airports.some(a=>a.code===code)){toast("Esse aeroporto já está cadastrado.");return;}
  state.airports.push({code,name}); state.airports.sort((a,b)=>a.code.localeCompare(b.code));
  saveState(); renderAirports(); renderOriginSelect(); $("airportCode").value=""; $("airportName").value=""; toast("Aeroporto adicionado.");
});
$("airportCode").addEventListener("input",e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,""));
$("addLeg").addEventListener("click",()=>{
  if(legCount>=6){toast("Limite de 6 trechos nesta versão.");return;}
  legCount++; renderLegs();
});
function renderLegs(){
  $("legsList").innerHTML="";
  for(let i=0;i<legCount;i++){
    const row=document.createElement("div");row.className="leg-row";
    row.innerHTML=`<input aria-label="Origem trecho ${i+1}" placeholder="Origem (IATA)" maxlength="3"><input aria-label="Destino trecho ${i+1}" placeholder="Destino (IATA)" maxlength="3"><input aria-label="Data trecho ${i+1}" type="date"><button class="text-button" type="button" aria-label="Remover trecho">Remover</button>`;
    row.querySelector("button").addEventListener("click",()=>{if(legCount<=2){toast("Mantenha pelo menos dois trechos.");return;}legCount--;renderLegs();});
    row.querySelectorAll('input[maxlength="3"]').forEach(x=>x.addEventListener("input",()=>x.value=x.value.toUpperCase().replace(/[^A-Z]/g,"")));
    $("legsList").appendChild(row);
  }
}
function selectedPrograms(){return [...document.querySelectorAll('input[name="program"]:checked')].map(x=>x.value);}
function collectSearch(){
  const programs=selectedPrograms();
  if(!programs.length) throw new Error("Selecione pelo menos um programa.");
  const date=$("departDate").value;
  if(!date) throw new Error("Informe a data de ida.");
  if(tripType==="roundtrip" && (!$("returnDate").value || $("returnDate").value<date)) throw new Error("A volta deve ser igual ou posterior à ida.");
  let origins=[];
  if($("originMode").value==="custom") origins=state.airports.map(a=>a.code);
  if($("originMode").value==="brazil") origins=["TODOS_AEROPORTOS_BR"];
  if($("originMode").value==="specific") origins=[$("originAirport").value].filter(Boolean);
  let destination=$("destinationMode").value==="world"?"MUNDO":$("destinationValue").value.trim();
  if($("destinationMode").value!=="world" && !destination) throw new Error("Informe o destino ou região.");
  let legs=[];
  if(tripType==="multi"){
    legs=[...$("legsList").querySelectorAll(".leg-row")].map(row=>[...row.querySelectorAll("input")].map(x=>x.value.trim()));
    if(legs.some(x=>!x[0]||!x[1]||!x[2])) throw new Error("Preencha origem, destino e data de todos os trechos.");
  }
  return {tripType,origins,destination,departure:date,returnDate:tripType==="roundtrip"?$("returnDate").value:null,flexDays:+$("flexDays").value,passengers:+$("passengers").value,cabin:$("cabin").value,stops:$("stops").value,programs,legs,createdAt:new Date().toISOString()};
}
$("searchForm").addEventListener("submit",e=>{
  e.preventDefault();
  try{
    const search=collectSearch();
    renderSearchSummary(search);
    $("resultsSection").scrollIntoView({behavior:"smooth",block:"start"});
    toast("Pesquisa preparada. Aguardando conexão com fontes award.");
  }catch(err){toast(err.message);}
});
function renderSearchSummary(s){
  const type={oneway:"Somente ida",roundtrip:"Ida e volta",multi:"Multidestinos"}[s.tripType];
  const origin=s.origins.includes("TODOS_AEROPORTOS_BR")?"Todos os aeroportos do Brasil":s.origins.join(", ");
  $("resultCount").textContent="0 resultados reais";
  $("statusBox").innerHTML=`<span class="status-icon">⌕</span><div><strong>${type} · ${escapeHtml(origin)} → ${escapeHtml(s.destination)}</strong><p>Partida: ${formatDate(s.departure)}${s.returnDate?" · Volta: "+formatDate(s.returnDate):""} · Flexibilidade: ± ${s.flexDays} dias · ${s.passengers} passageiro(s) · ${escapeHtml(s.cabin)} · Programas: ${s.programs.map(escapeHtml).join(", ")}.</p><p><b>Fontes ainda não conectadas.</b> A pesquisa foi validada e preparada, mas nenhuma disponibilidade real foi consultada.</p></div>`;
  $("resultsList").innerHTML="";
}
function formatDate(v){return new Intl.DateTimeFormat("pt-BR",{timeZone:"UTC",day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date(v+"T00:00:00Z"));}
$("resetBtn").addEventListener("click",()=>setTimeout(()=>{tripType="oneway";document.querySelectorAll(".trip-tab").forEach(b=>b.classList.toggle("active",b.dataset.trip==="oneway"));$("returnDateWrap").classList.add("hidden");$("multiLegs").classList.add("hidden");toast("Campos limpos.");},0));

renderAirports();renderOriginSelect();renderLegs();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").classList.remove("hidden");});
$("installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").classList.add("hidden");});
