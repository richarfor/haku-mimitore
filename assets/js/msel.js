/* 総合編① どっちの楽譜？ */
(()=>{
if(!document.getElementById('msel'))return;
const S={lvl:1,ans:null,opts:[],wait:false,n:0,ok:0,st:0};
const FL=Flow($('#sflow'),[['基準とカウント','ドレミファソラシドとド（基準）、続いて4回のクリック（カウント）が鳴ります。'],['メロディ','メロディが鳴ります。「リズムだけ」「高さだけ」で、片方ずつ聞き直せます。'],['楽譜を選ぶ','聞いたとおりの楽譜を押します。'],['答え合わせ','ほかの2つが「リズムが違う」のか「高さが違う」のかを表示します。どの楽譜も ▶ で鳴らせます。']]);
const bars=()=>S.lvl===1?1:2;
function draw(){
  const nm=$('#snames').checked;
  $('#scards').innerHTML=S.opts.map((o,i)=>`<div class="scard" data-i="${i}"><div class="schd"><b>${'ABC'[i]}</b><span class="stag"></span><button class="btn alt splay" data-i="${i}" ${S.wait?'hidden':''}>▶</button></div><div class="mdsc">${mxScore(o.mel,{len:bars()*4,names:nm}).svg}</div></div>`).join('');
  if(S.pick!=null)$$('#scards .scard').forEach((el,j)=>{const q=S.opts[j];el.classList.add(q.k==='ok'?'right':'other');if(j===S.pick&&q.k!=='ok')el.classList.add('wrong');
    el.querySelector('.stag').textContent=q.k==='ok'?'正解：聞いたとおり':q.k==='r'?`リズムが違う（${q.bar}小節目）`:`高さが違う（${q.idx.map(x=>x+1).join('・')}番目の音）`});
}
function play(mode,ref=true,mel=S.ans){mxPlay(mel,{mode,ref,onCount:k=>{if(k===1)FL.set(0)},onNote:j=>{FL.set(1)},onEnd:()=>{if(S.wait)FL.set(2)}})}
function next(){
  const mel=mxGen(S.lvl,bars());let r=null,p=null;
  for(let t=0;t<10&&!r;t++)r=mxAltRhythm(mel,S.lvl);
  p=mxAltPitch(mel,S.lvl);
  if(!r){next();return}
  S.pick=null;S.ans=mel;S.opts=shuffle([{mel,k:'ok'},{mel:r.mel,k:'r',bar:r.bar},{mel:p.mel,k:'p',idx:p.idx}]);S.wait=true;
  draw();$('#sv').textContent='？';$('#svd').textContent='聞いたとおりに書かれた楽譜は、A・B・Cのどれ？';
  ['#sagain','#srhy','#spit'].forEach(q=>$(q).disabled=false);play('both');
}
$('#scards').addEventListener('click',e=>{
  const pb=e.target.closest('.splay');if(pb){const o=S.opts[+pb.dataset.i];const sc=pb.closest('.scard').querySelector('.mdsc'),idx=o.mel.filter(x=>x[2]!=null);mxPlay(o.mel,{ref:false,countIn:2,onNote:j=>mxFlash(sc,idx.indexOf(o.mel[j]))});return}
  const c=e.target.closest('.scard');if(!c||!S.wait)return;
  S.wait=false;FL.set(3);const i=+c.dataset.i,o=S.opts[i],ok=o.k==='ok';S.n++;if(ok){S.ok++;S.st++}else S.st=0;
  S.pick=i;draw();
  $('#sv').textContent=ok?'正解！':'ざんねん';
  $('#svd').innerHTML=ok?'リズムと高さの両方を読めています。':o.k==='r'?`選んだ楽譜は<b>リズム</b>が違います（${o.bar}小節目）。「リズムだけ」で、音の始まりが何拍目かを聞き直してみましょう（第3章 手順2）。`:`選んだ楽譜は<b>高さ</b>が違います（${o.idx.map(x=>x+1).join('・')}番目の音）。「高さだけ」で、上がったか下がったかを1つずつ聞き直してみましょう（第3章 手順4）。`;
  $('#sok').textContent=S.ok;$('#sn').textContent=S.n;$('#sst').textContent=S.st;
});
$('#sgo').onclick=next;$('#sagain').onclick=()=>play('both');$('#srhy').onclick=()=>play('rhythm',false);$('#spit').onclick=()=>play('pitch',false);
$('#snames').onchange=()=>{if(S.opts.length)draw()};
$('#slvl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.lvl=+b.dataset.l;$$('#slvl button').forEach(x=>x.setAttribute('aria-pressed',x===b));S.wait=false;S.opts=[];$('#scards').innerHTML='';$('#sv').textContent='—';$('#svd').textContent='「問題を出す」を押してください。'});
})();
