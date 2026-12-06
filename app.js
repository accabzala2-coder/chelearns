/* CheLearns — бесплатная шахматная школа. Движок: Stockfish 10 (GPL v3), правила: chess.js (BSD). */
{
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const FILES='abcdefgh';
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const ART_URL='https://claude.ai/artifact/HesNEmSYz2cyugJKs1j4Y6';
const STANDALONE=!!window.CHELEARNS_STANDALONE;
const SITE_URL=STANDALONE?location.origin+location.pathname:ART_URL;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const today=()=>new Date().toLocaleDateString('sv-SE');
const rid=n=>Array.from({length:n},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*31)]).join('');
const clampN=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
const PUZ=(window.PUZZLES||[]).map((p,i)=>({...p,id:p.id||('p'+i)}));
const MODS=window.MODULES||[];
const SITS=window.SITUATIONS||[];

/* ================= storage ================= */
const DEF={v:2,nick:'',elo:200,pElo:400,xp:0,games:[],lessons:{},solved:{},beat:{},badges:{},days:[],sound:true,vol:.7,board:'green',day:{d:'',p:0,g:0,l:0},pCount:0,streak:0,bestStreak:0,rushBest:0,friends:{},links:{},coach:true};
const OLD2NEW={petya:'H',kolya:'He',sveta:'Li',lena:'C',farid:'N',kairat:'O',aruzhan:'Na',timur:'Si',dana:'Fe',erlan:'Ag',gm:'Au',magnus:'U',sf:'Og'};
let S;
try{const cur=JSON.parse(localStorage.getItem('chelearns')||'null');
 if(cur)S=Object.assign({},DEF,cur);
 else{const old=JSON.parse(localStorage.getItem('chessacad')||'null');S=Object.assign({},DEF,old||{});if(old){const b={};for(const k in old.beat||{})if(OLD2NEW[k])b[OLD2NEW[k]]=true;S.beat=b;S.games=(old.games||[]).map(g=>({kind:'bot',opp:{name:g.botName,elo:g.botElo,id:OLD2NEW[g.botId]},color:g.color,res:g.res,rated:g.rated,eloBefore:g.eloBefore,eloAfter:g.eloAfter,hints:g.hints||0,tb:g.tb||0,weak:!!g.weak,moves:g.moves,date:g.date}))}}
}catch(e){S={...DEF}}
for(const k of ['games','days'])if(!Array.isArray(S[k]))S[k]=[];
for(const k of ['lessons','solved','beat','badges','friends','links'])if(!S[k]||typeof S[k]!=='object')S[k]={};
if(!S.nick)S.nick='Игрок '+Math.floor(1000+Math.random()*9000);
const save=()=>{try{localStorage.setItem('chelearns',JSON.stringify(S))}catch(e){}};
const day=()=>{if(S.day.d!==today())S.day={d:today(),p:0,g:0,l:0};return S.day};
function markActive(){const t=today();if(!S.days.includes(t)){S.days.push(t);if(S.days.length>60)S.days.shift();save();checkBadges()}}
function dayStreak(){let n=0;const d=new Date();for(;;){const s=d.toLocaleDateString('sv-SE');if(S.days.includes(s)){n++;d.setDate(d.getDate()-1)}else break}return n}
save();

/* ================= sound ================= */
const SFX={ctx:null,nb:null,
 ac(){if(!S.sound)return null;try{if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.out=this.ctx.createGain();const comp=this.ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;this.out.connect(comp);comp.connect(this.ctx.destination);const len=Math.floor(this.ctx.sampleRate*.12);this.nb=this.ctx.createBuffer(1,len,this.ctx.sampleRate);const d=this.nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}if(this.ctx.state==='suspended')this.ctx.resume();this.out.gain.value=S.vol;return this.ctx}catch(e){return null}},
 tok(t,o={}){const c=this.ctx;const g=o.g??.7,dec=o.dec??.032,body=o.body??760,bg=o.bg??.32,bd=o.bd??.065;
  const n=c.createBufferSource();n.buffer=this.nb;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=o.hp??1500;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=o.bp??3100;bp.Q.value=o.q??1.1;const ng=c.createGain();ng.gain.setValueAtTime(.0001,t);ng.gain.exponentialRampToValueAtTime(g,t+.0015);ng.gain.exponentialRampToValueAtTime(.0003,t+dec);n.connect(hp);hp.connect(bp);bp.connect(ng);ng.connect(this.out);n.start(t);n.stop(t+dec+.02);
  const b=c.createOscillator(),bgN=c.createGain();b.type='triangle';b.frequency.setValueAtTime(body,t);b.frequency.exponentialRampToValueAtTime(body*.82,t+bd);bgN.gain.setValueAtTime(.0001,t);bgN.gain.exponentialRampToValueAtTime(bg,t+.002);bgN.gain.exponentialRampToValueAtTime(.0003,t+bd);b.connect(bgN);bgN.connect(this.out);b.start(t);b.stop(t+bd+.02);
  const l=c.createOscillator(),lg=c.createGain();l.type='sine';l.frequency.setValueAtTime(150,t);l.frequency.exponentialRampToValueAtTime(90,t+.04);lg.gain.setValueAtTime(.0001,t);lg.gain.exponentialRampToValueAtTime(g*.35,t+.002);lg.gain.exponentialRampToValueAtTime(.0003,t+.045);l.connect(lg);lg.connect(this.out);l.start(t);l.stop(t+.06)},
 tone(t,f,dur,g=.16,type='sine'){const c=this.ctx;const o=c.createOscillator(),ga=c.createGain();o.type=type;o.frequency.value=f;ga.gain.setValueAtTime(.0001,t);ga.gain.exponentialRampToValueAtTime(g,t+.012);ga.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(ga);ga.connect(this.out);o.start(t);o.stop(t+dur+.05)},
 play(k){const c=this.ac();if(!c)return;const t=c.currentTime+.005;
  switch(k){
   case'move':this.tok(t);break;
   case'cap':this.tok(t,{bp:2300,g:1,dec:.05,body:540,bg:.5,bd:.08,q:.9});this.tok(t+.016,{bp:3900,g:.45,dec:.028,body:980,bg:.14,bd:.04});break;
   case'castle':this.tok(t,{body:700});this.tok(t+.085,{body:620,g:.6});break;
   case'check':this.tok(t);this.tone(t+.015,1175,.32,.09);this.tone(t+.015,1760,.26,.05);break;
   case'promo':this.tok(t);[660,880,1320].forEach((f,i)=>this.tone(t+.05+i*.06,f,.18,.09,'triangle'));break;
   case'start':this.tone(t,523,.18,.12,'triangle');this.tone(t+.12,784,.3,.12,'triangle');break;
   case'win':[523,659,784,1046].forEach((f,i)=>this.tone(t+i*.1,f,.35,.12,'triangle'));break;
   case'lose':[392,330,262].forEach((f,i)=>this.tone(t+i*.14,f,.4,.11,'triangle'));break;
   case'draw':this.tone(t,440,.3,.11,'triangle');this.tone(t+.16,440,.3,.09,'triangle');break;
   case'ok':this.tone(t,880,.12,.12);this.tone(t+.08,1320,.25,.12);break;
   case'bad':this.tone(t,196,.22,.1,'square');break;
   case'star':this.tone(t,1568,.12,.09);this.tone(t+.06,2093,.18,.08);break;
   case'notify':this.tone(t,988,.15,.12);this.tone(t+.13,1319,.3,.12);break;
   case'badge':[784,988,1175,1568].forEach((f,i)=>this.tone(t+i*.07,f,.3,.09,'triangle'));break;
   case'tick':this.tok(t,{g:.25,body:1400,bg:.06,dec:.015});break;
   case'ui':this.tok(t,{g:.12,body:1800,bg:.03,dec:.012,hp:3000,bp:5000});break;
  }}};
const snd=k=>SFX.play(k);
function sndMove(m,ch){if(!m)return;if(ch.in_check())snd('check');else if(m.promotion)snd('promo');else if(m.flags&&(m.flags.includes('k')||m.flags.includes('q')))snd('castle');else if(m.captured)snd('cap');else snd('move')}
document.addEventListener('click',e=>{if(e.target.closest('.btn,.chip,.seg button,.thm button'))snd('ui')},true);

/* ================= helpers ================= */
const sqXY=s=>[FILES.indexOf(s[0]),+s[1]-1];
const sqN=(x,y)=>FILES[x]+(y+1);
function fenPieces(fen){if(!fen||fen==='start')fen=START;const p={};fen.split(' ')[0].split('/').forEach((r,i)=>{let f=0;for(const c of r){if(/\d/.test(c))f+=+c;else{p[FILES[f]+(8-i)]=(c===c.toUpperCase()?'w':'b')+c.toUpperCase();f++}}});return p}
function chessPieces(ch){const p={};for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s=sqN(x,y),q=ch.get(s);if(q)p[s]=q.color+q.type.toUpperCase()}return p}
function kingSq(ch,c){for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s=sqN(x,y),q=ch.get(s);if(q&&q.type==='k'&&q.color===c)return s}}
const uciOf=m=>m.from+m.to+(m.promotion||'');
const parseUci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const UCI_RE=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
function sanOf(fen,uci){try{const c=new Chess(fen);const m=c.move(parseUci(uci));return m?m.san:uci}catch(e){return uci}}
const ru=s=>String(s).replace(/K/g,'Кр').replace(/Q/g,'Ф').replace(/R/g,'Л').replace(/B/g,'С').replace(/N/g,'К');
const scoreOf=l=>!l?0:l.mate!=null?(l.mate>0?10000-l.mate*10:l.mate<0?-10000-l.mate*10:-10000):l.cp;
const winP=cp=>50+50*(2/(1+Math.exp(-0.00368208*Math.max(-2000,Math.min(2000,cp))))-1);
const fmtEv=cp=>Math.abs(cp)>=9000?(cp>0?'+М':'−М')+Math.max(1,Math.round((10000-Math.abs(cp))/10)):(cp>0?'+':cp<0?'−':'')+Math.abs(cp/100).toFixed(1);
const VAL={p:100,n:300,b:310,r:500,q:900,k:0};
function material(ch){let s=0;for(const row of ch.board())for(const q of row)if(q)s+=(q.color==='w'?1:-1)*VAL[q.type];return s}
const NAME_ACC={p:'пешку',n:'коня',b:'слона',r:'ладью',q:'ферзя',k:'короля'};
const NAME_NOM={p:'пешка',n:'конь',b:'слон',r:'ладья',q:'ферзь',k:'король'};
function valWords(cp){cp=Math.abs(cp);if(cp>=800)return 'ферзя';if(cp>=450)return 'ладью';if(cp>=250)return 'фигуру';if(cp>=170)return 'две пешки';if(cp>=80)return 'пешку';return ''}
function toast(t,ms=2400){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.classList.add('out'),ms-300);setTimeout(()=>d.remove(),ms)}
function modal(html,bind,opt={}){const m=$('#modal');m.innerHTML='<div class="modal"><div class="box'+(opt.wide?' wide':'')+'">'+html+'</div></div>';const close=()=>{m.innerHTML=''};if(!opt.sticky)m.querySelector('.modal').addEventListener('pointerdown',e=>{if(e.target.classList.contains('modal'))close()});bind&&bind(m,close);return close}
function confirmBox(text,yes,yesText='Да'){modal('<h3>'+esc(text)+'</h3><div class="row" style="margin-top:18px"><button class="btn red" id="cy">'+yesText+'</button><button class="btn" id="cn">Отмена</button></div>',(m,close)=>{$('#cy',m).onclick=()=>{close();yes()};$('#cn',m).onclick=close})}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Скопировано');return true}catch(e){toast('Не получилось скопировать — выдели текст и скопируй вручную');return false}}
function plural(n,a,b,c){n=Math.abs(n)%100;const k=n%10;if(n>10&&n<20)return c;if(k>1&&k<5)return b;if(k===1)return a;return c}
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ә:'a',ғ:'g',қ:'k',ң:'n',ө:'o',ұ:'u',ү:'u',һ:'h',і:'i'};
const latin=s=>(String(s).toLowerCase().split('').map(c=>TR[c]??c).join('').replace(/[^a-z0-9]/g,'').slice(0,16))||'friend';

/* ================= board ================= */
class Board{
 constructor(host,o={}){this.o=o;this.orient='w';this.p={};this.sel=null;this.dests=[];this.last=null;this.check=null;this.arrs=[];this.mk=[];this.stars=[];this.hint=[];this.uA=[];this.uM={};this.tmp=null;this.pk='';
  host.innerHTML='<div class="bd"><div class="sqs"></div><svg class="arw" viewBox="0 0 800 800"><defs>'+['g','r','b','y','o'].map(c=>`<marker id="ah${c}${Board.n=(Board.n||0)+1}" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4z" data-c="${c}"/></marker>`).join('')+'</defs><g></g></svg></div>';
  this.el=host.firstElementChild;this.sqs=$('.sqs',this.el);this.svg=$('svg g',this.el);this.mid={};$$('marker',this.el).forEach(m=>this.mid[m.querySelector('path').dataset.c]=m.id);this.build();
  this.sqs.addEventListener('pointerdown',e=>this.down(e));this.el.addEventListener('contextmenu',e=>e.preventDefault());}
 build(){let h='';for(let i=0;i<64;i++){const r=Math.floor(i/8),f=i%8;const x=this.orient==='w'?f:7-f,y=this.orient==='w'?7-r:r;const s=sqN(x,y);
   h+=`<div class="sq${(x+y)%2===0?' d':''}" data-s="${s}">${r===7?`<span class="co f">${FILES[x]}</span>`:''}${f===0?`<span class="co r">${y+1}</span>`:''}</div>`}
  this.sqs.innerHTML=h;this.cells={};$$('.sq',this.sqs).forEach(c=>this.cells[c.dataset.s]=c)}
 flip(c){if(c&&c===this.orient)return;this.orient=c||(this.orient==='w'?'b':'w');this.build();this.render()}
 set(p,o={}){const pk=Object.keys(p).sort().map(k=>k+p[k]).join('');if(pk!==this.pk){this.pk=pk;this.uA=[];this.uM={}}this.p=p;this.last=o.last||null;this.check=o.check||null;this.sel=null;this.dests=[];this.render();if(o.anim)this.anim(o.anim)}
 xy(s){const[x,y]=sqXY(s);return this.orient==='w'?[x,7-y]:[7-x,y]}
 render(){for(const s in this.cells){const c=this.cells[s];c.querySelectorAll('.pc,.dot,.ring,.star,.um').forEach(e=>e.remove());
   c.classList.toggle('lm',!!this.last&&this.last.includes(s));c.classList.toggle('sel',this.sel===s);c.classList.toggle('ck',this.check===s);c.classList.toggle('mk',this.mk.includes(s));c.classList.toggle('hint',this.hint.includes(s));
   if(this.uM[s])c.insertAdjacentHTML('beforeend',`<i class="um c${this.uM[s]}"></i>`);
   if(this.stars.includes(s))c.insertAdjacentHTML('beforeend','<svg class="star" viewBox="0 0 45 45"><use href="#star"/></svg>');
   const q=this.p[s];if(q)c.insertAdjacentHTML('beforeend',`<svg class="pc" viewBox="0 0 45 45"><use href="#${q}"/></svg>`);
   if(this.dests.includes(s)&&!q&&S.dots!==false)c.insertAdjacentHTML('beforeend','<i class="dot"></i>')}
  this.drawArrows()}
 arrows(a){this.arrs=a||[];this.drawArrows()}
 marks(m){this.mk=m||[];this.render()}
 drawArrows(){const col={g:'#22a861',r:'#e2483a',b:'#3a86e0',y:'#e6a019',o:'#f0a33c'};const all=this.arrs.map(([u,c='g'])=>({u,c,w:17})).concat(this.uA.map(a=>({...a,w:15})),this.tmp?[{...this.tmp,w:15}]:[]);
  this.svg.innerHTML=all.map(({u,c,w})=>{if(!u||u.length<4)return'';const[a,b]=this.xy(u.slice(0,2)),[d,e]=this.xy(u.slice(2,4));const x1=a*100+50,y1=b*100+50,x2=d*100+50,y2=e*100+50;const dx=Math.abs(a-d),dy=Math.abs(b-e);const kn=dx*dy===2;const cx=kn?(dx>dy?x2:x1):x1,cy=kn?(dx>dy?y1:y2):y1;const L=Math.hypot(x2-cx,y2-cy)||1;const ex=x2-(x2-cx)/L*32,ey=y2-(y2-cy)/L*32;
   return `<path d="M${x1} ${y1}${kn?` L${cx} ${cy}`:''} L${ex} ${ey}" fill="none" stroke="${col[c]||col.g}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".82" marker-end="url(#${this.mid[c]||this.mid.g})"/>`}).join('');
  $$('marker path',this.el).forEach(p=>p.setAttribute('fill',col[p.dataset.c]))}
 anim([f,t]){const c=this.cells[t],pc=c&&c.querySelector('.pc');if(!pc||!this.cells[f])return;const a=this.cells[f].getBoundingClientRect(),b=c.getBoundingClientRect();try{pc.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.8,.3,1)'})}catch(e){}}
 select(s){this.sel=s;this.dests=s?(this.o.dests?this.o.dests(s):[]):[];this.render()}
 rdown(e){const cell=e.target.closest('.sq');if(!cell)return;e.preventDefault();const s=cell.dataset.s;const c=e.shiftKey?'g':e.ctrlKey?'r':e.altKey?'b':'o';
  const sqAt=ev=>{const el=document.elementFromPoint(ev.clientX,ev.clientY);const t=el&&el.closest&&el.closest('.sq');return t&&this.el.contains(t)?t.dataset.s:null};
  const mv=ev=>{const t=sqAt(ev);const nt=t&&t!==s?{u:s+t,c}:null;if(JSON.stringify(nt)!==JSON.stringify(this.tmp)){this.tmp=nt;this.drawArrows()}};
  const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);this.tmp=null;const t=sqAt(ev);if(!t){this.drawArrows();return}
   if(t===s){if(this.uM[s]===c)delete this.uM[s];else this.uM[s]=c;this.render()}
   else{const u=s+t;const i=this.uA.findIndex(x=>x.u===u);if(i>=0&&this.uA[i].c===c)this.uA.splice(i,1);else{if(i>=0)this.uA.splice(i,1);this.uA.push({u,c})}this.drawArrows()}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up)}
 down(e){if(e.button===2){this.rdown(e);return}if(e.button>0)return;const cell=e.target.closest('.sq');if(!cell)return;const s=cell.dataset.s;e.preventDefault();if(this.uA.length||Object.keys(this.uM).length){this.uA=[];this.uM={};this.render()}
  if(this.o.onClick&&!this.o.canMove){this.o.onClick(s);return}
  if(this.sel&&this.dests.includes(s)){this.try(this.sel,s);return}
  if(this.p[s]&&this.o.canMove&&this.o.canMove(s)){this.select(s);this.drag(e,s);return}
  if(this.o.onClick)this.o.onClick(s);this.select(null)}
 drag(e,s){const cell=this.cells[s],pc=cell.querySelector('.pc');if(!pc)return;const w=cell.getBoundingClientRect().width;let g=null;const sx=e.clientX,sy=e.clientY;
  const mv=ev=>{if(!g&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('viewBox','0 0 45 45');g.classList.add('ghost');g.style.width=g.style.height=w*1.08+'px';g.innerHTML=`<use href="#${this.p[s]}"/>`;document.body.appendChild(g);pc.classList.add('drag')}g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px'};
  const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(g){g.remove();pc.classList.remove('drag');const el=document.elementFromPoint(ev.clientX,ev.clientY);const t=el&&el.closest&&el.closest('.sq');if(t&&t.dataset.s!==s&&this.dests.includes(t.dataset.s))this.try(s,t.dataset.s)}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
 try(f,t){const q=this.p[f];const promo=q&&q[1]==='P'&&(t[1]==='8'||t[1]==='1')&&this.o.promo!==false;
  if(promo){this.askPromo(q[0]).then(pr=>{if(pr)this.o.onMove(f,t,pr);else this.select(null)});return}
  const ok=this.o.onMove(f,t);if(!ok)this.select(null)}
 askPromo(c){return new Promise(res=>{const d=document.createElement('div');d.className='promo';d.innerHTML=['Q','R','B','N'].map(k=>`<button data-k="${k.toLowerCase()}" aria-label="${k}"><svg viewBox="0 0 45 45"><use href="#${c}${k}"/></svg></button>`).join('');this.el.appendChild(d);d.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('button');d.remove();res(b?b.dataset.k:null)})})}
}
function chessBoardBind(B,ch,userColor,onMove,extra){B.o={canMove:s=>{const q=ch.get(s);return q&&q.color===(typeof userColor==='function'?userColor():userColor)&&ch.turn()===q.color&&(!extra||extra())&&!(B.review&&B.review.viewing())},dests:s=>ch.moves({square:s,verbose:true}).map(m=>m.to),onMove}}
function showCh(B,ch,last,animIt){if(B.review&&!B._rv&&B.review.ply!==null){B.review.ply=null;setTimeout(()=>B.review.ui(),0)}const ck=ch.in_check()?kingSq(ch,ch.turn()):null;B.set(chessPieces(ch),{last,check:ck,anim:animIt?last:null})}
function attachReview(B,getCh){const R={ply:null,viewing:()=>R.ply!==null,cur:()=>R.ply==null?getCh().history().length:R.ply,
 show(n){const h=getCh().history({verbose:true});if(n>=h.length){R.live();return}n=Math.max(0,n);if(n===R.ply)return;R.ply=n;const c=new Chess();for(let i=0;i<n;i++)c.move(h[i]);B._rv=true;showCh(B,c,n?[h[n-1].from,h[n-1].to]:null);B._rv=false;B.arrows([]);snd('move');R.ui()},
 live(){if(R.ply===null)return;R.ply=null;const ch=getCh();const h=ch.history({verbose:true});const l=h[h.length-1];B._rv=true;showCh(B,ch,l?[l.from,l.to]:null);B._rv=false;R.ui()},
 ui(){$$('#mv [data-i]').forEach(x=>x.classList.toggle('cur',R.ply!==null&&+x.dataset.i===R.ply-1));const b=$('#rvbar');if(b){b.hidden=R.ply===null;const t=$('#rvtxt');if(t&&R.ply!==null){const h=getCh().history();t.textContent=R.ply===0?'Начальная позиция':`Просмотр: ${Math.ceil(R.ply/2)}${R.ply%2?'.':'…'} ${ru(h[R.ply-1])}`}}const cur=$('#mv .cur');if(cur)cur.scrollIntoView({block:'nearest'})}};
 B.review=R;const q=id=>document.getElementById(id);
 if(q('rv0')){q('rv0').onclick=()=>R.show(0);q('rvp').onclick=()=>R.show(R.cur()-1);q('rvn').onclick=()=>R.show(R.cur()+1);q('rv9').onclick=()=>R.live();q('rvlive').onclick=()=>R.live()}
 const mv=q('mv');if(mv)mv.addEventListener('click',e=>{const x=e.target.closest('[data-i]');if(x)R.show(+x.dataset.i+1)});
 const kd=e=>{if(e.target.closest&&e.target.closest('input,textarea'))return;if(e.key==='ArrowLeft'){e.preventDefault();R.show(R.cur()-1)}else if(e.key==='ArrowRight'){e.preventDefault();R.show(R.cur()+1)}else if(e.key==='ArrowUp'){e.preventDefault();R.show(0)}else if(e.key==='ArrowDown'){e.preventDefault();R.live()}};
 addEventListener('keydown',kd);return()=>removeEventListener('keydown',kd)}
function captured(ch){const start={p:8,n:2,b:2,r:2,q:1};const cnt={w:{...start},b:{...start}};for(const row of ch.board())for(const q of row)if(q&&q.type!=='k')cnt[q.color][q.type]--;return cnt}
function capHtml(ch,color){const c=captured(ch);const opp=color==='w'?'b':'w';const order=['q','r','b','n','p'];let h='';for(const t of order)for(let i=0;i<Math.max(0,c[opp][t]);i++)h+=`<svg viewBox="0 0 45 45"><use href="#${opp}${t.toUpperCase()}"/></svg>`;const diff=material(ch)*(color==='w'?1:-1);return h+(diff>0?`<b>+${Math.round(diff/100)}</b>`:'')}

/* ================= engine ================= */
class Engine{
 constructor(){this.ls=[];this.q=Promise.resolve();this.kind='';this.ready=this.boot()}
 tryW(url,ms){return new Promise(res=>{let w;try{w=new Worker(url)}catch(e){return res(null)}const t=setTimeout(()=>{try{w.terminate()}catch(_){}res(null)},ms);w.onmessage=e=>{if(String(e.data).startsWith('uciok')){clearTimeout(t);res(w)}};w.onerror=()=>{clearTimeout(t);try{w.terminate()}catch(_){}res(null)};w.postMessage('uci')})}
 async boot(){let w=null;if(typeof WebAssembly==='object'){w=await this.tryW('stockfish.wasm.js',30000);this.kind='WASM'}
  if(!w&&STANDALONE){w=await this.tryW('stockfish.js',45000);this.kind='JS'}
  if(!w){let u=null;try{u=URL.createObjectURL(new Blob(['importScripts("https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js");'],{type:'text/javascript'}))}catch(e){}if(u){w=await this.tryW(u,45000);this.kind='JS'}}
  if(!w){this.kind='none';engineStatus();return false}
  this.w=w;w.onmessage=e=>{const l=String(e.data);this.ls.slice().forEach(f=>f(l))};this.send('setoption name Hash value 32');this.send('isready');await this.wait(l=>l==='readyok');engineStatus();return true}
 send(c){this.w.postMessage(c)}
 wait(p){return new Promise(r=>{const f=l=>{if(p(l)){this.ls=this.ls.filter(x=>x!==f);r(l)}};this.ls.push(f)})}
 get T(){return this.kind==='WASM'?{pre:700,coach:500,ana:500,play:500}:{pre:500,coach:350,ana:350,play:400}}
 search(fen,o={}){const job=async()=>{const ok=await this.ready;if(!ok)return fallback(fen,o.multipv||1);
   this.send('setoption name Skill Level value '+(o.skill??20));this.send('setoption name MultiPV value '+(o.multipv||1));this.send('position fen '+fen);
   const lines=[];const f=l=>{if(l.startsWith('info')&&l.includes(' pv ')&&!/bound/.test(l)){const k=+((/multipv (\d+)/.exec(l)||[0,1])[1]);const sc=/score (cp|mate) (-?\d+)/.exec(l);if(!sc)return;const pv=l.split(' pv ')[1].trim().split(' ');lines[k-1]={move:pv[0],pv,cp:sc[1]==='cp'?+sc[2]:null,mate:sc[1]==='mate'?+sc[2]:null,depth:+((/ depth (\d+)/.exec(l)||[0,0])[1])}}};
   this.ls.push(f);let go='go';if(o.depth)go+=' depth '+o.depth;if(o.movetime)go+=' movetime '+o.movetime;if(!o.depth&&!o.movetime)go+=' movetime 500';this.send(go);
   const bm=await this.wait(l=>l.startsWith('bestmove'));this.ls=this.ls.filter(x=>x!==f);const best=bm.split(' ')[1];
   return {best:best==='(none)'?null:best,lines:lines.filter(Boolean)}};
  const p=this.q.then(job,job);this.q=p.catch(()=>{});return p}
}
function fallback(fen,mpv){const ch=new Chess(fen);const sg=ch.turn()==='w'?1:-1;const lines=ch.moves({verbose:true}).map(m=>{ch.move(m);let v;if(ch.in_checkmate())v=10000;else{let worst=Infinity;for(const r of ch.moves({verbose:true})){ch.move(r);const s=ch.in_checkmate()?-10000:material(ch)*sg;if(s<worst)worst=s;ch.undo()}v=worst===Infinity?0:worst}ch.undo();return{move:uciOf(m),pv:[uciOf(m)],cp:v+Math.random()*8,mate:null}}).sort((a,b)=>b.cp-a.cp);return{best:lines[0]?.move||null,lines:lines.slice(0,mpv)}}
const E=new Engine();
function engineStatus(){const t=E.kind==='none'?'Stockfish не загрузился на этом устройстве — боты играют упрощённо.':E.kind?`Stockfish 10 (${E.kind}) готов`:'Загружаю Stockfish…';$$('.engst').forEach(e=>{e.textContent=t;e.classList.toggle('bad',E.kind==='none')})}

/* ================= bots: chemical elements ================= */
const BOTS=[
 {id:'H',n:1,name:'Водород',elo:250,cat:'nm',d:1,mpv:5,t:400,r:.5,about:'Самый простой элемент — и играет так же просто: почти случайными ходами.'},
 {id:'He',n:2,name:'Гелий',elo:400,cat:'ng',d:1,mpv:5,t:220,r:.32,about:'Инертный газ: реагирует вяло и часто не замечает угроз.'},
 {id:'Li',n:3,name:'Литий',elo:600,cat:'am',d:2,mpv:5,t:150,r:.2,about:'Лёгкий металл: видит простые взятия, но легко зевает.'},
 {id:'C',n:6,name:'Углерод',elo:800,cat:'nm',d:3,mpv:4,t:100,r:.12,about:'Основа всего живого. Знает детский мат и простые ловушки.'},
 {id:'N',n:7,name:'Азот',elo:1000,cat:'nm',d:4,mpv:4,t:70,r:.07,about:'Знает принципы дебюта и редко отдаёт фигуры даром.'},
 {id:'O',n:8,name:'Кислород',elo:1200,cat:'nm',d:5,mpv:4,t:45,r:.04,about:'Клубный игрок: «окисляет» каждую висящую фигуру.'},
 {id:'Na',n:11,name:'Натрий',elo:1450,cat:'am',d:6,mpv:3,t:30,r:.022,about:'Взрывной тактик, как натрий в воде: ищет вилки и связки.'},
 {id:'Si',n:14,name:'Кремний',elo:1700,cat:'md',d:8,mpv:3,t:18,r:.01,about:'Холодный расчёт, как у процессора. Играет позиционно.'},
 {id:'Fe',n:26,name:'Железо',elo:2000,cat:'tm',d:10,mpv:3,t:9,r:.004,about:'Железная хватка уровня кандидата в мастера. Почти не ошибается.'},
 {id:'Ag',n:47,name:'Серебро',elo:2300,cat:'tm',skill:16,mt:700,about:'Уровень международного мастера. Глубокий расчёт.'},
 {id:'Au',n:79,name:'Золото',elo:2600,cat:'tm',skill:19,mt:1200,about:'Золотой стандарт: сила сильного гроссмейстера.'},
 {id:'U',n:92,name:'Уран',elo:2850,cat:'ac',skill:20,mt:2000,about:'Радиоактивная мощь уровня Магнуса Карлсена.'},
 {id:'Og',n:118,name:'Оганесон',elo:3200,cat:'sh',skill:20,mt:5000,about:'Самый тяжёлый элемент. Stockfish на полной мощности — сильнее любого человека.'}
];
const botById=id=>BOTS.find(b=>b.id===id);
const tile=(b,cls='')=>`<span class="el ${b.cat} e-${b.id} ${cls}"><i>${b.n}</i><b>${b.id}</b><small>${esc(b.name)}</small></span>`;
async function botMove(b,fen){const ch=new Chess(fen);const legal=ch.moves({verbose:true});if(legal.length===1)return uciOf(legal[0]);
 if(b.skill!=null){const r=await E.search(fen,{movetime:b.mt,skill:b.skill});return r&&r.best||uciOf(pick(legal))}
 if(Math.random()<b.r){const caps=legal.filter(m=>m.captured);return uciOf(pick(caps.length&&Math.random()<.35?caps:legal))}
 const r=await E.search(fen,{depth:b.d,multipv:b.mpv});if(!r||!r.lines.length)return uciOf(pick(legal));
 const best=scoreOf(r.lines[0]);const w=r.lines.map(l=>Math.exp((scoreOf(l)-best)/b.t));let x=Math.random()*w.reduce((a,c)=>a+c,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<=0)return r.lines[i].move}return r.lines[0].move}
const beatSyms=()=>BOTS.filter(b=>S.beat[b.id]).map(b=>b.id);

/* ================= titles, rating, badges ================= */
const TITLES=[[0,'Новичок'],[400,'Ученик'],[700,'Любитель'],[1000,'Клубный игрок'],[1300,'Сильный любитель'],[1600,'Разрядник'],[1900,'Кандидат в мастера'],[2200,'Мастер'],[2500,'Гроссмейстер'],[2800,'Уровень Магнуса'],[3200,'Сильнее людей']];
const titleOf=e=>{let t=TITLES[0],n=TITLES[1];for(let i=0;i<TITLES.length;i++)if(e>=TITLES[i][0]){t=TITLES[i];n=TITLES[i+1]||null}return{t,n}};
const eloUpd=(me,opp,res,k)=>Math.round(me+k*(res-1/(1+10**((opp-me)/400))));
const BADGES=[
 {id:'Fl',n:'Первые шаги',d:'Пройди первый урок',ok:()=>Object.keys(S.lessons).length>=1},
 {id:'Ba',n:'Основы',d:'Пройди модуль «Основы»',ok:()=>MODS[0]&&MODS[0].lessons.every(l=>S.lessons[l.id])},
 {id:'Gr',n:'Выпускник',d:'Пройди все уроки',ok:()=>MODS.every(m=>m.lessons.every(l=>S.lessons[l.id]))},
 {id:'P1',n:'Решатель',d:'Реши 10 задач',ok:()=>Object.keys(S.solved).length>=10},
 {id:'P5',n:'Тактик',d:'Реши 50 задач',ok:()=>Object.keys(S.solved).length>=50},
 {id:'Px',n:'Мастер тактики',d:'Реши 150 задач',ok:()=>Object.keys(S.solved).length>=150},
 {id:'St',n:'Серия',d:'5 задач подряд без ошибок',ok:()=>S.bestStreak>=5},
 {id:'Sx',n:'Огненная серия',d:'15 задач подряд без ошибок',ok:()=>S.bestStreak>=15},
 {id:'Ru',n:'Штурмовик',d:'Реши 10 задач в штурме',ok:()=>S.rushBest>=10},
 {id:'W1',n:'Первая победа',d:'Выиграй рейтинговую партию у бота',ok:()=>beatSyms().length>=1},
 {id:'Oo',n:'Дыши глубже',d:'Победи Кислород (1200)',ok:()=>!!S.beat.O},
 {id:'Fe',n:'Железный',d:'Победи Железо (2000)',ok:()=>!!S.beat.Fe},
 {id:'Mg',n:'Магнус повержен',d:'Победи Уран (2850)',ok:()=>!!S.beat.U},
 {id:'Og',n:'Сильнее машины',d:'Победи Оганесон',ok:()=>!!S.beat.Og},
 {id:'On',n:'С другом',d:'Сыграй партию с другом',ok:()=>S.games.some(g=>g.kind==='live'||g.kind==='link'||g.kind==='local')},
 {id:'Ow',n:'Победа над другом',d:'Выиграй у друга онлайн',ok:()=>S.games.some(g=>(g.kind==='live'||g.kind==='link')&&g.res===1)},
 {id:'Ac',n:'Снайпер',d:'Точность 90%+ в разборе партии',ok:()=>!!S.badges.Ac},
 {id:'D3',n:'Три дня',d:'Занимайся 3 дня подряд',ok:()=>dayStreak()>=3},
 {id:'D7',n:'Неделя',d:'Занимайся 7 дней подряд',ok:()=>dayStreak()>=7},
 {id:'E8',n:'Эло 800',d:'Набери 800 Эло',ok:()=>S.elo>=800},
 {id:'E2',n:'Эло 1200',d:'Набери 1200 Эло',ok:()=>S.elo>=1200},
 {id:'E6',n:'Эло 1600',d:'Набери 1600 Эло',ok:()=>S.elo>=1600},
 {id:'E0',n:'Эло 2000',d:'Набери 2000 Эло',ok:()=>S.elo>=2000}
];
const earned=()=>BADGES.filter(b=>S.badges[b.id]).map(b=>b.id);
const badgeHex=(b,on)=>`<span class="hexb${on?' on':''}" title="${esc(b.n)}: ${esc(b.d)}"><svg viewBox="0 0 60 66"><path d="M30 2 57 17.5v31L30 64 3 48.5v-31z"/></svg><b>${esc(b.id)}</b></span>`;
function checkBadges(){let got=[];for(const b of BADGES){if(!S.badges[b.id]&&b.ok()){S.badges[b.id]=today();got.push(b)}}if(got.length){save();snd('badge');got.forEach((b,i)=>setTimeout(()=>toast('Новое достижение: '+b.n),i*900))}}
function chip(){const c=$('#chip');if(c)c.innerHTML=`<span class="av sm">${esc(S.nick.trim()[0]||'?')}</span><span>${S.elo}</span>`}

/* ================= openings ================= */
const OPENINGS=[['e4 e5 Nf3 Nc6 Bc4 Nf6','Защита двух коней'],['e4 e5 Nf3 Nc6 Bc4 Bc5','Итальянская партия: Джуоко пиано'],['e4 e5 Nf3 Nc6 Bc4','Итальянская партия'],['e4 e5 Nf3 Nc6 Bb5','Испанская партия'],['e4 e5 Nf3 Nc6 d4','Шотландская партия'],['e4 e5 Nf3 Nc6 Nc3 Nf6','Партия четырёх коней'],['e4 e5 Nf3 Nf6','Русская партия'],['e4 e5 Nf3 d6','Защита Филидора'],['e4 e5 f4','Королевский гамбит'],['e4 e5 Bc4','Дебют слона'],['e4 e5 Nc3','Венская партия'],['e4 e5 Qh5','Ранний выпад ферзём'],['e4 e5','Открытые дебюты'],['e4 c5','Сицилианская защита'],['e4 e6','Французская защита'],['e4 c6','Защита Каро — Канн'],['e4 d5','Скандинавская защита'],['e4 Nf6','Защита Алёхина'],['e4 d6','Защита Пирца'],['e4 g6','Современная защита'],['e4 Nc6','Защита Никимовича'],['d4 d5 c4 dxc4','Принятый ферзевый гамбит'],['d4 d5 c4 e6','Отказанный ферзевый гамбит'],['d4 d5 c4 c6','Славянская защита'],['d4 d5 c4','Ферзевый гамбит'],['d4 d5 Bf4','Лондонская система'],['d4 Nf6 Bf4','Лондонская система'],['d4 d5 Nf3 Nf6 Bf4','Лондонская система'],['d4 Nf6 c4 g6 Nc3 d5','Защита Грюнфельда'],['d4 Nf6 c4 g6','Староиндийская защита'],['d4 Nf6 c4 e6 Nc3 Bb4','Защита Нимцовича'],['d4 Nf6 c4 e6 Nf3 b6','Новоиндийская защита'],['d4 Nf6 c4 c5 d5 b5','Волжский гамбит'],['d4 Nf6 c4 e6','Индийские защиты'],['d4 f5','Голландская защита'],['d4 d5','Закрытые дебюты'],['d4','Дебют ферзевой пешки'],['c4','Английское начало'],['Nf3','Дебют Рети'],['f4','Дебют Берда'],['b3','Дебют Ларсена'],['g3','Королевское фианкетто'],['e4','Дебют королевской пешки']];
function openingName(sans){const s=sans.slice(0,12).join(' ');let best='';for(const[k,n]of OPENINGS){if((s===k||s.startsWith(k+' '))&&k.length>best.length)best=k}const o=OPENINGS.find(x=>x[0]===best);return o?o[1]:''}

/* ================= explainer ================= */
function pvPlay(fen,pv,n){const c=new Chess(fen);const ms=[];for(const u of (pv||[]).slice(0,n)){const m=c.move(parseUci(u));if(!m)break;ms.push(m)}return{c,ms}}
function lineText(fen,pv,n=6){const c=new Chess(fen);let out='';let num=+fen.split(' ')[5]||1;let first=true;for(const u of (pv||[]).slice(0,n)){const t=c.turn();const m=c.move(parseUci(u));if(!m)break;if(t==='w')out+=num+'. ';else if(first)out+=num+'… ';out+=ru(m.san)+' ';if(t==='b')num++;first=false}return out.trim()}
function forkTargets(fenAfterMove,sq,me){try{const parts=fenAfterMove.split(' ');parts[1]=me;parts[3]='-';const c=new Chess(parts.join(' '));const ms=c.moves({square:sq,verbose:true}).filter(m=>m.captured);const piece=c.get(sq);const pv=VAL[piece.type]||0;const t=ms.filter(m=>m.captured==='k'||VAL[m.captured]>pv||true).map(m=>m.captured);const king=new Chess(fenAfterMove).in_check();const big=t.filter(x=>x!=='p'&&(VAL[x]>=pv||x==='q'||x==='r'));return{king,big}}catch(e){return{king:false,big:[]}}}
function explainMove(fenB,played,bestPv,afterPv,cpBest,cpAfter){
 const me=fenB.split(' ')[1];const sg=me==='w'?1:-1;const out=[];const bestU=bestPv&&bestPv[0];
 const c0=new Chess(fenB);const m0=material(c0)*sg;
 const pm=new Chess(fenB).move(parseUci(played));
 const bm=bestU?new Chess(fenB).move(parseUci(bestU)):null;
 const B=pvPlay(fenB,bestPv,8),A=pvPlay(fenB,[played].concat(afterPv||[]),9);
 const gainB=material(B.c)*sg-m0,gainA=material(A.c)*sg-m0;
 if(cpBest>=9000)out.push(`Лучший ход вёл к <b>мату в ${Math.max(1,Math.round((10000-cpBest)/10))}</b>: ${esc(lineText(fenB,bestPv,9))}.`);
 if(cpAfter<=-9000){const c=new Chess(fenB);c.move(parseUci(played));out.push(`После твоего хода у соперника <b>мат в ${Math.max(1,Math.round((10000+cpAfter)/10))}</b>: ${esc(lineText(c.fen(),afterPv,9))}.`)}
 const reply=afterPv&&afterPv[0];
 if(reply&&cpAfter>-9000){const c=new Chess(fenB);c.move(parseUci(played));const fa=c.fen();const r=c.move(parseUci(reply));if(r&&r.captured&&gainA<=-150){const lost=r.captured;out.push(`Соперник отвечает <b>${esc(ru(r.san))}</b> и забирает ${NAME_ACC[lost]}${pm&&pm.to===r.to?' — ту самую фигуру, которой ты пошёл':''}.`)}
  else if(gainA<=-150)out.push(`Дальше соперник выигрывает материал: ${esc(lineText(fa,afterPv,6))}.`)}
 if(pm&&pm.captured&&gainA<-100&&!out.length)out.push(`Взятие ${NAME_ACC[pm.captured]} было ловушкой: материал вернётся с лихвой.`);
 if(bm&&cpBest<9000){const fbA=(()=>{const c=new Chess(fenB);c.move(parseUci(bestU));return c.fen()})();
  if(bm.captured){const cc=new Chess(fenB);const defended=(()=>{cc.move(parseUci(bestU));return cc.moves({verbose:true}).some(m=>m.to===bm.to)})();if(!defended)out.push(`Можно было бесплатно забрать ${NAME_ACC[bm.captured]}: <b>${esc(ru(bm.san))}</b>.`);else if(gainB>=150)out.push(`<b>${esc(ru(bm.san))}</b> выигрывает материал: ${esc(lineText(fenB,bestPv,6))}.`)}
  else{const ft=forkTargets(fbA,bm.to,me);if((ft.king&&ft.big.length>=1)||ft.big.length>=2){out.push(`<b>${esc(ru(bm.san))}</b> — двойной удар: ${ft.king?'шах королю и ':''}нападение сразу на ${ft.big.filter(x=>x!=='k').map(x=>NAME_ACC[x]).join(' и ')||'две фигуры'}.`)}
   else if(bm.flags.includes('k')||bm.flags.includes('q'))out.push('Лучше было <b>рокироваться</b> и спрятать короля.');
   else if(gainB>=150)out.push(`<b>${esc(ru(bm.san))}</b> выигрывает ${valWords(gainB)||'материал'}: ${esc(lineText(fenB,bestPv,6))}.`)}
 }
 if(!out.length){const diff=(cpBest-cpAfter)/100;const ply=(+fenB.split(' ')[5]||1);
  if(ply<=10&&pm&&(pm.piece==='q'||(pm.piece==='p'&&'abgh'.includes(pm.from[0]))||pm.piece==='k'))out.push('В дебюте важнее <b>развивать коней и слонов</b>, бороться за центр и рокироваться, а не ходить ферзём, королём или крайними пешками.');
  else if(bestU)out.push(`Материал не меняется, но после <b>${esc(ru(bm?bm.san:bestU))}</b> позиция лучше на ${diff.toFixed(1)} пешки: фигуры активнее, а у соперника меньше возможностей.`)}
 return out}

/* ================= router ================= */
let cleanup=null,pend=null;
const nav=(h,p)=>{pend=p||null;if(location.hash===h)route();else location.hash=h};
function route(){if(cleanup){try{cleanup()}catch(e){}cleanup=null}$('#modal').innerHTML='';const h=(location.hash||'#home').slice(1);
 const sect=h.startsWith('c-')||h.startsWith('g-')?'online':h;
 $$('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===sect));
 if(h.startsWith('c-'))openLinkGame(h);else if(h.startsWith('g-'))viewOnline(h.slice(2));
 else ({learn:viewLearn,puzzles:viewPuzzles,play:viewPlay,online:viewOnline,profile:viewProfile}[h]||viewHome)();
 chip();scrollTo(0,0)}
addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest('a[data-nav]');if(a&&a.getAttribute('href')===(location.hash||'#home')){e.preventDefault();route()}});

/* ================= home ================= */
function allLessons(){return MODS.flatMap(m=>m.lessons.map(l=>({m,l})))}
function nextLesson(after){const all=allLessons();const i=after?all.findIndex(x=>x.l===after):-1;return all.slice(i+1).find(x=>!S.lessons[x.l.id])||all.find(x=>!S.lessons[x.l.id])}
function lessonById(id){return allLessons().find(x=>x.l.id===id)}
function recBot(){return BOTS.find(b=>b.elo>=S.elo+50&&!S.beat[b.id])||BOTS.find(b=>!S.beat[b.id])||BOTS[BOTS.length-1]}
function dailyPuzzle(){const pool=PUZ.filter(p=>Math.abs(p.r-S.pElo)<=300);const src=pool.length?pool:PUZ;let h=0;for(const c of today())h=(h*31+c.charCodeAt(0))>>>0;return src[h%src.length]}
function viewHome(){const {t,n}=titleOf(S.elo);const pct=n?Math.round((S.elo-t[0])/(n[0]-t[0])*100):100;const nl=nextLesson();const rb=recBot();const d=day();const doneL=Object.keys(S.lessons).length,totL=allLessons().length;const dp=dailyPuzzle();
 const v=$('#view');v.innerHTML=`
 <section class="hero"><div class="hl">
  <p class="eyebrow">Привет, ${esc(S.nick)}</p>
  <h1>Шахматы от нуля<br>до гроссмейстера</h1>
  <p class="lead">Уроки, задачи, тренер, 13 ботов-элементов и игра с друзьями. Бесплатно для всех.</p>
  <div class="rate"><div><div class="big">${S.elo}</div><div class="rt">${t[1]}</div></div><div class="rp"><div class="meter"><i style="width:${pct}%"></i></div><span>${n?`До «${n[1]}» — ${n[0]-S.elo}`:'Вершина'}</span></div></div>
  <div class="row"><button class="btn mint" id="goL">${nl?'Продолжить: '+esc(nl.l.title):'К урокам'}</button><button class="btn outl" id="goG">Играть</button></div>
 </div><div class="hr"><div class="dpz"><div class="dph"><b>Задача дня</b><span id="dps">${dp?`рейтинг ${dp.r}`:''}</span></div><div class="bwrap" id="hb"></div><div class="dpf" id="dpf">${dp?(S.solved[dp.id]?'Уже решена сегодня — возвращайся завтра.':'Найди лучший ход.'):''}</div></div></div></section>
 <div class="quick">
  <a class="qc" href="#learn" data-nav="learn"><span class="ring" style="--p:${doneL/totL*100}"><b>${Math.round(doneL/totL*100)}%</b></span><div><h3>Уроки</h3><p>${doneL} из ${totL} пройдено</p></div></a>
  <a class="qc" href="#puzzles" data-nav="puzzles"><span class="ring" style="--p:${Math.min(100,d.p*10)}"><b>${d.p}/10</b></span><div><h3>Задачи</h3><p>Рейтинг ${S.pElo} · серия ${S.streak}</p></div></a>
  <a class="qc" href="#play" data-nav="play" id="qb">${tile(rb,'mini')}<div><h3>Боты</h3><p>Следующий: ${esc(rb.name)} ≈${rb.elo}</p></div></a>
  <a class="qc" href="#online" data-nav="online"><span class="qi"><svg viewBox="0 0 24 24"><use href="#i-online"/></svg></span><div><h3>С другом</h3><p>Онлайн, по ссылке или вдвоём</p></div></a>
 </div>
 <section class="sec"><div class="sech"><h2>Путь до Магнуса</h2><span class="mute small">серия занятий: ${dayStreak()} ${plural(dayStreak(),'день','дня','дней')}</span></div>
 <div class="path">${MODS.map((m,i)=>{const done=m.lessons.filter(l=>S.lessons[l.id]).length;const full=done===m.lessons.length;return `<a class="pstep${nl&&nl.m===m?' cur':''}${full?' done':''}" href="#learn" data-nav="learn" data-mod="${i}"><span class="pn">${full?'✓':i+1}</span><div><b>${esc(m.title)}</b><small>${esc(m.range)} · ${done}/${m.lessons.length}</small></div></a>`}).join('')}
  <a class="pstep${BOTS.slice(9).every(b=>S.beat[b.id])?' done':''}" href="#play" data-nav="play"><span class="pn">★</span><div><b>Мастера-элементы</b><small>2300 → 3200 · ${['Ag','Au','U','Og'].filter(i=>S.beat[i]).length}/4</small></div></a></div></section>
 <section class="sec"><div class="sech"><h2>Достижения</h2><a class="mute small" href="#profile" data-nav="profile">все ${earned().length}/${BADGES.length} →</a></div><div class="hexrow">${BADGES.slice(0,12).map(b=>badgeHex(b,!!S.badges[b.id])).join('')}</div></section>
 ${S.games.length?`<section class="sec"><h2>Последние партии</h2><div class="glist">${S.games.slice(-5).reverse().map((g,i)=>gameRow(g,S.games.length-1-i)).join('')}</div></section>`:''}`;
 $('#goL').onclick=()=>nav('#learn',nl?{lesson:nl}:null);$('#goG').onclick=()=>nav('#play');
 $$('[data-mod]',v).forEach(a=>a.onclick=e=>{e.preventDefault();nav('#learn',{scroll:+a.dataset.mod})});
 $$('[data-g]',v).forEach(b=>b.onclick=()=>openAnalysis(S.games[+b.dataset.g]));
 const B=new Board($('#hb'),{});
 if(dp){if(S.solved[dp.id]){const c=new Chess(dp.fen);for(const u of dp.line)c.move(parseUci(u));B.flip(new Chess(dp.fen).turn());showCh(B,c)}else{const run=puzzleRunner(B,dp,(ev,x)=>{const f=$('#dpf');if(!f)return;if(ev==='good')f.textContent='Верно! Продолжай…';else if(ev==='wrong')f.textContent='Не то. Попробуй ещё.';else if(ev==='solved'){f.textContent='Решено! Возвращайся завтра за новой.';if(!x){S.solved[dp.id]=1;S.xp+=10;day().p++;markActive();save();checkBadges()}}});cleanup=()=>run.stop()}}
 else B.set(fenPieces(START))}
function gameRow(g,i){const o=g.opp||{};const b=o.id&&botById(o.id);const res=g.res===1?'Победа':g.res===0?'Поражение':'Ничья';const kind={bot:'бот',live:'онлайн',link:'по ссылке',local:'вдвоём'}[g.kind]||'';
 return `<div class="grow"><span class="gres r${g.res===1?'w':g.res===0?'l':'d'}">${res}</span>${b?tile(b,'mini'):`<span class="av">${esc(String(o.name||'?')[0])}</span>`}<div class="gi"><b>${esc(o.name||'Соперник')}</b><small>${kind}${o.elo?` · ≈${esc(o.elo)}`:''} · ${g.color==='w'?'белыми':'чёрными'} · ${Math.ceil((g.moves||[]).length/2)} ход.${g.kind==='bot'?(g.rated?` · ${g.eloAfter-g.eloBefore>=0?'+':''}${g.eloAfter-g.eloBefore} Эло`:g.weak?' · без Stockfish':` · тренировка${g.hints||g.tb?` (подск. ${g.hints||0}, назад ${g.tb||0})`:''}`):''}</small></div><button class="btn sm" data-g="${i}">Разбор</button></div>`}

/* ================= learn ================= */
function viewLearn(){if(pend&&pend.lesson){const x=pend.lesson;pend=null;return openLesson(x.m,x.l)}const scrollTo_=pend&&pend.scroll;pend=null;const v=$('#view');
 v.innerHTML=`<header class="ph"><h1>Учиться</h1><p class="lead2">Программа от первых ходов до стратегии мастеров. Каждый урок — короткое объяснение и практика на доске.</p></header>
 <section class="sec"><div class="sech"><h2>Шпаргалка: что делать, если…</h2></div><div class="sits">${SITS.map(s=>`<button class="sit" data-l="${esc(s.l)}"><b>${esc(s.if)}</b><span>${esc(s.then)}</span><em>урок →</em></button>`).join('')}</div></section>
 <div class="mods">${MODS.map((m,mi)=>{const done=m.lessons.filter(l=>S.lessons[l.id]).length;return `<section class="mod" id="mod${mi}"><header><span class="mnum">${mi+1}</span><div><h2>${esc(m.title)}</h2><p class="mute small">${esc(m.blurb)}</p></div><span class="rng">${esc(m.range)}</span></header><div class="pbar"><i style="width:${done/m.lessons.length*100}%"></i></div><div class="les">${m.lessons.map((l,li)=>`<button data-m="${mi}" data-i="${li}" class="${S.lessons[l.id]?'done':''}"><span class="ck">${S.lessons[l.id]?'✓':li+1}</span><span>${esc(l.title)}<small>${l.steps.length} ${plural(l.steps.length,'шаг','шага','шагов')}</small></span></button>`).join('')}</div></section>`}).join('')}</div>`;
 $$('.les button',v).forEach(b=>b.onclick=()=>{const m=MODS[+b.dataset.m];openLesson(m,m.lessons[+b.dataset.i])});
 $$('.sit',v).forEach(b=>b.onclick=()=>{const x=lessonById(b.dataset.l);if(x)openLesson(x.m,x.l)});
 if(scrollTo_!=null){const e=$('#mod'+scrollTo_);e&&e.scrollIntoView({block:'start'})}}

function openLesson(m,l,si=0){if(cleanup){cleanup();cleanup=null}const v=$('#view');
 v.innerHTML=`<div class="crumbs"><button class="btn sm" id="back">← Уроки</button><span>${esc(m.title)}</span></div>
 <div class="stage"><div class="bcol"><div class="bwrap" id="lb"></div></div><div class="panel lt"><h2 id="lt"></h2><div class="dots" id="dots"></div><div id="lh"></div><div id="la"></div><div class="row nb"><button class="btn" id="prev" aria-label="Назад">←</button><button class="btn pri" id="next">Далее →</button></div></div></div>`;
 $('#back').onclick=()=>viewLearn();
 const B=new Board($('#lb'),{});let step=si,done=false,stopper=null;
 const setDone=()=>{done=true;$('#next').disabled=false};
 function show(){if(stopper){stopper();stopper=null}const st=l.steps[step];done=false;B.o={};B.arrows([]);B.mk=[];B.stars=[];B.hint=[];
  $('#lt').textContent=st.title||st.q||l.title;$('#dots').innerHTML=l.steps.map((_,i)=>`<i class="${i<step?'on':i===step?'cur':''}"></i>`).join('');
  $('#lh').innerHTML=st.html||'';$('#la').innerHTML='';$('#prev').disabled=step===0;$('#next').disabled=true;$('#next').textContent=step===l.steps.length-1?'Завершить ✓':'Далее →';
  const fen=st.fen==='start'?START:st.fen;
  B.flip(fen&&fen.split(' ')[1]==='b'&&st.t!=='text'&&st.t!=='quiz'?'b':'w');
  if(st.t==='text'){B.set(fenPieces(fen||START));B.arrows((st.arrows||[]).map(a=>[a,'g']));B.marks(st.marks||[]);setDone()}
  else if(st.t==='quiz')stopper=runQuiz(st,B,setDone);
  else if(st.t==='squares')stopper=runSquares(st,B,setDone);
  else if(st.t==='stars')stopper=runStars(st,B,setDone);
  else if(st.t==='task')stopper=runTask(st,B,setDone,fen);
  else if(st.t==='play')stopper=runPlay(st,B,setDone,fen);
  else if(st.t==='puzzles')stopper=runPuzzleSet(st,B,setDone)}
 $('#prev').onclick=()=>{if(step>0){step--;show()}};
 $('#next').onclick=()=>{if(!done)return;if(step<l.steps.length-1){step++;show()}else{if(!S.lessons[l.id]){S.lessons[l.id]=true;S.xp+=25;day().l++;markActive();save();checkBadges()}snd('win');const nl=nextLesson(l);modal(`<div class="celebrate"><svg viewBox="0 0 64 64"><use href="#logo"/></svg></div><h2>Урок пройден!</h2><p>+25 опыта. ${nl?`Следующий: <b>${esc(nl.l.title)}</b>`:'Ты прошёл всю программу!'}</p><div class="row"><button class="btn pri" id="mn">${nl?'Следующий урок':'К урокам'}</button><button class="btn" id="mb">К списку</button></div>`,(mm,close)=>{$('#mn',mm).onclick=()=>{close();nl?openLesson(nl.m,nl.l):viewLearn()};$('#mb',mm).onclick=()=>{close();viewLearn()}})}};
 cleanup=()=>{if(stopper)stopper()};show()}

function runQuiz(st,B,setDone){if(st.fen)B.set(fenPieces(st.fen));else B.set(fenPieces(START));
 const a=$('#la');a.innerHTML=`<div class="opts">${st.opts.map((o,i)=>`<button data-i="${i}"><span>${'АБВГ'[i]}</span>${esc(o)}</button>`).join('')}</div><div id="qf"></div>`;
 $$('.opts button',a).forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i===st.a){b.classList.add('ok');$('#qf').innerHTML=`<div class="fb ok">Верно! ${esc(st.why)}</div>`;snd('ok');setDone()}else{b.classList.add('bad');$('#qf').innerHTML='<div class="fb bad">Нет. Подумай ещё.</div>';snd('bad')}})}
function runSquares(st,B,setDone){B.set({});let got=0,target='';const a=$('#la');
 const nxt=()=>{target=sqN(Math.floor(Math.random()*8),Math.floor(Math.random()*8));a.innerHTML=`<div class="fb info big2">Нажми: <b>${target}</b></div><div class="prog"><i style="width:${got/st.n*100}%"></i></div><p class="small mute">${got} из ${st.n}</p>`};
 B.o={onClick:s=>{if(got>=st.n)return;if(s===target){got++;snd('move');B.marks([s]);if(got>=st.n){a.innerHTML='<div class="fb ok">Отлично! Ты знаешь доску.</div>';snd('ok');setDone()}else nxt()}else{snd('bad');B.marks([s]);toast('Это '+s)}}};nxt()}
function starDests(p,f){const q=p[f];if(!q)return[];const t=q[1];const[x,y]=sqXY(f);const out=[];const at=(a,b)=>p[sqN(a,b)];const ok=(a,b)=>a>=0&&a<8&&b>=0&&b<8;
 const slide=dirs=>dirs.forEach(([dx,dy])=>{let a=x+dx,b=y+dy;while(ok(a,b)){const o=at(a,b);if(o){if(o[0]==='b')out.push(sqN(a,b));break}out.push(sqN(a,b));a+=dx;b+=dy}});
 const step=dirs=>dirs.forEach(([dx,dy])=>{const a=x+dx,b=y+dy;if(ok(a,b)){const o=at(a,b);if(!o||o[0]==='b')out.push(sqN(a,b))}});
 const R=[[1,0],[-1,0],[0,1],[0,-1]],Bd=[[1,1],[1,-1],[-1,1],[-1,-1]];
 if(t==='R')slide(R);if(t==='B')slide(Bd);if(t==='Q')slide(R.concat(Bd));if(t==='K')step(R.concat(Bd));if(t==='N')step([[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]);
 if(t==='P'){if(ok(x,y+1)&&!at(x,y+1)){out.push(sqN(x,y+1));if(y===1&&!at(x,y+2))out.push(sqN(x,y+2))}[[-1,1],[1,1]].forEach(([dx,dy])=>{const a=x+dx,b=y+dy;if(ok(a,b)&&at(a,b)&&at(a,b)[0]==='b')out.push(sqN(a,b))})}
 return out}
function runStars(st,B,setDone){let p,stars,moves;const a=$('#la');
 const reset=()=>{p={[st.from]:'w'+st.piece};for(const s in st.enemies||{})p[s]='b'+st.enemies[s].toUpperCase();stars=st.stars.slice();moves=0;B.stars=stars;B.set(p);upd()};
 const upd=()=>{const left=stars.length+Object.values(p).filter(q=>q[0]==='b').length;a.innerHTML=`<p class="small">Ходов: <b>${moves}</b> · осталось целей: <b>${left}</b></p><button class="btn sm" id="rs">Заново</button>`;$('#rs').onclick=reset;if(left===0){a.insertAdjacentHTML('afterbegin',`<div class="fb ok">Готово за ${moves} ${plural(moves,'ход','хода','ходов')}!</div>`);snd('ok');setDone()}};
 B.o={canMove:s=>p[s]&&p[s][0]==='w',dests:s=>starDests(p,s),promo:false,onMove:(f,t)=>{const cap=!!p[t];p[t]=p[f];delete p[f];if(p[t]==='wP'&&t[1]==='8'){p[t]='wQ';snd('promo')}const i=stars.indexOf(t);if(i>=0)stars.splice(i,1);moves++;if(i>=0)snd('star');else snd(cap?'cap':'move');B.stars=stars;B.set(p,{last:[f,t],anim:[f,t]});upd();return true}};reset()}
function runTask(st,B,setDone,fen){const ch=new Chess(fen);const me=ch.turn();const a=$('#la');let idx=0,fin=false,timer=null;
 a.innerHTML=`<div id="tf" class="fb info">Ход ${me==='w'?'белых':'чёрных'}.</div><button class="btn sm" id="th">Подсказка</button>`;
 showCh(B,ch);
 $('#th').onclick=()=>{const u=st.goal==='line'?st.line[idx]:st.goal==='ok'?st.ok[0]:null;if(u){B.hint=[u.slice(0,2)];B.render()}else{E.search(ch.fen(),{movetime:600}).then(r=>{if(r&&r.best){B.hint=[r.best.slice(0,2)];B.render()}})}};
 const fb=(t,c)=>{const e=$('#tf');if(e){e.className='fb '+c;e.textContent=t}};
 chessBoardBind(B,ch,me,(f,t,pr)=>{if(fin)return false;const m=ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;const u=uciOf(m);sndMove(m,ch);showCh(B,ch,[f,t],true);B.hint=[];
  let good=false,cont=false;
  if(st.goal==='check')good=ch.in_check();else if(st.goal==='mate')good=ch.in_checkmate();else if(st.goal==='ok')good=st.ok.includes(u);
  else if(st.goal==='line'){if(u===st.line[idx]||ch.in_checkmate()){idx++;if(idx<st.line.length&&!ch.in_checkmate())cont=true;else good=true}}
  if(good){fin=true;fb(st.goal==='mate'?'Мат! Отлично.':'Верно!','ok');snd('ok');setDone()}
  else if(cont){fb('Правильно! Продолжай…','ok');timer=setTimeout(()=>{const r=ch.move(parseUci(st.line[idx]));idx++;sndMove(r,ch);showCh(B,ch,[r.from,r.to],true)},500)}
  else{fb('Не то. Попробуй ещё раз.','bad');snd('bad');timer=setTimeout(()=>{ch.undo();showCh(B,ch)},700)}
  return true});
 return()=>clearTimeout(timer)}
function runPlay(st,B,setDone,fen){let ch,me,fin=false,alive=true;const a=$('#la');
 const reset=()=>{ch=new Chess(fen);me=ch.turn();fin=false;B.arrows([]);showCh(B,ch);bind();a.innerHTML=`<div id="tf" class="fb info">Ты ходишь ${me==='w'?'белыми':'чёрными'}. Против тебя Stockfish.</div><p class="small">Ходов: <b id="mc">0</b></p><div class="row"><button class="btn sm" id="th">Подсказка</button><button class="btn sm" id="rs">Заново</button></div>`;$('#rs').onclick=reset;$('#th').onclick=()=>E.search(ch.fen(),{movetime:800}).then(r=>{if(r&&r.best&&alive)B.arrows([[r.best,'g']])})};
 const fb=(t,c)=>{const e=$('#tf');if(e){e.className='fb '+c;e.textContent=t}};
 const check=m=>{if(st.goal==='mate'&&ch.in_checkmate()&&ch.turn()!==me){fin=true;fb(`Мат за ${Math.ceil(ch.history().length/2)} ${plural(Math.ceil(ch.history().length/2),'ход','хода','ходов')}! Отлично.`,'ok');snd('win');setDone();return true}
  if(st.goal==='promote'&&m&&m.color===me&&m.promotion){fin=true;fb('Пешка стала ферзём! Победа.','ok');snd('win');setDone();return true}
  if(ch.game_over()){fin=true;fb(ch.in_stalemate()?'Пат — это ничья. Попробуй снова и оставляй королю ход.':'Ничья. Попробуй ещё раз.','bad');snd('draw');return true}return false};
 const bind=()=>chessBoardBind(B,ch,me,(f,t,pr)=>{if(fin||ch.turn()!==me)return false;const m=ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;sndMove(m,ch);B.arrows([]);showCh(B,ch,[f,t],true);const mc=$('#mc');if(mc)mc.textContent=Math.ceil(ch.history().length/2);
  if(check(m))return true;const g=ch;E.search(ch.fen(),{movetime:E.T.play}).then(r=>{if(!alive||g!==ch||fin||!r||!r.best)return;const rm=ch.move(parseUci(r.best));sndMove(rm,ch);showCh(B,ch,[rm.from,rm.to],true);check(rm)});return true});
 reset();return()=>{alive=false}}

function puzzleRunner(B,pz,cb){const ch=new Chess(pz.fen);const me=ch.turn();let idx=0,fin=false,failed=false,alive=true;B.flip(me);B.arrows([]);B.hint=[];
 showCh(B,ch,pz.last?[pz.last.slice(0,2),pz.last.slice(2,4)]:null);
 chessBoardBind(B,ch,me,(f,t,pr)=>{if(fin||ch.turn()!==me)return false;const m=ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;sndMove(m,ch);showCh(B,ch,[f,t],true);B.hint=[];
  const u=uciOf(m);if(u===pz.line[idx]||ch.in_checkmate()){idx++;if(idx>=pz.line.length||ch.in_checkmate()){fin=true;setTimeout(()=>snd('ok'),120);cb('solved',failed)}else{cb('good');setTimeout(()=>{if(!alive)return;const r=ch.move(parseUci(pz.line[idx]));idx++;sndMove(r,ch);showCh(B,ch,[r.from,r.to],true)},450)}}
  else{setTimeout(()=>snd('bad'),100);const first=!failed;failed=true;cb('wrong',first);setTimeout(()=>{if(!alive)return;ch.undo();showCh(B,ch)},650)}return true});
 return{me,hint:()=>{if(fin)return;B.hint=[pz.line[idx].slice(0,2)];B.render()},solve:async()=>{if(fin)return;fin=true;failed=true;while(idx<pz.line.length){const r=ch.move(parseUci(pz.line[idx]));idx++;if(r){sndMove(r,ch);showCh(B,ch,[r.from,r.to],true);B.arrows([[uciOf(r),'g']]);await sleep(750)}if(!alive)return}cb('shown')},stop:()=>{alive=false;fin=true}}}
const isLong=p=>p.line.length>=3;
const THEMES=[['all','Все'],['mate','Мат'],['fork','Вилка'],['pin','Связка'],['skewer','Сквозной'],['discovered','Вскрытое'],['hanging','Висящие'],['long','Длинные']];
const thName={mate:'мат',fork:'вилка',pin:'связка',skewer:'сквозной удар',discovered:'вскрытое нападение',hanging:'висящая фигура',promotion:'превращение'};
const hasTh=(p,t)=>t==='all'||(t==='long'?isLong(p):p.th.includes(t));
function runPuzzleSet(st,B,setDone){let pool=PUZ.filter(p=>hasTh(p,st.th)).sort((a,b)=>a.r-b.r).slice(0,Math.max(st.n*3,st.n));const set=[];const cp=pool.slice();while(set.length<st.n&&cp.length)set.push(cp.splice(Math.floor(Math.random()*Math.min(cp.length,st.n*2)),1)[0]);
 const a=$('#la');if(!set.length){a.innerHTML='<div class="fb info">Задачи этой темы скоро появятся.</div>';setDone();return}
 let i=0,run=null;
 const go=()=>{if(run)run.stop();const pz=set[i];a.innerHTML=`<div class="prog"><i style="width:${i/set.length*100}%"></i></div><p class="small mute">Задача ${i+1} из ${set.length} · рейтинг ${pz.r}</p><div id="tf" class="fb info"></div><div class="row"><button class="btn sm" id="th">Подсказка</button><button class="btn sm" id="ts">Решение</button></div>`;
  run=puzzleRunner(B,pz,ev=>{const e=$('#tf');if(!e)return;if(ev==='good'){e.className='fb ok';e.textContent='Верно! Дальше…'}else if(ev==='wrong'){e.className='fb bad';e.textContent='Не то. Ещё попытка.'}else{e.className='fb ok';e.textContent=ev==='shown'?'Вот решение.':'Решено!';const nb=document.createElement('button');nb.className='btn pri sm';nb.textContent=i<set.length-1?'Следующая →':'Готово';nb.onclick=()=>{i++;if(i<set.length)go();else{a.innerHTML='<div class="fb ok">Все задачи пройдены!</div>';setDone()}};$('#ts').replaceWith(nb)}});
  $('#tf').textContent=`Ход ${run.me==='w'?'белых':'чёрных'}. Найди лучший ход.`;$('#th').onclick=()=>run.hint();$('#ts').onclick=()=>run.solve()};
 go();return()=>run&&run.stop()}

/* ================= puzzles ================= */
let pTheme='all',pMode='rated';
function viewPuzzles(){const v=$('#view');
 v.innerHTML=`<div class="stage"><div class="bcol"><div class="bwrap" id="pb"></div></div><div class="panel">
 <div class="seg wide" id="pm"><button data-m="rated" class="${pMode==='rated'?'on':''}">Задачи</button><button data-m="rush" class="${pMode==='rush'?'on':''}">Штурм 3:00</button></div>
 <div id="pz"></div></div></div>`;
 const B=new Board($('#pb'),{});let stop=null;
 const mode=()=>{if(stop){stop();stop=null}stop=pMode==='rated'?ratedMode(B):rushMode(B)};
 $$('#pm button',v).forEach(b=>b.onclick=()=>{pMode=b.dataset.m;$$('#pm button',v).forEach(x=>x.classList.toggle('on',x===b));mode()});
 cleanup=()=>stop&&stop();mode()}
function ratedMode(B){const box=$('#pz');
 box.innerHTML=`<div class="prow"><div><span class="big3" id="pr">${S.pElo}</span><span class="mute small">рейтинг в задачах</span></div><div class="streak" title="Серия без ошибок"><svg viewBox="0 0 24 24"><use href="#i-fire"/></svg><b id="pst">${S.streak}</b></div></div>
 <p class="small mute" style="margin:4px 0 10px">Решено: ${Object.keys(S.solved).length} из ${PUZ.length} · сегодня ${day().p}/10</p>
 <div class="thm">${THEMES.map(([k,t])=>`<button data-t="${k}" class="${pTheme===k?'on':''}">${t}</button>`).join('')}</div>
 <div id="pf" class="fb info">Загрузка…</div><p class="small mute" id="pi"></p>
 <div class="row"><button class="btn" id="ph">Подсказка</button><button class="btn" id="ps">Решение</button><button class="btn pri" id="pn">Дальше →</button></div>`;
 let run=null,cur=null,counted=false;
 $$('.thm button',box).forEach(b=>b.onclick=()=>{pTheme=b.dataset.t;$$('.thm button',box).forEach(x=>x.classList.toggle('on',x===b));next()});
 const fb=(t,c)=>{const e=$('#pf');if(e){e.className='fb '+c;e.textContent=t}};
 const rate=win=>{if(counted)return 0;counted=true;const k=S.pCount<20?40:24;const before=S.pElo;S.pElo=Math.max(100,eloUpd(S.pElo,cur.r,win?1:0,k));S.pCount++;if(win){S.solved[cur.id]=1;S.xp+=5;day().p++;S.streak++;S.bestStreak=Math.max(S.bestStreak,S.streak)}else S.streak=0;markActive();save();checkBadges();const pr=$('#pr');if(pr)pr.textContent=S.pElo;const ps=$('#pst');if(ps)ps.textContent=S.streak;chip();return S.pElo-before};
 function next(){if(run)run.stop();let pool=PUZ.filter(p=>hasTh(p,pTheme));const uns=pool.filter(p=>!S.solved[p.id]);if(uns.length)pool=uns;if(!pool.length){fb('Нет задач этой темы.','info');return}
  pool=pool.slice().sort((a,b)=>Math.abs(a.r-S.pElo)-Math.abs(b.r-S.pElo));cur=pick(pool.slice(0,6));counted=false;
  run=puzzleRunner(B,cur,(ev,x)=>{if(ev==='good')fb('Верно! Продолжай…','ok');else if(ev==='wrong'){const d=x?rate(false):0;fb(`Не то.${d?` ${d} к рейтингу.`:''} Попробуй ещё.`,'bad')}else if(ev==='solved'){const d=x?0:rate(true);fb(x?'Решено (без очков — была ошибка).':`Решено! +${d}`,'ok');reveal()}else{rate(false);fb('Вот решение. Запомни идею.','info');reveal()}});
  fb(`Ход ${run.me==='w'?'белых':'чёрных'}. Найди лучшее продолжение.`,'info');const pi=$('#pi');if(pi)pi.textContent=`Рейтинг задачи: ${cur.r}`}
 const reveal=()=>{const t=cur.th.map(x=>thName[x]).filter(Boolean);const pi=$('#pi');if(pi)pi.textContent=`Рейтинг задачи: ${cur.r}${t.length?' · тема: '+t.join(', '):''}${isLong(cur)?' · комбинация':''}`};
 $('#ph').onclick=()=>run&&run.hint();$('#ps').onclick=()=>run&&run.solve();$('#pn').onclick=next;
 next();return()=>run&&run.stop()}
function rushMode(B){const box=$('#pz');let run=null,timer=null,alive=true;
 box.innerHTML=`<h2 style="margin-top:10px">Штурм</h2><p class="mute">3 минуты, 3 ошибки. Задачи становятся сложнее с каждым решением. Рекорд: <b>${S.rushBest}</b></p><button class="btn pri" id="rgo">Старт</button>`;
 const sorted=PUZ.slice().sort((a,b)=>a.r-b.r);
 B.set(fenPieces(START));B.o={};
 $('#rgo').onclick=()=>{let score=0,miss=0,end=Date.now()+180000,used=new Set(),lvl=0;
  box.innerHTML=`<div class="rush"><div><span class="big3" id="rsc">0</span><span class="mute small">решено</span></div><div class="rclock" id="rcl">3:00</div><div class="miss" id="rms"></div></div><div id="rf" class="fb info">Найди лучший ход!</div><button class="btn" id="rst">Закончить</button>`;
  const finish=()=>{if(!alive)return;alive=false;clearInterval(timer);if(run)run.stop();const rec=score>S.rushBest;if(rec)S.rushBest=score;markActive();save();checkBadges();snd(rec?'win':'draw');box.innerHTML=`<h2>Штурм окончен</h2><div class="big3">${score}</div><p>${rec?'Новый рекорд!':'Рекорд: '+S.rushBest}</p><button class="btn pri" id="rag">Ещё раз</button>`;$('#rag').onclick=()=>{alive=true;rushMode(B)}};
  const miss_=()=>{$('#rms').innerHTML='<i></i>'.repeat(miss)};
  const nextP=()=>{if(!alive)return;const lo=Math.min(sorted.length-1,Math.floor(lvl*sorted.length/40));let cand=sorted.slice(lo,lo+8).filter(p=>!used.has(p.id));if(!cand.length)cand=sorted.filter(p=>!used.has(p.id));const pz=pick(cand);used.add(pz.id);
   run=puzzleRunner(B,pz,(ev)=>{if(!alive)return;const f=$('#rf');if(ev==='solved'){score++;lvl++;$('#rsc').textContent=score;f.className='fb ok';f.textContent='Есть!';setTimeout(nextP,500)}else if(ev==='wrong'){run.stop();miss++;miss_();f.className='fb bad';f.textContent='Мимо!';if(miss>=3)setTimeout(finish,500);else setTimeout(nextP,700)}else if(ev==='good'){f.className='fb ok';f.textContent='Верно, дальше…'}})};
  timer=setInterval(()=>{const left=Math.max(0,end-Date.now());const e=$('#rcl');if(e)e.textContent=Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0');if(left<=10000&&left>0&&Math.floor(left/1000)!==Math.floor((left+250)/1000))snd('tick');if(left<=0)finish()},250);
  $('#rst').onclick=finish;miss_();nextP()};
 return()=>{alive=false;clearInterval(timer);run&&run.stop()}}

/* ================= play vs bots ================= */
let pendingBot=null,G=null;
function viewPlay(){if(pend&&pend.analysis){const x=pend.analysis;pend=null;return openAnalysis(x)}const v=$('#view');let sel=pendingBot||recBot().id;pendingBot=null;let color='w',mode='train';
 v.innerHTML=`<header class="ph"><h1>Боты-элементы</h1><p class="lead2">13 соперников — от простейшего Водорода до сверхтяжёлого Оганесона. Чем сложнее строение атома, тем сильнее игра.</p></header>
 <div class="ptable" id="bots">${BOTS.map(b=>`<button class="pt${b.id===sel?' on':''}${S.beat[b.id]?' beat':''}" data-b="${b.id}">${tile(b)}<span class="pe">≈${b.elo}</span>${S.beat[b.id]?'<span class="pb">✓</span>':''}</button>`).join('')}</div>
 <div class="panel setup"><div class="sinfo" id="si"></div>
 <div class="sopts"><div><div class="lab">Цвет</div><div class="seg" id="sc"><button data-c="w" class="on">Белые</button><button data-c="b">Чёрные</button><button data-c="r">Случайно</button></div></div>
 <div><div class="lab">Режим</div><div class="seg" id="sm"><button data-m="train" class="on">Тренировка</button><button data-m="rated">Рейтинговая</button></div></div></div>
 <p class="small mute" id="mh"></p><button class="btn pri big" id="start">Играть</button><p class="small engst"></p></div>`;
 engineStatus();
 const upd=()=>{const b=botById(sel);$('#si').innerHTML=`${tile(b,'lg')}<div><h2>${esc(b.name)}</h2><p class="mute small" style="margin:0 0 6px">≈${b.elo} Эло · атомный номер ${b.n}${S.beat[b.id]?' · <b class="okc">побеждён</b>':''}</p><p style="margin:0">${esc(b.about)}</p></div>`;$('#mh').textContent=mode==='train'?'Тренер предупредит о зевке, можно брать подсказки и ходы назад. Эло не меняется.':'Честная партия без подсказок. Победа меняет Эло и засчитывается.'};
 $$('.pt',v).forEach(b=>b.onclick=()=>{sel=b.dataset.b;$$('.pt',v).forEach(x=>x.classList.toggle('on',x===b));upd()});
 $$('#sc button',v).forEach(b=>b.onclick=()=>{color=b.dataset.c;$$('#sc button',v).forEach(x=>x.classList.toggle('on',x===b))});
 $$('#sm button',v).forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$('#sm button',v).forEach(x=>x.classList.toggle('on',x===b));upd()});
 $('#start').onclick=()=>startGame(botById(sel),color==='r'?pick(['w','b']):color,mode);upd()}

function gameShell(top,bottom,panelHtml){return `<div class="stage"><div class="gcol"><div class="pcard" id="ptop">${top}</div><div class="bcol"><div class="evb" id="evb"><i style="height:50%"></i></div><div class="bwrap" id="gb"></div></div><div class="pcard" id="pbot">${bottom}</div><div class="rvbar" id="rvbar" hidden><span id="rvtxt"></span><button class="btn sm pri" id="rvlive">К текущему ходу</button></div><div class="row navr"><button class="btn sm" id="rv0" aria-label="В начало">⏮</button><button class="btn sm" id="rvp" aria-label="Назад">◀</button><button class="btn sm" id="rvn" aria-label="Вперёд">▶</button><button class="btn sm" id="rv9" aria-label="К текущему ходу">⏭</button></div><p class="rmbtip">Правая кнопка мыши: тяни — стрелка, клик — подсветка клетки. Shift — зелёная, Ctrl — красная, Alt — синяя. Левый клик стирает. ← → листают ходы.</p></div><div class="panel gpanel">${panelHtml}</div></div>`}
function moveListHtml(ch){const h=ch.history();let s='';for(let i=0;i<h.length;i+=2)s+=`<span class="n">${i/2+1}.</span><span data-i="${i}">${esc(ru(h[i]))}</span>${h[i+1]?`<span data-i="${i+1}">${esc(ru(h[i+1]))}</span>`:'<span></span>'}`;return s}
function recordGame(rec){S.games.push(rec);if(S.games.length>40)S.games.shift();day().g++;markActive();save();checkBadges();chip()}

function startGame(bot,color,mode){if(cleanup){cleanup();cleanup=null}const v=$('#view');
 G={kind:'bot',bot,color,mode,ch:new Chess(),tb:0,hints:0,weak:false,over:false,busy:false,pre:null,alive:true,last:null};
 v.innerHTML=gameShell(`${tile(bot,'mini')}<div><b>${esc(bot.name)}</b><small>≈${bot.elo} <span id="think"></span></small></div><div class="caps" id="capt"></div>`,
  `<span class="av">${esc(S.nick[0])}</span><div><b>${esc(S.nick)}</b><small>${S.elo} Эло</small></div><div class="caps" id="capb"></div>`,
  `<div class="gh"><h3>${mode==='train'?'Тренировка':'Рейтинговая партия'}</h3><span class="tag2">${color==='w'?'белые':'чёрные'}</span></div><p class="small mute" id="gst"></p>
  <div class="coach" id="coach">${mode==='train'?'<b>Тренер:</b> если зевнёшь — предупрежу и объясню. Перед ходом проверь: шахи, взятия, угрозы.':'Удачи! Подсказок нет — всё как в турнире.'}</div>
  <div class="moves" id="mv"></div>
  <div class="row ctrls">${mode==='train'?'<button class="btn" id="hint">Подсказка</button><button class="btn" id="undo">↩ Назад</button>':''}<button class="btn" id="flip" aria-label="Перевернуть доску">⇅</button><button class="btn red" id="resign">Сдаться</button></div>`);
 if(mode!=='train')$('#evb').hidden=true;
 const B=new Board($('#gb'),{});G.B=B;B.flip(color);snd('start');const unRv=attachReview(B,()=>G.ch);
 const coach=(h,bad)=>{const c=$('#coach');if(c){c.innerHTML=h;c.classList.toggle('bad',!!bad)}};
 const gst=()=>{const e=$('#gst');if(!e)return;const eng=E.kind==='none'?'Stockfish не загрузился — бот ослаблен, партия не засчитается':E.kind?`Stockfish 10 (${E.kind})${bot.skill!=null?` · ${bot.mt/1000} с на ход`:''}`:'Загружаю Stockfish…';e.textContent=eng+(G.mode==='train'?` · подсказок ${G.hints} · назад ${G.tb}`:'');e.classList.toggle('badc',E.kind==='none')};G.gst=gst;E.ready.then(()=>{if(G&&G.alive)gst()});
 const evbar=cpW=>{const i=$('#evb i');if(i)i.style.height=winP(G.color==='w'?cpW:-cpW)+'%'};
 const render=(last,an)=>{showCh(B,G.ch,last,an);const m=$('#mv');m.innerHTML=moveListHtml(G.ch);m.scrollTop=m.scrollHeight;$('#capb').innerHTML=capHtml(G.ch,G.color);$('#capt').innerHTML=capHtml(G.ch,G.color==='w'?'b':'w')};
 const startPre=()=>{if(G.mode!=='train'||G.over)return;const fen=G.ch.fen();G.pre=E.search(fen,{movetime:E.T.pre}).then(r=>{if(r&&r.lines[0]&&G.alive&&G.ch.fen()===fen)evbar(scoreOf(r.lines[0])*(G.color==='w'?1:-1));return r})};
 const end=(res,why)=>{if(G.over)return;G.over=true;snd(res===1?'win':res===0?'lose':'draw');if(E.kind==='none')G.weak=true;const rated=G.mode==='rated'&&!G.weak;const before=S.elo;if(rated)S.elo=Math.max(100,eloUpd(S.elo,bot.elo,res,S.games.filter(g=>g.rated).length<20?40:24));
  if(res===1&&rated)S.beat[bot.id]=true;S.xp+=res===1?30:10;
  const rec={kind:'bot',opp:{name:bot.name,elo:bot.elo,id:bot.id},color:G.color,res,rated,eloBefore:before,eloAfter:S.elo,hints:G.hints,tb:G.tb,weak:G.weak,moves:G.ch.history({verbose:true}).map(uciOf),date:today()};recordGame(rec);
  modal(`<div class="resh r${res===1?'w':res===0?'l':'d'}">${tile(bot,'lg')}<div><h2>${res===1?'Победа!':res===0?'Поражение':'Ничья'}</h2><p class="mute">${esc(why)}</p></div></div>${rated?`<p class="elo-ch"><b>Эло: ${before} → ${S.elo}</b> <span class="${S.elo>=before?'okc':'badc'}">(${S.elo-before>=0?'+':''}${S.elo-before})</span></p>`:G.weak?'<p class="fb bad">Stockfish не загрузился на этом устройстве, бот играл упрощённым движком. Партия не засчитывается.</p>':`<p class="mute">Тренировочная партия${G.hints||G.tb?` (подсказок: ${G.hints}, ходов назад: ${G.tb})`:''} — Эло не меняется${res===1?', и победа над ботом не засчитывается':''}. Честная победа — только в рейтинговой.</p>`}${res===1&&rated?`<p>${esc(bot.name)} добавлен в твою коллекцию элементов.</p>`:''}
  <div class="row"><button class="btn pri" id="ma">Разбор партии</button><button class="btn" id="mr">Реванш</button><button class="btn" id="mb">Боты</button></div>`,(m,close)=>{$('#ma',m).onclick=()=>{close();openAnalysis(rec)};$('#mr',m).onclick=()=>{close();startGame(bot,G.color,G.mode)};$('#mb',m).onclick=()=>{close();viewPlay()}})};
 const checkEnd=()=>{const c=G.ch;if(!c.game_over())return false;if(c.in_checkmate())end(c.turn()===G.color?0:1,c.turn()===G.color?'Тебе поставили мат.':'Ты поставил мат!');else end(.5,c.in_stalemate()?'Пат.':c.in_threefold_repetition()?'Троекратное повторение.':c.insufficient_material()?'Недостаточно материала для мата.':'Правило 50 ходов.');return true};
 const bot_=async()=>{G.busy=true;const th=$('#think');if(th)th.textContent=E.kind?'· думает…':'· загружаю Stockfish…';await E.ready;if(E.kind==='none'){G.weak=true;gst()}if(th)th.textContent='· думает…';const t0=performance.now();const fen=G.ch.fen();const u=await botMove(bot,fen);if(!G.alive||G.ch.fen()!==fen)return;const wait=(bot.skill!=null?250:600+Math.random()*700)-(performance.now()-t0);if(wait>0)await sleep(wait);if(!G.alive||G.ch.fen()!==fen)return;
  const m=G.ch.move(parseUci(u));G.busy=false;const th2=$('#think');if(th2)th2.textContent='';if(!m)return;sndMove(m,G.ch);G.last=[m.from,m.to];render(G.last,true);if(!checkEnd())startPre()};
 const askCoach=html=>new Promise(res=>{coach(html+'<div class="row" style="margin-top:10px"><button class="btn pri sm" id="cu">↩ Переходить</button><button class="btn sm" id="cc">Играть так</button></div>',true);$('#cu').onclick=()=>res('undo');$('#cc').onclick=()=>res('go')});
 const onUser=async(m,prevLast)=>{if(G.mode==='train'&&G.pre){G.busy=true;const th=$('#think');if(th)th.textContent='';coach('<span class="mute">Тренер смотрит ход…</span>');const pre=await G.pre;const fenAfter=G.ch.fen();G.ch.undo();const fenB=G.ch.fen();G.ch.move(m);const post=await E.search(fenAfter,{movetime:E.T.coach});if(!G.alive)return;
   if(pre&&post&&pre.lines[0]&&post.lines[0]&&pre.best){const b=scoreOf(pre.lines[0]);const a=-scoreOf(post.lines[0]);evbar(a*(G.color==='w'?1:-1));const drop=winP(b)-winP(a);const u=uciOf(m);const bestS=ru(sanOf(fenB,pre.best));
    if(drop>=18&&u!==pre.best&&winP(b)>12){B.arrows([[pre.best,'g']].concat(post.best?[[post.best,'r']]:[]));const why=explainMove(fenB,u,pre.lines[0].pv,post.lines[0].pv,b,a);
     const r=await askCoach(`<b>${drop>=30?'Стоп! Это зевок.':'Осторожно, ошибка.'}</b> ${why.slice(0,2).join(' ')} Лучше было <b>${esc(bestS)}</b> (зелёная стрелка). Оценка ${fmtEv(b)} → ${fmtEv(a)}.`);
     if(!G.alive)return;B.arrows([]);if(r==='undo'){G.ch.undo();G.tb++;gst();G.last=prevLast;render(G.last);G.busy=false;coach('Хорошо, подумай ещё. Проверь: что окажется под ударом после твоего хода?');startPre();return}coach('Ладно, играем дальше.')}
    else if(u===pre.best)coach(pick(['<b>Лучший ход!</b>','<b>Именно так</b> сыграл бы движок.','<b>Отлично</b> — лучший ход.']));
    else if(drop<6)coach(pick(['Хороший ход.','Нормально, позиция в порядке.','Крепко.']));
    else coach(`Неточность. Лучше было <b>${esc(bestS)}</b>.`)}
   G.busy=false}
  if(!checkEnd())bot_()};
 chessBoardBind(B,G.ch,color,(f,t,pr)=>{if(G.over||G.busy||G.ch.turn()!==G.color)return false;const prevLast=G.last;const m=G.ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;sndMove(m,G.ch);B.arrows([]);G.last=[f,t];render(G.last,true);onUser(m,prevLast);return true});
 if(mode==='train'){$('#hint').onclick=async()=>{if(G.busy||G.over||G.ch.turn()!==G.color)return;G.hints++;gst();const r=await(G.pre||E.search(G.ch.fen(),{movetime:E.T.pre}));if(r&&r.best&&G.alive){B.arrows([[r.best,'g']]);coach(`Подсказка: <b>${esc(ru(sanOf(G.ch.fen(),r.best)))}</b>. Подумай, зачем этот ход.`)}};
  $('#undo').onclick=()=>{if(G.busy||G.over)return;const h=G.ch.history().length;if(!h)return;if(G.ch.turn()===G.color){if(h<2)return;G.ch.undo();G.ch.undo()}else G.ch.undo();G.tb++;gst();const hv=G.ch.history({verbose:true});const l=hv[hv.length-1];G.last=l?[l.from,l.to]:null;B.arrows([]);render(G.last);startPre()}}
 $('#flip').onclick=()=>B.flip();
 $('#resign').onclick=()=>{if(!G.over)confirmBox('Сдаться?',()=>end(0,'Ты сдался.'),'Сдаться')};
 gst();render(null);if(color==='b')bot_();else startPre();
 cleanup=()=>{G.alive=false;unRv()}}

/* ================= analysis ================= */
async function openAnalysis(rec){if(cleanup){cleanup();cleanup=null}const v=$('#view');let alive=true;cleanup=()=>{alive=false};
 const ch=new Chess();const fens=[ch.fen()];const sans=[];for(const u of rec.moves||[]){const m=ch.move(parseUci(u));if(!m)break;sans.push(m.san);fens.push(ch.fen())}
 const op=openingName(sans);const o=rec.opp||{};
 v.innerHTML=`<div class="crumbs"><button class="btn sm" id="back">← Назад</button><span>${esc(o.name||'Партия')} · ты ${rec.color==='w'?'белыми':'чёрными'} · ${rec.res===1?'победа':rec.res===0?'поражение':'ничья'}${op?' · '+esc(op):''}</span></div>
 <div class="stage"><div class="gcol"><div class="bcol"><div class="evb" id="evb"><i style="height:50%"></i></div><div class="bwrap" id="ab"></div></div>
 <div class="row navr"><button class="btn" id="a0" aria-label="В начало">⏮</button><button class="btn" id="ap" aria-label="Назад">◀</button><button class="btn" id="an" aria-label="Вперёд">▶</button><button class="btn" id="a9" aria-label="В конец">⏭</button></div>
 <div class="graph" id="gr" hidden><svg></svg></div></div>
 <div class="panel apanel"><h2>Разбор партии</h2><div id="ast"><p class="mute">Stockfish анализирует каждый ход…</p><div class="prog"><i id="apg" style="width:0"></i></div></div><div id="key"></div><div id="aex" class="coach"></div><div class="moves" id="amv"></div></div></div>`;
 $('#back').onclick=()=>history.length>1&&location.hash?route():viewHome();
 const B=new Board($('#ab'),{});B.flip(rec.color);let cur=fens.length-1;const ev=[],best=[],pvs=[],cls=[];let V=null;
 const mine=i=>(i%2===0)===(rec.color==='w');
 const showPos=()=>{if(V){const c=new Chess(fens[V.base]);let last=null;for(let k=0;k<V.step;k++){const m=c.move(parseUci(V.moves[k]));if(!m)break;last=[m.from,m.to]}showCh(B,c,last);B.arrows(V.step<V.moves.length?[[V.moves[V.step],V.kind==='best'?'g':'r']]:[]);
   $$('#vline span[data-k]').forEach(s=>s.classList.toggle('cur',+s.dataset.k===V.step-1));return}
  const c=new Chess(fens[cur]);const mv=cur>0?parseUci(rec.moves[cur-1]):null;showCh(B,c,mv?[mv.from,mv.to]:null);
  const ar=[];if(cur>0&&best[cur-1]&&best[cur-1]!==rec.moves[cur-1]&&cls[cur-1]&&cls[cur-1].k!=='g')ar.push([best[cur-1],'g']);if(cur>0)ar.push([rec.moves[cur-1],'b']);B.arrows(ar);
  if(ev[cur]!=null)$('#evb i').style.height=winP(rec.color==='w'?ev[cur]:-ev[cur])+'%';
  $$('#amv [data-i]').forEach(s=>s.classList.toggle('cur',+s.dataset.i===cur-1));
  const x=$('#aex');if(cur===0){x.innerHTML='Начальная позиция. Нажимай на ходы, график или стрелки ← →.';return}
  const i=cur-1;const c2=cls[i];const san=ru(sans[i]);
  if(!c2){x.innerHTML=`<b>${Math.floor(i/2)+1}${i%2?'…':'.'} ${esc(san)}</b>`;return}
  let h=`<div class="exh"><b>${Math.floor(i/2)+1}${i%2?'…':'.'} ${esc(san)}</b><span class="tag t-${c2.k}">${c2.label}</span><span class="mute small">${mine(i)?'твой ход':'ход соперника'} · ${fmtEv(ev[i])} → ${fmtEv(ev[i+1])}</span></div>`;
  if(c2.k!=='g'&&best[i]){const sg=i%2===0?1:-1;const why=explainMove(fens[i],rec.moves[i],pvs[i],pvs[i+1],ev[i]*sg,ev[i+1]*sg);
   h+=`<p>Лучше было <b>${esc(ru(sanOf(fens[i],best[i])))}</b> (зелёная стрелка).</p>${why.map(w=>`<p>${w}</p>`).join('')}
   <div class="row"><button class="btn sm pri" id="vb">▶ Как надо было</button>${pvs[i+1]&&pvs[i+1].length?'<button class="btn sm" id="vp">▶ Что было после хода</button>':''}</div>`}
  else if(c2.k==='g'&&c2.sym==='★')h+='<p>Это ход, который выбрал бы сам Stockfish.</p>';
  x.innerHTML=h;
  const vb=$('#vb');if(vb)vb.onclick=()=>startVar('best',i,pvs[i]);const vp=$('#vp');if(vp)vp.onclick=()=>startVar('played',i,[rec.moves[i]].concat(pvs[i+1]))};
 const startVar=(kind,base,moves)=>{moves=(moves||[]).slice(0,10);V={kind,base,moves,step:0};const x=$('#aex');const c=new Chess(fens[base]);let num=+fens[base].split(' ')[5];let parts=[];moves.forEach((u,k)=>{const t=c.turn();const m=c.move(parseUci(u));if(!m)return;parts.push(`${t==='w'?`<span class="n">${num}.</span>`:k===0?`<span class="n">${num}…</span>`:''}<span data-k="${k}">${esc(ru(m.san))}</span>`);if(t==='b')num++});
  x.innerHTML=`<div class="exh"><b>${kind==='best'?'Лучшая линия':'Что было бы после твоего хода'}</b></div><p class="small mute">${kind==='best'?'Так развивалась бы партия при лучшей игре обеих сторон.':'Так соперник наказал бы этот ход.'}</p><div class="vline" id="vline">${parts.join(' ')}</div><div class="row"><button class="btn sm" id="vprev">◀</button><button class="btn sm pri" id="vnext">▶</button><button class="btn sm" id="vauto">Проиграть</button><button class="btn sm" id="vexit">К партии</button></div>`;
  $$('#vline span[data-k]').forEach(s=>s.onclick=()=>{V.step=+s.dataset.k+1;showPos()});
  $('#vprev').onclick=()=>{if(V.step>0){V.step--;showPos()}};$('#vnext').onclick=()=>{if(V.step<V.moves.length){V.step++;snd('move');showPos()}};
  $('#vauto').onclick=async()=>{const me=V;V.step=0;showPos();while(V===me&&V.step<V.moves.length&&alive){await sleep(800);if(V!==me)return;V.step++;snd('move');showPos()}};
  $('#vexit').onclick=()=>{V=null;showPos()};showPos()};
 const go=i=>{V=null;cur=Math.max(0,Math.min(fens.length-1,i));showPos()};
 $('#a0').onclick=()=>go(0);$('#ap').onclick=()=>V?(V.step>0&&(V.step--,showPos())):go(cur-1);$('#an').onclick=()=>V?(V.step<V.moves.length&&(V.step++,showPos())):go(cur+1);$('#a9').onclick=()=>go(fens.length-1);
 const kd=e=>{if(e.target.closest('input'))return;if(e.key==='ArrowLeft')$('#ap').click();if(e.key==='ArrowRight')$('#an').click()};addEventListener('keydown',kd);const oc=cleanup;cleanup=()=>{oc();removeEventListener('keydown',kd)};
 const list=()=>{let s='';for(let i=0;i<sans.length;i+=2){s+=`<span class="n">${i/2+1}.</span>`;for(const j of [i,i+1]){if(j>=sans.length){s+='<span></span>';continue}const c=cls[j];s+=`<span data-i="${j}" class="${mine(j)?'me':''}">${esc(ru(sans[j]))}${c&&c.sym?` <span class="tag t-${c.k}">${c.sym}</span>`:''}</span>`}}$('#amv').innerHTML=s;$$('#amv [data-i]').forEach(e=>e.onclick=()=>go(+e.dataset.i+1))};
 list();showPos();
 if(!(await E.ready)){$('#ast').innerHTML='<p class="mute">Stockfish недоступен на этом устройстве — разбор невозможен.</p>';return}
 for(let i=0;i<fens.length;i++){if(!alive)return;const c=new Chess(fens[i]);let cp;if(c.in_checkmate())cp=c.turn()==='w'?-10000:10000;else if(c.game_over())cp=0;else{const r=await E.search(fens[i],{movetime:E.T.ana});const s=r&&r.lines[0]?scoreOf(r.lines[0]):0;cp=c.turn()==='w'?s:-s;best[i]=r&&r.best;pvs[i]=r&&r.lines[0]?r.lines[0].pv:[]}ev[i]=cp;const pg=$('#apg');if(pg)pg.style.width=((i+1)/fens.length*100)+'%'}
 if(!alive)return;const acc={w:[],b:[]};const cnt={b:0,m:0,i:0,best:0};
 for(let i=0;i<sans.length;i++){const side=i%2===0?'w':'b';const sg=side==='w'?1:-1;const loss=Math.max(0,winP(ev[i]*sg)-winP(ev[i+1]*sg));acc[side].push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*loss)-3.1669)));
  let c;if(rec.moves[i]===best[i])c={k:'g',label:'лучший ход',sym:'★'};else if(loss>=30)c={k:'b',label:'зевок',sym:'??'};else if(loss>=18)c={k:'m',label:'ошибка',sym:'?'};else if(loss>=9)c={k:'i',label:'неточность',sym:'?!'};else c={k:'g',label:'хороший ход',sym:''};c.loss=loss;cls[i]=c;
  if(side===rec.color){if(c.k==='b')cnt.b++;if(c.k==='m')cnt.m++;if(c.k==='i')cnt.i++;if(c.sym==='★')cnt.best++}}
 const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;const me=avg(acc[rec.color]),bt=avg(acc[rec.color==='w'?'b':'w']);
 if(me>=90&&sans.length>=30&&!S.badges.Ac){S.badges.Ac=today();save();checkBadges()}
 $('#ast').innerHTML=`<div class="stats"><div><b>${me}%</b><span>точность</span></div><div><b class="t-b">${cnt.b}</b><span>зевков</span></div><div><b class="t-m">${cnt.m}</b><span>ошибок</span></div><div><b class="t-g">${cnt.best}</b><span>лучших</span></div></div><p class="small mute" style="margin:0 0 8px">Точность соперника: ${bt}%${op?' · дебют: '+esc(op):''}</p>`;
 const keys=cls.map((c,i)=>({c,i})).filter(x=>mine(x.i)&&(x.c.k==='b'||x.c.k==='m')).sort((a,b)=>b.c.loss-a.c.loss).slice(0,3).sort((a,b)=>a.i-b.i);
 $('#key').innerHTML=keys.length?`<h3 class="kh">Ключевые моменты</h3><div class="keys">${keys.map(x=>`<button data-k="${x.i}"><span class="tag t-${x.c.k}">${x.c.sym}</span><b>${Math.floor(x.i/2)+1}${x.i%2?'…':'.'} ${esc(ru(sans[x.i]))}</b><span class="mute">лучше ${esc(ru(sanOf(fens[x.i],best[x.i])))}</span></button>`).join('')}</div>`:(sans.length<12?'<p class="fb info">Партия слишком короткая для выводов — сыграй подлиннее.</p>':'<p class="fb ok">Ни одного зевка и ошибки — отличная партия!</p>');
 $$('#key [data-k]').forEach(b=>b.onclick=()=>go(+b.dataset.k+1));
 const gr=$('#gr');gr.hidden=false;const svg=$('svg',gr);const draw=()=>{const W=gr.clientWidth,H=gr.clientHeight;if(!W)return;const n=ev.length-1||1;const pts=ev.map((c,i)=>[i/n*W,H-winP(c)/100*H]);svg.innerHTML=`<path d="M0,${H} ${pts.map(p=>'L'+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')} L${W},${H}Z" fill="#f2f0e8"/><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#7a7a7a" stroke-dasharray="3 4"/>`+cls.map((c,i)=>c.k==='b'||c.k==='m'?`<circle cx="${pts[i+1][0]}" cy="${pts[i+1][1]}" r="4.5" fill="${c.k==='b'?'#e2483a':'#e88a1a'}" stroke="#222"/>`:'').join('')};
 const ro=new ResizeObserver(draw);ro.observe(gr);const oc2=cleanup;cleanup=()=>{oc2();ro.disconnect()};
 gr.onclick=e=>{const r=gr.getBoundingClientRect();go(Math.round((e.clientX-r.left)/r.width*(ev.length-1)))};
 list();if(keys.length)go(keys[0].i+1);else showPos()}

/* ================= online ================= */
const NET={state:'wait',room:null,peers:[],me:null,game:null,inv:null,seen:new Set()};
const myCard=()=>({app:'cl',v:1,nick:S.nick.slice(0,24),elo:S.elo,pe:S.pElo,ps:Object.keys(S.solved).length,ls:Object.keys(S.lessons).length,bt:beatSyms().join(','),bd:earned().join(',')});
function cleanCard(p){p=p||{};return{nick:String(p.nick||'Игрок').slice(0,24),elo:clampN(p.elo,0,4000),pe:clampN(p.pe,0,4000),ps:clampN(p.ps,0,10000),ls:clampN(p.ls,0,500),bt:String(p.bt||'').split(',').filter(x=>botById(x)),bd:String(p.bd||'').split(',').filter(x=>BADGES.some(b=>b.id===x))}}
function cardHtml(c,extra=''){const t=titleOf(c.elo).t[1];return `<div class="ocard"><div class="oh"><span class="av lg">${esc(c.nick[0]||'?')}</span><div><b>${esc(c.nick)}</b><small>${c.elo} Эло · ${esc(t)}</small></div>${extra}</div><div class="ost"><span><b>${c.ps}</b> задач</span><span><b>${c.ls}</b> уроков</span><span><b>${c.pe}</b> в задачах</span></div>${c.bt.length?`<div class="otiles">${c.bt.map(id=>tile(botById(id),'mini')).join('')}</div>`:''}${c.bd.length?`<div class="hexrow sm">${c.bd.map(id=>badgeHex(BADGES.find(b=>b.id===id),true)).join('')}</div>`:''}</div>`}
async function netInit(){try{if(STANDALONE){if(window.Peer){NET.state='peer';NET.room={join:(n,role)=>peerJoin(n,role)}}else NET.state='none';onNet();return}if(!window.claude||!window.claude.use){NET.state='none';return}const r=await window.claude.use('room');if(!r){NET.state='none';onNet();return}NET.room=r;NET.state='on';
  r.onPeers(ch=>{NET.peers=ch.peers;const me=ch.peers.find(p=>p.sameTab);if(me)NET.me=me.peer;handleInvites();onNet()},()=>{NET.state='none';NET.room=null;onNet()});lobbyPresence()}catch(e){NET.state='none';onNet()}}
function lobbyPresence(extra){if(!NET.room||!NET.room.presence)return;NET.room.presence({...myCard(),st:NET.game?'game':'idle',...(extra||{})}).catch(()=>{})}
let onNetHook=null;const onNet=()=>{onNetHook&&onNetHook()};
function handleInvites(){const now=Date.now();for(const p of NET.peers){if(p.isMe)continue;const pr=p.presence||{};
  if(pr.inv&&pr.inv.to===NET.me&&now-clampN(pr.inv.t,0,now)<90000&&typeof pr.inv.code==='string'&&/^[a-z0-9]{4,8}$/.test(pr.inv.code)&&!NET.seen.has(pr.inv.code)&&!NET.game){NET.seen.add(pr.inv.code);const c=cleanCard(pr);const tc=clampN(pr.inv.tc,0,30);snd('notify');
   modal(`<h2>Вызов на партию</h2>${cardHtml(c)}<p>${tc?tc+' минут на партию':'Без часов'}</p><div class="row"><button class="btn pri" id="ia">Принять</button><button class="btn" id="id">Отклонить</button></div>`,(m,close)=>{$('#ia',m).onclick=()=>{close();lobbyPresence({ans:{to:p.peer,code:pr.inv.code,ok:true,t:Date.now()}});joinLive(pr.inv.code,{role:'guest'})};$('#id',m).onclick=()=>{close();lobbyPresence({ans:{to:p.peer,code:pr.inv.code,ok:false,t:Date.now()}})}},{sticky:true})}
  if(NET.inv&&pr.ans&&pr.ans.to===NET.me&&pr.ans.code===NET.inv.code){const inv=NET.inv;NET.inv=null;lobbyPresence({inv:null});$('#modal').innerHTML='';if(pr.ans.ok)joinLive(inv.code,{role:'host',col:inv.col,tc:inv.tc});else toast(cleanCard(pr).nick+' отклонил вызов')}}}
function viewOnline(code){const v=$('#view');onNetHook=null;
 v.innerHTML=`<header class="ph"><h1>Игра с другом</h1><p class="lead2">Сыграй с другом и посмотри его достижения. Выбери способ:</p></header>
 <div class="omodes">
  <section class="panel om"><div class="omh"><span class="qi"><svg viewBox="0 0 24 24"><use href="#i-online"/></svg></span><div><h2>Живая игра</h2><p class="small mute">${STANDALONE?'В реальном времени по коду или ссылке — без регистрации':'В реальном времени, с часами и карточкой соперника'}</p></div></div><div id="live"></div></section>
  <section class="panel om"><div class="omh"><span class="qi"><svg viewBox="0 0 24 24"><use href="#i-link"/></svg></span><div><h2>По ссылке</h2><p class="small mute">Работает у всех: сделал ход — отправил ссылку в мессенджер</p></div></div>
   <div class="row"><div class="seg" id="lc"><button data-c="w" class="on">Белые</button><button data-c="b">Чёрные</button></div><button class="btn pri" id="lnew">Новая партия</button></div><div id="lgames"></div></section>
  <section class="panel om"><div class="omh"><span class="qi"><svg viewBox="0 0 24 24"><use href="#i-two"/></svg></span><div><h2>Вдвоём за одним устройством</h2><p class="small mute">Передавайте телефон друг другу</p></div></div>
   <label class="row small"><input type="checkbox" id="lflip" checked> Переворачивать доску после хода</label><button class="btn pri" id="local">Начать</button></section>
 </div>`;
 let lcol='w';$$('#lc button',v).forEach(b=>b.onclick=()=>{lcol=b.dataset.c;$$('#lc button',v).forEach(x=>x.classList.toggle('on',x===b))});
 $('#lnew').onclick=()=>startLinkGame(lcol);$('#local').onclick=()=>startLocal($('#lflip').checked);
 const lg=Object.values(S.links).sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,6);$('#lgames').innerHTML=lg.length?`<h3 class="kh">Мои партии по ссылке</h3><div class="glist">${lg.map(g=>`<div class="grow"><span class="av">${esc((g.opp||'?')[0])}</span><div class="gi"><b>${esc(g.opp||'Соперник')}</b><small>${Math.ceil(g.n/2)} ход. · ${g.done?'окончена':g.myTurn?'твой ход':'ждём соперника'}</small></div><button class="btn sm" data-h="${esc(g.h)}">Открыть</button></div>`).join('')}</div>`:'';
 $$('[data-h]',v).forEach(b=>b.onclick=()=>{location.hash=b.dataset.h});
 const live=()=>{const L=$('#live');if(!L)return;
  if(NET.state==='wait'){L.innerHTML='<p class="mute">Подключаюсь…</p>';return}
  if(NET.state==='peer'){L.innerHTML=`<p class="small mute" style="margin:0">Создай игру и отправь другу ссылку или код — ему не нужна регистрация.</p><div class="row"><div class="seg" id="tcs">${[[0,'Без часов'],[3,'3 мин'],[5,'5 мин'],[10,'10 мин']].map(([t,n])=>`<button data-t="${t}" class="${t===10?'on':''}">${n}</button>`).join('')}</div></div>
   <div class="row"><button class="btn pri" id="mk">Создать игру</button><input id="jc" placeholder="Код друга" maxlength="8" autocomplete="off"><button class="btn" id="jb">Войти</button></div>`;
   let tc=10;$$('#tcs button',L).forEach(b=>b.onclick=()=>{tc=+b.dataset.t;$$('#tcs button',L).forEach(x=>x.classList.toggle('on',x===b))});
   $('#mk').onclick=()=>{const c=rid(6);joinLive(c,{role:'host',col:pick(['w','b']),tc})};
   $('#jb').onclick=()=>{const c=$('#jc').value.trim().toLowerCase();if(/^[a-z0-9]{4,8}$/.test(c))joinLive(c,{role:'guest'});else toast('Код — это 6 латинских букв и цифр')};return}
  if(NET.state!=='on'){L.innerHTML=`<p class="fb info">Живая игра доступна людям, которых владелец пригласил в приложение по почте (кнопка «Поделиться»). У тебя её сейчас нет — играй по ссылке, это работает у всех.</p>`;return}
  const others=NET.peers.filter(p=>!p.isMe&&p.kind==='viewer'&&p.presence&&p.presence.app==='cl');
  L.innerHTML=`<div class="row"><div class="seg" id="tcs">${[[0,'Без часов'],[3,'3 мин'],[5,'5 мин'],[10,'10 мин']].map(([t,n])=>`<button data-t="${t}" class="${t===10?'on':''}">${n}</button>`).join('')}</div></div>
   <div class="row"><button class="btn pri" id="mk">Создать игру по коду</button><input id="jc" placeholder="Код друга" maxlength="8" autocomplete="off"><button class="btn" id="jb">Войти</button></div>
   <h3 class="kh">Сейчас онлайн: ${others.length}</h3>${others.length?`<div class="lobby">${others.map(p=>{const c=cleanCard(p.presence);return cardHtml(c,p.presence.st==='game'?'<span class="tag2">в игре</span>':`<button class="btn sm pri" data-inv="${esc(p.peer)}">Вызвать</button>`)}).join('')}</div>`:'<p class="mute small">Пока никого. Отправь другу код игры или пригласи его в приложение.</p>'}`;
  let tc=10;$$('#tcs button',L).forEach(b=>b.onclick=()=>{tc=+b.dataset.t;$$('#tcs button',L).forEach(x=>x.classList.toggle('on',x===b))});
  $('#mk').onclick=()=>{const c=rid(6);joinLive(c,{role:'host',col:pick(['w','b']),tc})};
  $('#jb').onclick=()=>{const c=$('#jc').value.trim().toLowerCase();if(/^[a-z0-9]{4,8}$/.test(c))joinLive(c,{role:'guest'});else toast('Код — это 6 латинских букв и цифр')};
  $$('[data-inv]',L).forEach(b=>b.onclick=()=>{const c=rid(6);const col=pick(['w','b']);NET.inv={code:c,col,tc,to:b.dataset.inv};lobbyPresence({inv:{to:b.dataset.inv,code:c,tc,t:Date.now()}});modal('<h2>Вызов отправлен</h2><p class="mute">Ждём ответа соперника…</p><button class="btn" id="ic">Отменить</button>',(m,close)=>{$('#ic',m).onclick=()=>{NET.inv=null;lobbyPresence({inv:null});close()}},{sticky:true})})};
 onNetHook=live;live();
 if(code&&/^[a-z0-9]{4,8}$/.test(code)){const tryJoin=()=>{if(NET.state==='on'||NET.state==='peer')joinLive(code,{role:'guest'});else if(NET.state==='wait')setTimeout(tryJoin,500);else toast('Живая игра недоступна в этом просмотре')};tryJoin()}
 cleanup=()=>{onNetHook=null}}

async function joinLive(code,opt){if(!NET.room)return;if(cleanup){cleanup();cleanup=null}let gr;try{gr=await NET.room.join('g-'+code,opt.role)}catch(e){if(STANDALONE&&!(e&&e.message==='busy')&&!opt._r){opt._r=1;return joinLive(code,opt)}toast(e&&e.message==='busy'?'Такой код уже занят — создай новую игру':'Не удалось подключиться к игре. Проверь интернет и код.');if(STANDALONE)viewOnline();return}
 const v=$('#view');const L={code,gr,role:opt.role,hostCol:opt.col||null,tc:opt.tc??null,g:1,color:null,ch:new Chess(),over:false,opp:null,oppPeer:null,clk:null,turnStart:0,alive:true,left:0,drawSeen:0,last:null,started:false};NET.game=L;lobbyPresence();
 const pres=extra=>gr.presence({...myCard(),role:L.role,g:L.g,...(L.role==='host'?{hc:L.hostCol,tc:L.tc}:{}),...(extra||{})}).catch(()=>{});
 v.innerHTML=gameShell(`<span class="av" id="oav">?</span><div><b id="onm">Ждём соперника…</b><small id="oel"></small></div><div class="clock" id="cto">—</div>`,`<span class="av">${esc(S.nick[0])}</span><div><b>${esc(S.nick)}</b><small>${S.elo} Эло</small></div><div class="clock" id="cbo">—</div>`,
  `<div class="gh"><h3>Живая игра</h3><span class="tag2">код ${esc(code)}</span></div><div id="wait"><p>Отправь другу код <b class="code">${esc(code)}</b> или ссылку:</p><div class="copyrow"><input readonly id="lurl" value="${esc(SITE_URL+'#g-'+code)}"><button class="btn sm" id="cpy">Копировать</button></div><p class="small mute">${STANDALONE?'Как только друг откроет ссылку, партия начнётся.':'Друг должен быть приглашён в приложение — живая игра работает только у приглашённых.'}</p></div>
  <div id="ocard"></div><div class="coach" id="ost" hidden></div><div class="moves" id="mv"></div><div class="row ctrls"><button class="btn" id="draw">Ничья?</button><button class="btn" id="flip" aria-label="Перевернуть доску">⇅</button><button class="btn red" id="resign">Сдаться</button></div>`);
 $('#evb').hidden=true;$('#cpy').onclick=()=>copyText($('#lurl').value);
 const B=new Board($('#gb'),{});const unRv=attachReview(B,()=>L.ch);
 const say=(h,bad)=>{const e=$('#ost');if(e){e.hidden=!h;e.innerHTML=h||'';e.classList.toggle('bad',!!bad)}};
 const colorFor=g=>{const hc=L.role==='host'?L.hostCol:(L.oppHc||'w');const base=L.role==='host'?hc:(hc==='w'?'b':'w');return g%2===1?base:(base==='w'?'b':'w')};
 const fmt=ms=>{if(ms==null)return'—';ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 const myLeft=()=>L.clk?(L.clk[L.color]-(L.ch.turn()===L.color&&!L.over&&L.ch.history().length>=2?performance.now()-L.turnStart:0)):null;
 const oppC=()=>L.color==='w'?'b':'w';
 const oppLeft=()=>L.clk?(L.clk[oppC()]-(L.ch.turn()!==L.color&&!L.over&&L.ch.history().length>=1?performance.now()-L.turnStart:0)):null;
 const render=(last,an)=>{showCh(B,L.ch,last,an);const m=$('#mv');if(m){m.innerHTML=moveListHtml(L.ch);m.scrollTop=m.scrollHeight}};
 const startRound=()=>{L.ch=new Chess();L.over=false;L.color=colorFor(L.g);L.started=true;L.last=null;L.drawSeen=0;const tc=L.role==='host'?L.tc:L.oppTc;L.clk=tc?{w:tc*60000,b:tc*60000}:null;L.turnStart=performance.now();bindB();B.flip(L.color);render(null);say('');$('#wait').hidden=true;snd('start');pres({mv:'',res:null,dr:null,rm:null,clk:L.clk});toast(L.color==='w'?'Ты играешь белыми — твой ход':'Ты играешь чёрными')};
 const finish=(res,why,send)=>{if(L.over)return;L.over=true;snd(res===1?'win':res===0?'lose':'draw');if(send)pres({res:{g:L.g,r:res===1?(L.color==='w'?'1-0':'0-1'):res===0?(L.color==='w'?'0-1':'1-0'):'d',c:send}});
  const oc=L.opp||cleanCard({});const rec={kind:'live',opp:{name:oc.nick,elo:oc.elo},color:L.color,res,rated:false,moves:L.ch.history({verbose:true}).map(uciOf),date:today()};recordGame(rec);S.friends[oc.nick]={...oc,last:today(),w:((S.friends[oc.nick]||{}).w||0)+(res===1?1:0),l:((S.friends[oc.nick]||{}).l||0)+(res===0?1:0),d:((S.friends[oc.nick]||{}).d||0)+(res===.5?1:0)};save();
  say(`<b>${res===1?'Победа!':res===0?'Поражение':'Ничья'}</b> ${esc(why)}<div class="row" style="margin-top:10px"><button class="btn pri sm" id="rem">Реванш</button><button class="btn sm" id="ana">Разбор</button></div>`);
  $('#rem').onclick=()=>{L.myRm=L.g;pres({rm:L.g});$('#rem').disabled=true;$('#rem').textContent='Ждём соперника…';tryRm()};$('#ana').onclick=()=>openAnalysis(rec)};
 const tryRm=()=>{if(L.over&&L.myRm===L.g&&L.oppPr&&L.oppPr.rm===L.g){L.g++;L.myRm=0;startRound();return true}return false};
 const checkEnd=()=>{const c=L.ch;if(!c.game_over())return false;if(c.in_checkmate())finish(c.turn()===L.color?0:1,c.turn()===L.color?'Тебе поставили мат.':'Ты поставил мат!',false);else finish(.5,c.in_stalemate()?'Пат.':'Ничья по правилам.',false);return true};
 const bindB=()=>chessBoardBind(B,L.ch,()=>L.color,(f,t,pr)=>{if(L.over||!L.started||L.ch.turn()!==L.color)return false;const m=L.ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;sndMove(m,L.ch);
   if(L.clk&&L.ch.history().length>2)L.clk[L.color]=Math.max(0,L.clk[L.color]-(performance.now()-L.turnStart));L.turnStart=performance.now();
   L.last=[f,t];render(L.last,true);pres({mv:L.ch.history({verbose:true}).map(uciOf).join(' '),clk:L.clk});checkEnd();return true},()=>!L.over&&L.started);
 const onPeers=ch=>{if(!L.alive)return;const opp=ch.peers.find(p=>!p.isMe&&p.presence&&p.presence.app==='cl'&&(p.presence.role==='host'||p.presence.role==='guest')&&p.presence.role!==L.role);
  if(!opp){if(L.oppPeer&&!L.over){if(!L.left)L.left=Date.now();say('Соперник отключился. Подождём немного…<div class="row" style="margin-top:8px"><button class="btn sm" id="claim">Засчитать победу</button></div>',true);const cl=$('#claim');if(cl)cl.onclick=()=>{if(Date.now()-L.left<30000){toast('Подожди 30 секунд — вдруг вернётся');return}finish(1,'Соперник ушёл.','gone')}}return}
  L.left=0;const pr=opp.presence;L.oppPeer=opp.peer;L.opp=cleanCard(pr);$('#onm').textContent=L.opp.nick;$('#oel').textContent=L.opp.elo+' Эло';$('#oav').textContent=L.opp.nick[0]||'?';$('#ocard').innerHTML=cardHtml(L.opp);
  if(L.role==='guest'&&(pr.hc==='w'||pr.hc==='b')){L.oppHc=pr.hc;L.oppTc=clampN(pr.tc,0,30)}
  if(!L.started&&(L.role==='host'||L.oppHc)){startRound();return}
  const og=clampN(pr.g,0,1e6);
  L.oppPr=pr;if(tryRm())return;
  if(og>L.g&&L.over){L.g=og;startRound();return}
  if(og!==L.g)return;
  const omv=String(pr.mv||'').split(' ').filter(x=>UCI_RE.test(x));const mine=L.ch.history({verbose:true}).map(uciOf);
  if(omv.length>mine.length&&mine.every((u,i)=>u===omv[i])){for(let k=mine.length;k<omv.length;k++){if(L.ch.turn()===L.color)break;const m=L.ch.move(parseUci(omv[k]));if(!m)break;sndMove(m,L.ch);L.last=[m.from,m.to]}
   if(pr.clk&&L.clk){L.clk[oppC()]=clampN(pr.clk[oppC()],0,3600000)}L.turnStart=performance.now();render(L.last,true);checkEnd()}
  if(pr.res&&pr.res.g===L.g&&!L.over){const r=pr.res.r;const res=r==='d'?.5:(r==='1-0')===(L.color==='w')?1:0;finish(res,({resign:'Соперник сдался.',time:'У соперника вышло время.',oppt:'Время вышло.',gone:'Соперник засчитал победу: ты был отключён.',draw:'Ничья по согласию.'})[pr.res.c]||'Партия окончена.',false)}
  if(pr.dr===L.g*1000+L.ch.history().length&&!L.over&&L.drawSeen!==pr.dr){L.drawSeen=pr.dr;snd('notify');say('Соперник предлагает ничью.<div class="row" style="margin-top:8px"><button class="btn sm pri" id="da">Принять</button><button class="btn sm" id="dd">Отклонить</button></div>');$('#da').onclick=()=>finish(.5,'Ничья по согласию.','draw');$('#dd').onclick=()=>say('')}};
 const un=gr.onPeers(onPeers,()=>toast('Связь с игрой потеряна'));
 const origPres=pres;
 $('#draw').onclick=()=>{if(!L.over&&L.started){pres({dr:L.g*1000+L.ch.history().length});toast('Предложение ничьей отправлено')}};
 $('#flip').onclick=()=>B.flip();
 $('#resign').onclick=()=>{if(!L.over&&L.started)confirmBox('Сдаться?',()=>finish(0,'Ты сдался.','resign'),'Сдаться')};
 const remWatch=setInterval(()=>{if(!L.alive)return;
  if(L.clk&&L.started){const a=myLeft(),b=oppLeft();const ce=$('#cbo'),co=$('#cto');if(ce){ce.textContent=fmt(a);ce.classList.toggle('run',L.ch.turn()===L.color&&!L.over);ce.classList.toggle('low',a<20000)}if(co){co.textContent=fmt(b);co.classList.toggle('run',L.ch.turn()!==L.color&&!L.over)}
   if(!L.over&&a<=0&&L.ch.turn()===L.color)finish(0,'Время вышло.','time');if(!L.over&&b<-5000&&L.ch.turn()!==L.color)finish(1,'У соперника вышло время.','oppt')}},200);
 pres({mv:''});render(null);B.flip(opt.col||'w');
 cleanup=()=>{L.alive=false;unRv();clearInterval(remWatch);try{un()}catch(e){}gr.leave().catch(()=>{});NET.game=null;lobbyPresence()}}

function peerJoin(name,role){return new Promise((resolve,reject)=>{const id='chelearns-'+name;let my={},opp=null,conn=null,ls=[],alive=true,done=false,peer;
 const base={by:null,kind:'viewer',guest:false};
 const emit=()=>{const ps=[{...base,peer:'me',isMe:true,sameTab:true,presence:{...my},updatedAt:Date.now()}];if(opp)ps.push({...base,peer:'opp',isMe:false,sameTab:false,presence:opp,updatedAt:Date.now()});setTimeout(()=>ls.slice().forEach(f=>f({peers:ps,joined:[],left:[],updated:[]})),0)};
 const send=()=>{if(conn&&conn.open)try{conn.send({t:'p',p:my})}catch(e){}};
 const wire=c=>{conn=c;c.on('open',send);c.on('data',d=>{if(d&&d.t==='p'&&d.p&&typeof d.p==='object'){opp=d.p;emit()}});c.on('close',()=>{if(conn===c){opp=null;conn=null;emit();if(role!=='host'&&alive)setTimeout(connect,2500)}});c.on('error',()=>{})};
 const connect=()=>{if(!alive||!peer||peer.destroyed)return;wire(peer.connect(id,{reliable:true,serialization:'json'}))};
 const api={name,presence:async patch=>{for(const k in patch){if(patch[k]===null)delete my[k];else my[k]=patch[k]}send();emit()},onPeers:f=>{ls.push(f);emit();return()=>{ls=ls.filter(x=>x!==f)}},peers:()=>[],connected:()=>!!(conn&&conn.open),leave:async()=>{alive=false;try{conn&&conn.close()}catch(e){}try{peer.destroy()}catch(e){}}};
 const ok=()=>{if(!done){done=true;resolve(api)}},fail=e=>{if(!done){done=true;alive=false;try{peer.destroy()}catch(_){}reject(e)}};
 const cfg=window.CHELEARNS_PEER||{};
 if(role==='host'){peer=new Peer(id,cfg);peer.on('open',ok);peer.on('connection',c=>{if(conn&&conn.open)try{conn.close()}catch(e){}wire(c)});peer.on('error',e=>{if(e.type==='unavailable-id')fail(new Error('busy'));else if(!done)fail(e);else if(e.type==='network'||e.type==='server-error')toast('Проблема со связью — переподключаюсь…')})}
 else{peer=new Peer(cfg);peer.on('open',()=>{ok();connect()});peer.on('error',e=>{if(e.type==='peer-unavailable'){if(alive)setTimeout(connect,2500)}else if(!done)fail(e);else if(e.type==='network')toast('Проблема со связью')})}
 peer.on('disconnected',()=>{if(alive)try{peer.reconnect()}catch(e){}});
 setTimeout(()=>fail(new Error('timeout')),20000)})}

/* ---- link (correspondence) games ---- */
function linkHash(L){const parts=['c','1',L.id,L.ch.turn()==='w'?'b':'w',latin(S.nick),S.elo,Object.keys(S.solved).length,...L.ch.history({verbose:true}).map(uciOf)];if(L.resigned)parts.push('r'+L.resigned);return parts.join('-')}
function startLinkGame(col){const L={id:rid(6),ch:new Chess(),mine:col};S.links[L.id]={id:L.id,h:'c-1-'+L.id+'-'+col+'-x-0-0',opp:'',n:0,myTurn:col==='w',t:Date.now(),col};save();openLinkGame('c-1-'+L.id+'-'+(col==='w'?'b':'w')+'-x-0-0',col)}
function openLinkGame(h,forceCol){if(cleanup){cleanup();cleanup=null}const parts=h.split('-');if(parts[0]!=='c'||parts[1]!=='1'||!/^[a-z0-9]{6}$/.test(parts[2]||'')){toast('Ссылка повреждена');return viewOnline()}
 const id=parts[2],sender=parts[3]==='b'?'b':'w',snick=(parts[4]||'').replace(/[^a-z0-9]/g,'').slice(0,16),selo=clampN(parts[5],0,4000),ssol=clampN(parts[6],0,10000);
 const ch=new Chess();let resigned=null;for(const u of parts.slice(7)){if(/^r[wb]$/.test(u)){resigned=u[1];break}if(!UCI_RE.test(u))break;if(!ch.move(parseUci(u)))break}
 const known=S.links[id];const myCol=forceCol||(known&&known.col)||ch.turn();
 const L={id,ch,mine:myCol,resigned,moved:false};S.links[id]={...(known||{}),id,h,col:myCol,opp:snick&&snick!=='x'?snick:(known&&known.opp)||'',n:ch.history().length,myTurn:ch.turn()===myCol,t:Date.now(),done:!!resigned||ch.game_over()};save();
 const v=$('#view');const oppName=S.links[id].opp||'Друг';
 v.innerHTML=gameShell(`<span class="av">${esc(oppName[0])}</span><div><b>${esc(oppName)}</b><small>${selo&&snick!=='x'?`${selo} Эло · ${ssol} задач`:'соперник по ссылке'}</small></div><div class="caps" id="capt"></div>`,`<span class="av">${esc(S.nick[0])}</span><div><b>${esc(S.nick)}</b><small>${S.elo} Эло</small></div><div class="caps" id="capb"></div>`,
  `<div class="gh"><h3>Партия по ссылке</h3><span class="tag2">${myCol==='w'?'ты белыми':'ты чёрными'}</span></div><div class="coach" id="lst"></div><div class="moves" id="mv"></div><div class="row ctrls"><button class="btn" id="flip" aria-label="Перевернуть доску">⇅</button><button class="btn red" id="resign">Сдаться</button></div>`);
 $('#evb').hidden=true;const B=new Board($('#gb'),{});B.flip(myCol);cleanup=attachReview(B,()=>L.ch);
 const render=(last,an)=>{showCh(B,L.ch,last,an);const m=$('#mv');m.innerHTML=moveListHtml(L.ch);m.scrollTop=m.scrollHeight;$('#capb').innerHTML=capHtml(L.ch,myCol);$('#capt').innerHTML=capHtml(L.ch,myCol==='w'?'b':'w')};
 const shareBox=title=>{const url=SITE_URL+'#'+linkHash(L);S.links[id].h=linkHash(L);S.links[id].myTurn=false;S.links[id].n=L.ch.history().length;save();return `<b>${title}</b><p class="small">Отправь эту ссылку другу (Telegram, WhatsApp):</p><div class="copyrow"><input readonly value="${esc(url)}" id="lu"><button class="btn sm pri" id="lcp">Копировать</button></div>`};
 const bindShare=()=>{const b=$('#lcp');if(b)b.onclick=()=>copyText($('#lu').value)};
 const st=$('#lst');
 const endText=()=>{const c=L.ch;if(L.resigned)return (L.resigned===myCol?'Ты сдался.':'Соперник сдался — победа!');if(c.in_checkmate())return c.turn()===myCol?'Тебе поставили мат.':'Мат! Ты победил.';if(c.game_over())return'Ничья.';return''};
 const record=()=>{if(S.links[id].rec)return;const c=L.ch;let res=.5;if(L.resigned)res=L.resigned===myCol?0:1;else if(c.in_checkmate())res=c.turn()===myCol?0:1;S.links[id].rec=1;S.links[id].done=true;recordGame({kind:'link',opp:{name:oppName,elo:selo||undefined},color:myCol,res,rated:false,moves:c.history({verbose:true}).map(uciOf),date:today()})};
 const state=()=>{const e=endText();if(e){st.innerHTML=`<b>${esc(e)}</b>${L.moved?shareBox('Отправь финальную ссылку другу'):''}<div class="row" style="margin-top:8px"><button class="btn sm" id="lana">Разбор</button></div>`;bindShare();record();$('#lana').onclick=()=>openAnalysis(S.games[S.games.length-1]);return}
  if(L.ch.turn()===myCol&&!L.moved)st.innerHTML='<b>Твой ход.</b> Сделай ход — и появится ссылка для друга.';else{st.innerHTML=shareBox(L.moved?'Ход сделан!':'Ждём ход соперника');bindShare()}};
 chessBoardBind(B,L.ch,myCol,(f,t,pr)=>{if(L.moved||L.resigned||L.ch.turn()!==myCol)return false;const m=L.ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;sndMove(m,L.ch);L.moved=true;render([f,t],true);state();return true},()=>!L.moved&&!L.resigned);
 $('#flip').onclick=()=>B.flip();
 $('#resign').onclick=()=>{if(endText())return;confirmBox('Сдаться в этой партии?',()=>{L.resigned=myCol;L.moved=true;state()},'Сдаться')};
 const hv=L.ch.history({verbose:true});const last=hv.length?[hv[hv.length-1].from,hv[hv.length-1].to]:null;render(last);state();if(L.ch.turn()===myCol&&hv.length)snd('notify')}

/* ---- local game ---- */
function startLocal(autoFlip){if(cleanup){cleanup();cleanup=null}const ch=new Chess();const v=$('#view');let over=false;
 v.innerHTML=gameShell(`<span class="av">Ч</span><div><b>Чёрные</b><small>игрок 2</small></div><div class="caps" id="capt"></div>`,`<span class="av">Б</span><div><b>Белые</b><small>игрок 1</small></div><div class="caps" id="capb"></div>`,`<div class="gh"><h3>Вдвоём</h3></div><div class="coach" id="lst">Ход белых.</div><div class="moves" id="mv"></div><div class="row ctrls"><button class="btn" id="undo">↩ Назад</button><button class="btn" id="flip" aria-label="Перевернуть доску">⇅</button><button class="btn" id="new">Заново</button></div>`);
 $('#evb').hidden=true;const B=new Board($('#gb'),{});cleanup=attachReview(B,()=>ch);
 const render=(last,an)=>{showCh(B,ch,last,an);$('#mv').innerHTML=moveListHtml(ch);$('#mv').scrollTop=1e6;$('#capb').innerHTML=capHtml(ch,'w');$('#capt').innerHTML=capHtml(ch,'b');const st=$('#lst');
  if(ch.game_over()){over=true;const t=ch.in_checkmate()?(ch.turn()==='w'?'Мат! Победили чёрные.':'Мат! Победили белые.'):'Ничья.';st.innerHTML=`<b>${t}</b>`;snd(ch.in_checkmate()?'win':'draw');recordGame({kind:'local',opp:{name:'Друг'},color:'w',res:ch.in_checkmate()?(ch.turn()==='w'?0:1):.5,rated:false,moves:ch.history({verbose:true}).map(uciOf),date:today()})}else st.textContent=ch.turn()==='w'?'Ход белых.':'Ход чёрных.'};
 chessBoardBind(B,ch,()=>ch.turn(),(f,t,pr)=>{if(over)return false;const m=ch.move({from:f,to:t,promotion:pr||'q'});if(!m)return false;sndMove(m,ch);render([f,t],true);if(autoFlip&&!over)setTimeout(()=>B.flip(ch.turn()),450);return true});
 $('#undo').onclick=()=>{if(over)return;ch.undo();render(null);if(autoFlip)B.flip(ch.turn())};$('#flip').onclick=()=>B.flip();$('#new').onclick=()=>startLocal(autoFlip);
 render(null);snd('start')}

/* ================= profile ================= */
function viewProfile(){const v=$('#view');const {t}=titleOf(S.elo);const fr=Object.values(S.friends).sort((a,b)=>String(b.last).localeCompare(String(a.last)));
 v.innerHTML=`<section class="prof"><span class="av xl">${esc(S.nick[0])}</span><div><div class="row"><input id="nick" value="${esc(S.nick)}" maxlength="24" aria-label="Имя"><button class="btn sm" id="nsv">Сохранить</button></div><p class="mute" style="margin:6px 0 0">${esc(t[1])} · ${S.elo} Эло · опыт ${S.xp}</p></div></section>
 <div class="pstats"><div><b>${S.elo}</b><span>Эло в партиях</span></div><div><b>${S.pElo}</b><span>рейтинг задач</span></div><div><b>${Object.keys(S.solved).length}</b><span>задач решено</span></div><div><b>${Object.keys(S.lessons).length}</b><span>уроков</span></div><div><b>${S.bestStreak}</b><span>лучшая серия</span></div><div><b>${dayStreak()}</b><span>дней подряд</span></div></div>
 <section class="sec"><div class="sech"><h2>Коллекция элементов</h2><span class="mute small">${beatSyms().length}/13 побеждено</span></div><div class="ptable small">${BOTS.map(b=>`<span class="pt${S.beat[b.id]?' beat':' locked'}">${tile(b)}</span>`).join('')}</div></section>
 <section class="sec"><div class="sech"><h2>Достижения</h2><span class="mute small">${earned().length}/${BADGES.length}</span></div><div class="badges">${BADGES.map(b=>`<div class="badge${S.badges[b.id]?' on':''}">${badgeHex(b,!!S.badges[b.id])}<div><b>${esc(b.n)}</b><small>${esc(b.d)}</small></div></div>`).join('')}</div></section>
 ${fr.length?`<section class="sec"><h2>Друзья</h2><div class="lobby">${fr.map(f=>cardHtml(cleanCard(f),`<span class="tag2">${f.w||0}–${f.l||0}–${f.d||0}</span>`)).join('')}</div></section>`:''}
 <section class="sec"><h2>Настройки</h2><div class="panel sets">
  <label class="row"><input type="checkbox" id="snd" ${S.sound?'checked':''}> Звуки</label>
  <label class="row"><input type="checkbox" id="dts" ${S.dots!==false?'checked':''}> Показывать точки возможных ходов</label>
  <label class="row">Громкость <input type="range" id="vol" min="0" max="1" step=".05" value="${S.vol}"></label>
  <div><div class="lab">Доска</div><div class="seg" id="bth">${[['green','Сукно'],['wood','Дерево'],['blue','Лёд'],['gray','Мрамор']].map(([k,n])=>`<button data-b="${k}" class="${S.board===k?'on':''}">${n}</button>`).join('')}</div></div>
  <label class="row small mute" for="selo">Моё Эло, если знаю точно</label><div class="row"><input id="selo" type="number" min="100" max="3500" value="${S.elo}"><button class="btn sm" id="sesv">Сохранить</button></div>
  <button class="btn red" id="rst">Сбросить прогресс</button><p class="small mute engst"></p></div></section>`;
 engineStatus();
 $('#nsv').onclick=()=>{const n=$('#nick').value.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24);if(n){S.nick=n;save();lobbyPresence();toast('Имя сохранено');viewProfile();chip()}};
 $('#snd').onchange=e=>{S.sound=e.target.checked;save();snd('ui')};$('#dts').onchange=e=>{S.dots=e.target.checked;save()};$('#vol').oninput=e=>{S.vol=+e.target.value;save()};$('#vol').onchange=()=>snd('move');
 $$('#bth button',v).forEach(b=>b.onclick=()=>{S.board=b.dataset.b;save();document.documentElement.dataset.board=S.board;$$('#bth button',v).forEach(x=>x.classList.toggle('on',x===b))});
 $('#sesv').onclick=()=>{const x=+$('#selo').value;if(x>=100&&x<=3500){S.elo=Math.round(x);save();chip();toast('Сохранено')}};
 $('#rst').onclick=()=>confirmBox('Сбросить весь прогресс?',()=>{const nick=S.nick;S={...DEF,nick,games:[],days:[],lessons:{},solved:{},beat:{},badges:{},friends:{},links:{},day:{d:'',p:0,g:0,l:0}};save();route()},'Сбросить')}

/* ================= boot ================= */
document.documentElement.dataset.board=S.board||'green';
$('#chip').onclick=()=>nav('#profile');
markActive();checkBadges();route();netInit();
}
