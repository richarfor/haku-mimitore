/* 楽器モード：ドラム（ドラムセットの絵を叩く） */
(()=>{
if(!document.getElementById('drums'))return;
const ORDER=['step','march','waltz','rock','edm','lofi','drive','reggae','boat','shuffle'];
const PAT={
 step:'8ビート。1・3拍目にバスドラム（3拍目のすぐ後にもう1回）、2・4拍目にスネア、ハイハットは八分音符で刻みます（第2章）。',
 march:'2拍子のマーチ。1拍目にバスドラム、2拍目にスネア。「イチ・ニ」と行進する足と同じです（第3章）。',
 waltz:'3拍子のワルツ。1拍目にバスドラム、2・3拍目にハイハット。「ズン・チャッ・チャッ」（第3章）。',
 rock:'速い8ビート。バスドラムは1拍目・2拍目の裏・3拍目、スネアは2・4拍目です。',
 edm:'4つ打ち。全部の拍にバスドラム、2・4拍目にクラップ（スネアの位置で鳴ります）、各拍の裏にオープンハット（第2章）。',
 lofi:'ゆったりした8ビート。バスドラムが2拍目の手前（十六分音符1つ前）と3拍目の裏に入って、少しよろけたノリになります。',
 drive:'シティポップ。ハイハットを十六分音符で細かく刻み、スネアは2・4拍目。バスドラムは2拍目の手前と3拍目の裏にも入ります。',
 reggae:'ワンドロップ。1拍目には何も叩かず、3拍目にだけバスドラムとスネアの縁（リム）を同時に叩きます（第6章）。',
 boat:'6/8拍子。1つ目の八分音符にバスドラム、4つ目にスネアの縁（リム）、ハイハットは八分音符6つ全部（第7章）。',
 shuffle:'シャッフル。1拍を3つに分け、ハイハットは1つ目と3つ目で「タッタ」。バスドラムは1・3拍目、スネアは2・4拍目（第7章）。'
};
/* セットの部品：id, 名前, キー, 音 */
const PART={hh:['ハイハット','D','hat'],sn:['スネア','J','snare'],bd:['バスドラム','F','kick'],cr:['クラッシュ','E','crash'],rd:['ライド','O','ride'],t1:['タム1','U','tom1'],t2:['タム2','I','tom2'],ft:['フロアタム','K','ftom']};
const SNDNAME={kick:'バスドラム',snare:'スネア',clap:'クラップ',rim:'リム',hat:'ハイハット',ohat:'オープンハット'};
const TO_PART={kick:'bd',snare:'sn',clap:'sn',rim:'sn',hat:'hh',ohat:'hh'};
const VOL={kick:.9,snare:.5,clap:.5,hat:.18,ohat:.12,rim:.3,crash:.22,ride:.1,tom1:.7,tom2:.7,ftom:.75};
let BEST={};try{BEST=JSON.parse(ls('hk_drum')||'{}')}catch(e){BEST={}}
const D={mode:'song',id:'step',way:'beat',spd:.7,parts:{},snd:{},use:[]};
const bud=$('#dbud .mbic');
function say(t,m='smile'){$('#dsay').innerHTML=t;if(D.mood!==m){D.mood=m;bud.innerHTML=buddy(m)}bud.classList.remove('pop');void bud.offsetWidth;bud.classList.add('pop')}
const probe=document.createElement('i');probe.style.display='none';document.body.appendChild(probe);
const css=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
const LCOL={bd:'--vio',sn:'--teal',hh:'--play'};

/* ドラムセットの絵（叩く人の目線で、上から見下ろした図） */
function kitSVG(){
  const free=D.mode==='free',off=id=>free||D.use.includes(id)?'':'off';
  const name=id=>D.mode==='song'&&D.snd[id]?SNDNAME[D.snd[id]]:PART[id][0];
  const lab=(x,y,id,big)=>`<text class="kl${big?' big':''}" x="${x}" y="${y}" text-anchor="middle">${name(id)}<tspan class="kk" x="${x}" dy="1.15em">${PART[id][1]}${id==='bd'?'・Space':''}</tspan></text>`;
  const lugs=(cx,cy,r,n)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+.2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;return `<rect class="lug" x="${x-5}" y="${y-5}" width="10" height="10" rx="3" transform="rotate(${a*180/Math.PI} ${x} ${y})"/>`}).join('');
  const drum=(id,cx,cy,r,cls,extra='')=>`<g class="${off(id)}"><g class="dp drum ${cls}" data-k="${id}"><circle class="hz" cx="${cx}" cy="${cy}" r="${r+10}"/><circle class="shell" cx="${cx}" cy="${cy}" r="${r}"/><circle class="rim" cx="${cx}" cy="${cy}" r="${r*.86}"/><circle class="head" cx="${cx}" cy="${cy}" r="${r*.8}"/><circle class="dot" cx="${cx}" cy="${cy}" r="${r*.2}"/>${lugs(cx,cy,r*.93,cls==='kick'?10:8)}${extra}<circle class="hl" cx="${cx}" cy="${cy}" r="${r+5}"/>${lab(cx,cy+r*.42,id,free?0:1)}</g></g>`;
  const cym=(id,cx,cy,r,cls='')=>`<g class="${off(id)}"><g class="dp cym ${cls}" data-k="${id}"><circle class="hz" cx="${cx}" cy="${cy}" r="${r+10}"/><circle class="cymb" cx="${cx}" cy="${cy}" r="${r}"/>${[.82,.64,.46].map(k=>`<circle class="cymg" cx="${cx}" cy="${cy}" r="${r*k}"/>`).join('')}<circle class="bell" cx="${cx}" cy="${cy}" r="${r*.24}"/><circle class="nut" cx="${cx}" cy="${cy}" r="${r*.06}"/>${cls==='hh'?`<path class="hhedge" d="M${cx-r*.96} ${cy+r*.12} A${r} ${r} 0 0 0 ${cx+r*.96} ${cy+r*.12}"/>`:''}<circle class="hl" cx="${cx}" cy="${cy}" r="${r+5}"/>${lab(cx,cy+r*.5,id,free?0:1)}</g></g>`;
  const logo=(cx,cy,k)=>`<g class="logo" transform="translate(${cx} ${cy}) scale(${k}) translate(-400 -262)"><ellipse cx="392" cy="276" rx="22" ry="16" transform="rotate(-18 392 276)"/><path d="M410 270 V220 Q428 226 424 242" fill="none"/><circle class="eye" cx="386" cy="276" r="2.6"/><circle class="eye" cx="398" cy="272" r="2.6"/></g>`;
  if(!free)return `<svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ドラムセット（ハイハット・スネア・バスドラム）">
  ${cym('hh',180,215,150,'hh')}${drum('sn',490,245,138,'snare')}${drum('bd',805,225,155,'kick',logo(805,190,1.15))}</svg>`;
  return `<svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ドラムセット">
  ${cym('cr',285,92,86)}${cym('rd',860,120,112)}
  ${drum('t1',435,140,76,'tom')}${drum('t2',598,140,76,'tom')}
  ${drum('ft',735,300,96,'tom')}
  ${drum('bd',520,302,94,'kick',logo(520,272,.72))}
  ${drum('sn',300,290,98,'snare')}
  ${cym('hh',108,215,94,'hh')}
</svg>`;
}
function kitUI(){$('#dkit').innerHTML=kitSVG();F.size()}
const F=Fall($('#dcv'),{
  overlay:true,
  lanes:()=>{const cv=$('#dcv').getBoundingClientRect();return D.use.map(id=>{const r=$(`#dkit .dp[data-k="${id}"] .shell, #dkit .dp[data-k="${id}"] .cymb`).getBoundingClientRect();return{id,x:r.left-cv.left,w:r.width,hy:r.top-cv.top+r.height/2,r:r.width/2,col:css(LCOL[id])}})},
  ppb:H=>Math.max(60,H/3),
  say,target:set=>$$('#dkit .dp').forEach(b=>b.classList.toggle('tg',set.has(b.dataset.k))),
  phase:h=>$('#dphase').innerHTML=h,
  waitMsg:g=>`「${g.map(n=>PART[n.lane][0]).join('」と「')}」を叩いてね。${g.length>1?'同時に叩く所だよ。':''}`,
  wrongMsg:g=>g?`叩くのは「${g.map(n=>PART[n.lane][0]).join('」と「')}」だよ。`:'違う所を叩いたよ。音符が落ちてくる真下を叩いてね。',
  idle:'▶ スタートを押すと、ここに音符が落ちてきます',
  end:r=>{fallResult($('#dres'),r,say);if(r.mode==='beat'){BEST[D.id]=Math.max(BEST[D.id]||0,r.stars);ls('hk_drum',JSON.stringify(BEST))}listUI();running(false);$('#dphase').innerHTML=''}
});
function hit(id){
  const snd=D.mode==='song'&&D.snd[id]?D.snd[id]:PART[id][2];
  au();sound(snd,ac.currentTime+.003,.2,null,VOL[snd]);
  const el=$(`#dkit .dp[data-k="${id}"]`);if(el){el.classList.remove('hit');void el.getBoundingClientRect();el.classList.add('hit')}
  if(F.run)F.hit(id);
  if(D.mode==='free'&&BP&&BP.on)rec(id);
}
$('#dkit').addEventListener('pointerdown',e=>{const p=e.target.closest('.dp');if(!p||p.closest('.off'))return;e.preventDefault();hit(p.dataset.k)});
const visible=()=>{const s=$('#drums');return s&&!s.hidden};
document.addEventListener('keydown',e=>{if(!visible()||e.repeat||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea'))return;const k=e.key===' '?'F':e.key.toUpperCase();const id=Object.keys(PART).find(i=>PART[i][1]===k);if(!id)return;if(D.mode==='song'&&!D.use.includes(id))return;e.preventDefault();hit(id)});

/* 曲の一覧と、叩くパート */
function listUI(){
  $('#dlist').innerHTML=ORDER.map(id=>{const s=SONGS[id],b=BEST[id]||0;return `<button data-id="${id}" aria-pressed="${id===D.id}"><b>${s.t}</b><span class="mg">${s.g}・${s.m}</span><small>${'★'.repeat(b)}${'☆'.repeat(3-b)}</small></button>`}).join('');
}
$('#dlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F.stop();running(false);D.id=b.dataset.id;listUI();songSel()});
function songSel(){
  const s=SONGS[D.id];D.snd={};Object.keys(s.parts.drums).forEach(k=>D.snd[TO_PART[k]]=k);
  D.use=['hh','sn','bd'].filter(id=>D.snd[id]);
  D.parts={};D.use.forEach(id=>D.parts[id]=id!=='hh'||D.use.length<=2&&false);
  if(!Object.values(D.parts).some(Boolean))D.parts[D.use[D.use.length-1]]=true;
  $('#dparts').innerHTML=D.use.map(id=>`<label class="chip"><input type="checkbox" data-k="${id}" ${D.parts[id]?'checked':''}>${PART[id][0]}${D.snd[id]!==PART[id][2]?`（${SNDNAME[D.snd[id]]}の音）`:''}</label>`).join('');
  $('#dpat').innerHTML=`<b>${s.t}のドラム：</b>${PAT[D.id]}`;
  $('#dres').hidden=true;kitUI();F.draw();
  say('ハイハットのような細かいパートは、最初はおとまるに任せて、バスドラムとスネアから叩いてみよう。慣れたらチェックを増やしてね。','smile');
}
$('#dparts').addEventListener('change',e=>{D.parts[e.target.dataset.k]=e.target.checked});
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b)});
seg('#dway',b=>D.way=b.dataset.w);seg('#dspd',b=>D.spd=+b.dataset.s);

function running(on){$('#dgo').hidden=on;$('#dstop').hidden=!on}
const FS=FullPlay($('#dplay'),{close:()=>{F.stop();if(BP&&BP.on)BP.stop();running(false);$('#dphase').innerHTML=''}});
$('#dres .fagain').onclick=()=>$('#dgo').click();$('#dres .fclose').onclick=()=>{$('#dres').hidden=true};
$('#dgo').onclick=()=>{
  FS.auto();
  if(D.mode==='free'){freeStart();return}
  const s=SONGS[D.id],bl=s.bl,six=s.m==='6/8',step=six?.5:1,beat=D.way==='beat',ci=beat?bl:0;
  const mine=D.use.filter(id=>D.parts[id]);if(!mine.length){say('叩くパートを1つ以上選んでね。','oops');return}
  const notes=[];mine.forEach(id=>s.parts.drums[D.snd[id]].forEach(([at])=>notes.push({b:at+ci,d:.22,lane:id,label:''})));
  const ev=[];
  if(beat){
    const acc=six?[1,.3,.3,.7,.3,.3]:SMET[s.m].acc;for(let j=0;j<bl/step;j++)ev.push({at:j*step,fn:t=>click(t,acc[j]>=.9?1:.6)});
    const v=songVariant(D.id,{});
    v.lanes.forEach(l=>{const dk=Object.keys(SNDNAME).find(k=>SNDNAME[k]===l.label);if(dk&&mine.includes(TO_PART[dk]))return;
      l.notes.forEach(n=>ev.push({at:ci+n[0],fn:(t,spb)=>{sound(l.type,t,n[1]*spb,n[2],n[3]!=null?n[3]*(dk?1:.75):(l.label==='メロディ'?.045:undefined));if(dk)vis(t,()=>{const el=$(`#dkit .dp[data-k="${TO_PART[dk]}"]`);if(el){el.classList.remove('auto');void el.getBoundingClientRect();el.classList.add('auto')}})}}))});
    ev.sort((a,b)=>a.at-b.at);
  }
  $('#dres').hidden=true;running(true);
  F.start({notes,ev,bpm:s.bpm*D.spd,mode:D.way,bl,step,countIn:ci});
  say(beat?'カウントの後に始まるよ。音符が届いた瞬間に叩いてね！':'音符が落ちてきたら叩いてね。正しく叩くまで待ってくれるよ。','smile');
};
$('#dstop').onclick=()=>{F.stop();if(BP&&BP.on)BP.stop();running(false);$('#dphase').innerHTML='';say('また叩いてね。','smile')};

/* 自由に叩く：メトロノーム・伴奏と、叩いた場所の記録 */
let BP=null,HITS=[];
const RROWS=['cr','rd','hh','t1','t2','sn','ft','bd'];
function freeStart(){
  const id=$('#dback').value,met=$('#dmet').checked;
  if(!id&&!met){say('ドラムはいつでも叩けるよ！ メトロノームか伴奏を選んで ▶ を押すと、拍に合わせて叩いた場所が記録されるよ。','think');return}
  const s=id?SONGS[id]:null,bl=s?s.bl:4,len=s?s.len:bl*2,bpm=s?s.bpm:+$('#dbpm').value,six=s&&s.m==='6/8',step=six?.5:1,ev=[];
  if(met)for(let k=0;k<len;k+=step){const inb=k%bl;ev.push({c:1,at:k,v:inb===0?1:six&&inb===1.5?.6:.35})}
  if(s){const v=songVariant(id,{});v.lanes.forEach(l=>{if(Object.values(SNDNAME).includes(l.label))return;l.notes.forEach(n=>ev.push({type:l.type,at:n[0],d:n[1],p:n[2],v:l.label==='メロディ'?.05:n[3]}))})}
  D.fb={bl,step,six,win:bl*2};HITS=[];
  au();stopAll();BP=Player({bpm:()=>bpm,len:()=>len,events:()=>ev,play(e,t,spb){if(e.c)click(t,e.v);else sound(e.type,t,e.d*spb,e.p,e.v)},
    frame(pos,loop,b){D.fb.b=b;drawRec();$('#dphase').innerHTML=pos<0?'':`<small>${Math.floor(pos/bl+1e-6)+1}小節目</small>${six?Math.floor((pos%bl)/.5+1e-6)+1:Math.floor(pos%bl+1e-6)+1}`},
    state(on){running(on);if(!on)$('#dphase').innerHTML=''}});
  BP.start();$('#drec').hidden=false;
  say(s?`「${s.t}」の伴奏（ドラム抜き）を流すよ。上の説明を見ながら、ドラムを付けてみよう！`:'メトロノームに合わせて叩いてみて。1拍目は高い音で鳴るよ。','happy');
}
function rec(k){HITS.push({k,b:BP.beatNow()});HITS=HITS.filter(h=>D.fb.b-h.b<D.fb.win*2)}
function drawRec(){
  const f=D.fb;if(!f)return;const w=f.win,cyc=Math.floor(f.b/w);
  let grid='';for(let k=0;k<w;k+=f.step){const bar=Math.abs(k%f.bl)<1e-6;grid+=`<i class="${bar?'gb':''}" style="left:${k/w*100}%"><span>${f.six?Math.round((k%f.bl)/.5)+1:Math.round(k%f.bl)+1}</span></i>`}
  const dots=HITS.map(h=>{const c=Math.floor(h.b/w),r=RROWS.indexOf(h.k);if(c<cyc-1||r<0)return '';const x=((h.b%w)+w)%w/w*100;return `<b class="r-${h.k}" style="left:${x}%;top:${r*18+6}px;opacity:${c===cyc?1:.3}"></b>`}).join('');
  $('#drec').innerHTML=`<p class="small" style="margin:0 0 4px">2小節の記録（濃い点＝今回、薄い点＝前の2小節）</p><div class="rgrid">${RROWS.map((k,i)=>`<span class="rl" style="top:${i*18}px">${PART[k][0]}</span>`).join('')}<div class="rin">${grid}${dots}<i class="rnow" style="left:${((f.b%w)+w)%w/w*100}%"></i></div></div>`;
}
$('#dback').innerHTML='<option value="">伴奏なし</option>'+ORDER.map(id=>`<option value="${id}">${SONGS[id].t}（${SONGS[id].g}）</option>`).join('');
$('#dback').onchange=()=>{const id=$('#dback').value;if(BP&&BP.on)BP.stop();if(id){$('#dbpm').value=SONGS[id].bpm;$('#dbpmv').textContent=SONGS[id].bpm;say(`${PAT[id]} この形をまねして叩いてみよう！`,'think')}};
$('#dbpm').oninput=e=>{$('#dbpmv').textContent=e.target.value};

seg('#dmode',b=>{F.stop();if(BP&&BP.on)BP.stop();running(false);D.mode=b.dataset.m;const fr=D.mode==='free';$('#dsong').hidden=fr;$('#dfree').hidden=!fr;$('#dres').hidden=true;$('#dphase').innerHTML='';
  $('#dcv').hidden=fr;$('#drec').hidden=true;$('#dstage').classList.toggle('free',fr);
  if(fr){kitUI();say('好きな所を叩いてみて！ シンバルもタムも鳴るよ。','happy')}else songSel()});

listUI();songSel();
})();
