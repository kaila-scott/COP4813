'use strict';
/* COP4813 Assignment 14: two complete themes share one Canvas game engine.
   Instructor suggestion: demonstrate the same educational mechanics in marine life. */
const CONFIG = Object.freeze({ width:900, height:500, duration:55, lives:3, speed:445, levelEvery:7 });
const WORLDS = {
 forest: {
  title:'Prehistoric Forest',hero:'Help Pip save the fern forest!', character:'Pip the dinosaur', icon:'🦕',
  good:'fern', bad:'rock', goodName:'ferns', badName:'rocks', scoreLabel:'Ferns saved',levelLabel:'Forest stage',
  welcome:'Collect ferns, avoid falling rocks, and unlock fossils. Catch glowing shield bubbles for temporary protection!',
  successful:'The forest thanks you!', hurt:'Ouch! Dodge those rocks!', collected:'Lovely! Another fern saved 🌿',
  questions:[
   ['How do ferns reproduce?',['By spores','By dinosaur eggs','By seashells'],0,'Ferns reproduce using spores instead of flowers and seeds.'],
   ['What is a herbivore?',['A rock eater','An animal that eats plants','An animal that hunts only'],1,'Herbivores eat plants, including many famous dinosaurs.'],
   ['What do paleontologists study?',['Ancient life through fossils','Tomorrow’s weather','Modern apps'],0,'Paleontologists use fossils to learn about ancient organisms.'],
   ['Which can become a trace fossil?',['A footprint in mud','A ray of light','A gust of wind'],0,'Footprints and burrows can be preserved as trace fossils.'],
   ['Which era included non-bird dinosaurs?',['The Mesozoic','Only the Ice Age','Only the current era'],0,'Dinosaurs thrived in the Mesozoic Era.'],
   ['Why were prehistoric plants important?',['They fed herbivores','They made rocks float','They stopped rain'],0,'Plants were important producers in prehistoric food webs.'],
   ['What is an ecosystem?',['Organisms interacting with their environment','Only one species','A single fossil'],0,'Ecosystems include organisms interacting with their surroundings.'],
   ['Which was a dinosaur?',['Triceratops','Pteranodon','Mosasaurus'],0,'Triceratops was a dinosaur. The others were different prehistoric reptiles.']
  ],
  discoveries:[
   ['Triceratops','🦴','Late Cretaceous · Herbivore','Three horns and a bony frill','Triceratops had three facial horns and a broad bony frill.'],
   ['Stegosaurus','🌿','Late Jurassic · Herbivore','Plates along its back','Stegosaurus had back plates and spikes on its tail.'],
   ['Brachiosaurus','🌳','Late Jurassic · Herbivore','Towering and long-necked','Brachiosaurus had longer forelimbs than hindlimbs.'],
   ['Ankylosaurus','🪨','Late Cretaceous · Herbivore','A heavily armored dinosaur','Ankylosaurus had protective bony armor and a tail club.'],
   ['Parasaurolophus','🍃','Late Cretaceous · Herbivore','Long curved head crest','The hollow crest may have helped produce sounds.'],
   ['Coelophysis','🔎','Late Triassic · Carnivore','An early speedy predator','Coelophysis was a lightly built early theropod dinosaur.']
  ]
 },
 ocean: {
  title:'Coral Cove',hero:'Help Marina protect Coral Cove!', character:'Marina the sea turtle',icon:'🐢',
  good:'shell',bad:'trash',goodName:'seashells',badName:'ocean trash',scoreLabel:'Shells rescued',levelLabel:'Reef stage',
  welcome:'Collect lost seashells, dodge drifting trash, and discover marine animals. Shield bubbles protect Marina!',
  successful:'The reef is sparkling!',hurt:'Watch out for ocean pollution!',collected:'Beautiful shell rescued! 🐚',
  questions:[
   ['What are coral reefs built by?',['Tiny coral animals called polyps','Floating sand','Sea turtles'],0,'Coral polyps build the hard structures that form many reefs.'],
   ['What do sea turtles breathe?',['Air with lungs','Water through gills','Only bubbles'],0,'Sea turtles are reptiles and must surface to breathe air.'],
   ['Which animal is a marine mammal?',['Dolphin','Clownfish','Sea star'],0,'Dolphins are warm-blooded mammals that breathe air.'],
   ['Why can plastic harm ocean animals?',['They can swallow it or become entangled','It makes them fly','It improves coral growth'],0,'Plastic can entangle or be swallowed by marine wildlife.'],
   ['Where do clownfish often live?',['Among sea anemones','Inside glaciers','On mountain tops'],0,'Clownfish form a protective relationship with sea anemones.'],
   ['What is plankton?',['Small drifting organisms','A kind of coral rock','Only large sharks'],0,'Plankton are organisms that drift in water and support ocean food webs.'],
   ['What gives many healthy reefs color?',['Algae living in coral tissues','Pieces of plastic','Only sea foam'],0,'Many corals contain symbiotic algae that help nourish them.'],
   ['Which helps keep oceans healthy?',['Reducing litter and plastic waste','Leaving nets in water','Touching every coral'],0,'Reducing pollution can help protect marine ecosystems.']
  ],
  discoveries:[
   ['Green Sea Turtle','🐢','Reptile · Tropical waters','A graceful ocean traveler','Green sea turtles are air-breathing reptiles and adults mostly feed on seagrass and algae.'],
   ['Clownfish','🐠','Fish · Coral reefs','A colorful reef neighbor','Clownfish live among sea anemones and gain protection from their stinging tentacles.'],
   ['Humpback Whale','🐋','Mammal · Open ocean','A giant ocean singer','Humpback whales communicate using complex vocalizations and migrate long distances.'],
   ['Octopus','🐙','Mollusk · Seafloor','Eight clever arms','Octopuses can change their appearance and solve surprisingly tricky problems.'],
   ['Manta Ray','🌊','Ray · Warm oceans','Wide wing-shaped fins','Manta rays are filter feeders that eat tiny plankton.'],
   ['Coral Polyp','🪸','Cnidarian · Reefs','A tiny reef builder','Colonies of coral polyps can build reefs that support a great diversity of marine life.']
  ]
 }
};
const $=id=>document.getElementById(id);
const canvas=$('dinoCanvas');const ctx=canvas.getContext('2d');
const ui={score:$('score'),level:$('level'),lives:$('lives'),time:$('time'),combo:$('combo'),knowledge:$('knowledge'),message:$('gameMessage'),overlay:$('overlay'),title:$('overlayTitle'),description:$('overlayText'),start:$('startButton'),pause:$('pauseButton')};
const quizUI={overlay:$('quizOverlay'),title:$('quizTitle'),question:$('quizQuestion'),options:$('quizOptions'),feedback:$('quizFeedback'),next:$('quizContinue')};
const journalUI={dialog:$('journalDialog'),open:$('journalButton'),close:$('closeJournal'),clear:$('clearJournal')};
const keys={left:false,right:false};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const rand=(a,b)=>a+Math.random()*(b-a);
let worldId='forest',state=null,raf=0,lastFrame=0,questionIndex=0,questionHistory=[],modeBeforeJournal='ready';
const world=()=>WORLDS[worldId];
const storageKey=id=>'worldsOfWonder_discoveries_'+id;
const bestKey=id=>'worldsOfWonder_best_'+id;
function getDiscoveries(){try {const data=JSON.parse(localStorage.getItem(storageKey(worldId))||'[]');return Array.isArray(data)?data.filter(i=>Number.isInteger(i)&&i>=0&&i<world().discoveries.length):[];}catch{return [];}}
function saveDiscoveries(items){try{localStorage.setItem(storageKey(worldId),JSON.stringify(items));}catch{/* Private browsing still playable */}}
function bestScore(){try{return Number(localStorage.getItem(bestKey(worldId)))||0;}catch{return 0;}}
function setBest(n){try{localStorage.setItem(bestKey(worldId),String(n));}catch{/* Play without storage */}}
function unlockDiscovery(){const seen=getDiscoveries();const next=world().discoveries.findIndex((_,i)=>!seen.includes(i));if(next===-1)return null;seen.push(next);saveDiscoveries(seen);renderJournal();return world().discoveries[next][0];}
function initialState(){return {mode:'ready',score:0,collectedCount:0,knowledge:0,questionsAnswered:0,lives:CONFIG.lives,time:CONFIG.duration,level:1,combo:0,spawnClock:0,items:[],particles:[],player:{x:450,y:419},shield:0,message:'Pick a world and start your adventure!'};}
function updateUI(){ui.score.textContent=state.score;ui.level.textContent=state.level;ui.knowledge.textContent=state.knowledge;ui.lives.textContent='♥ '.repeat(Math.max(0,state.lives)).trim()||'None';ui.time.textContent=Math.ceil(state.time)+'s';ui.combo.textContent='×'+(1+Math.min(3,Math.floor(state.combo/4)));ui.message.textContent=state.message;ui.pause.disabled=!['playing','paused'].includes(state.mode);ui.pause.textContent=state.mode==='paused'?'Resume':'Pause';journalUI.open.disabled=state.mode==='quiz'||state.mode==='journal';}
function showOverlay(title,text,label){ui.title.textContent=title;ui.description.textContent=text;ui.start.textContent=label;ui.overlay.hidden=false;}
function chooseWorld(id){if(!WORLDS[id])return;if(state && (state.mode==='playing'||state.mode==='quiz'||state.mode==='journal')){if(!window.confirm('Switch worlds? Your current round will end, but saved discoveries and best scores remain.'))return;}
 worldId=id;document.body.dataset.world=id;$('forestChoice').classList.toggle('active',id==='forest');$('oceanChoice').classList.toggle('active',id==='ocean');
 for(const key of ['forest','ocean'])$(key+'Choice').setAttribute('aria-pressed',String(id===key));
 $('scoreLabel').textContent=world().scoreLabel;$('levelLabel').textContent=world().levelLabel;$('overlayIcon').textContent=world().icon;
 canvas.setAttribute('aria-label',`${world().character} catches falling ${world().goodName} and avoids ${world().badName}. Move with arrow keys or touch buttons.`);
 quizUI.overlay.hidden=true;questionIndex=0;questionHistory=[];keys.left=keys.right=false;state=initialState();updateUI();renderJournal();showOverlay(world().hero,world().welcome+` Personal best: ${bestScore()} treasures.`,'Start Adventure');draw();}
function start(){state=initialState();state.mode='playing';questionIndex=0;questionHistory=[];keys.left=keys.right=false;ui.overlay.hidden=true;quizUI.overlay.hidden=true;lastFrame=performance.now();updateUI();}
function endGame(){state.mode='done';keys.left=keys.right=false;const old=bestScore(),newRecord=state.score>old;if(newRecord)setBest(state.score);renderJournal();const ending=`Collected ${state.score} ${world().goodName}, earned ${state.knowledge} knowledge points, answered ${state.questionsAnswered} questions. ${newRecord?'NEW PERSONAL BEST!':'Personal best: '+old+'.'}`;state.message=ending;updateUI();showOverlay(state.lives<=0?'Adventure complete!':world().successful,ending,'Play Again');}
function togglePause(){if(state.mode==='playing'){state.mode='paused';keys.left=keys.right=false;showOverlay('Adventure paused','Your explorer is taking a little break.','Resume Game');}else if(state.mode==='paused'){state.mode='playing';ui.overlay.hidden=true;lastFrame=performance.now();}updateUI();}
function openQuiz(){state.mode='quiz';keys.left=keys.right=false;const bank=world().questions;if(questionHistory.length>=bank.length)questionHistory=[];const remaining=bank.map((_,i)=>i).filter(i=>!questionHistory.includes(i));const idx=remaining[Math.floor(Math.random()*remaining.length)];questionHistory.push(idx);const q=bank[idx];questionIndex++;quizUI.title.textContent=worldId==='forest'?'Dino Discovery!':'Ocean Discovery!';quizUI.question.textContent=q[0];quizUI.feedback.textContent='';quizUI.next.hidden=true;quizUI.options.replaceChildren();q[1].forEach((option,i)=>{const button=document.createElement('button');button.type='button';button.textContent=option;button.addEventListener('click',()=>{if(state.mode!=='quiz'||!quizUI.next.hidden)return;const correct=i===q[2];state.questionsAnswered++;let discovery=null;if(correct){state.knowledge+=10;discovery=unlockDiscovery();}quizUI.feedback.textContent=(correct?'Correct! +10 knowledge points. ':'Not quite. ')+q[3]+(discovery?' New journal discovery: '+discovery+'!':'');[...quizUI.options.children].forEach((btn,j)=>{btn.disabled=true;if(j===q[2])btn.classList.add('correct');else if(j===i)btn.classList.add('incorrect');});quizUI.next.hidden=false;quizUI.next.focus();updateUI();});quizUI.options.append(button);});quizUI.overlay.hidden=false;quizUI.options.querySelector('button').focus();updateUI();}
quizUI.next.addEventListener('click',()=>{quizUI.overlay.hidden=true;if(state.time<=0||state.lives<=0)endGame();else {state.mode='playing';lastFrame=performance.now();updateUI();}});
function renderJournal(){const data=world().discoveries,unlocked=getDiscoveries();$('journalTitle').textContent=(worldId==='forest'?'🦴 Fossil':'🐚 Marine')+' Discovery Journal';$('journalCount').textContent=`${unlocked.length} of ${data.length} discoveries in ${world().title}`;$('journalProgress').textContent=`${world().icon} ${world().title}: ${unlocked.length} of ${data.length} discoveries · Best: ${bestScore()} treasures`;
 $('journalEntries').replaceChildren();data.forEach(([name,icon,meta,clue,fact],i)=>{const seen=unlocked.includes(i),card=document.createElement('article');card.className='fossil-card '+(seen?'discovered':'locked');const title=document.createElement('h3');title.textContent=seen?`${icon} ${name}`:`🔒 Mystery discovery ${i+1}`;const status=document.createElement('span');status.className='fossil-status';status.textContent=seen?'Discovered!':'Not yet discovered';const caption=document.createElement('p');caption.className='fossil-meta';caption.textContent=seen?meta:clue;card.append(title,status,caption);if(seen){const p=document.createElement('p');p.className='fossil-fact';p.textContent=fact;card.append(p);}$('journalEntries').append(card);});}
journalUI.open.addEventListener('click',()=>{if(state.mode==='quiz'||journalUI.dialog.open)return;modeBeforeJournal=state.mode;if(state.mode==='playing'){state.mode='journal';keys.left=keys.right=false;}renderJournal();journalUI.dialog.showModal();updateUI();});
journalUI.close.addEventListener('click',()=>journalUI.dialog.close());journalUI.dialog.addEventListener('close',()=>{if(state.mode==='journal'){state.mode=modeBeforeJournal;lastFrame=performance.now();}updateUI();journalUI.open.focus();});journalUI.clear.addEventListener('click',()=>{if(window.confirm(`Clear discoveries in ${world().title}?`)){saveDiscoveries([]);renderJournal();}});
function spawn(){const r=Math.random(),kind=r<.69?world().good:r<.91?world().bad:'shield';state.items.push({kind,x:rand(36,864),y:-35,r:kind==='shield'?20:kind===world().bad?23:20,speed:rand(132,195)+state.level*24,angle:rand(-1,1),spin:rand(-1.8,1.8)});}
function burst(x,y,color){for(let i=0;i<13;i++)state.particles.push({x,y,vx:rand(-110,110),vy:rand(-150,-20),life:rand(.35,.8),max:.8,color});}
function collide(obj){const p=state.player;return Math.hypot(obj.x-clamp(obj.x,p.x-48,p.x+49),obj.y-clamp(obj.y,p.y-42,p.y+29))<obj.r+5;}
function tick(dt){state.time=Math.max(0,state.time-dt);state.shield=Math.max(0,state.shield-dt);const direction=Number(keys.right)-Number(keys.left);state.player.x=clamp(state.player.x+direction*CONFIG.speed*dt,70,830);state.level=1+Math.floor(state.score/CONFIG.levelEvery);state.spawnClock+=dt;const interval=Math.max(.29,.85-(state.level-1)*.065);while(state.spawnClock>=interval){state.spawnClock-=interval;spawn();}
 for(let i=state.items.length-1;i>=0;i--){const obj=state.items[i];obj.y+=obj.speed*dt;obj.angle+=obj.spin*dt;if(collide(obj)){state.items.splice(i,1);
 if(obj.kind===world().good){state.combo++;state.collectedCount++;const mult=1+Math.min(3,Math.floor((state.combo-1)/4));state.score+=mult;state.message=world().collected+(mult>1?` ×${mult} combo!`:'');burst(obj.x,obj.y,worldId==='forest'?'#67c773':'#ffe6a7');if(state.collectedCount%3===0){openQuiz();break;}}
 else if(obj.kind==='shield'){state.shield=8;state.message='Shield bubble! Protected for 8 seconds.';burst(obj.x,obj.y,'#e9f9ff');}
 else{state.combo=0;if(state.shield>0){state.message='Your shield blocked a hazard!';burst(obj.x,obj.y,'#aeeeff');}else{state.lives--;state.message=world().hurt;burst(obj.x,obj.y,'#ec8c75');}}
 }else if(obj.y>CONFIG.height+36){state.items.splice(i,1);if(obj.kind===world().good)state.combo=0;}}
 for(let i=state.particles.length-1;i>=0;i--){const p=state.particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;p.life-=dt;if(p.life<=0)state.particles.splice(i,1);}
 if(state.time<=0||state.lives<=0){if(state.mode!=='quiz')endGame();}updateUI();}
function ellipse(x,y,rx,ry,color,rotation=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);ctx.fill();}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function drawLeaf(x,y,s,rotation,color='#599f62'){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ellipse(0,0,s,s*.48,color,-.55);ctx.strokeStyle='#285e3b';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-s*.75,s*.24);ctx.lineTo(s*.9,-s*.3);ctx.stroke();ctx.restore();}
function forestBackground(t){const sky=ctx.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#b9e3d5');sky.addColorStop(.7,'#eef8cf');sky.addColorStop(1,'#d2e4b0');ctx.fillStyle=sky;ctx.fillRect(0,0,900,500);ellipse(725,76,47,47,'#fff5b8');for(let i=0;i<5;i++){const x=100+i*185;ellipse(x+25,348,145,95,'#a3c9a2');ellipse(x-55,370,125,77,'#91ba90');}for(let i=0;i<10;i++){let x=i*105+38;ctx.fillStyle=i%2?'#447f5c':'#55956a';ctx.fillRect(x,220+(i%3)*19,12,170);ellipse(x+5,222+(i%3)*19,38,67,i%2?'#4d8e65':'#69a877');ellipse(x-20,245+(i%3)*19,28,42,'#5b9e70');}ctx.fillStyle='#739d65';ctx.fillRect(0,451,900,49);ctx.fillStyle='#8dbb78';ctx.fillRect(0,468,900,32);for(let i=0;i<20;i++){const x=i*47+18;drawLeaf(x,459,9,-.5,'#3f8654');drawLeaf(x+11,471,8,.7,'#6eae66');}const count=Math.min(12,state.score);for(let i=0;i<count;i++){const x=32+(i*79)%850;drawLeaf(x,405-(i%3)*15,15,Math.sin(t*.0005+i)*.3,'#3d9b65');}ctx.fillStyle='#5d8157';ctx.font='bold 15px system-ui';ctx.fillText('FERN FOREST',20,32);}

function drawDino(){const p=state.player;ctx.save();ctx.translate(p.x,p.y);ctx.scale(keys.left?-1:1,1);ellipse(-22,48,52,10,'#4b72533d');ellipse(-24,31,13,21,'#3c876d');ellipse(17,31,14,21,'#3c876d');ellipse(-12,0,67,41,'#58ac87');ctx.save();ctx.translate(36,-14);ctx.rotate(-.23);ellipse(0,-27,21,65,'#58ac87');ctx.restore();ellipse(53,-75,40,27,'#65ba8f',.12);ellipse(77,-66,19,15,'#84cda1');ellipse(-62,6,28,12,'#4a9775',-.3);for(let i=0;i<4;i++){ellipse(-48+i*24,-36+(i%2)*4,10,14,'#398e70');}ellipse(56,-80,4,5,'#203d33');ellipse(75,-57,4,3,'#3f6e58');ellipse(65,-60,8,4,'#efa5a0');ctx.strokeStyle='#265b45';ctx.lineWidth=2;ctx.beginPath();ctx.arc(82,-64,8,.4,2.6);ctx.stroke();ellipse(-20,3,23,17,'#78c39d');ctx.restore();}

function drawRock(obj){ctx.save();ctx.translate(obj.x,obj.y);ctx.rotate(obj.angle);ctx.fillStyle='#8c8a7c';ctx.beginPath();ctx.moveTo(-22,3);ctx.lineTo(-13,-19);ctx.lineTo(7,-23);ctx.lineTo(23,-6);ctx.lineTo(18,17);ctx.lineTo(-11,21);ctx.closePath();ctx.fill();ellipse(-7,-7,7,5,'#a8a698',-.4);ellipse(11,7,4,3,'#6c7169');ctx.restore();}

function drawFern(obj){ctx.save();ctx.translate(obj.x,obj.y);ctx.rotate(obj.angle);ctx.strokeStyle='#337044';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,20);ctx.quadraticCurveTo(-5,-3,2,-25);ctx.stroke();for(let i=0;i<5;i++){const y=13-i*8;drawLeaf(-7,y,9,-.4,'#4eab63');drawLeaf(7,y-3,9,.4,'#74bf6f');}ctx.restore();}

function oceanBackground(t){
 const bg=ctx.createLinearGradient(0,0,0,500);bg.addColorStop(0,'#57c8f0');bg.addColorStop(.6,'#1481b6');bg.addColorStop(1,'#084c79');ctx.fillStyle=bg;ctx.fillRect(0,0,900,500);
 // shafts of sunlight and drifting water bubbles
 ctx.fillStyle='#ffffff13';for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(70+i*143,0);ctx.lineTo(130+i*143,0);ctx.lineTo(240+i*143,475);ctx.lineTo(178+i*143,475);ctx.closePath();ctx.fill();}
 for(let i=0;i<28;i++){const x=((i*97+Math.sin(t*.0005+i)*22)%920+920)%920,y=(((i*61-t*.016*(1+i%3))%550)+550)%550;ctx.strokeStyle='#b9f6ff75';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,4+i%4,0,Math.PI*2);ctx.stroke();}
 // ocean floor, coral clusters and sea grasses
 ellipse(450,510,620,73,'#ddb48e');ellipse(210,500,280,56,'#e9cb9c');ellipse(700,508,350,54,'#efd6a8');
 for(let i=0;i<11;i++){const x=30+i*87;ctx.strokeStyle=i%2?'#16888b':'#30a87e';ctx.lineWidth=6;ctx.lineCap='round';for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(x,481);ctx.quadraticCurveTo(x+j*10-8,438,x+j*14+Math.sin(t*.001+i)*7,420-(i%3)*8);ctx.stroke();}}
 for(let i=0;i<7;i++){let x=65+i*129;ctx.strokeStyle=i%2?'#ff8b92':'#ffbc79';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x,489);ctx.lineTo(x,448);ctx.moveTo(x,465);ctx.lineTo(x-17,446);ctx.moveTo(x,457);ctx.lineTo(x+17,437);ctx.stroke();ellipse(x,441,8,10,i%2?'#ff8b92':'#ffbc79');}
 // background swimming fish
 for(let i=0;i<7;i++){const x=((i*168+t*.02*(i%2?1:-1))%1000+1000)%1000,y=110+(i*53)%250;ellipse(x,y,13,7,'#b8f2ed80');ctx.fillStyle='#b8f2ed80';ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x-23,y-8);ctx.lineTo(x-23,y+8);ctx.fill();}
 ctx.fillStyle='#e7faff';ctx.font='bold 16px system-ui';ctx.fillText('CORAL COVE',20,34);
}
function drawTurtle(){const p=state.player;ctx.save();ctx.translate(p.x,p.y);ctx.scale(keys.left?-1:1,1);
 ellipse(0,47,64,9,'#07334c55');ellipse(-47,12,26,15,'#3fa89c',-.65);ellipse(47,12,26,15,'#3fa89c',.65);ellipse(-33,43,23,11,'#2b9c90',.6);ellipse(32,43,23,11,'#2b9c90',-.6);ellipse(47,-12,26,23,'#63c8a9');ellipse(1,0,51,39,'#31836b');ellipse(0,-3,39,29,'#5ab18a');
 ctx.strokeStyle='#216f5b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-32);ctx.lineTo(0,27);ctx.moveTo(-38,-4);ctx.lineTo(38,-4);ctx.moveTo(-26,-22);ctx.lineTo(24,20);ctx.moveTo(23,-23);ctx.lineTo(-25,19);ctx.stroke();ellipse(56,-17,4,4,'#103e49');ellipse(62,-5,8,4,'#f3a8a5');ctx.strokeStyle='#12535b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(69,-9,7,.3,2.4);ctx.stroke();ctx.restore();}
function drawShell(obj){ctx.save();ctx.translate(obj.x,obj.y);ctx.rotate(obj.angle);ellipse(0,5,20,15,'#ffd2a0');ctx.fillStyle='#fff3c6';ctx.beginPath();ctx.moveTo(-22,10);ctx.quadraticCurveTo(-19,-20,0,-23);ctx.quadraticCurveTo(19,-20,22,10);ctx.closePath();ctx.fill();ctx.strokeStyle='#e8a47c';ctx.lineWidth=2;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(i*8,10);ctx.stroke();}rounded(-22,7,44,8,4,'#e8a47c');ctx.restore();}
function drawTrash(obj){ctx.save();ctx.translate(obj.x,obj.y);ctx.rotate(obj.angle);rounded(-16,-24,32,45,6,'#bac7d2');rounded(-11,-31,22,9,2,'#e1edf4');rounded(-10,-4,20,14,3,'#e57c81');ctx.fillStyle='#ffffff';ctx.font='bold 10px system-ui';ctx.fillText('!',-3,7);ctx.restore();}
function drawShield(obj){ctx.save();ctx.translate(obj.x,obj.y);ctx.rotate(obj.angle);ctx.fillStyle='#b3faff55';ctx.strokeStyle='#e3ffff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#e7ffff';ctx.font='bold 22px system-ui';ctx.fillText('✦',-11,8);ctx.restore();}
function draw(){if(!state)return;const t=performance.now();if(worldId==='forest')forestBackground(t);else oceanBackground(t);
 for(const obj of state.items){if(obj.kind==='shield')drawShield(obj);else if(obj.kind==='fern')drawFern(obj);else if(obj.kind==='rock')drawRock(obj);else if(obj.kind==='shell')drawShell(obj);else drawTrash(obj);}
 if(worldId==='forest')drawDino();else drawTurtle();
 if(state.shield>0){ctx.strokeStyle=worldId==='forest'?'#cafdf2':'#e7ffff';ctx.fillStyle='#a1f9ff27';ctx.lineWidth=5;ctx.beginPath();ctx.arc(state.player.x,state.player.y-13,84,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#faffff';ctx.font='bold 15px system-ui';ctx.fillText('SHIELD '+Math.ceil(state.shield)+'s',state.player.x-42,state.player.y-104);}
 for(const p of state.particles){ctx.globalAlpha=clamp(p.life/p.max,0,1);ellipse(p.x,p.y,4,4,p.color);}ctx.globalAlpha=1;}
function loop(now){const dt=Math.min((now-lastFrame)/1000,.04);lastFrame=now;if(state.mode==='playing')tick(dt);draw();raf=requestAnimationFrame(loop);}
function setDir(d,v){keys[d]=v;}
for(const [id,dir] of [['leftButton','left'],['rightButton','right']]){const button=$(id);button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);setDir(dir,true);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,()=>setDir(dir,false));}
document.addEventListener('keydown',e=>{if(state.mode==='quiz'||state.mode==='journal')return;const codes=['ArrowLeft','ArrowRight','KeyA','KeyD'];if(codes.includes(e.code)&&state.mode==='playing'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();}if(e.code==='ArrowLeft'||e.code==='KeyA')setDir('left',true);if(e.code==='ArrowRight'||e.code==='KeyD')setDir('right',true);if(e.code==='Space'&&!e.repeat&&['playing','paused'].includes(state.mode)&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();togglePause();}});
document.addEventListener('keyup',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')setDir('left',false);if(e.code==='ArrowRight'||e.code==='KeyD')setDir('right',false);});window.addEventListener('blur',()=>{keys.left=keys.right=false;if(state.mode==='playing')togglePause();});
ui.start.addEventListener('click',()=>state.mode==='paused'?togglePause():start());ui.pause.addEventListener('click',togglePause);$('restartButton').addEventListener('click',()=>{if(state.mode==='playing'&& !window.confirm('Restart this round?'))return;start();});
$('forestChoice').addEventListener('click',()=>chooseWorld('forest'));$('oceanChoice').addEventListener('click',()=>chooseWorld('ocean'));
chooseWorld('forest');lastFrame=performance.now();raf=requestAnimationFrame(loop);
