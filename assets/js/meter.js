/* ② 拍子あて */
(()=>{
if(!document.getElementById('meter'))return;
const CH={C:['C4','E4','G4'],F:['F4','A4','C5'],G:['G4','B4','D5'],D:['D4','F#4','A4'],Am:['A4','C5','E5'],E:['E4','G#4','B4']};
const ROOT={C:'C3',F:'F2',G:'G2',D:'D3',Am:'A2',E:'E2'};
const BL={3:3,4:4,6:3};
const NI2={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=/^([A-G])(#|b)?(\d)$/.exec(n);return 12*(+m[3]+1)+NI2[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const fq=(n,sh)=>440*2**((midi(n)+sh-69)/12);
const bars=s=>s.map(b=>b.split(' ').map(x=>{const [n,d]=x.split(':');return [n,+d]}));
/* 著作権の保護期間が終わった曲だけを使う */
const SONGS=[
 {t:'きらきら星',o:'フランス民謡',m:4,bpm:[88,118],b:['C5:1 C5:1 G5:1 G5:1','A5:1 A5:1 G5:2','F5:1 F5:1 E5:1 E5:1','D5:1 D5:1 C5:2'],c:['C',['F','C'],['F','C'],['G','C']]},
 {t:'ジングルベル',o:'J. ピアポント 作曲',m:4,bpm:[100,130],b:['E5:1 E5:1 E5:2','E5:1 E5:1 E5:2','E5:1 G5:1 C5:1.5 D5:.5','E5:4','F5:1 F5:1 F5:1.5 F5:.5','F5:1 E5:1 E5:1 E5:.5 E5:.5','E5:1 D5:1 D5:1 E5:1','D5:2 G5:2'],c:['C','C','C','C','F','C','G','G']},
 {t:'聖者の行進',o:'アメリカの黒人霊歌',m:4,bpm:[100,132],b:['r:1 C5:1 E5:1 F5:1','G5:4','r:1 C5:1 E5:1 F5:1','G5:4','r:1 C5:1 E5:1 F5:1','G5:2 E5:2','C5:2 E5:2','D5:4'],c:['C','C','C','C','C','C','C','G']},
 {t:'メリーさんのひつじ',o:'アメリカ民謡',m:4,bpm:[92,120],b:['E5:1 D5:1 C5:1 D5:1','E5:1 E5:1 E5:2','D5:1 D5:1 D5:2','E5:1 G5:1 G5:2'],c:['C','C','G','C']},
 {t:'よろこびの歌',o:'ベートーヴェン 交響曲第9番より',m:4,bpm:[90,116],b:['E5:1 E5:1 F5:1 G5:1','G5:1 F5:1 E5:1 D5:1','C5:1 C5:1 D5:1 E5:1','E5:1.5 D5:.5 D5:2'],c:['C','G','C','G']},
 {t:'ふるさと',o:'岡野貞一 作曲',m:3,bpm:[84,104],b:['C5:1 C5:1 C5:1','D5:1.5 E5:.5 D5:1','E5:1 E5:1 F5:1','G5:3'],c:['C','G','C','C']},
 {t:'アメイジング・グレイス',o:'賛美歌',m:3,bpm:[80,100],b:['C5:2 E5:.5 C5:.5','E5:2 D5:1','C5:2 A4:1','G4:2 G4:1','C5:2 E5:.5 C5:.5','E5:2 D5:1','G5:3'],c:['C','C','F','C','C','C','G']},
 {t:'メヌエット ト長調',o:'ペツォールト 作曲',m:3,bpm:[100,126],b:['D5:1 G4:.5 A4:.5 B4:.5 C5:.5','D5:1 G4:1 G4:1','E5:1 C5:.5 D5:.5 E5:.5 F#5:.5','G5:1 G4:1 G4:1','C5:1 D5:.5 C5:.5 B4:.5 A4:.5','B4:1 C5:.5 B4:.5 A4:.5 G4:.5','F#4:1 G4:.5 A4:.5 B4:.5 G4:.5','A4:3'],c:['G','G','C','G','C','G','D','D']},
 {t:'ハッピー・バースデー・トゥー・ユー',o:'ヒル姉妹 作曲',m:3,bpm:[96,120],b:['A4:1 G4:1 C5:1','B4:2 G4:.75 G4:.25','A4:1 G4:1 D5:1','C5:2 G4:.75 G4:.25','G5:1 E5:1 C5:1','B4:1 A4:1 F5:.75 F5:.25','E5:1 C5:1 D5:1','C5:3'],c:['C','G','G','C','C','F',['C','G'],'C']},
 {t:'きよしこの夜',o:'F. グルーバー 作曲',m:6,bpm:[72,92],b:['G4:1.5 A4:.5 G4:1','E4:3','G4:1.5 A4:.5 G4:1','E4:3','D5:2 D5:1','B4:3','C5:2 C5:1','G4:3'],c:['C','C','C','C','G','G','C','C']},
 {t:'グリーンスリーブス',o:'イングランド民謡',m:6,bpm:[76,96],b:['C5:1 D5:.5 E5:.75 F5:.25 E5:.5','D5:1 B4:.5 G4:.75 A4:.25 B4:.5','C5:1 A4:.5 A4:.75 G#4:.25 A4:.5','B4:1 G#4:.5 E4:1 A4:.5'],c:['Am','G','Am','E']},
 {t:'ロウ・ロウ・ロウ・ユア・ボート',o:'アメリカの童謡',m:6,bpm:[80,100],b:['C5:1.5 C5:1.5','C5:1 D5:.5 E5:1.5','E5:1 D5:.5 E5:1 F5:.5','G5:3','C6:.5 C6:.5 C6:.5 G5:.5 G5:.5 G5:.5','E5:.5 E5:.5 E5:.5 C5:.5 C5:.5 C5:.5','G5:1 F5:.5 E5:1 D5:.5','C5:3'],c:['C','C','C','C','C','C','G','C']}
].map(s=>({...s,b:bars(s.b)}));
SONGS.forEach(s=>s.b.forEach((b,i)=>{const t=b.reduce((a,x)=>a+x[1],0);if(Math.abs(t-BL[s.m])>1e-6)console.warn('小節の長さが合わない',s.t,i+1,t)}));
/* その場で作る曲 */
const CELLS={3:[[1,1,1],[2,1],[1,.5,.5,1],[3],[.5,.5,1,1],[1.5,.5,1],[1,2]],
  4:[[1,1,1,1],[2,1,1],[1,1,2],[.5,.5,1,1,1],[2,2],[1.5,.5,1,1],[1,.5,.5,2],[4],[1,1,.5,.5,1]],
  6:[[1.5,1.5],[.5,.5,.5,1.5],[1,.5,1,.5],[1.5,.5,.5,.5],[3],[.5,.5,.5,.5,.5,.5],[1,.5,1.5]]};
function compose(m){
  const prog=rnd([['C','F','G','C'],['C','Am','F','G'],['C','G','Am','F'],['Am','F','G','C']]);
  return {t:'その場で作った曲',o:'このゲームが毎回ランダムに作曲',m,bpm:m===6?[76,96]:[90,120],c:prog,
    b:prog.map(ch=>{let first=1;return rnd(CELLS[m]).map(d=>{const n=CH[ch];const p=(first?n[0]:rnd(n)).replace(/\d/,x=>+x+1);first=0;return [p,d]})})};
}
const PUL={3:[[0,'S'],[1,'w'],[2,'w']],4:[[0,'S'],[1,'w'],[2,'M'],[3,'w']],6:[[0,'S'],[.5,'w'],[1,'w'],[1.5,'M'],[2,'w'],[2.5,'w']]};
const ARP={3:[0,2,1,2,1,2],4:[0,1,2,1,0,1,2,1],6:[0,1,2,0,1,2]};
const chordAt=(c,bar,a,bl)=>{const e=c[bar];if(typeof e==='string')return e;return e[Math.min(e.length-1,Math.floor(a/(bl/e.length)))]};
const WAVES=[['triangle',.18],['sine',.24],['square',.06]];
const M={src:'song',lvl:'easy',m68:true,song:null,sh:0,bpm:100,ev:[],has:false,done:false,n:0,ok:0,st:0,best:+(ls('hk_mbest')||0),li:-1,recent:[]};
function arrange(){
  const s=M.song,m=s.m,bl=BL[m],sh=M.sh,ev=[],wave=rnd(WAVES),style=M.lvl==='easy'?'oom':M.lvl==='hard'?'pad':rnd(['oom','arp']);
  s.b.forEach((bar,bi)=>{
    const base=bi*bl;
    if(style==='pad'){const c=s.c[bi];(typeof c==='string'?[c]:c).forEach((ch,j,arr)=>{const d=bl/arr.length;ev.push({at:base+j*d,ty:'pad',f:CH[ch].map(n=>fq(n,sh)),d},{at:base+j*d,ty:'bass',f:fq(ROOT[ch],sh),d,v:.16})})}
    else if(style==='arp'){const st=.5;ARP[m].forEach((ix,j)=>{const a=j*st,ch=chordAt(s.c,bi,a,bl),n=ix===0?ROOT[ch]:CH[ch][ix];ev.push({at:base+a,ty:'arp',f:fq(n,sh),d:st,v:j===0?.2:(m===6&&j===3)||(m===4&&j===4)?.15:.09})})}
    else PUL[m].forEach(([a,lv])=>{
      const at=base+a,ch=chordAt(s.c,bi,a,bl),bd=m===6?1.5:m===4?2:1;
      if(lv==='S'||lv==='M')ev.push({at,ty:'bass',f:fq(ROOT[ch],sh),d:bd*.9,v:lv==='S'?.36:.26});
      else ev.push({at,ty:'stab',f:CH[ch].map(n=>fq(n,sh)),v:m===6?.045:.06});
    });
    if(M.lvl==='easy')PUL[m].forEach(([a,lv])=>{const at=base+a;if(lv==='S')ev.push({at,ty:'kick',v:.9},{at,ty:'click',v:1});else if(lv==='M')ev.push({at,ty:'kick',v:.5});else ev.push({at,ty:'hat',v:.13})});
    let p=base;bar.forEach(([n,d])=>{if(n!=='r')ev.push({at:p,ty:'mel',f:fq(n,sh),d,w:wave});p+=d});
  });
  M.ev=ev;
}
function pick(){
  const ms=M.m68?[3,4,6]:[3,4];
  const useSong=M.src==='song'||(M.src==='mix'&&Math.random()<.6);
  if(useSong){
    let pool=SONGS.filter(s=>ms.includes(s.m)&&!M.recent.includes(s.t));
    if(!pool.length){M.recent=[];pool=SONGS.filter(s=>ms.includes(s.m))}
    const m=rnd([...new Set(pool.map(s=>s.m))]);M.song=rnd(pool.filter(s=>s.m===m));
    M.recent.push(M.song.t);if(M.recent.length>4)M.recent.shift();
  }else M.song=compose(rnd(ms));
  M.sh=rnd([-3,-2,-1,0,0,1,2,3]);
  M.bpm=M.song.bpm[0]+Math.floor(Math.random()*(M.song.bpm[1]-M.song.bpm[0]+1));
  arrange();
}
const ANS={4:['4拍子','前に歩く感じ'],3:['3拍子','左右に揺れる感じ'],6:['6/8拍子','大きく2つ、中が3つ']};
const FBK={3:'3拍子：（強 弱 弱）の繰り返し。首を振るのは1小節に3回です。',4:'4拍子：（強 弱 中 弱）の繰り返し。首を振るのは1小節に4回です。',6:'6/8拍子：（強 弱 弱）（中 弱 弱）。首を振るのは大きな拍の1小節に2回で、その中が3つに割れます。'};
const DOTS={3:['h','',''],4:['h','','m',''],6:['h','s','s','m gap','s','s']};
function ansBtns(){
  const ms=M.m68?[4,3,6]:[4,3];
  $('#mans').innerHTML=ms.map(m=>`<button data-m="${m}" ${M.has&&!M.done?'':'disabled'}>${ANS[m][0]}<small>${ANS[m][1]}</small></button>`).join('');
}
function drawDots(){M.li=-1;$('#mdots').innerHTML=M.done?DOTS[M.song.m].map(c=>`<i class="${c}"></i>`).join('')+`<p class="q" style="flex-basis:100%">${M.song.m===6?'大きい丸と中くらいの丸（1小節に2回）で首を振ります。小さい丸は、その中を3つに割った細かい流れです':'大きい丸が小節の頭（重い拍）。丸が光るたびに首を振ります'}</p>`:'<i class="h note" id="mone"></i><p class="q" style="flex-basis:100%">緑の丸は、メロディの音が始まるたびに光ります（拍ではありません）</p>'}
const mP=Player({
  bpm:()=>M.bpm,len:()=>M.song.b.length*BL[M.song.m],events:()=>M.ev,
  play(e,t,spb){
    switch(e.ty){
      case 'kick':kick(t,e.v);break;case 'click':click(t,e.v);break;case 'hat':hat(t,e.v);break;
      case 'bass':tone(t,e.f,e.d*spb*.95,e.v,'sine');break;
      case 'stab':e.f.forEach(f=>tone(t,f,spb*.4,e.v));break;
      case 'arp':tone(t,e.f,e.d*spb*1.6,e.v,'triangle');break;
      case 'pad':e.f.forEach(f=>tone(t,f,e.d*spb*.97,.045,'sine'));break;
      case 'mel':tone(t,e.f,e.d*spb*.92,e.w[1],e.w[0]);if(!M.done)vis(t,()=>{const o=$('#mone');if(o){o.classList.add('lit');setTimeout(()=>o.classList.remove('lit'),120)}});break;
    }
  },
  frame(pos){
    if(pos<0||!M.done)return;
    const m=M.song.m,u=m===6?.5:1,i=Math.floor((pos%BL[m])/u+1e-6);
    if(i!==M.li){M.li=i;$$('#mdots i').forEach((e,j)=>e.classList.toggle('lit',j===i))}
  },
  state(on){$('#mplay').textContent=on?'■ 停止':'▶ もう一度聞く';$('#mplay').disabled=!M.has}
});
const seg=(id,key,attr)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;M[key]=b.dataset[attr];$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
seg('#msrc','src','s');seg('#mlvl','lvl','l');
$('#m68').onchange=e=>{M.m68=e.target.checked;M.has=false;mP.stop();ansBtns();$('#mv').textContent='—';$('#mvd').textContent='「新しい問題」を押してください。'};
$('#mnew').onclick=()=>{
  mP.stop();pick();M.has=true;M.done=false;drawDots();ansBtns();
  $('#mv').textContent='？';$('#mvd').textContent='体を揺らして、重い拍が戻ってくる揺れ方を感じたら答えを選んでください。';
  mP.start();
};
$('#mplay').onclick=()=>mP.on?mP.stop():mP.start();
$('#mans').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!M.has||M.done)return;
  const n=+b.dataset.m,m=M.song.m,ok=n===m;M.done=true;M.n++;
  if(ok){M.ok++;M.st++;if(M.st>M.best){M.best=M.st;ls('hk_mbest',M.best)}}else M.st=0;
  ansBtns();$(`#mans [data-m="${m}"]`).classList.add('right');if(!ok)b.classList.add('wrong');
  $('#mv').textContent=ok?'正解！':'ざんねん';
  $('#mvd').innerHTML=`<b>「${M.song.t}」</b>（${M.song.o}）は${ANS[m][0]}です。<br>${FBK[m]}`;
  $('#mok').textContent=M.ok;$('#mn').textContent=M.n;$('#mst').textContent=M.st;$('#mbest').textContent=M.best;
  drawDots();if(!mP.on)mP.start();
});
ansBtns();$('#mbest').textContent=M.best;
})();
