/* 楽器モード：ドラム ― 拍・小節・拍子・裏拍を体で覚えるレッスン */
(()=>{
if(!document.getElementById('drums'))return;
const PART={hh:['ハイハット','D','hat'],sn:['スネア','J','snare'],bd:['バスドラム','F','kick'],cr:['クラッシュ','E','crash'],rd:['ライド','O','ride'],t1:['タム1','U','tom1'],t2:['タム2','I','tom2'],ft:['フロアタム','K','ftom']};
const SNDNAME={kick:'バスドラム',snare:'スネア',clap:'クラップ',rim:'リム',hat:'ハイハット',ohat:'オープンハット',crash:'クラッシュ',ride:'ライド',tom1:'タム1',tom2:'タム2',ftom:'フロアタム'};
const TO_PART={kick:'bd',snare:'sn',clap:'sn',rim:'sn',hat:'hh',ohat:'hh'};
const VOL={kick:.95,snare:.55,clap:.5,hat:.2,ohat:.14,rim:.35,crash:.22,ride:.12,tom1:.7,tom2:.7,ftom:.75};
const E8=n=>Array.from({length:n},(_,i)=>i*.5);
/* レッスン：概念の順に積み上げる */
const L=[
 {t:'拍を叩く',m:'4/4',bpm:84,song:'edm',ch:'第2章',p:{bd:[0,1,2,3]},
  what:'バスドラムを、1拍に1回ずつ叩きます。足踏みと同じ、同じ間隔の「拍」を自分で作る練習です。',
  feel:'クリックと自分の音が重なって、1つの音に聞こえたら合っています。'},
 {t:'強い拍と弱い拍（2拍子）',m:'2/4',bpm:88,song:'march',ch:'第3章',p:{bd:[0],sn:[1]},
  what:'1拍目にバスドラム（強い拍）、2拍目にスネア（弱い拍）。「イチ・ニ」の2拍で1小節です。',
  feel:'バスドラムの「ドン」が、毎回「小節の始まり」に聞こえるか感じてみてください。'},
 {t:'4拍子の骨組み',m:'4/4',bpm:84,song:'step',ch:'第3章',p:{bd:[0,2],sn:[1,3]},
  what:'バスドラムを1・3拍目、スネアを2・4拍目に叩きます。ポップスとロックのほとんどが、この形をもとにしています。',
  feel:'「ドン・パン・ドン・パン」の4つで1小節。4回目の「パン」の次が、また1拍目です。'},
 {t:'拍を2つに分ける（八分音符）',m:'4/4',bpm:80,song:'step',ch:'第4章・第5章',p:{hh:E8(8)},
  what:'ハイハットだけを、1拍に2回ずつ叩きます。拍の頭（表拍）と、拍と拍のちょうど真ん中（裏拍、「と」）です。',
  feel:'「いち・と・に・と・さん・と・し・と」と声に出して数えながら叩きます。「と」が拍のちょうど真ん中に来るように。'},
 {t:'8ビート',m:'4/4',bpm:76,song:'step',ch:'第10章',p:{hh:E8(8),bd:[0,2,2.5],sn:[1,3]},
  what:'ハイハットの八分音符に、バスドラムとスネアを重ねます。バスドラムは3拍目の裏（と）にも1回入ります。',
  feel:'手と足がばらばらに動いても、全部が同じ「いち・と・に・と」の目盛りの上に乗っています。どの音がどの目盛りか、楽譜で確かめながら。'},
 {t:'裏拍を叩く',m:'4/4',bpm:84,song:'edm',ch:'第6章',snd:{hh:'ohat'},p:{bd:[0,1,2,3],hh:[.5,1.5,2.5,3.5]},
  what:'バスドラムは全部の拍（表拍）、オープンハットは「と」（裏拍）だけ。表と裏が交互に来ます。',
  feel:'ハイハットは、足踏みの「間」に入れます。バスドラムと同時に鳴ったら早すぎです。'},
 {t:'3拍子（ワルツ）',m:'3/4',bpm:96,song:'waltz',ch:'第3章',p:{bd:[0],hh:[1,2]},
  what:'1拍目にバスドラム、2・3拍目にハイハット。「ズン・チャッ・チャッ」の3拍で1小節です。',
  feel:'4拍子のつもりで数えると、1拍目がずれていきます。「イチ・ニ・サン」で、毎回1拍目に戻ります。'},
 {t:'拍をまたぐ（シンコペーション）',m:'4/4',bpm:84,song:'rock',ch:'第6章',p:{bd:[0,1.5,2],sn:[1,3]},
  what:'バスドラムを、1拍目・2拍目の裏・3拍目に叩きます。2拍目の裏の音が、3拍目の手前から入ってくる形です。',
  feel:'2拍目のスネアの直後、「に・と」の「と」でバスドラム。前のめりに聞こえたら合っています。'},
 {t:'1拍目を空ける（ワンドロップ）',m:'4/4',bpm:76,song:'reggae',ch:'第6章',snd:{sn:'rim'},auto:['hh'],p:{hh:E8(8),bd:[2],sn:[2]},
  what:'ハイハット（八分音符）はおとまるが叩きます。あなたは、バスドラムとリム（スネアの縁）を3拍目にだけ両手で同時に叩きます。1拍目には太鼓がありません。',
  feel:'1拍目に何も叩かないので、心の中で「いち」を数え続けることが大切です。'},
 {t:'6/8拍子',m:'6/8',bpm:80,song:'boat',ch:'第7章',snd:{sn:'rim'},p:{hh:[0,.5,1,1.5,2,2.5],bd:[0],sn:[1.5]},
  what:'ハイハットは八分音符6つ。バスドラムは1つ目、リムは4つ目。八分音符3つずつの大きな拍が2つです。',
  feel:'「いち・に・さん・し・ご・ろく」と数え、「いち」と「し」で体が揺れるように。'},
 {t:'シャッフル（三連符）',m:'4/4',bpm:84,song:'shuffle',ch:'第7章',tri:1,p:{hh:[0,2/3,1,5/3,2,8/3,3,11/3],bd:[0,2],sn:[1,3]},
  what:'1拍を3つに等しく分け、ハイハットはその1つ目と3つ目。「タッタ・タッタ」と跳ねます。',
  feel:'1拍を「タ・タ・タ」の3つに分けて、真ん中だけ休むと「タッタ」になります。'}
];
L.forEach(l=>{l.bl=SMET[l.m].bl;l.step=l.tri?1/3:.5;l.snd={hh:'hat',sn:'snare',bd:'kick',...(l.snd||{})};l.all=['hh','sn','bd'].filter(k=>l.p[k]);l.auto=l.auto||[];l.parts=l.all.filter(k=>!l.auto.includes(k));l.snRight=!!(l.p.sn&&l.p.bd&&l.p.sn.some(x=>l.p.bd.includes(x)))});
const STG=[
 {n:'見て叩く',ex:'楽譜の上を山吹色の線が進み、叩く場所のドラムが光ります。「いま何拍目か」も大きく表示されます。まずは、どの音を何拍目に叩くかを目で確かめます。'},
 {n:'数えて叩く',ex:'楽譜は見えますが、線も光も「いま何拍目か」の表示もありません。カウントの後は、クリックを聞きながら自分で「いち・と・に・と」と数えて叩きます。'},
 {n:'聞いて叩く',ex:'楽譜は見えません。おとまるが2小節叩いてみせるので、耳で覚えて、そのまま続けて叩きます。'},
 {n:'曲と叩く',ex:'オリジナル曲の伴奏に合わせて叩きます。楽譜は見えますが、目印はありません。あなたが叩かないパートは、おとまるが叩きます。'}
];
let PROG={};try{PROG=JSON.parse(ls('hk_dles')||'{}')}catch(e){PROG={}}
const D={mode:'les',li:0,si:0,bpm:84,use:[],snd:{}};
const bud=$('#dbud .mbic');
function say(t,m='smile'){$('#dsay').innerHTML=t;if(D.mood!==m){D.mood=m;bud.innerHTML=buddy(m)}bud.classList.remove('pop');void bud.offsetWidth;bud.classList.add('pop')}
const stars=(li,si)=>((PROG[li]||[])[si]||0);
const unlocked=(li,si)=>si===0||stars(li,si-1)>=1;

/* 拍の位置の名前 */
function cnt(l,pos){const k=Math.round(pos/l.step);
  if(l.m==='6/8')return String(k+1);
  if(l.tri)return k%3===0?String(k/3+1):'・';
  return k%2===0?String(k/2+1):'と'}
function posName(l,pos){const k=Math.round(pos/l.step);
  if(l.m==='6/8')return `${k+1}つ目の八分音符`;
  if(l.tri)return k%3===0?`${k/3+1}拍目の頭`:`${Math.floor(k/3)+1}拍目の${k%3+1}つ目（三連符）`;
  return k%2===0?`${k/2+1}拍目（表拍）`:`${Math.floor(k/2)+1}拍目の裏（と）`}

/* ドラムセットの絵（上から見下ろした図） */
function kitSVG(){
  const free=D.mode==='free',off=id=>free||D.use.includes(id)?'':'off';
  const name=id=>!free&&D.snd[id]?SNDNAME[D.snd[id]]:PART[id][0];
  const lab=(x,y,id,big)=>`<text class="kl${big?' big':''}" x="${x}" y="${y}" text-anchor="middle">${name(id)}<tspan class="kk" x="${x}" dy="1.15em">${PART[id][1]}${id==='bd'?'・Space':''}</tspan></text>`;
  const lugs=(cx,cy,r,n)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+.2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;return `<rect class="lug" x="${x-5}" y="${y-5}" width="10" height="10" rx="3" transform="rotate(${a*180/Math.PI} ${x} ${y})"/>`}).join('');
  const drum=(id,cx,cy,r,cls,extra='')=>`<g class="${off(id)}"><g class="dp drum ${cls}" data-k="${id}"><circle class="hz" cx="${cx}" cy="${cy}" r="${r+10}"/><circle class="shell" cx="${cx}" cy="${cy}" r="${r}"/><circle class="rim" cx="${cx}" cy="${cy}" r="${r*.86}"/><circle class="head" cx="${cx}" cy="${cy}" r="${r*.8}"/><circle class="dot" cx="${cx}" cy="${cy}" r="${r*.2}"/>${lugs(cx,cy,r*.93,cls==='kick'?10:8)}${extra}<circle class="hl" cx="${cx}" cy="${cy}" r="${r+5}"/>${lab(cx,cy+r*.42,id,(free||D.use.length>3)?0:1)}</g></g>`;
  const cym=(id,cx,cy,r,cls='')=>`<g class="${off(id)}"><g class="dp cym ${cls}" data-k="${id}"><circle class="hz" cx="${cx}" cy="${cy}" r="${r+10}"/><circle class="cymb" cx="${cx}" cy="${cy}" r="${r}"/>${[.82,.64,.46].map(k=>`<circle class="cymg" cx="${cx}" cy="${cy}" r="${r*k}"/>`).join('')}<circle class="bell" cx="${cx}" cy="${cy}" r="${r*.24}"/><circle class="nut" cx="${cx}" cy="${cy}" r="${r*.06}"/>${cls==='hh'?`<path class="hhedge" d="M${cx-r*.96} ${cy+r*.12} A${r} ${r} 0 0 0 ${cx+r*.96} ${cy+r*.12}"/>`:''}<circle class="hl" cx="${cx}" cy="${cy}" r="${r+5}"/>${lab(cx,cy+r*.5,id,(free||D.use.length>3)?0:1)}</g></g>`;
  const logo=(cx,cy,k)=>`<g class="logo" transform="translate(${cx} ${cy}) scale(${k}) translate(-400 -262)"><ellipse cx="392" cy="276" rx="22" ry="16" transform="rotate(-18 392 276)"/><path d="M410 270 V220 Q428 226 424 242" fill="none"/><circle class="eye" cx="386" cy="276" r="2.6"/><circle class="eye" cx="398" cy="272" r="2.6"/></g>`;
  if(!free){
    /* 両手の人差し指で叩きやすい配置：左手＝バスドラム・スネア、真ん中＝タム、右手＝ハイハット・シンバル。
       1本の指で同時に2つ叩かずに済むように、バスドラムと同時に鳴るスネアは右側へ */
    const pcs=D.draw||D.use,snR=!!D.snRight;
    const zones=[['bd',...(snR?[]:['sn'])],['t1','t2'],['hh','cr',...(snR?['sn']:[])]].map(z=>z.filter(k=>pcs.includes(k))).filter(z=>z.length);
    const cw=230,gap=46,H=300;let x=10,cells='',caps='';
    zones.forEach((z,zi)=>{const x0=x;z.forEach(k=>{const cx=x+cw/2,r=Math.min(cw/2-8,118);
      let piece=k==='hh'?cym('hh',cx,140,r,'hh'):k==='cr'?cym('cr',cx,140,r):k==='bd'?drum('bd',cx,140,r*.95,'kick',logo(cx,112,r/130)):k==='sn'?drum('sn',cx,140,r*.92,'snare'):drum(k,cx,140,r*.85,'tom');
      piece=piece.replace(`data-k="${k}">`,`data-k="${k}"><rect class="hz" x="${x}" y="0" width="${cw}" height="${H}"/>`);cells+=piece;x+=cw});
      const side=zones.length===1?'':zi===0?'← 左手（人差し指）':zi===zones.length-1?'右手（人差し指） →':'どちらの手でも';
      if(side)caps+=`<text class="hand" x="${(x0+x)/2}" y="${H-10}" text-anchor="middle">${side}</text>`;x+=gap});
    const W=x-gap+10;
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ドラム（両手で叩く配置）">${cells}${caps}</svg>`;
  }
  return `<svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ドラムセット">
  ${cym('cr',285,92,86)}${cym('rd',860,120,112)}
  ${drum('t1',435,140,76,'tom')}${drum('t2',598,140,76,'tom')}
  ${drum('ft',735,300,96,'tom')}
  ${drum('bd',520,302,94,'kick',logo(520,272,.72))}
  ${drum('sn',300,290,98,'snare')}
  ${cym('hh',108,215,94,'hh')}
</svg>`;
}
function kitUI(){$('#dkit').innerHTML=kitSVG()}

/* 楽譜（1小節。行がパーツ、列が拍の目盛り） */
function scoreUI(hide){
  const l=L[D.li],aid=D.si===0,dim={};(l.auto||[]).forEach(k=>dim[k]=1);
  const r=drumScore([l.p],{m:l.m,tri:l.tri,snd:D.snd,ts:true,counts:aid||hide,shade:aid,hide,dim});D.sc=r;
  $('#dscore').innerHTML=`<p class="schid">${hide?'③では楽譜をかくしています（拍の目盛りだけ）。おとまるのお手本を聞いて覚えよう。':aid?'ドラム譜：上の段＝手で叩くもの（×の玉＝シンバル）、下向きの棒＝バスドラム。下の数字は「いち・と・に・と」。':'②からは数字と線がありません。楽譜を読んで、自分で数えて叩こう。'}</p><div class="dsw">${r.svg}</div>`;
}
function phMove(bi,pos,show){const ln=$('#dscore .dph');if(!ln||!D.sc)return;ln.style.display=show?'':'none';if(show){const x=D.sc.xAt(bi,pos);ln.setAttribute('x1',x);ln.setAttribute('x2',x)}}

/* ===== 1曲叩こう！（32小節の曲を、場面ごとに練習して通す） ===== */
const SG={id:'first',bpm:96,real:116,
  sec:[{n:'イントロ',f:1,t:4,ex:'1小節目の頭でクラッシュを叩いて、曲の始まりを知らせます。4小節目はタムのフィルイン（場面と場面をつなぐ短いフレーズ）で、次のAメロへつなぎます。フィルインは「次の小節から新しい場面」という合図です（第10章）。'},
       {n:'Aメロ',f:5,t:12,ex:'歌を邪魔しないように、控えめな8ビート。3拍目の裏にもバスドラムが入ります。8小節目はタムのフィルイン。8小節を数え続けて、フィルインの場所を見失わないように（第3章）。'},
       {n:'Bメロ',f:13,t:16,ex:'バスドラムが全部の拍になり（4つ打ち）、少しずつ盛り上げます。4小節目はスネアの八分音符の連打で、サビへの勢いをつけます。'},
       {n:'サビ1',f:17,t:24,ex:'いちばん盛り上がる場面。バスドラムが2拍目の裏に入るシンコペーション（第6章）。1小節目と5小節目の頭でクラッシュ。最後の小節はタムのフィルイン。'},
       {n:'サビ2・エンディング',f:25,t:32,ex:'サビをもう一度。最後の小節は、クラッシュとバスドラムを同時に1回だけ叩いて終わります。叩いた後は、音が消えるのを待ちます。'},
       {n:'通し（1曲）',f:1,t:32,ex:'32小節を通して叩きます。場面の切り替わりのクラッシュとフィルインを忘れずに。小節を数え続けることがいちばん大事です。'}],
  parts:['cr','hh','t1','t2','sn','bd'],
  mine:{cr:true,hh:false,t1:true,t2:true,sn:true,bd:true}};
const BARDESC={A:'8ビート（3拍目の裏にもバスドラム）',B:'4つ打ちの盛り上げ',S:'サビのリズム（2拍目の裏にバスドラム）',F1:'タムのフィルイン',F2:'スネアの連打（フィルイン）',E:'最後の一打'};
(()=>{const E=[0,.5,1,1.5,2,2.5,3,3.5];
  const mk=(ty,cr)=>{const p={};
    if(ty==='A')Object.assign(p,{hh:E,bd:[0,2,2.5],sn:[1,3]});
    if(ty==='B')Object.assign(p,{hh:E,bd:[0,1,2,3],sn:[1,3]});
    if(ty==='S')Object.assign(p,{hh:E,bd:[0,1.5,2],sn:[1,3]});
    if(ty==='F1')Object.assign(p,{hh:[0,.5,1,1.5],bd:[0],sn:[1],t1:[2,2.5],t2:[3,3.5]});
    if(ty==='F2')Object.assign(p,{hh:[0,.5,1,1.5],bd:[0],sn:[1,2,2.5,3,3.5]});
    if(ty==='E')Object.assign(p,{bd:[0],cr:[0]});
    if(cr){p.cr=[0];p.hh=(p.hh||[]).filter(x=>x!==0)}
    return p};
  const PLAN=['A*','A','A','F1','A*','A','A','A','A','A','A','F1','B*','B','B','F2','S*','S','S','S','S*','S','S','F1','S*','S','S','S','S*','S','F1','E'];
  SG.arr=PLAN.map(x=>mk(x.replace('*',''),x.endsWith('*')));SG.types=PLAN.map(x=>x.replace('*',''));SG.crash=PLAN.map(x=>x.endsWith('*')||x==='E');
})();
const secOf=bar=>SG.sec.slice(0,5).find(c=>bar+1>=c.f&&bar+1<=c.t);
const barName=bar=>{const c=secOf(bar);return `${c.n}の${bar+1-c.f+1}小節目（${bar+1}小節目）`};
const SSTG=[{n:'見て叩く',ex:'楽譜（いまの小節と次の小節）の上を線が進み、叩くドラムが光ります。チェックを外したパートは、おとまるが叩きます。'},
  {n:'数えて叩く',ex:'楽譜は見えますが、線も光もありません。小節を数え続けて、クラッシュとフィルインの場所を自分で見つけます。'},
  {n:'聞いて叩く',ex:'楽譜は見えません。おとまるがその場面を1回叩いてみせるので、聞いて覚えて、続けて叩きます。'}];
const sstars=(ci,si)=>(((PROG.song||{})[ci]||[])[si]||0);
const sunlocked=(ci,si)=>si===0||sstars(ci,si-1)>=1;
function songPanel(){
  const c=SG.sec[D.sec];
  $('#dlesson').innerHTML=`<h3>12. 1曲叩こう！「${SONGS.first.t}」<span class="small">（ポップロック・4/4拍子・32小節・曲のテンポ${SG.real}）</span></h3>
  <p><b>どんな曲？</b>イントロ → Aメロ → Bメロ → サビ → サビ → エンディングと場面が変わっていく、約1分の曲です。場面ごとにドラムの叩き方が変わり、場面の変わり目でクラッシュとフィルインを叩きます。まず場面ごとに練習して、最後に「通し」で1曲叩きます。</p>
  <div class="row" style="margin:8px 0 4px"><span class="small lbl">場面</span><div class="seg dsec" id="dsec">${SG.sec.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===D.sec}">${x.n}<small>${[0,1,2].map(j=>sstars(i,j)?'●':'○').join('')}</small></button>`).join('')}</div></div>
  <p><b>${c.n}（${c.f}〜${c.t}小節目）：</b>${c.ex}</p>
  <div class="row" style="margin-top:6px"><span class="small lbl">叩くパート</span>${SG.parts.map(k=>`<label class="chip"><input type="checkbox" data-k="${k}" ${SG.mine[k]?'checked':''}>${PART[k][0]}</label>`).join('')}<span class="small">（外したパートは、おとまるが叩きます）</span></div>`;
}
function songStg(){
  $('#dstg').innerHTML=SSTG.map((x,i)=>{const ok=sunlocked(D.sec,i),st=sstars(D.sec,i);return `<button data-i="${i}" aria-pressed="${i===D.si}" class="${ok?'':'lock'}"><b>${['①','②','③'][i]} ${x.n}</b><small>${'★'.repeat(st)}${'☆'.repeat(3-st)}</small></button>`}).join('')+`<p class="small dstgx">${SSTG[Math.min(D.si,2)].ex}</p>`;
}
function songSel(){
  D.song=true;D.snd={hh:'hat',sn:'snare',bd:'kick',cr:'crash',t1:'tom1',t2:'tom2'};D.use=SG.parts.slice();D.draw=SG.parts.slice();D.snRight=false;if(D.si>2)D.si=0;
  D.bpm=SG.bpm;$('#dbpmL').value=SG.bpm;$('#dbpmLv').textContent=SG.bpm;
  songPanel();songStg();kitUI();songScore(SG.sec[D.sec].f-1,D.si===2);$('#dres').hidden=true;$('#dphase').innerHTML='';
  say(`いよいよ1曲！ まず場面「${SG.sec[D.sec].n}」の「お手本」を聞いてみよう。`,'happy');
}
$('#dlesson').addEventListener('click',e=>{const b=e.target.closest('#dsec button');if(!b)return;stop();D.sec=+b.dataset.i;D.si=0;for(let j=1;j<3;j++)if(sunlocked(D.sec,j)&&sstars(D.sec,j)===0){D.si=j;break}songSel()});
$('#dlesson').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k||!D.song)return;SG.mine[k]=e.target.checked;songScore(SG.sec[D.sec].f-1,D.si===2)});
/* 2小節ぶんの楽譜（いまの小節と次の小節） */
function songScore(bar0,hide){
  const bars=[bar0,bar0+1].filter(b=>b<32),aid=D.si===0,dim={};SG.parts.forEach(k=>{if(!SG.mine[k])dim[k]=1});
  const r=drumScore(bars.map(b=>SG.arr[b]),{m:'4/4',snd:D.snd,ts:bar0===0,counts:aid||hide,shade:aid,hide,dim,names:bars.map(b=>barName(b)+(SG.crash[b]?' ★場面の頭':'')+(/F/.test(SG.types[b])?' ★フィルイン':''))});D.sc=r;D.sb=bar0;
  $('#dscore').innerHTML=(hide?'<p class="schid">③では楽譜をかくしています。お手本を聞いて覚えよう。</p>':'')+`<div class="dsw">${r.svg}</div>`;
}
function songStart(demoOnly){
  au();stopAll();stop();
  const c=SG.sec[D.sec],si=D.si,spb=60/D.bpm,f=c.f-1,n=c.t-c.f+1,ci=4,demo=demoOnly||si===2,U=ci+(demo?n*4:0),N=demoOnly?0:n,end=demoOnly?ci+n*4:U+n*4;
  const ev=[];for(let k=0;k<end-1e-9;k++)ev.push({at:k,c:k%4===0?1:.35,quiet:k>=ci});
  const v=songVariant(SG.id,{from:c.f,to:c.t});
  const segs=demoOnly?[ci]:demo?[ci,U]:[U];
  segs.forEach((s0,si_)=>{const isDemo=demo&&si_===0;
    v.lanes.forEach(ln=>ln.notes.forEach(x=>ev.push({at:s0+x[0],type:ln.type,d:x[1],p:x[2],v:x[3]!=null?x[3]*.75:(ln.label==='メロディ'?.045:undefined)})));
    for(let b=0;b<n;b++)SG.parts.forEach(k=>(SG.arr[f+b][k]||[]).forEach(pos=>{if(isDemo||!SG.mine[k])ev.push({at:s0+b*4+pos,demo:k})}));
  });
  ev.sort((a,b)=>a.at-b.at);
  const exp=[];for(let b=0;b<N;b++)SG.parts.forEach(k=>{if(!SG.mine[k])return;(SG.arr[f+b][k]||[]).forEach(pos=>exp.push({b:U+b*4+pos,k,pos,bar:f+b,g:(f+b)*8+Math.round(pos*2),st:null,dt:null}))});
  R={on:true,song:true,l:{bl:4,step:.5,m:'4/4'},si,demoOnly,spb,t0:ac.currentTime+.25,ev,k:0,exp,U,end,ci,f,n,extra:[],timer:0,raf:0};
  R.timer=setInterval(tick,25);tick();R.raf=requestAnimationFrame(frame);
  running(true);$('#dres').hidden=true;songScore(f,si===2&&!demoOnly);
  if(!demoOnly)FS.auto();
  say(demoOnly?`「${c.n}」のお手本だよ。楽譜の★の所（場面の頭とフィルイン）に注目してね。`:si===2?'カウントの後、ぼくが1回叩くよ。続けてあなたの番！':'カウント「1・2・3・4」の後に始まるよ！','smile');
}
function songFrame(b){
  const from=b>=R.U?R.U:R.ci,inSong=b>=R.ci&&b<R.end;
  if(inSong){const bar=R.f+Math.floor((b-from)/4+1e-6),w=bar-((bar-R.f)%2);if(w!==D.sb)songScore(w,R.si===2&&!R.demoOnly)}
  {const show=inSong&&(R.demoOnly||(R.si===0&&b>=R.U)||(R.si===2&&b<R.U));if(show){const rel=((b-from)%8+8)%8;phMove(Math.floor(rel/4),rel%4,true)}else phMove(0,0,false)}
  let label='',sub='';
  if(b>=0&&b<R.ci){sub='カウント';label=Math.floor(b)+1}
  else if(inSong){const bar=R.f+Math.floor((b-from)/4+1e-6);sub=(b<R.U?'お手本・':'')+secOf(bar).n;label=R.si===0||b<R.U?`${bar+1-secOf(bar).f+1}-${Math.floor((b-from)%4)+1}`:''}
  $('#dphase').innerHTML=sub?`<small>${sub}</small><b>${label}</b>`:'';
}
function songFinish(r){
  const per={},bars={};
  r.exp.forEach(x=>{const p=per[x.k]=per[x.k]||{n:0,s:0};p.n++;const sc=x.st==='ok'?1:x.st==='good'?.6:0;p.s+=sc;const b=bars[x.bar]=bars[x.bar]||{n:0,s:0,dt:[]};b.n++;b.s+=sc;if(x.dt!=null&&x.st!=='miss')b.dt.push(x.dt)});
  const N=r.exp.length,tot=Object.values(per).reduce((a,p)=>a+p.s,0),sc=Math.max(0,(tot-.2*r.extra.length)/N),st=sc>=.88?3:sc>=.7?2:sc>=.5?1:0;
  PROG.song=PROG.song||{};PROG.song[D.sec]=PROG.song[D.sec]||[0,0,0];if(st>PROG.song[D.sec][r.si])PROG.song[D.sec][r.si]=st;ls('hk_dles',JSON.stringify(PROG));
  /* 小節ごとの帯 */
  let strip='<div class="barstrip">';for(let b=r.f;b<r.f+r.n;b++){const x=bars[b],rate=x?x.s/x.n:1,sec=secOf(b),first=b+1===sec.f;
    strip+=`<span class="${rate>=.85?'ok':rate>=.6?'good':'miss'}${first?' first':''}" title="${barName(b)}">${first?`<em>${sec.n}</em>`:''}${b+1}</span>`}
  strip+='</div><p class="small" style="margin:4px 0 0">小節ごとの出来（山吹＝ほぼぴったり、緑＝少しずれ、赤＝崩れた）。数字は曲の頭から数えた小節。</p>';
  const ptab='<div class="ptab">'+SG.parts.filter(k=>per[k]).map(k=>{const p=per[k],rate=p.s/p.n;return `<span><b>${PART[k][0]}</b>${Math.round(rate*100)}%</span>`}).join('')+'</div>';
  $('#dana').innerHTML=strip+ptab;
  const tips=[];const worst=Object.entries(bars).map(([b,x])=>({b:+b,r:x.s/x.n,dt:x.dt})).sort((a,b)=>a.r-b.r);
  const bad=worst.filter(x=>x.r<.7).slice(0,2);
  bad.forEach(x=>{const ty=SG.types[x.b],a=x.dt.length?x.dt.reduce((s,v)=>s+v,0)/x.dt.length*1000:0;
    tips.push(`${barName(x.b)}（${BARDESC[ty]}${SG.crash[x.b]&&ty!=='E'?'・頭にクラッシュ':''}）が崩れています${Math.abs(a)>=35?`（平均${Math.round(Math.abs(a))}ミリ秒${a<0?'早い':'遅い'}）`:''}。${/F/.test(ty)?'フィルインは、1・2拍目はいつもどおり、3拍目から手の動きが変わります。「さん・と・し・と」と数えながら。':x.b===0?'曲の最初の1拍目です。カウント「1・2・3・4」の次の「1」で、クラッシュとバスドラムを同時に叩きます。':SG.crash[x.b]?'場面の頭は、前の小節のフィルインの直後です。小節を数えて「次が1小節目」と準備しておきましょう。':'その場面の基本の形を、場面ごとの練習でもう一度確かめましょう。'}`)});
  const crashX=r.exp.filter(x=>x.k==='cr');if(crashX.length){const ok=crashX.filter(x=>x.st==='ok'||x.st==='good').length;tips.push(`クラッシュ（場面の頭）：${crashX.length}回中${ok}回合いました。${ok<crashX.length?'クラッシュは、新しい場面の1拍目にだけ叩きます。場面の長さ（4小節・8小節）を数えて待ちましょう（第3章・第10章）。':'場面の切り替わりが分かっています！'}`)}
  if(r.extra.length>=3)tips.push(`楽譜にない所で${r.extra.length}回叩きました。叩かない場所では、次に叩く場所を数えて待ちます。`);
  if(!bad.length&&st>=2)tips.push('どの小節も大きく崩れずに叩けています！');
  if(st===3)tips.push(D.sec<5?'この場面は完璧！ 次の場面か、テンポを上げて挑戦しよう。':D.bpm<SG.real?`1曲通して叩けました！ 次はテンポを${SG.real}（曲のテンポ）に上げて挑戦しよう。`:'曲のテンポで1曲通して叩けました！ おめでとう！');
  if($('#dtips'))$('#dtips').innerHTML=tips.map(t=>`<li>${t}</li>`).join('');
  const okN=r.exp.filter(x=>x.st==='ok').length;
  $('#dres .verdict').textContent=`${SG.sec[D.sec].n}・${SSTG[r.si].n}：${st===3?'パーフェクト！ ★★★':st===2?'グッド！ ★★☆':st===1?'クリア ★☆☆':'もう一回 ☆☆☆'}（${N}回中 ぴったり${okN}）`;
  $('#dres .fnext').hidden=!(st>=1);$('#dres .fnext').textContent=r.si<2?'次の段階へ ▶':D.sec<5?'次の場面へ ▶':'もう一度通す ▶';
  showResult($('#dres'));songPanel();songStg();songScore(r.f,false);
  say(st===3&&D.sec===5?'1曲叩けたね！ すごい！ もうドラマーだよ！':st>=2?'いいね！ 下の帯で、どの小節が崩れたか見てみよう。':'大丈夫。テンポを下げて、崩れた小節の場面だけ練習しよう。',st>=2?'happy':st===1?'smile':'oops');
}

function lessonUI(){
  if(D.li==='song'){songSel();return}
  D.song=false;const l=L[D.li];D.snd=l.snd;D.use=l.parts;D.draw=l.all;D.snRight=l.snRight;D.bpm=l.bpm;$('#dbpmL').value=l.bpm;$('#dbpmLv').textContent=l.bpm;
  $('#dlesson').innerHTML=`<h3>${D.li+1}. ${l.t}<span class="small">（${l.m}拍子・教本の${l.ch}）</span></h3><p><b>何をする？</b>${l.what}</p><p><b>何を感じる？</b>${l.feel}</p>`;
  stgUI();kitUI();scoreUI(false);$('#dres').hidden=true;$('#dphase').innerHTML='';
  say(`レッスン${D.li+1}「${l.t}」。まず「お手本」を押して聞いてみよう。それから ▶ スタート！`,'smile');
}
function listUI(){
  $('#dlist').innerHTML=L.map((l,i)=>{const s=[0,1,2,3].map(j=>stars(i,j));const done=s[3]>=1;
    return `<button data-i="${i}" aria-pressed="${i===D.li}"><b>${i+1}. ${l.t}${i>=7?'<em class="adv">発展</em>':''}</b><span class="mg">${l.m}拍子・${l.ch}</span><small>${s.map(x=>x?'●':'○').join('')}${done?' 完了':''}</small></button>`}).join('')+`<button data-i="song" class="songbtn" aria-pressed="${D.li==='song'}"><b>12. 1曲叩こう！「${SONGS.first.t}」<em class="adv">発展</em></b><span class="mg">ポップロック・32小節・ここまでの総まとめ</span><small>${SG.sec.map((_,i)=>sstars(i,1)?'●':'○').join('')}${sstars(5,1)?' 完了':''}</small></button>`;
}
function stgUI(){
  $('#dstg').innerHTML=STG.map((s,i)=>{const ok=unlocked(D.li,i),st=stars(D.li,i);
    return `<button data-i="${i}" aria-pressed="${i===D.si}" class="${ok?'':'lock'}"><b>${['①','②','③','④'][i]} ${s.n}</b><small>${'★'.repeat(st)}${'☆'.repeat(3-st)}</small></button>`}).join('')+`<p class="small dstgx">${STG[D.si].ex}${D.si===3?`（曲：「${SONGS[L[D.li].song].t}」）`:''}</p>`;
}
$('#dlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stop();if(b.dataset.i==='song'){D.li='song';D.sec=D.sec||0;D.si=0;listUI();songSel();return}D.li=+b.dataset.i;D.si=0;for(let j=1;j<4;j++)if(unlocked(D.li,j)&&stars(D.li,j)===0){D.si=j;break}listUI();lessonUI()});
$('#dstg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(D.song){if(!sunlocked(D.sec,i)){say('前の段階で星を1つ取ると、この段階に進めるよ。','think');return}stop();D.si=i;songStg();songScore(SG.sec[D.sec].f-1,i===2);$('#dres').hidden=true;return}if(!unlocked(D.li,i)){say('前の段階で星を1つ取ると、この段階に進めるよ。','think');return}stop();D.si=i;stgUI();scoreUI(i===2);$('#dres').hidden=true;
  say(['楽譜と光を見ながら叩いてみよう。','今度は目印なし。クリックを聞いて、自分で数えてね。','楽譜はかくしたよ。お手本を聞いて覚えてね。','曲と一緒に叩こう！ 叩かないパートは、ぼくが叩くよ。'][i],'smile')});
$('#dbpmL').oninput=e=>{D.bpm=+e.target.value;$('#dbpmLv').textContent=D.bpm};

/* 叩く */
function flashPart(id,cls='hit'){const el=$(`#dkit .dp[data-k="${id}"]`);if(el){el.classList.remove('hit','auto');void el.getBoundingClientRect();el.classList.add(cls)}}
function hit(id){
  const snd=D.mode!=='free'&&D.snd[id]?D.snd[id]:PART[id][2];
  au();sound(snd,ac.currentTime+.003,.2,null,VOL[snd]);flashPart(id);
  if(R&&R.on)judge(id);
  if(D.mode==='free'&&BP&&BP.on)rec(id);
}
$('#dkit').addEventListener('pointerdown',e=>{const p=e.target.closest('.dp');if(!p||p.closest('.off'))return;e.preventDefault();hit(p.dataset.k)});
const visible=()=>{const s=$('#drums');return s&&!s.hidden};
document.addEventListener('keydown',e=>{if(!visible()||e.repeat||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea'))return;const k=e.key===' '?'F':e.key.toUpperCase();const id=Object.keys(PART).find(i=>PART[i][1]===k);if(!id)return;if(D.mode!=='free'&&!D.use.includes(id))return;e.preventDefault();hit(id)});

/* レッスンの進行（カウント → [お手本] → あなたの番） */
let R=null;
function running(on){$('#dgo').textContent=on?'■ やめる':'▶ スタート';$('#dgo').classList.toggle('alt',on);$('#ddemo').disabled=on;$('#ddemo').hidden=D.mode==='free'}
function start(demoOnly){
  if(D.song)return songStart(demoOnly);
  au();stopAll();stop();
  const l=L[D.li],si=D.si,bl=l.bl,step=l.step,spb=60/D.bpm;
  const ci=bl,demo=demoOnly||si===2?2:0,U=ci+demo*bl,N=demoOnly?0:si===3?SONGS[l.song].bars*2:4,end=U+N*bl;
  const ev=[];
  /* クリック（拍）。6/8は八分音符ごと */
  const cs=l.m==='6/8'?.5:1;for(let k=0;k<end-1e-9;k+=cs){const inb=k%bl;ev.push({at:k,f:()=>0,c:inb<1e-9?1:(l.m==='6/8'&&Math.abs(inb-1.5)<1e-9)?.6:.35})}
  /* お手本 */
  for(let r=0;r<demo;r++)l.all.forEach(k=>l.p[k].forEach(pos=>ev.push({at:ci+r*bl+pos,demo:k})));
  if(!demoOnly)for(let r=0;r<N;r++)l.auto.forEach(k=>l.p[k].forEach(pos=>ev.push({at:U+r*bl+pos,demo:k})));
  /* 曲の伴奏（④） */
  if(si===3&&!demoOnly){const s=SONGS[l.song],v=songVariant(l.song,{});
    for(let rep=0;rep*s.len<N*bl-1e-9;rep++)v.lanes.forEach(ln=>{const dk=Object.keys(TO_PART).find(k=>SNDNAME[k]===ln.label);if(dk&&l.p[TO_PART[dk]])return;
      ln.notes.forEach(n=>{const at=U+rep*s.len+n[0];if(at<end-1e-9)ev.push({at,type:ln.type,d:n[1],p:n[2],v:n[3]!=null?n[3]*.8:(ln.label==='メロディ'?.045:undefined),auto:dk?TO_PART[dk]:null})})});
  }
  ev.sort((a,b)=>a.at-b.at);
  const exp=[];for(let r=0;r<N;r++)l.parts.forEach(k=>l.p[k].forEach(pos=>exp.push({b:U+r*bl+pos,k,pos,st:null,dt:null})));
  R={on:true,l,si,demoOnly,spb,t0:ac.currentTime+.25,ev,k:0,exp,U,end,ci,demo,N,extra:[],timer:0,raf:0,lastCount:''};
  R.timer=setInterval(tick,25);tick();R.raf=requestAnimationFrame(frame);
  running(true);$('#dres').hidden=true;scoreUI(si===2&&!demoOnly);
  if(!demoOnly)FS.auto();
  say(demoOnly?'お手本を2小節叩くよ。楽譜の線と、光るドラムを見ててね。':si===2?'カウントの後、ぼくが2小節叩くよ。よく聞いて、続けてあなたが4小節叩いてね。':'カウント「'+(l.m==='6/8'?'1〜6':l.bl===3?'1・2・3':l.bl===2?'1・2':'1・2・3・4')+'」の後に、あなたの番だよ。','smile');
}
function tick(){
  const hz=ac.currentTime+.2;
  while(R.k<R.ev.length){const e=R.ev[R.k],t=R.t0+e.at*R.spb;if(t>hz)break;R.k++;
    if(e.c!=null)click(t,e.c);
    else if(e.demo){const k=e.demo,snd=D.snd[k];sound(snd,t,.2,null,VOL[snd]);vis(t,()=>flashPart(k,'auto'))}
    else{sound(e.type,t,e.d*R.spb,e.p,e.v);if(e.auto)vis(t,()=>flashPart(e.auto,'auto'))}}
}
const bNow=()=>(nowA()-R.t0)/R.spb;
function frame(){
  if(!R||!R.on)return;
  const b=bNow(),l=R.l,si=R.si,bl=l.bl;
  /* ミスの判定 */
  R.exp.forEach(x=>{if(!x.st&&(b-x.b)*R.spb>.2){x.st='miss';cell(x.k,x.pos,'miss',x)}});
  if(R.song){songFrame(b);const due=new Set();if(si===0&&!R.demoOnly)R.exp.forEach(x=>{if(!x.st&&x.b-b<.22&&x.b-b>-.15)due.add(x.k)});$$('#dkit .dp').forEach(el=>el.classList.toggle('tg',due.has(el.dataset.k)));if(!R.youSaid&&b>=R.U&&!R.demoOnly){R.youSaid=1;say('あなたの番！ 場面の変わり目に注意してね。','happy')}if(b>=R.end+.3){R.demoOnly?endDemo():finish();return}R.raf=requestAnimationFrame(frame);return}
  /* いまの場所 */
  let label='',sub='';
  if(b<0){}
  else if(b<R.ci){label=cnt(l,Math.floor(b/(l.m==='6/8'?.5:1))*(l.m==='6/8'?.5:1));sub='カウント'}
  else if(b<R.U){sub='お手本';label=cnt(l,Math.floor(((b-R.ci)%bl)/l.step+1e-6)*l.step)}
  else if(b<R.end){sub=R.demoOnly?'':'あなたの番';const showCount=si===0||R.demoOnly;label=showCount?cnt(l,Math.floor(((b-R.U)%bl)/l.step+1e-6)*l.step):'';
    if(!R.youSaid&&!R.demoOnly){R.youSaid=1;say(si===0?'今だよ！ 光ったドラムを叩いてね。':si===1?'自分で「いち・と・に・と」と数えてね！':si===2?'あなたの番！ お手本と同じように。':'曲に乗って叩こう！','happy')}}
  $('#dphase').innerHTML=sub?`<small>${sub}</small><b>${label}</b>`:'';
  /* 楽譜の線（①とお手本のときだけ） */
  {const show=((si===0&&b>=R.U)||(b>=R.ci&&b<R.U&&si!==2)||(R.demoOnly&&b>=R.ci))&&b<R.end;const from=b>=R.U?R.U:R.ci;phMove(0,((b-from)%bl+bl)%bl,show)}
  /* 光（①とお手本） */
  const glowOn=si===0&&b>=R.U-.3||R.demoOnly;const due=new Set();
  if(glowOn&&!R.demoOnly)R.exp.forEach(x=>{if(!x.st&&x.b-b<.22&&x.b-b>-.15)due.add(x.k)});
  $$('#dkit .dp').forEach(el=>el.classList.toggle('tg',due.has(el.dataset.k)));
  if(b>=R.end+.3){R.demoOnly?endDemo():finish();return}
  R.raf=requestAnimationFrame(frame);
}
function cell(k,pos,cls,x){if(!R||R.si===2)return;let bi=0,slot=Math.round(pos/R.l.step);
  if(R.song){if(!x)return;bi=x.bar-D.sb;slot=Math.round(x.pos*2);if(bi<0||bi>1)return}
  const c=$(`#dscore .nh[data-bar="${bi}"][data-k="${k}"][data-s="${slot}"]`);if(!c)return;c.classList.remove('ok','good','miss');void c.getBoundingClientRect();c.classList.add(cls)}
function judge(k){
  const b=bNow();if(b<R.U-.5||R.demoOnly)return;if(R.song&&!SG.mine[k])return;
  let best=null;for(const x of R.exp){if(x.st||x.k!==k)continue;const dt=(b-x.b)*R.spb;if(Math.abs(dt)<=.2&&(!best||Math.abs(dt)<Math.abs(best.dt)))best={x,dt}}
  if(!best){const l=R.l,pos=((Math.round((b-R.U)/l.step)*l.step)%l.bl+l.bl)%l.bl;R.extra.push({k,pos});if(!R.song)cell(k,pos,'x');return}
  const{x,dt}=best;x.dt=dt;x.st=Math.abs(dt)<=.07?'ok':Math.abs(dt)<=.14?'good':'off';cell(k,x.pos,x.st==='ok'?'ok':x.st==='good'?'good':'miss',x);
}
function stop(){if(!R)return;R.on=false;clearInterval(R.timer);cancelAnimationFrame(R.raf);running(false);$('#dphase').innerHTML='';$$('#dkit .dp').forEach(el=>el.classList.remove('tg'));phMove(0,0,false);R=null}
function endDemo(){stop();say('今のがお手本。楽譜のどの丸で、どのドラムが鳴ったか分かった？ ▶ スタートで、あなたの番！','happy')}

/* 結果：音楽の言葉で返す */

/* 叩いたタイミングの流れ（ずれをミリ秒で時間順に並べる） */
function flowGraph(r){
  const xs=r.exp.filter(x=>x.dt!=null&&x.st!=='miss');if(xs.length<4)return '';
  const b0=Math.min(...r.exp.map(x=>x.b)),b1=Math.max(...r.exp.map(x=>x.b)),W=660,H=150,M=36,lim=.15;
  const X=b=>M+30+(b-b0)/Math.max(1e-6,b1-b0)*(W-M*2-30),Y=dt=>H/2-Math.max(-lim,Math.min(lim,dt))/lim*(H/2-14);
  const parts=[...new Set(xs.map(x=>x.k))],col=['var(--red)','#3d6fa6','#c98316','#0c8578'];
  let s=`<svg viewBox="0 0 ${W} ${H}" class="fgsvg"><rect x="${M+30}" y="${Y(.035)}" width="${W-M*2-30}" height="${Y(-.035)-Y(.035)}" fill="currentColor" opacity=".07"/>`;
  s+=`<line x1="${M+30}" x2="${W-M}" y1="${H/2}" y2="${H/2}" stroke="currentColor" opacity=".5"/><text x="${M+24}" y="${H/2+4}" text-anchor="end" font-size="11" fill="currentColor">ぴったり</text><text x="${M+24}" y="18" text-anchor="end" font-size="11" fill="currentColor">遅い↑</text><text x="${M+24}" y="${H-8}" text-anchor="end" font-size="11" fill="currentColor">早い↓</text>`;
  const bl=r.l.bl;for(let b=Math.ceil(b0/bl)*bl;b<=b1;b+=bl)s+=`<line x1="${X(b)}" x2="${X(b)}" y1="6" y2="${H-6}" stroke="currentColor" opacity=".18"/>`;
  parts.forEach((k,pi)=>{const ps=xs.filter(x=>x.k===k).sort((a,b)=>a.b-b.b);
    s+=`<polyline points="${ps.map(x=>X(x.b)+','+Y(x.dt)).join(' ')}" fill="none" stroke="${col[pi%4]}" stroke-width="1.5" opacity=".55"/>`+ps.map(x=>`<circle cx="${X(x.b)}" cy="${Y(x.dt)}" r="3.2" fill="${col[pi%4]}"/>`).join('')});
  s+='</svg>';
  const leg=parts.map((k,pi)=>`<span><i style="background:${col[pi%4]}"></i>${SNDNAME[D.snd[k]]}</span>`).join('');
  return `<h4>叩いたタイミングの流れ</h4><p class="small">点＝1回の打撃。上は遅れ、下は早すぎ。灰色の帯の中ならほぼぴったり。</p>${s}<div class="fgleg">${leg}</div>`;
}
function finish(){
  const r=R;stop();if(r.song){songFinish(r);return}const l=r.l;
  const N=r.exp.length,ok=r.exp.filter(x=>x.st==='ok').length,gd=r.exp.filter(x=>x.st==='good').length;
  const sc=Math.max(0,(ok+.6*gd-.2*r.extra.length)/N),st=sc>=.9?3:sc>=.72?2:sc>=.5?1:0;
  PROG[D.li]=PROG[D.li]||[0,0,0,0];if(st>PROG[D.li][r.si])PROG[D.li][r.si]=st;ls('hk_dles',JSON.stringify(PROG));
  /* 位置ごとの集計 */
  const cols=Math.round(l.bl/l.step),cellStat={};
  r.exp.forEach(x=>{const key=x.k+'|'+Math.round(x.pos/l.step);const c=cellStat[key]=cellStat[key]||{k:x.k,pos:x.pos,n:0,ok:0,gd:0,dts:[]};c.n++;if(x.st==='ok')c.ok++;if(x.st==='good')c.gd++;if(x.dt!=null&&x.st!=='miss')c.dts.push(x.dt)});
  const exStat={};r.extra.forEach(e=>{const key=e.k+'|'+Math.round(e.pos/l.step);exStat[key]=(exStat[key]||0)+1});
  let g=`<div class="sc res" style="--n:${cols}"><div class="scl"></div><div class="scg sch">${Array.from({length:cols},(_,i)=>{const c=cnt(l,i*l.step);return `<span class="${/^\d/.test(c)?'bt':''}">${c}</span>`}).join('')}</div>`;
  l.parts.forEach(k=>{g+=`<div class="scl">${SNDNAME[D.snd[k]]}</div><div class="scg">${Array.from({length:cols},(_,i)=>{const c=cellStat[k+'|'+i],ex=exStat[k+'|'+i];
    if(c){const rate=(c.ok+c.gd*.6)/c.n,avg=c.dts.length?c.dts.reduce((a,b)=>a+b,0)/c.dts.length*1000:0;
      const sym=rate>=.9?'◎':rate>=.6?'○':rate>=.3?'△':'×',cls=rate>=.9?'ok':rate>=.6?'good':'miss',dir=c.dts.length&&Math.abs(avg)>=35?(avg<0?'<i>早</i>':'<i>遅</i>'):'';
      return `<span class="c r-${cls}">${sym}${dir}</span>`}
    return `<span class="c">${ex?`<em>よぶん${ex}</em>`:''}</span>`}).join('')}</div>`});
  g+='</div><p class="small" style="margin:4px 0 0">◎ほぼぴったり　○少しずれ　△半分くらい合った　×合わなかった　「早」「遅」は平均で35ミリ秒以上ずれた所</p>';
  $('#dana').innerHTML=g;
  $('#dflowg').innerHTML=flowGraph(r);
  /* 言葉のまとめ */
  const tips=[],cs=Object.values(cellStat);
  const rate=c=>(c.ok+c.gd*.6)/c.n,avg=c=>c.dts.length?c.dts.reduce((a,b)=>a+b,0)/c.dts.length*1000:0;
  const heads=cs.filter(c=>Math.abs(c.pos-Math.round(c.pos))<1e-6),offs=cs.filter(c=>Math.abs(c.pos-Math.round(c.pos))>1e-6);
  if(heads.length&&heads.every(c=>rate(c)>=.75))tips.push('拍の頭（表拍）は、しっかり合っています。拍が体に入ってきています。');
  else if(heads.length){const w=heads.sort((a,b)=>rate(a)-rate(b))[0],a=avg(w);tips.push(`${SNDNAME[D.snd[w.k]]}の${posName(l,w.pos)}${Math.abs(a)>=35?`が平均${Math.round(Math.abs(a))}ミリ秒${a<0?'早い':'遅い'}です`:'が合いにくいようです'}。拍の頭は、クリックと同時に鳴る場所です。クリックを足で踏みながら叩いてみましょう（第2章）。`)}
  if(offs.length){const w=offs.slice().sort((a,b)=>rate(a)-rate(b))[0],a=avg(w);
    if(rate(w)<.75||Math.abs(a)>=35){
      const adv=l.m==='6/8'?'八分音符を「いち・に・さん・し・ご・ろく」と1つずつ数えると、場所がはっきりします（第7章）。':l.tri?'1拍を「タ・タ・タ」の3つに等しく分けて、その何番目かを数えます（第7章）。':'裏拍は、拍と拍のちょうど真ん中です。「いち・と・に・と」と声に出して、「と」で叩きましょう（第5章）。';
      tips.push(`${SNDNAME[D.snd[w.k]]}の${posName(l,w.pos)}${Math.abs(a)>=35?`が平均${Math.round(Math.abs(a))}ミリ秒${a<0?'早い':'遅い'}です`:'が合いにくいようです'}。${adv}`)}}
  {const on=r.exp.filter(x=>x.dt!=null&&x.st!=='miss'&&Math.abs(x.pos-Math.round(x.pos))<1e-6),of=r.exp.filter(x=>x.dt!=null&&x.st!=='miss'&&Math.abs(x.pos-Math.round(x.pos))>1e-6);
    const m=a=>a.reduce((p,x)=>p+x.dt,0)/a.length*1000;
    if(on.length>=3&&of.length>=3&&m(of)-m(on)>=30)tips.push(`裏拍（「と」）が表拍より平均${Math.round(m(of)-m(on))}ミリ秒遅れています。1回叩くごとに手が止まり、止まった分だけ次が遅れている形です。叩かない間も手を上下に動かし続け、その動きのいちばん下で叩くと、間隔がそろいます。テンポを60〜70に下げ、「いち・と・に・と」と声に出しながら試しましょう。`)}
  const late=cs.filter(c=>c.dts.length&&avg(c)>=35).length,early=cs.filter(c=>c.dts.length&&avg(c)<=-35).length;
  if(early>=2&&early>late)tips.push('全体に少し早め（急ぎがち）です。次の拍を「待つ」つもりで叩くと落ち着きます。');
  if(late>=2&&late>early)tips.push('全体に少し遅めです。1つ前の拍のうちに、次に叩くドラムを準備しておきましょう。');
  const exs=Object.entries(exStat).sort((a,b)=>b[1]-a[1]);
  if(exs.length){const[key,n]=exs[0],[k,i]=key.split('|');tips.push(`叩かない所（${SNDNAME[D.snd[k]]}の${posName(l,i*l.step)}）で${n}回叩きました。楽譜で、その場所が空いていることを確かめましょう。`)}
  if(st===3)tips.push(r.si<3?'次の段階では目印が減ります。今の感覚を、目ではなく数えることで再現してみましょう。':'このレッスンは完了です！ 次のレッスンに進みましょう。');
  if($('#dtips'))$('#dtips').innerHTML=tips.map(t=>`<li>${t}</li>`).join('');
  $('#dres .verdict').textContent=`${STG[r.si].n}：${st===3?'パーフェクト！ ★★★':st===2?'グッド！ ★★☆':st===1?'クリア ★☆☆':'もう一回 ☆☆☆'}（${N}回中 ぴったり${ok}・少しずれ${gd}）`;
  $('#dres .fnext').hidden=!(st>=1&&(r.si<3||D.li<L.length-1));$('#dres .fnext').textContent=r.si<3?'次の段階へ ▶':'次のレッスンへ ▶';
  showResult($('#dres'));listUI();stgUI();scoreUI(false);
  say(st>=2?'いいね！ 下の表で、拍のどこが合っていたか見てみよう。':st===1?'できたね！ 表で「△」や「早」の所を確かめよう。':'大丈夫。テンポを下げて、表で「×」の場所を意識してもう一回！',st>=2?'happy':st===1?'smile':'oops');
}

/* 全画面のまま、レッスン・段階・テンポを選ぶ */
InstNav({mode:'#dmode',nav:'#dfsnav',list:'#dlist',stg:'#dstg',range:'#dbpmL',tempoBox:'#dtsel',base:()=>D.li==='song'?null:L[D.li].bpm,
  label:b=>(b.dataset.i==='song'?'1曲叩こう':(+b.dataset.i+1)+'. '+L[+b.dataset.i].t)+(b.querySelector('.adv')?'<em class="adv">発展</em>':'')+`<small>${(b.querySelector('small')?.textContent||'').replace(' 完了','✓')}</small>`});
const FS=FullPlay($('#dplay'),{close:()=>{stop();if(BP&&BP.on)BP.stop()}});
$('#dres .fagain').onclick=()=>{$('#dres').hidden=true;start(false)};
$('#dres .fnext').onclick=()=>{if(D.song){$('#dres').hidden=true;if(D.si<2)D.si++;else if(D.sec<5){D.sec++;D.si=0}songSel();return}if(D.si<3){D.si++;stgUI();scoreUI(D.si===2)}else{D.li++;D.si=0;listUI();lessonUI()}$('#dres').hidden=true;stgUI()};
$('#dres .fclose').onclick=()=>{$('#dres').hidden=true};
$('#dgo').onclick=()=>{if(R&&R.on){stop();say('また叩いてね。','smile');return}if(BP&&BP.on){BP.stop();return}if(D.mode==='free'){FS.auto();freeStart();return}start(false)};
$('#ddemo').onclick=()=>{if(!R)start(true)};

/* 自由に叩く：メトロノーム・伴奏と、叩いた場所の記録 */
let BP=null,HITS=[];
const ORDER=['step','march','waltz','rock','edm','lofi','drive','reggae','boat','shuffle'];
const RROWS=['cr','rd','hh','t1','t2','sn','ft','bd'];
function freeStart(){
  const id=$('#dback').value,met=$('#dmet').checked;
  if(!id&&!met){say('ドラムはいつでも叩けるよ！ メトロノームか伴奏を選んで ▶ を押すと、拍に合わせて叩いた場所が記録されるよ。','think');return}
  const s=id?SONGS[id]:null,bl=s?s.bl:4,len=s?s.len:bl*2,bpm=s?s.bpm:+$('#dbpm').value,six=s&&s.m==='6/8',step=six?.5:1,ev=[];
  if(met)for(let k=0;k<len;k+=step){const inb=k%bl;ev.push({c:1,at:k,v:inb===0?1:six&&inb===1.5?.6:.35})}
  if(s){const v=songVariant(id,{});v.lanes.forEach(ln=>{if(Object.values(SNDNAME).includes(ln.label))return;ln.notes.forEach(n=>ev.push({type:ln.type,at:n[0],d:n[1],p:n[2],v:ln.label==='メロディ'?.05:n[3]}))})}
  D.fb={bl,step,six,win:bl*2};HITS=[];
  au();stopAll();BP=Player({bpm:()=>bpm,len:()=>len,events:()=>ev,play(e,t,spb){if(e.c)click(t,e.v);else sound(e.type,t,e.d*spb,e.p,e.v)},
    frame(pos,loop,b){D.fb.b=b;drawRec();$('#dphase').innerHTML=pos<0?'':`<small>${Math.floor(pos/bl+1e-6)+1}小節目</small><b>${six?Math.floor((pos%bl)/.5+1e-6)+1:Math.floor(pos%bl+1e-6)+1}</b>`},
    state(on){running(on);if(!on)$('#dphase').innerHTML=''}});
  BP.start();$('#drec').hidden=false;
  say(s?`「${s.t}」の伴奏（ドラム抜き）を流すよ。レッスンで覚えた形で、ドラムを付けてみよう！`:'メトロノームに合わせて叩いてみて。1拍目は高い音で鳴るよ。','happy');
}
function rec(k){HITS.push({k,b:BP.beatNow()});HITS=HITS.filter(h=>D.fb.b-h.b<D.fb.win*2)}
function drawRec(){
  const f=D.fb;if(!f)return;const w=f.win,cyc=Math.floor(f.b/w);
  let grid='';for(let k=0;k<w;k+=f.step){const bar=Math.abs(k%f.bl)<1e-6;grid+=`<i class="${bar?'gb':''}" style="left:${k/w*100}%"><span>${f.six?Math.round((k%f.bl)/.5)+1:Math.round(k%f.bl)+1}</span></i>`}
  const dots=HITS.map(h=>{const c=Math.floor(h.b/w),r=RROWS.indexOf(h.k);if(c<cyc-1||r<0)return '';const x=((h.b%w)+w)%w/w*100;return `<b class="r-${h.k}" style="left:${x}%;top:${r*18+6}px;opacity:${c===cyc?1:.3}"></b>`}).join('');
  $('#drec').innerHTML=`<p class="small" style="margin:0 0 4px">2小節の記録（濃い点＝今回、薄い点＝前の2小節）</p><div class="rgrid">${RROWS.map((k,i)=>`<span class="rl" style="top:${i*18}px">${PART[k][0]}</span>`).join('')}<div class="rin">${grid}${dots}<i class="rnow" style="left:${((f.b%w)+w)%w/w*100}%"></i></div></div>`;
}
$('#dback').innerHTML='<option value="">伴奏なし</option>'+ORDER.map(id=>`<option value="${id}">${SONGS[id].t}（${SONGS[id].g}）</option>`).join('');
$('#dback').onchange=()=>{const id=$('#dback').value;if(BP&&BP.on)BP.stop();if(id){$('#dbpm').value=SONGS[id].bpm;$('#dbpmv').textContent=SONGS[id].bpm}};
$('#dbpm').oninput=e=>{$('#dbpmv').textContent=e.target.value};

const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$(id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b)});
seg('#dmode',b=>{stop();if(BP&&BP.on)BP.stop();D.mode=b.dataset.m;const fr=D.mode==='free';$('#dles').hidden=fr;$('#dfree').hidden=!fr;$('#dres').hidden=true;$('#dphase').innerHTML='';
  $('#drec').hidden=true;$('#dscore').hidden=fr;$('#dstage').classList.toggle('free',fr);running(false);
  if(fr){D.song=false;kitUI();say('好きな所を叩いてみて！ シンバルもタムも鳴るよ。','happy')}else lessonUI()});

/* ドラム譜の読み方（楽器モード専用の教材） */
(()=>{
  const pos=[['cr','クラッシュ','線の上に1本足した線（加線）の上・×'],['hh','ハイハット','いちばん上の線の上・×'],['t1','タム1','上から1つ目の間'],['t2','タム2','上から2本目の線'],['sn','スネア','真ん中の間（上から3つ目）'],['bd','バスドラム','いちばん下の間・棒が下向き']];
  let g='';for(let i=0;i<5;i++)g+=`<line x1="10" x2="610" y1="${30+i*12}" y2="${30+i*12}" stroke="currentColor" stroke-width="1" opacity=".75"/>`;
  const P={cr:10,hh:9,t1:7,t2:6,sn:5,bd:1};
  pos.forEach(([k,n,where],i)=>{const x=60+i*98,y=78-P[k]*6;
    if(k==='cr')g+=`<line x1="${x-11}" x2="${x+11}" y1="18" y2="18" stroke="currentColor" stroke-width="1"/>`;
    g+=DX[k]?`<path d="M${x-6} ${y-5} L${x+6} ${y+5} M${x-6} ${y+5} L${x+6} ${y-5}" stroke="currentColor" stroke-width="2.2"/>`:`<ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.8" transform="rotate(-20 ${x} ${y})" fill="currentColor"/>`;
    g+=k==='bd'?`<line x1="${x-6}" x2="${x-6}" y1="${y}" y2="${y+30}" stroke="currentColor" stroke-width="1.4"/>`:`<line x1="${x+6}" x2="${x+6}" y1="${y}" y2="${y-30}" stroke="currentColor" stroke-width="1.4"/>`;
    g+=`<text x="${x}" y="${k==='bd'?128:112}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${n}</text>`});
  const ex=drumScore([{hh:[0,.5,1,1.5,2,2.5,3,3.5],sn:[1,3],bd:[0,2,2.5]}],{m:'4/4',ts:true,counts:true,shade:true});
  $('#dreadc').innerHTML=`<p><b>1. 高さは「どのドラムか」を表す</b>ピアノの楽譜と違い、ドラム譜では五線の上の高さが<b>音の高さではなく、どのドラムを叩くか</b>を表します。</p>
  <svg class="dkey" viewBox="0 0 620 136" role="img" aria-label="ドラム譜の位置と楽器">${g}</svg>
  <ul><li><b>×の形の玉</b>はシンバル類（ハイハット・クラッシュ）。丸い黒い玉は太鼓です。</li><li><b>棒が上向き</b>の音は手で、<b>下向き</b>の音（バスドラム）は足で叩きます。このサイトでは両方とも指でタップします。</li><li><b>同じ縦の位置にある玉は、同時に</b>叩きます。</li></ul>
  <p><b>2. 長さと場所は、リズム編と同じ音符で読む</b>四分音符（黒い玉＋棒）＝1拍、八分音符（旗1本、2つ並ぶと横線＝連桁でつながる）＝半拍、休符＝そこでは叩かない。ドラムの音はすぐ消えるので、音符の長さは「次に叩くまでの間隔」と考えます（リズム編 第4章・第5章）。</p>
  <p><b>3. 例：8ビートの1小節</b>下の数字「1・と・2・と…」の上にある玉を、その場所で叩きます。上の段のハイハットは八分音符で毎回、スネアは2と4、バスドラムは1と3と「3と」です。</p>
  <div class="dsw">${ex.svg}</div>
  <p class="small">楽器モードの楽譜は、1拍の幅がそろうように並べています。本物の楽譜では、間隔は長さどおりとは限りません（リズム編 第4章）。</p>`;
  const d=$('#dread');if(!ls('hk_dread')){d.open=true}d.addEventListener('toggle',()=>{if(!d.open)ls('hk_dread','1')});
})();
D.sec=0;D.li=Math.max(0,L.findIndex((_,i)=>stars(i,3)<1));if(D.li<0)D.li=0;
for(let j=1;j<4;j++)if(unlocked(D.li,j)&&stars(D.li,j)===0){D.si=j;break}
listUI();lessonUI();
})();

$('#dfsgo').onclick=()=>{if(!$('#dplay').classList.contains('full'))$('#dfull').click()};
