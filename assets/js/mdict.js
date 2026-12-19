/* 総合編② 楽譜づくり：聞いた1小節を、長さ→高さの順に音符で組み立てる */
(()=>{
if(!document.getElementById('mdict'))return;
const PAL={1:[[1,'四分音符','1拍'],[2,'二分音符','2拍'],[1,'四分休符','1拍','r']],2:[[1,'四分音符','1拍'],[.5,'八分音符','半拍'],[2,'二分音符','2拍'],[1,'四分休符','1拍','r']],3:[[1,'四分音符','1拍'],[.5,'八分音符','半拍'],[1.5,'付点四分音符','1拍半'],[2,'二分音符','2拍'],[1,'四分休符','1拍','r']]};
const GL={1:'q',2:'h',.5:'e',1.5:'dq'};
const S={lvl:1,ans:null,mine:[],sel:0,done:false};
const L=Ladder($('#mlad'));
const FL=Flow($('#mflow'),[['お題を聞く','基準の音階とカウントのあとに、1小節のメロディが鳴ります。'],['リズムを書く','音が始まった拍に合わせて、長さを選んで並べます（1回目はリズムだけに集中）。'],['高さを決める','長さを選んだら、その音の段（ドレミ）を押します。押した段の音が鳴るので、お題と比べられます。'],['答え合わせ','リズムと高さを、別々に採点します。']]);
const used=()=>S.mine.reduce((a,x)=>a+x[1],0);
function pal(){$('#mpal').innerHTML=PAL[S.lvl].map((p,i)=>`<button data-i="${i}" aria-pressed="${i===S.sel}" class="${p[3]?'rs':''}">${glyph(p[3]?'rq':GL[p[0]])}<span><b>${p[1]}</b><small>${p[2]}</small></span></button>`).join('')}
function drawMine(){
  const rem=4-used();
  $('#mmine').innerHTML=mxScore(S.mine,{len:4,names:true}).svg;
  $('#mrem').textContent=rem>1e-6?`（あと${rem}拍）`:'（1小節ぴったり）';
  L.allow(PAL[S.lvl][S.sel][3]?[]:(S.lvl===1?[0,1,2,3,4]:null));
}
function add(g){
  if(!S.ans){$('#mvd').textContent='先に「お題を出す」を押してください。';return}
  const p=PAL[S.lvl][S.sel],rem=4-used();
  if(p[0]>rem+1e-6){$('#mvd').textContent=rem<1e-6?'小節はもういっぱいです。「答え合わせ」を押してください。':`${p[1]}（${p[2]}）は入りきりません。あと${rem}拍です。`;return}
  S.mine.push([used(),p[0],p[3]?null:g]);if(!p[3])mxPlay([[0,p[0],g]],{countIn:0});
  FL.set(2);drawMine();
}
function next(){
  S.ans=mxGen(S.lvl,1);if(S.lvl===1)S.ans.forEach(x=>{if(x[2]>4)x[2]=4});
  if(S.lvl>1&&Math.random()<.25){/* ときどき休符を入れる */const i=Math.floor(Math.random()*S.ans.length);if(S.ans[i][1]===1&&i!==0)S.ans[i][2]=null}
  S.mine=[];S.done=false;$('#mans').hidden=true;['#magain','#mrhy','#mpit'].forEach(q=>$(q).disabled=false);
  $('#mv').textContent='？';$('#mvd').textContent='1回目はリズム（音が始まる拍）に集中して聞きましょう。';drawMine();play('both');
}
function play(mode,ref=true){FL.set(0);mxPlay(S.ans,{mode,ref,onEnd:()=>FL.set(1)})}
function check(){
  if(!S.ans)return;if(4-used()>1e-6){$('#mvd').textContent=`まだ${4-used()}拍あいています。小節がぴったり埋まってから答え合わせします。`;return}
  S.done=true;FL.set(3);
  const key=m=>m.map(x=>`${x[0]}:${x[1]}:${x[2]==null?'r':'n'}`).join('|'),rOK=key(S.mine)===key(S.ans);
  let pMsg='',pOK=false;
  if(rOK){const bad=S.ans.map((x,i)=>x[2]!=null&&x[2]!==S.mine[i][2]?i:-1).filter(i=>i>=0);pOK=!bad.length;
    pMsg=pOK?'高さ：すべて正解。':'高さ：'+bad.map(i=>`${i+1}番目は「${DEGJ(S.mine[i][2])}」ではなく「${DEGJ(S.ans[i][2])}」`).join('、')+'。'}
  else{const on=S.ans.map(x=>x[0]),mine=S.mine.map(x=>x[0]),miss=on.filter(b=>!mine.includes(b)),extra=mine.filter(b=>!on.includes(b));
    const pos=b=>`${Math.floor(b)+1}拍目${b%1?'の裏（と）':''}`;
    pMsg=(miss.length?`お題には ${miss.map(pos).join('・')} で始まる音があります。`:'')+(extra.length?`${extra.map(pos).join('・')} で始まる音は、お題にはありません。`:'')+(!miss.length&&!extra.length?'音の始まりの位置は合っていますが、長さ（音か休符か、どこまでのばすか）が違う所があります。':'')+'高さは、リズムが合ってから比べます。'}
  $('#mv').textContent=rOK&&pOK?'正解！':rOK?'リズムは正解！':'もう一息';
  $('#mvd').innerHTML=`<b>リズム：${rOK?'正解':'違う所があります'}</b><br>${pMsg}`;
  $('#mans').hidden=false;$('#mansc').innerHTML=mxScore(S.ans,{len:4,names:true}).svg;
}
pal();drawMine();
$('#mpal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.sel=+b.dataset.i;pal();drawMine();if(PAL[S.lvl][S.sel][3])add(null)});
L.onPick(d=>add(d));
DIGIT.mdict=d=>add(d);
$('#mgo2').onclick=next;$('#magain').onclick=()=>play('both');$('#mrhy').onclick=()=>play('rhythm',false);$('#mpit').onclick=()=>play('pitch',false);
$('#mundo').onclick=()=>{S.mine.pop();drawMine()};$('#mclear').onclick=()=>{S.mine=[];drawMine()};
$('#mplay').onclick=()=>{if(S.mine.length){const sc=$('#mmine'),idx=S.mine.filter(x=>x[2]!=null);mxPlay(S.mine,{countIn:4,onNote:j=>mxFlash(sc,idx.indexOf(S.mine[j]))})}};
$('#mansplay').onclick=()=>{const sc=$('#mansc'),idx=S.ans.filter(x=>x[2]!=null);mxPlay(S.ans,{countIn:4,onNote:j=>mxFlash(sc,idx.indexOf(S.ans[j]))})};
$('#mcheck').onclick=check;
$('#mlvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.lvl=+b.dataset.l;$$('#mlvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));S.sel=0;S.ans=null;S.mine=[];pal();drawMine();$('#mans').hidden=true;$('#mv').textContent='—';$('#mvd').textContent='「お題を出す」を押してください。'});
})();
