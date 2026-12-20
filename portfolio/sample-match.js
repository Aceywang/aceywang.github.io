/* Endsight, two-player example. The existing pair picker keeps its event
   handlers and selections when it moves into the second tab. */
(() => {
"use strict";
const picker=document.getElementById("card-pairs");
if(!picker || picker.hidden || !picker.attachShadow) return;
const board=document.createElement("section");
board.lang="en";
board.id="card-pairs";
board.className="endsight-demo";
board.tabIndex=-1;
board.setAttribute("aria-label","Endsight interactive demo");
const view=board.attachShadow({mode:"open"});
const $=selector=>view.querySelector(selector);
view.innerHTML=`
<link rel="stylesheet" href="css/endsight.css">
<link rel="stylesheet" href="css/endsight-demo.css">
<div class="surface">
<svg class="symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<symbol id="star" viewBox="0 0 32 32"><path fill="currentColor" stroke="none" d="M16 0 19 12 28 4 20 13 32 16 20 19 28 28 19 20 16 32 13 20 4 28 12 19 0 16 12 13 4 4 13 12Z"/></symbol>
<symbol id="crest" viewBox="0 0 60 60"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="30" cy="30" r="21"/><circle cx="30" cy="30" r="17" opacity=".45"/><path d="M2 30Q30 1 58 30Q30 59 2 30ZM30 0V11M30 49V60M7 7l9 9M7 53l9-9M44 44l9 9M44 16l9-9"/><circle cx="30" cy="30" r="10"/></g><path d="M30 14l3 13 11 3-11 3-3 13-3-13-11-3 11-3Z" fill="currentColor" stroke="none"/></symbol>
<symbol id="book" viewBox="0 0 24 24"><path d="M12 6c-2-2-7-3-10-2v15c3-1 8 0 10 2 2-2 7-3 10-2V4c-3-1-8 0-10 2Zm0 0v15"/></symbol>
<symbol id="reset" viewBox="0 0 24 24"><path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 .9 7"/></symbol>
<symbol id="next" viewBox="0 0 24 24"><path d="M2 12h19m-8-8 8 8-8 8"/></symbol>
<symbol id="undo-icon" viewBox="0 0 24 24"><path d="M8.5 4 2 10l6.5 6M3 10h11c5 0 7 3 7 7v2"/></symbol>
<symbol id="loupe" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></symbol>
<symbol id="close" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
<symbol id="check" viewBox="0 0 24 24"><path d="m3 12 6 6L21 6"/></symbol>
</svg>
<div class="wrap">
<header class="head">
<div class="brand"><svg aria-hidden="true"><use href="#crest"/></svg>ENDSIGHT</div>
<nav aria-label="Demo mode" class="modes">
<button type="button" data-mode="match" aria-pressed="true" aria-controls="match">Sample match</button>
<button type="button" data-mode="sandbox" aria-pressed="false" aria-controls="sandbox">Try any pair</button>
</nav>
<div class="tools">
<button type="button" data-act="rules"><svg aria-hidden="true"><use href="#book"/></svg>Rules</button>
<button type="button" data-act="reset"><svg aria-hidden="true"><use href="#reset"/></svg>Restart</button>
</div>
</header>
<section id="match" aria-label="Sample two-player match">
<div id="score" class="score"></div>
<div class="scene">
<section class="stage" aria-label="Card table">
<svg class="orbit" viewBox="-350 -350 700 700" aria-hidden="true" fill="none" stroke="currentColor">
<g opacity=".48"><circle r="297"/><circle r="288"/><circle r="233"/><circle r="186" opacity=".64"/><circle r="269" stroke-dasharray=".9 8.49" stroke-width="4"/><path d="M-330 0Q0-270 330 0 0 270-330 0Z"/><path d="M0 -320V320M-320 0H320M-218-218 218 218M218-218-218 218" stroke-opacity=".5"/></g>
<g stroke-width="1.15"><path d="M-297 0 0-297 297 0 0 297Z" opacity=".4"/><g id="marks"></g></g></svg>
<div id="table"></div>
</section>
<section id="notes" aria-label="Moves and results" aria-live="polite" aria-atomic="true"></section>
</div>
<footer class="foot">
<button class="plain" type="button" id="undo" data-act="back"><svg aria-hidden="true"><use href="#undo-icon"/></svg>Back</button>
<div id="path" aria-label="Match progress"></div>
<button type="button" class="plain quiet" data-act="about">About this demo</button>
</footer>
</section>
<section id="sandbox" aria-label="Try any pair" hidden>
<div id="picker-hook"></div>
</section>

</div>
<dialog id="popup" aria-labelledby="modal-title">
<button type="button" class="dismiss" aria-label="Close" data-act="close" autofocus><svg aria-hidden="true"><use href="#close"/></svg></button>
<div id="modal-body"></div>
</dialog>
</div>`;

// Keep play on the current project page, including links opened from the PDFs.
function alignBoard(){
  const bounds=board.getBoundingClientRect();
  const top=parseInt(getComputedStyle(document.documentElement).scrollPaddingTop,10)||0;
  if(bounds.top<top-2 || bounds.top>innerHeight*.38){
    board.scrollIntoView({block:"start",behavior:"instant"});
  }
}

/* V5. A branchable example with fixed hands, not a shuffled game.
   R = a three-card decision, NOT the round number of a new game.
   0 = you won, 1 = the opponent won, 2 = both survived with the highest number. */
const Match = (() => {
  const suits = {A:"Dawn",D:"Dusk",N:"Night"};
  const names = {B:"Blood Moon", O:"Omega",T:"Twilight",L:"Attune",U:"Undertow",X:"Face-down card"};
  const name = c => names[c] || (suits[c[0]]+" "+c[1]);
  const rank = c => c==="B" ? Infinity : Number(c[1]);
  const omens = ["Mirror","Bones","Gale","Ward","Scry","Chart","Eclipse","Clash","Usurp"];
  const plays = {1:["A1","A3","N4"],2:["A3","D3","B"],3:["N0","A3","N1"]};
  const compare = (a,b)=>rank(a)===rank(b)?2:rank(a)>rank(b)?0:1;
  const clash = (a,b)=>a[0]===b[0]?2:a==="B"?0:b==="B"?1:
    ["AN","ND","DA"].includes(a[0]+b[0])?0:1;
  const initial = () => ({phase:"play",r:1,score:[4,4],picked:[],omega:false,record:[],
    after:"",lore:"",replace:-1,change:0,guess:"",op:"N4",veil:"D2",deck:["D3","A4"]});
  function combination(s,keep) {
    const hand=plays[s.r];
    const pair=hand.filter((_,i)=>i!==keep);
    if(s.r===2 && s.replace>=0) pair[s.replace]=s.after;
    const sum=rank(pair[0])+rank(pair[1])+s.change;
    const echo=pair[0][0]===pair[1][0]?suits[pair[0][0]]:"";
    return {pair,keep:hand[keep],sum,omen:omens[sum],echo};
  }
  function next(s) {
    return s.score.some(n=>n>=6)?"end":s.r===1?"draft":"undertow";
  }
  function victory(s) {
    const w=s.score[0]===s.score[1]?2:s.score[0]>s.score[1]?0:1;
    const card=w===0?s.self:s.op;
    return {winner:w,card:w===2?"":card,key:w===2?"TIE":card==="B"?"BLOOD MOON":suits[card[0]].toUpperCase(),face:s.omega?1:0};
  }
  function step(previous, action, value) {
    const s=JSON.parse(JSON.stringify(previous));
    const v=Number(value), phase=s.phase;
    function settle(winner,why) {
      s.phase="settled";
      s.winner=winner;
      s.why=why;
      if(winner!==1)s.score[0]++;
      if(winner!==0)s.score[1]++;
      s.record.push({r:s.r,score:s.score.slice(),winner,omen:s.move.omen,card:s.self,op:s.op});
    }
    function respond() {
      // Both remaining cards are drawn together. Their order cannot affect this hand.
      s.phase="response";s.counter=s.deck.splice(0,2);
      s.counterOmen=omens[rank(s.counter[0])+rank(s.counter[1])];
    }
    if(action==="again") return initial();
    if(action==="tap" && phase==="play" && [0,1,2].includes(v)){
      if(s.picked.includes(v))s.picked=s.picked.filter(i=>i!==v);
      else s.picked=[...s.picked.slice(-1),v];
    } else if(action==="pair" && phase==="play" && [0,1,2].includes(v)){
      s.picked=[0,1,2].filter(i=>i!==v);
    } else if(action==="play" && phase==="play" && s.picked.length===2) {
      const i=[0,1,2].find(i=>!s.picked.includes(i));
      s.move=combination(s,i);
      s.self=s.move.keep;
      if(s.r===1){
        if(s.move.sum===7)settle(clash(s.self,s.op),"clash");
        if(s.move.sum===4)s.phase="peek";
        if(s.move.sum===5){
          s.phase="chart";
          s.options=[s.self,...s.deck.splice(0,3)];
          s.choice=-1;
        }
      } else if(s.r===3) {
        if(s.move.echo==="Night" && s.move.sum===1)s.phase="guess";
        else settle(compare(s.self,s.op),s.move.sum===3?"ward":"blocked");
      }
    } else if(phase==="peek" && action==="next"){
      respond();
    } else if(phase==="chart" && action==="keep" && s.options[v]){
      s.choice=v;
    } else if(phase==="chart" && action==="next" && s.choice>=0){
      s.self=s.options[s.choice];
      s.deck=s.options.filter((_,i)=>i!==s.choice);
      respond();
    } else if(phase==="response" && action==="next"){
      if(s.counterOmen==="Eclipse"){
        [s.self,s.op]=[s.op,s.self];
        settle(compare(s.self,s.op),"trade");
      } else {
        const w=clash(s.self,s.op);
        settle(w===2?compare(s.self,s.op):w,w===2?"tiedClash":"counter");
      }
    } else if(phase==="settled" && action==="next"){
      s.phase=next(s);
      if(s.phase==="draft"){
        s.first=s.score[0]<=s.score[1];
        if(!s.first) {s.after="D1";s.lore="T";}
      }
      if(s.phase==="undertow"){
        // After the draft and early turns, Undertow is the only relevant Lore.
        Object.assign(s,{r:3,picked:[],omega:false,op:"D4",self:"A3",deck:["O","N1"],change:0,
          after:"",lore:"U",replace:-1,move:null,veil:"A1"});
      }
    } else if(phase==="draft" && s.first && action==="draft"){
      if(["D1","D2"].includes(value))s.after=value;
      if(["T","L"].includes(value))s.lore=value;
    } else if(phase==="draft" && s.after && s.lore && action==="next"){
      Object.assign(s,{r:2,phase:"moon",op:"N3",self:"B",veil:"A3",deck:["O"],picked:[0,1],move:null});
    } else if(phase==="moon" && action==="replace" && [-1,0,1].includes(v)){
      s.replace=v;
    } else if(phase==="moon" && action==="change" && s.lore==="L" && [-1,0,1].includes(v)){
      s.change=v;
    } else if(phase==="moon" && action==="play"){
      s.move=combination(s,2);
      if(s.move.sum===7)settle(clash(s.self,s.op),"moonClash");
      else{
        s.phase="effect";
        if(s.move.sum===5){
          // Omega is the final card. There is no replacement card left to draw.
          s.omega=s.deck.shift()==="O";
        }
        if(s.move.sum===6)[s.self,s.op]=[s.op,s.self];
      }
    } else if(phase==="effect" && (action==="next" || (action==="swap" && s.move.echo==="Dusk"))){
      s.swapped=action==="swap";
      if(s.swapped)[s.self,s.veil]=[s.veil,s.self];
      settle(compare(s.self,s.op),s.swapped?"veil":s.move.sum===6?"moonTrade":"moon");
    } else if(phase==="undertow" && (action==="top" || action==="bottom")){
      let drawn=action==="top"?s.deck.shift():s.deck.pop();
      if(drawn==="O"){
        s.omega=true;
        drawn=s.deck.shift();
      }
      s.drawn=drawn;
      s.phase=s.omega?"reveal":"play";
    } else if(phase==="reveal" && action==="next"){
      s.phase="play";
    } else if(phase==="guess" && action==="guess" && ["0","1","2","3","4","∞"].includes(value)){
      s.guess=value;
    } else if(phase==="guess" && action==="next" && s.guess!==""){
      const hit=Number(s.guess)===rank(s.op);
      settle(hit?0:compare(s.self,s.op),hit?"bones":"miss");
    }
    return s;
  }
  return {initial,step,name,rank,combination,plays,compare,clash,next,victory};
})();

const endings = {
  "DAWN": [
    [
      "The Final Vision appears. Of all the seers, only one does not look at the endings that are already written. Fire, flood, silence: they choose none of them. Instead, they look to the very edge of the vision, where everything is still blank and nothing has been written yet. They say: let it begin here.",
      "As soon as they speak, the star charts in the Observatory come loose one by one and float up into the sky. Wherever a chart falls, a new road grows. Some roads lead to the sea. Some lead to valleys no one has ever seen. Some lead nowhere at all and just keep going. The blind seers cannot see these roads, but they can hear the wind blowing in from them.",
      "Then the sun rises. It does not rise in the east. It rises from a direction no one has ever seen.",
      "Sunfall is over. This time, no one knows what tomorrow will bring, and that is the best beginning of all."
    ],
    [
      "The Final Vision appears, but at the same moment, the light of Omega shines on every Glimmer in every hand. The seer wants to find a brand new path for the world, so they look to the blank edge of the vision. But this time, everyone can clearly see what they are thinking.",
      "As soon as a road appears in the blank space, the other seers rush at it. Some try to turn it toward their own ending. Some try to wipe it away. The road is rewritten again and again until it breaks into pieces. In the Observatory, the star charts burn to ash one by one.",
      "The sun does not rise. Sunfall goes on, and the vision slowly fades. Standing at the end of the blank space, the seer understands for the first time: a new path can only be found when no one is fighting over it."
    ]
  ],
  "DUSK": [
    [
      "The Final Vision appears. The seer has seen every ending: fire, flood, silence. Each one would take something away. So they do not want to change anything. They say only one thing to the vision: let everything stay as it is.",
      "The evening light stops at its gentlest moment. It grows no darker, and it does not fade.",
      "Lamps are lit in the city as always. The markets open as always. Children run through the streets as always. The bell of the Observatory rings again and again, as if to tell everyone that tonight is like last night, and tomorrow will be the same. Slowly, the blind seers feel at peace.",
      "No one is afraid of the end anymore.",
      "The world is kept safe, and nothing is lost. The seer lights a lamp at the top of the Observatory and watches over the quiet dusk. One day, when everyone is ready, they will greet the dawn together."
    ],
    [
      "The Final Vision appears, but at the same moment, the light of Omega shines on every Glimmer in every hand. The seer wants to keep the world as it is, but everyone can clearly see every layer of their protection.",
      "Once a protection has been seen through, it can no longer stop anything. Some seers reach in through the cracks, trying to pull the world toward their own endings. The evening light begins to sink little by little. The lamps in the city go out one after another, and the bell of the Observatory falls silent. The seer tries hard to keep everything in place, but less and less is left.",
      "In the end, the dusk sinks into true night. The seer wanted to save everything, but they saved nothing. In the dark, they still hold tight to a lamp that went out long ago."
    ]
  ],
  "NIGHT": [
    [
      "The Final Vision appears. The other seers all ask how the world will end, but this seer wants to know only one thing: what brings Sunfall? Without looking back, they walk straight into the darkest part of the vision.",
      "The darkness grows deeper and deeper, until they cannot see their own hands or hear their own steps. They keep walking, on and on, until a door appears at the end of the dark. Behind Sunfall, there is no monster and no fate. There is only this door. Every thousand years, the world stands in front of it but is too afraid to push it open, so the night just keeps waiting here.",
      "The seer pushes the door open. Behind it is a sky no one has ever seen, with no star charts and no Omens. Light pours out of the door. It fills the Observatory and falls on every blind eye.",
      "For the first time, the secret behind Sunfall is revealed, and Sunfall will never come again."
    ],
    [
      "The Final Vision appears, but the light of Omega shines on everyone. It also shines on the seer's back as they walk toward the dark. They want to know what brings Sunfall, so with everyone watching, they walk step by step into the darkest part of the vision.",
      "They find the door. But every eye is on them. Some are afraid, some are jealous, and some quietly hope they fail. All those eyes press down on the door, heavier than the darkness itself.",
      "The seer pushes with all their strength, but the door does not move at all.",
      "Slowly, the darkness closes. No one in the Observatory can see the seer anymore. From then on, there is a new sound in Sunfall: a line of footsteps. In the deepest part of every night, they can be heard, as if someone is still looking for the way back."
    ]
  ],
  "BLOOD MOON": [
    [
      "The Final Vision appears. The seer has been holding the Blood Moon the whole time. It is a light no one can control, so bright that no one can look at it. Everyone thought it would swallow them at the very end.",
      "But the Blood Moon grows calm in their hands. The seer does not try to read it, and does not try to control it. They simply open their hand and let its light flow out. The endless light gathers into a river and flows from the Observatory to every blind seer. One by one, the seers open their eyes. The first thing they see is the moon, slowly growing gentle.",
      "The Blood Moon is no longer a curse. It hangs in the sky of Sunfall, a lamp that everyone can see. From now on, no one will ever have to hold it alone and wait for morning."
    ],
    [
      "The Final Vision appears. The light of Omega shines on every Glimmer in every hand, and on the Blood Moon in the seer's hand. Its light is far too bright. No one can look at it, and no one can control it.",
      "The seer tries to hold it tight, but it slips out between their fingers little by little, then swallows them whole. They break into many pieces that fall like red rain into the night of Sunfall. The Observatory grows quiet. Only a red glow is left, and the other seers cannot see it.",
      "A thousand years from now, the sun will set one day and not rise again. New seers will wake in the next Sunfall and chase these pieces scattered through the night. They will call them Vestiges."
    ]
  ],
  "TIE": [
    [
      "The Final Vision appears, and it appears before two seers at the same time. For a thousand years, it has answered only one seer. But this time, it has two witnesses. The two of them look at each other, and neither speaks first.",
      "The vision cannot bear two pairs of eyes at once, and it begins to crack. Light leaks out through the cracks. It falls on the Observatory and into the eyes of every blind seer. One by one, they see again. They see the stars, they see each other, and they see the two seers standing side by side.",
      "Sunfall is over, but the end has not been written yet. This time, the end of the world will not be spoken by one seer alone. Everyone sits together in the Observatory, and together they pick up the pen."
    ],
    [
      "The Final Vision appears before two seers at the same time. The light of Omega shines on every Glimmer in every hand. Each of them can clearly see the ending the other wants to speak, and the two endings are completely different.",
      "Neither will give way. They both speak at once, and the vision is pulled in two directions until it tears down the middle. One half turns to fire, and the other turns to silence. The two halves swallow each other until nothing is left. The Observatory falls completely silent.",
      "The sun does not rise, and the night has no end. No ending is spoken. Sunfall simply goes on, waiting for the next thousand years and the next group of seers."
    ]
  ]
};

const svg = (id, cls="")=>`<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const {name,combination,plays,rank}=Match;
const gallery={B:"blood",X:"back",O:"omega",T:"twilight",L:"attune",U:"undertow"};
const url=c=>"assets/endsight/"+(gallery[c]||"glimmers/"+name(c).toLowerCase().replace(" ","-"))+".webp";
const tag=c=>`<em class="tag ${c[0]}">${name(c)}</em>`;
const iconStar=svg("star");
const stateHistory=[];
let s=Match.initial(), free=false;
const match=$("#match"), table=$("#table"), score=$("#score"), notes=$("#notes"), modal=$("#popup");
$("#marks").innerHTML=Array.from({length:24},(_,i)=>`<g transform="rotate(${i*15})"><path d="M0 -287v-${i%3?11:21}"/>${i%3?"":'<path d="M0 -319 4 -298 14 -294 4 -290 0 -269 -4 -290 -14 -294 -4 -298Z" fill="#143535"/>'}</g>`).join("");
function button(action,text,classes="",value="",disable=false,pressed=null){
  return `<button type="button" class="${classes}" data-act="${action}" data-value="${value}"${disable?" disabled":""}${pressed===null?"":' aria-pressed="'+pressed+'"'}>${text}</button>`;
}
const go=(text,action="next",disabled=false)=>button(action,text+svg("next"),"primary","",disabled);
const caption=t=>`<div class="caption">${t}</div>`;
const line=t=>`<p>${t}</p>`;
const hint=t=>`<p class="hint">${t}</p>`;
const sub=(title,text)=>`<div class="info"><h3>${title}</h3>${line(text)}</div>`;
const actions=html=>`<div class="actions">${html}</div>`;
const detail=(kicker,title,desc,body,buttons)=>`<div class="eyebrow">${iconStar}${kicker}</div><h3 class="prompt" tabindex="-1">${title}</h3>${line(desc)}<div class="context">${body}</div>${actions(buttons)}`;
function picture(c,alt=name(c)){
  return `<img src="${url(c)}" alt="${alt}" draggable="false" width="600" height="800">`;
}
function card(c,{action="",value="",selected=false,mode="",label="",extra="",dim=false}={}){
  const tick=selected?svg("check"):"";
  const cl=`face ${mode} ${selected?"chosen":""} ${dim?"muted":""}`;
  const lab=label||name(c);
  const html=`<span class="paper">${picture(c,lab.includes(name(c))?"":name(c))}${extra?`<span class="stamp">${extra}</span>`:""}</span><span class="under">${tick}${lab}</span>`;
  const face=action?button(action,html,cl,value,false,selected):`<div class="${cl}">${html}</div>`;
  return `<div class="slot">${face}${c==="X"?"":`<button type="button" class="zoom" data-act="zoom" data-value="${c}" aria-label="Enlarge ${name(c)}">${svg("loupe")}</button>`}</div>`;
}
const hand=(parts,cls="")=>`<div class="hand ${cls}">${parts.join("")}</div>`;
const banner=text=>`<div class="banner"><i></i>${text}<i></i></div>`;
function pile(c,desc,detail,classes=""){
  const face=c==="empty"?`<span class="emptyslot">${iconStar}</span>`:picture(c);
  return `<div class="mini ${classes}">${face}<span>${desc}<small>${detail}</small></span></div>`;
}
function spread(s){
  const seen=s.r===3&&s.omega;
  return `<div class="spread">${pile("X","Veil","Face down") }${pile(seen?s.op:"X","Opponent",seen?"Dusk 4 · Ward":s.r===3?"Ward in play":"Hidden","opponent")}${pile(s.deck.length?"X":"empty","Deck",s.deck.length+" left",s.deck.length>1?"deck":"")}</div>`;
}
function scoring(){
  const side=(label,num,i)=>`<div class="count side${i}"><span class="who">${label}</span><b>${num}</b><span class="tokens">${Array.from({length:6},(_,j)=>`<i class="${j<num?"full":""} ${s.phase==="settled"&&j===num-1&&s.winner!==1-i?"new":""}"></i>`).join("")}</span></div>`;
  score.innerHTML=side("You",s.score[0],0)+`<div class="goal"><img src="assets/endsight/token.webp" alt=""> <span>Two players · First to 6 Vestiges wins</span></div>`+side("Opponent",s.score[1],1);
  const names=["Play","Draft","Next round",...(s.r===3?["Last turn"]:[]),"Ending"];
  const pos=s.phase==="draft"?1:s.phase==="end"?names.length-1:s.r===3?3:s.r===2?2:0;
  $("#path").innerHTML=names.map((n,i)=>`<span ${i===pos?'aria-current="step"':""} class="${i<pos?"past":""}">${n}</span>`).join("<i></i>");
  $("#undo").disabled=!stateHistory.length;
}
const intro="You held one card and drew two more. Play two and keep one. To win the round, knock out your opponent or finish with the higher card.";
const explain={
 Scry:"Peek at your opponent’s card. Playing two Dawn cards also lets you see the top card of the deck and the hidden Veil.",
 Chart:"Draw up to three cards, then choose one card to keep. There are only two left in the deck, so you’ll draw both.",
 Clash:"Compare the Hues of the cards you kept. Dawn beats Night, Night beats Dusk, and Dusk beats Dawn. The loser is out. A tie keeps both players in.",
 Bones:"Guess the number on your opponent’s card. A correct guess knocks them out. Two Night cards trigger Night Echo, letting you bypass Ward.",
 Ward:"Ward protects you from other players’ Omens until your next turn. The deck is already too low for your opponent to take a turn.",
 blocked:"Scry needs a target. Your opponent has Ward, and one Night card alone can’t get past it."
};
function rowPlan(i,chosen){
  const plan=combination(s,i);
  const labels={Scry:"Peek at a card",Chart:"Pick again",Clash:"Compare Hues",Bones:"Guess a number",Ward:"Block a move"};
  return button("pair",`<span>${plan.pair.map(rank).join(" + ")}</span><b>${plan.omen}</b><span>${labels[plan.omen]}</span>${svg("next")}`,"plan",i,false,chosen);
}
function play(){
  const first=s.r===1,n=s.picked.length,ready=n===2,held=[0,1,2].find(i=>!s.picked.includes(i));
  const body=spread(s)+banner(first?"Your hand":s.omega?"Omega revealed both hands":"You drew Night 1 from the bottom")+
    hand(plays[s.r].map((c,i)=>card(c,{action:"tap",value:i,selected:s.picked.includes(i),mode:ready&&i===held?"kept":"",label:(s.picked.includes(i)?"Play · ":ready?"Keep · ":"")+name(c)})),"fan");
  const plan=ready?combination(s,held):null;
  let info;
  if(ready){
    info=`<div class="result"><header><span>${plan.pair.map(rank).join(" + ")} = ${plan.sum}</span>${plan.omen}</header>${line(explain[!first&&plan.omen==="Scry"?"blocked":plan.omen])}<div class="keptline">Keep ${tag(plan.keep)}${button("clear","Clear picks","link")}</div></div>`;
  }else {
    info=`<div class="plans">${caption(n?"Pick one more card or select a pair below.":"Add the numbers. Matching Hues trigger an Echo.")}${[2,1,0].map(i=>rowPlan(i,false)).join("")}</div>`;
  }
  return [body,detail(first?"Your turn · Late in the match":"Your turn · Final round",first?"Which two will you play?":"Can you get past Ward?",
    first?intro:"Ward stops you from targeting your opponent. See what happens when you play two Night cards together.",
    info,go(ready?"Play these cards":n?"Pick one more card":"Pick two cards","play",!ready))];
}
function peek(){
  return [banner("Scry and Dawn Echo reveal three cards")+
    hand([card(s.op,{label:"Opponent"}),card(s.deck[0],{label:"Top of deck"}),card(s.veil,{label:"Veil"})]),
    detail("1 + 3 = 4 · Scry","A closer look",
    "Scry reveals your opponent’s "+tag(s.op)+". You kept another "+tag(s.self)+".",
    sub("Dawn Echo","Your two Dawn cards reveal two more cards. Your opponent will draw "+tag(s.deck[0])+" next. The Veil, "+tag(s.veil)+", stays outside the deck."),
    go("See their move"))];
}
function chart(){
  return [banner("Choose one card to keep")+
    hand(s.options.map((c,i)=>card(c,{action:"keep",value:i,selected:i===s.choice,label:(i===s.choice?"Keep · ":i?"Drew · ":"Kept · ")+name(c)}))),
    detail("1 + 4 = 5 · Chart","Keep or switch?",
    "You drew the last two cards in the deck. You can keep your Dawn 3 or replace it with either new card.",
    sub(s.choice<0?"What will they draw?":"Keep "+name(s.options[s.choice]),
    s.choice<0?"The other two go to the bottom of the empty deck. Your opponent will draw both on their turn.":"Your opponent will draw "+s.options.filter((_,i)=>i!==s.choice).map(tag).join(" and ")+". In this example, they’ll play both cards they draw."),
    go(s.choice<0?"Choose a card":"Keep this card","next",s.choice<0))];
}
function response(){
  const trade=s.counterOmen==="Eclipse";
  return [banner("Your opponent’s play")+hand(s.counter.map(c=>card(c)).concat(card("X",{label:"Opponent",mode:"aside"})))+
    `<div class="stash">You kept ${tag(s.self)}</div>`,
    detail("Their turn · Deck empty",trade?"A trade with Eclipse":"Your opponent plays Clash",
      "Your opponent plays the two cards they drew. "+(trade?"You must trade the cards you each kept.":"Compare the Hues of the cards you kept. The loser is out."),
      sub(s.counter.map(rank).join(" + ")+" · "+s.counterOmen,trade?"There aren’t enough cards for another turn. After the trade, reveal your cards and compare numbers.":"Dawn beats Night, Night beats Dusk, and Dusk beats Dawn. If the Hues match, both players stay in."),
      go(trade?"Trade and compare":"Reveal both cards"))];
}
const reasons={
 clash:"Your Dawn 1 beats their Night 4. In a Clash, Dawn always beats Night, even when your number is lower.",
 trade:"Eclipse made you trade cards. The deck is empty at the start of the next turn. You both hold a 4, so you share the win.",
 tiedClash:"Both cards are Night, so you both survive the Clash. The deck is empty at the start of the next turn, and your 4s tie.",
 counter:"Your opponent played Clash. Dawn beats Night, and Night beats Dusk. The loser is out, leaving one player to win the round.",
 moonTrade:"Eclipse gave your opponent the Blood Moon. There aren’t enough cards for another turn. Its value of ∞ beats every number.",
 moon:"Fewer than two cards remain at the start of the next turn. You reveal the Blood Moon. Its value of ∞ beats every number.",
 moonClash:"The Blood Moon beats every Hue in a Clash. Your opponent is out, so you win immediately.",
 veil:"Dusk Echo let you trade your card for the Veil. The deck has fewer than two cards at the start of the next turn, so you compare numbers.",
 ward:"Ward protects you from Omens. The deck is too low for another turn, so you compare numbers. Their 4 wins.",
 blocked:"Ward blocked your Scry. With fewer than two cards left, you compare numbers at the start of the next turn. Their 4 wins.",
 bones:"Night Echo got past Ward. You called 4, the number on your opponent’s card, and knocked them out.",
 miss:"Night Echo got past Ward, but your guess missed. There aren’t enough cards for another turn. Their 4 wins."
};
function settled(){
  const next=Match.next(s),a=next==="end"?"Reveal the ending":next==="draft"?"Draft for the next round":"Go to the final turn";
  const w=s.winner;
  const caption1=w===2?"Both +1":w===0?"You +1":"Opponent +1";
  const head=w===2?"You both win the round":w===0?"You win the round":"Your opponent wins";
  const duel=["clash","counter","moonClash","bones"].includes(s.why);
  const middle=`<div class="versus">${svg("crest")}<span>${w===2?"Tie":duel?(s.why==="bones"?"Hit":"Hue"):"Value"}</span></div>`;
  const desc=next==="end"?(Match.victory(s).winner===2?"You both reached six Vestiges. Read the TIE ending.":"The winner’s remaining card determines the ending. Omega determines which side to read."):next==="draft"?"Time to pick cards for the next round. The player with fewer Vestiges chooses first.":"You each have five Vestiges. The next round will decide how the story ends.";
  return [banner(duel?"One player left":"Final cards")+hand([
    card(s.self,{label:"You · "+name(s.self),mode:w===1?"lost":"won",extra:w===1?(duel?"Out":""):"+1"}),
    middle,card(s.op,{label:"Rival · "+name(s.op),mode:w===0?"lost":"won",extra:w===0?(duel?"Out":""):"+1"})],"duel"),
   detail("Round result · "+caption1,head,reasons[s.why],sub("Vestiges  "+s.score.join(" ∶ "),desc),go(a)+button("retry","Try a different play","soft"))];
}

function draft(){
  const tied=s.score[0]===s.score[1],full=s.after&&s.lore;
  const build=(cards,key)=>hand(cards.map(c=>{
    const mine=c===s[key],other=s[key]&&c!==s[key];
    return card(c,{selected:!!mine,action:s.first?"draft":"",value:c,dim:!s.first&&other,label:(other?"Rival · ":mine?"You · ":"")+name(c)});
  }),"twins");
  const lead=tied?"You’re tied, and neither player was knocked out. In this example, you pick first.":s.first?"You’re one Vestige behind, so you pick first. The other cards go to your opponent.":"Your opponent is one Vestige behind. They took Dusk 2 and Attune, leaving you Dusk 1 and Twilight.";
  return [`<div class="market"><section>${banner("Afterimage")}${build(["D1","D2"],"after")}</section><section>${banner("Lore")}${build(["L","T"],"lore")}</section></div>`,
   detail("Between rounds · Pick one of each",s.first?"You pick first":"Your opponent picks first",lead,
     sub(s.after?"Afterimage · "+name(s.after):"Pick an Afterimage","Once per round, use this card in place of one of the two you play.")+
     sub(s.lore?name(s.lore):"Pick a Lore card",s.lore==="L"?"Each time you play, you may add 1 to your total or subtract 1.":s.lore==="T"?"With Dusk Echo, you can peek at the Veil before deciding to trade.":"Attune adjusts your total. Twilight lets you peek at the Veil before a Dusk Echo trade."),
     go(!full?"Pick one of each":"Start the next round","next",!full))];
}
const effects={3:"Protect yourself from other players’ Omens until your next turn.",4:"Peek at your opponent’s card.",5:"Draw up to three cards and keep one. Only one card remains in the deck.",6:"Trade hands. This gives your opponent the Blood Moon.",7:"Compare Hues. The Blood Moon beats every Hue in a Clash."};
function moon(){
  const current=combination(s,2),attune=s.lore==="L";
  const cards=current.pair.map((c,i)=>card(c,{action:"replace",value:s.replace===i?-1:i,selected:s.replace===i,label:s.replace===i?"Play · "+name(c):name(c),mode:s.replace===i?"swapped":""}));
  cards.push(card("B",{label:"Must keep",mode:"kept"}));
  const calc=current.pair.map(rank).join(" + ")+(s.change>0?" + 1":s.change<0?" − 1":"");
  const adjust=`<div class="choose">${caption("Afterimage · "+name(s.after)+" · Replace which card?")}<div class="choices">${["Neither","Dawn 3","Dusk 3"].map((t,i)=>button("replace",t,"",i-1,false,s.replace===i-1)).join("")}</div></div>`;
  const extra=attune?`<div class="choose">${caption("Attune · Adjust your total")}<div class="choices">${["− 1","No change","+ 1"].map((t,i)=>button("change",t,"",i-1,false,s.change===i-1)).join("")}</div></div>`:
    hint("Twilight lets you peek at the Veil before a Dusk Echo trade.");
  return [spread(s)+banner("Later in the next round")+hand(cards,"fan")+
    `<div class="stash">${["Afterimage · ","Lore · "].map((l,i)=>button("zoom",l+name(i?s.lore:s.after)+svg("loupe"),"stashlink",i?s.lore:s.after)).join("")}</div>`,
    detail("Your turn · Omega is in the deck","Can you keep the Blood Moon?",
     "You can’t play the Blood Moon. It beats every number and Hue. Use the cards you drafted to change what the other two do.",
     adjust+extra+`<div class="equation">${calc} = ${current.sum} <b>${current.omen}${current.echo?" + Dusk Echo":""}</b></div>`+line(effects[current.sum]),
     go("Play · "+current.omen,"play"))];
}
function effect(){
  const t=s.move.sum,echo=s.move.echo==="Dusk",twilight=s.lore==="T",visible=t!==3;
  const intro={
    3:["Ward protects you","You’re protected. With only one card left, your opponent can’t draw the two cards needed for a turn."],
    4:["A look at their card","Scry reveals a Night 3. You still have the Blood Moon."],
    5:["You drew Omega","With Chart, you drew the last card. Omega reveals both hands. There’s no replacement to draw. If the match ends this round, read the back of the ending card."],
    6:["You traded hands","You received Night 3 and gave your opponent the Blood Moon. Trading it away keeps you in the round."]
  }[t];
  const cards=[card(s.self,{label:"Your card"})];
  if(s.omega)cards.push(card("O",{label:"Omega set aside"}));
  cards.push(card(visible?s.op:"X",{label:"Opponent"}));
  if(echo)cards.push(card(twilight?s.veil:"X",{label:twilight?"Veil revealed":"Veil"}));
  return [banner(visible?"After your move":"Their card is still hidden")+hand(cards,cards.length===4?"four":""),
    detail(s.move.sum+" · "+s.move.omen,intro[0],intro[1],
    echo?sub("Dusk Echo",twilight?"Your two Dusk cards let you trade for the Veil. Twilight reveals a Dawn 3 before you decide. Make the trade?":"Two Dusk cards let you trade your card for the Veil without seeing it first. Do you take the chance?"):
    sub(s.deck.length===1?"One card left":"Deck empty","The round ends when a turn starts with fewer than two cards in the deck. Reveal your cards. The higher number wins."),
    echo?go("Keep "+name(s.self))+button("swap","Trade for the Veil","soft"):go("Compare numbers"))];
}
function undertow(){
 return [banner("After the draft and opening turns")+hand([card("A3",{label:"Your card"}),card("N0",{label:"First draw"}),card("U",{label:"Undertow"})]),
   detail("Five each · Final round","Top or bottom?",
   "In this round you have Undertow. It lets you draw from either end of the deck. You’ve already used your Afterimage.",
   sub("Two cards left","You drew Night 0. Draw one more card. Finding Omega reveals your opponent’s card and changes the ending."),
   go("Draw from the top","top")+button("bottom","Draw from the bottom","soft"))];
}
function reveal(){
 return [banner("Omega reveals both hands")+hand([card("A3",{label:"Your card"}),card("O",{label:"Omega"}),card("D4",{label:"Rival · Ward"})]),
   detail("Five each · Final round","Their secret is out",
   "You drew Omega from the top. Both players reveal their hands. Your opponent has Dusk 4.",
   sub("Draw a replacement","Set Omega aside and draw the last card, Night 1. Your opponent has Ward, so most Omens can’t target them.")+
   hint("Omega appeared this round. You’ll read the back of the ending card."),
   go("See my hand"))];
}
function guess(){
  return [banner("Night Echo bypasses Ward")+hand([card("N0"),card("N1"),card(s.omega?"D4":"X",{label:s.omega?"Revealed card":"Hidden card",mode:"aside"})]),
   detail("0 + 1 = 1 · Bones and Night Echo","Name their number",
   s.omega?"Omega revealed your opponent’s card. Call the right number with Bones to knock them out.":"You didn’t draw Omega, so their card is still hidden. Night Echo gets past Ward. Guess correctly to knock them out.",
   `<div class="choose guess">${caption("What number are they holding?")}<div class="choices">${["0","1","2","3","4","∞"].map(c=>button("guess",c,"",c,false,s.guess===c)).join("")}</div></div>`,
   go("Confirm guess","next",!s.guess))];
}
const visions={
  "DAWN": [
    "It rises from a direction no one has ever seen.",
    "The road is rewritten again and again until it breaks into pieces."
  ],
  "DUSK": [
    "One day, when everyone is ready, they will greet the dawn together.",
    "In the dark, they still hold tight to a lamp that went out long ago."
  ],
  "NIGHT": [
    "Behind it is a sky no one has ever seen, with no star charts and no Omens.",
    "All those eyes press down on the door, heavier than the darkness itself."
  ],
  "BLOOD MOON": [
    "The first thing they see is the moon, slowly growing gentle.",
    "They break into many pieces that fall like red rain into the night of Sunfall."
  ],
  "TIE": [
    "Everyone sits together in the Observatory, and together they pick up the pen.",
    "One half turns to fire, and the other turns to silence."
  ]
};
function end(){
 const v=Match.victory(s);
 const title=["You win the match","Your opponent wins","You both win"][v.winner];
 const face=s.omega?"Back · False ending":"Front · True ending";
 const intro=v.winner===2?"You both reached six Vestiges in the same round. Read the TIE card. ":
   "The winner kept "+tag(v.card)+", which determines the ending card. ";
 const text=s.omega?"Omega appeared in the final round, so read the false ending on the back.":"Omega never appeared in the final round, so read the true ending on the front.";
 const track=s.record.map((r,i)=>`<li><span>${r.omen}</span><small>${["You","Opponent","Tie"][r.winner]}</small><b>${r.score.join(" ∶ ")}</b></li>`).join("");
 const seal=`<div class="vision" data-ending="${v.key}"><div class="final-icon">${svg("crest")}</div>${caption(face)}<h2>${v.key}</h2><p>${visions[v.key][v.face]}</p>${button("story",svg("book")+"Read the ending","read")}</div>`;
 return [seal,detail("Final score · "+s.score.join(" ∶ "),title,intro+text,`<ol class="records">${track}</ol>`,
   go("Play again","again")+button("retry","Replay this turn","soft"))];
}
function draw(transition=false){
  const [a,b]=({play,peek,chart,response,settled,draft,moon,effect,undertow,reveal,guess,end})[s.phase]();
  scoring();match.dataset.scene=s.phase;
  table.innerHTML=a;notes.innerHTML=b;
  if(transition){
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      const reveal=["peek","effect","settled","reveal"].includes(s.phase);
      Array.from(table.querySelectorAll(".paper")).forEach((card,i)=>{
        const start=reveal?"perspective(750px) rotateY(-74deg)":"translateY(12px)";
        card.animate([{opacity:.05,transform:start},{opacity:1,transform:"none"}],
          {duration:reveal?300:205,easing:"cubic-bezier(.24,.81,.2,1)",delay:i*42,fill:"backwards"});
      });
      notes.animate([{opacity:.2},{opacity:1}],{duration:210});
    }
    alignBoard();
  }
}
function show(type,c){
 let html="";
 modal.className=type;
 if(type==="zoom"){
   html=`<h2 class="sr" id="modal-title">${name(c)}</h2>${picture(c)}`;
 } else if(type==="story"){
   const v=Match.victory(s);
   html=caption(s.omega?"Back · False ending":"Front · True ending")+`<h2 lang="en" id="modal-title">${v.key}</h2><article lang="en">${endings[v.key][v.face].map(line).join("")}</article>`;
 } else if(type==="reset"){
   html=`<h2 id="modal-title">Restart this match?</h2>${line("You’ll start again with four Vestiges each. Your picks in Try any pair will stay as they are.")}${go("Restart","again")}${button("close","Keep playing","soft")}`;
 } else if(type==="rules"){
   html=`<h2 id="modal-title">How to play</h2>${sub("Draw two, play two, keep one","Draw two cards to join the one you hold. Play two of the three. Their sum determines your action, called an Omen. Matching Hues also trigger an Echo. Switch to Try any pair to explore all the numbered cards.")}${sub("How do you win a round?","Be the last player in, or have the highest number when a turn starts with fewer than two cards in the deck. Tied players share the win. Each winner earns one Vestige.")}${sub("Which Hue wins?","In a Clash, compare the cards you kept. Dawn beats Night, Night beats Dusk, and Dusk beats Dawn. Neither player is out on a tie. The Blood Moon beats every Hue and has the highest value, ∞.")}${sub("First to six","Between rounds, the player with fewer Vestiges drafts first. Once either player has five, shuffle Omega into the deck after the initial deal each round. Drawing it reveals both hands. The first player to collect six Vestiges wins.")}<a href="assets/endsight/Endsight_Rulebook_v5.pdf" target="_blank" rel="noopener">Read the full rules (V5) ↗</a>`;
 } else {
   html=`<h2 id="modal-title">Sample match</h2>${line("This demo picks up a two-player game of Endsight with four Vestiges each. You play one key turn per round, skipping ahead between decisions.")}${sub("What’s scripted?","The hands, deck order and opponent’s moves are fixed so you can compare outcomes. If your opponent takes a turn in the first scene, they play both cards they draw. Only abilities relevant to each turn are shown.")}${sub("What do you control?","Your choices change your move, the card you keep, the score and the ending. Use Back to try another decision. You can switch to Try any pair without losing your place.")}${go("Back to the table","close")}`;
 }
 $("#modal-body").innerHTML=html;modal.showModal();modal.scrollTop=0;
}
function switchMode(next){
  free=next==="sandbox";
  match.hidden=free;$("#sandbox").hidden=!free;
  for(const b of view.querySelectorAll("[data-mode]"))b.setAttribute("aria-pressed",String(b.dataset.mode===next));
  $('[data-act="reset"]').hidden=free;
  alignBoard();
}
function act(action,v,keyboard){
  if(["rules","about","zoom","story","reset"].includes(action))return show(action,v);
  if(action==="close")return modal.close();
  if(modal.open)modal.close();
  const phase=s.phase;
  if(action==="back"){
    if(!stateHistory.length)return;
    s=stateHistory.pop();
  }else if(action==="retry"){
    const i=stateHistory.map(t=>["play","moon"].includes(t.phase)&&t.r===s.r).lastIndexOf(true);
    if(i<0)return;
    s=stateHistory[i];stateHistory.length=i;
    s.picked=[];s.replace=-1;s.change=0;
  }else if(action==="again"){
    stateHistory.length=0;s=Match.initial();
  }else if(action==="clear"){
    s.picked=[];
  }else{
    const q=Match.step(s,action,v);
    if(q.phase!==s.phase)stateHistory.push(s);
    s=q;
  }
  const transition=phase!==s.phase||action==="again";
  draw(transition);
  if(keyboard){
    const buttons=Array.from(match.querySelectorAll("button[data-act]"));
    const focus=!transition&&buttons.find(b=>b.dataset.act===action&&b.dataset.value===v);
    (focus||notes.querySelector(".prompt")).focus({preventScroll:true});
  }
}
view.addEventListener("click",e=>{
  const el=e.target.closest("[data-act],[data-mode]");
  if(!el)return;
  if(el.dataset.mode)return switchMode(el.dataset.mode);
  act(el.dataset.act,el.dataset.value||"",e.detail===0);
});
modal.addEventListener("click",e=>{
 if(e.target===modal){
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
 }
});
draw();

picker.replaceWith(board);
picker.id="free-combinations";
picker.className="pairs";
$("#picker-hook").replaceWith(picker);
for(const link of document.querySelectorAll("a[data-demo]")){
  link.hidden=false;
  link.addEventListener("click",()=>switchMode(link.dataset.demo));
}
})();
