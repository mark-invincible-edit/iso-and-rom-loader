const systems = [
  {id:"all",name:"All systems",short:"ALL",detail:"Every console"},
  {id:"nes",name:"Nintendo Entertainment System",short:"NES",detail:"8-bit classics"},
  {id:"snes",name:"Super Nintendo",short:"SNES",detail:"16-bit classics"},
  {id:"gba",name:"Game Boy Advance",short:"GBA",detail:"Handheld adventures"},
  {id:"n64",name:"Nintendo 64",short:"N64",detail:"3D console classics"},
  {id:"psx",name:"PlayStation",short:"PS1",detail:"Original PlayStation"},
  {id:"psp",name:"PlayStation Portable",short:"PSP",detail:"Portable 3D gaming"},
  {id:"gc",name:"Nintendo GameCube",short:"GC",detail:"Pikmin 2 and more"},
  {id:"wii",name:"Nintendo Wii",short:"WII",detail:"Motion-era games"}
];

// Illustrative entries only. No copyrighted game files are bundled or downloaded.
const examples = [
  {name:"Super Mario 64",system:"n64",tag:"3D platformer",art:"64",tone:"linear-gradient(135deg,#51428a,#242c4d)"},
  {name:"Pikmin 2",system:"gc",tag:"Strategy adventure",art:"P2",tone:"linear-gradient(135deg,#467c56,#243b36)"},
  {name:"Super Mario World",system:"snes",tag:"Platformer",art:"SMW",tone:"linear-gradient(135deg,#b45b52,#4c365c)"},
  {name:"Metroid Fusion",system:"gba",tag:"Action adventure",art:"MF",tone:"linear-gradient(135deg,#345b83,#20283f)"},
  {name:"The Legend of Zelda",system:"nes",tag:"Adventure",art:"Z",tone:"linear-gradient(135deg,#9b7939,#4a3827)"},
  {name:"Crash Bandicoot",system:"psx",tag:"Platformer",art:"CRASH",tone:"linear-gradient(135deg,#c46a37,#613a32)"},
  {name:"LocoRoco",system:"psp",tag:"Puzzle platformer",art:"LOCO",tone:"linear-gradient(135deg,#d17a9e,#5c487c)"},
  {name:"Super Mario Galaxy",system:"wii",tag:"3D platformer",art:"GALAXY",tone:"linear-gradient(135deg,#354b9b,#241f42)"}
];

const grid = document.querySelector("#consoleGrid");
const gameGrid = document.querySelector("#gameGrid");
const search = document.querySelector("#search");
const overlay = document.querySelector("#playerOverlay");
const fileInput = document.querySelector("#fileInput");
let activeSystem = "all";
let currentBlobUrl = null;

function systemName(id){ return systems.find(s=>s.id===id)?.short || id.toUpperCase(); }
function renderSystems(){
  grid.innerHTML = systems.map(s=>`<button class="console-card ${activeSystem===s.id?"active":""}" data-system="${s.id}">
    <span class="console-icon">${s.short}</span><span><strong>${s.name}</strong><small>${s.detail}</small></span>
  </button>`).join("");
  grid.querySelectorAll("[data-system]").forEach(btn=>btn.addEventListener("click",()=>{
    activeSystem=btn.dataset.system; renderSystems(); renderGames();
  }));
}
function renderGames(){
  const q=search.value.trim().toLowerCase();
  const matches=examples.filter(g=>(activeSystem==="all"||g.system===activeSystem)&&(`${g.name} ${g.tag} ${systemName(g.system)}`).toLowerCase().includes(q));
  document.querySelector("#collectionTitle").textContent=activeSystem==="all"?"Featured games":`${systemName(activeSystem)} collection`;
  gameGrid.innerHTML=matches.length?matches.map(g=>`<article class="game-card" data-name="${g.name}">
    <div class="game-art" style="background:${g.tone}"><span>${g.art}</span></div>
    <div class="game-meta"><strong>${g.name}</strong><small>${systemName(g.system)} · ${g.tag}</small></div>
  </article>`).join(""):`<div class="empty-state">No matching examples. Load a game file from your device to play.</div>`;
  gameGrid.querySelectorAll(".game-card").forEach(card=>card.addEventListener("click",()=>openPlayer(card.dataset.name)));
}
function openPlayer(title="Choose a game"){
  overlay.classList.add("open");overlay.setAttribute("aria-hidden","false");
  document.querySelector("#playingTitle").textContent=title;
  document.body.style.overflow="hidden";
}
function closePlayer(){
  overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
  // Stop playback and release the locally-created file URL.
  document.querySelector("#playerStage").innerHTML=`<div class="player-placeholder" id="playerPlaceholder"><div class="placeholder-icon">▣</div><h2>Your game goes here</h2><p>Choose a compatible game file from your device to start playing.</p><button class="primary-button" id="stageLoad">Choose game file</button></div>`;
  document.querySelector("#stageLoad").addEventListener("click",()=>fileInput.click());
  if(currentBlobUrl){URL.revokeObjectURL(currentBlobUrl);currentBlobUrl=null;}
}
function loadFile(file){
  if(!file)return;
  const ext=file.name.split(".").pop().toLowerCase();
  const coreByExt={
    nes:"nes",unf:"nes",
    smc:"snes",sfc:"snes",
    gba:"gba",
    n64:"n64",z64:"n64",v64:"n64",
    cue:"psx",chd:"psx",pbp:"psx",iso:"psx",bin:"psx",
    // PSP support varies by EmulatorJS build and accepted image format.
    cso:"psp"
  };
  const core=coreByExt[ext];
  if(!core){
    alert("This file extension is not recognized by the current starter. Check the README for supported formats.");
    return;
  }
  if(ext==="bin"){
    alert("A .bin file often needs its matching .cue file for PlayStation games. Try loading the .cue file instead.");
  }
  openPlayer(file.name);
  const stage=document.querySelector("#playerStage");
  stage.innerHTML="";
  if(currentBlobUrl){URL.revokeObjectURL(currentBlobUrl);currentBlobUrl=null;}
  currentBlobUrl=URL.createObjectURL(file);

  // EmulatorJS can modify the DOM it is mounted into. Isolate it in an iframe
  // so it cannot resize the library page or stretch the player overlay.
  const frame=document.createElement("iframe");
  frame.id="gameFrame";
  frame.title="Retro game emulator";
  frame.allow="autoplay; fullscreen; gamepad";
  frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-downloads");
  frame.srcdoc=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#000}
#game-wrap{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;background:#000}
#game{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
#game canvas{max-width:100%;max-height:100%;object-fit:contain}
</style>
</head>
<body>
<div id="game-wrap"><div id="game"></div></div>
<script>
window.EJS_player="#game";
window.EJS_core=${JSON.stringify(core)};
window.EJS_gameUrl=${JSON.stringify(currentBlobUrl)};
window.EJS_pathtodata="https://cdn.emulatorjs.org/stable/data/";
window.EJS_startOnLoaded=true;
window.EJS_gameName=${JSON.stringify(file.name)};
window.EJS_DEBUG_XX=true;
</script>
<script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script>
</body>
</html>`;
  stage.appendChild(frame);
}
function choose(){fileInput.click();}
document.querySelector("#chooseGame").addEventListener("click",choose);
document.querySelector("#heroLoad").addEventListener("click",choose);
document.querySelector("#stageLoad").addEventListener("click",choose);
fileInput.addEventListener("change",e=>{loadFile(e.target.files[0]);e.target.value="";});
document.querySelector("#closePlayer").addEventListener("click",closePlayer);
document.querySelector("#fullscreenButton").addEventListener("click",()=>{
  const stage=document.querySelector("#playerStage");
  if(stage.requestFullscreen)stage.requestFullscreen();
});
search.addEventListener("input",renderGames);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("open"))closePlayer();});
renderSystems();renderGames();
