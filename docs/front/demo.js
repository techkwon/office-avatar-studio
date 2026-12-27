// Three short films that work the studio by themselves. The panel is pressed and slid for real, the camera glides,
// and she speaks and moves to match the room. Everything runs on the picture clock, one generator step per frame.
const ease=k=>k*k*(3-2*k),lerp=(a,b,k)=>a+(b-a)*k,RAD=Math.PI/180;
const FULL={span:2.04,y:.925,x:0,z:.03},KNEE={span:1.42,y:1.18,x:0,z:.04},UP={span:.93,y:1.435,x:0,z:.05},BUST={span:.66,y:1.555,x:0,z:.07};

// ---------- the films. d.tab / press / slide are visible taps, d.cam runs on while the next steps go
export const DEMOS=[
 {id:'office',back:'office',t:'첫 출근',d:'사무실에서 씩씩하게 인사하고 각오를 말해요',*film(d){
   d.cut({...FULL,az:-32,el:7});d.cam({az:8,el:3},7.5);d.title('첫 출근','오전 9시, 사무실');
   yield*d.tab('look');yield*d.scene('사무실');yield*d.par(d.slide('lp',118,1.1),d.rest(1.1));
   yield*d.tab('move');yield*d.press('인사');
   yield*d.par(d.line('안녕하세요! 오늘부터 함께 일하게 되었습니다.'),d.chain(d.rest(2.3),d.press('두 손 모으기')));
   d.cam({...UP,az:24,el:2},3.4);yield*d.tab('face');yield*d.press('설렘');
   yield*d.par(d.line('조금 떨리지만, 정말 기대하고 있어요.'),d.chain(d.slide('blu',85,1.2),d.slide('str',130,1)));
   d.cam({...KNEE,az:-16,el:4},3.2);yield*d.tab('move');yield*d.press('편한 자세');yield*d.press('설명하기');
   yield*d.par(d.line('모르는 것은 바로 여쭤보고, 맡은 일은 끝까지 해낼게요.'),d.chain(d.rest(.5),d.tab('face'),d.press('자신감'),d.slide('str',105,.7),d.slide('smi',35,.8)));
   d.cam({...BUST,az:12,el:1},2.6);yield*d.press('윙크');yield*d.line('저, 믿어 주실 거죠?');
   d.cam({...UP,az:0,el:2},2);yield*d.press('활짝 웃음');yield*d.tab('move');yield*d.press('파이팅');
   yield*d.line('잘 부탁드립니다!');yield*d.rest(.7)}},
 {id:'class',back:'class',t:'즐거운 수업',d:'교실에서 눈을 맞추며 수업을 열어요',*film(d){
   d.cut({...KNEE,az:42,el:6});d.cam({az:-6,el:3},6.5);d.title('즐거운 수업','오전 11시, 교실');
   yield*d.tab('look');yield*d.scene('교실');yield*d.slide('la',-18,1.2);
   yield*d.tab('move');yield*d.press('박수');yield*d.par(d.line('자, 모두 여기를 봐 주세요!'),d.chain(d.rest(.3),d.press('빠르게'),d.rest(.9),d.press('보통')));
   d.cam({...UP,az:-24,el:2,x:.05},3);yield*d.press('여기 보세요');
   yield*d.par(d.line('오늘은 상상한 모습을 3D 모델로 만들어 볼 거예요.'),d.chain(d.rest(.4),d.tab('face'),d.press('미소'),d.slide('smi',45,.9)));
   d.cam({...UP,az:6,el:1},3);yield*d.tab('more');
   yield*d.par(d.line('질문 있는 사람 있나요?'),d.chain(d.slide('hy',-70,.9),d.slide('hy',70,1.3),d.slide('hy',0,.7)));
   d.cam({...BUST,az:20,el:1},2.6);yield*d.tab('face');yield*d.press('놀람');yield*d.par(d.line('어? 정말 좋은 질문이에요!'),d.chain(d.rest(.4),d.slide('str',130,.8),d.slide('blu',60,.8)));
   d.cam({...UP,az:-8,el:3},2.4);yield*d.press('활짝 웃음');yield*d.slide('str',90,.5);yield*d.tab('move');yield*d.press('끄덕임');
   yield*d.par(d.line('정답은 하나가 아니니까, 마음껏 도전해 보세요.'),d.chain(d.rest(1.6),d.press('파이팅')));
   yield*d.rest(1.1)}},
 {id:'dusk',back:'dusk',t:'노을에서 밤까지',d:'노을 진 창가가 야경으로 바뀌며 하루를 마쳐요',*film(d){
   d.cut({...UP,az:-74,el:3});d.cam({az:-14,el:2},8.5);d.title('노을에서 밤까지','오후 6시, 창가');
   yield*d.tab('look');yield*d.scene('노을 창가');yield*d.slide('lw',45,1.2);
   yield*d.tab('more');yield*d.par(d.slide('win',100,1.6),d.line('벌써 해가 지네요.'));
   yield*d.tab('face');yield*d.press('졸림');d.cam({...KNEE,span:1.66,y:1.25,az:12,el:4},2.4);yield*d.tab('move');yield*d.press('기지개');yield*d.par(d.rest(3.2),d.chain(d.tab('look'),d.slide('le2',4,1.1),d.slide('ls',100,.8)));
   yield*d.tab('look');d.cam({...FULL,az:-26,el:8},4);yield*d.scene('밤 도시');
   yield*d.par(d.slide('lp',140,1.5),d.chain(d.rest(.2),d.line('어느새 창밖이 반짝반짝해요.')));
   yield*d.tab('face');yield*d.press('설렘');yield*d.tab('move');d.cam({...FULL,az:22,el:5},4);yield*d.press('한 바퀴');yield*d.par(d.rest(3.0),d.chain(d.slide('arm',75,.8),d.rest(.7),d.slide('arm',0,.7)));
   d.cam({...UP,az:-6,el:1},3);yield*d.press('손 흔들기');yield*d.par(d.line('오늘도 수고 많으셨어요. 내일 또 만나요!'),d.chain(d.rest(.3),d.tab('face'),d.press('미소'),d.slide('smi',55,.8),d.rest(.6),d.press('활짝 웃음')));
   d.cam({...KNEE,az:4,el:4},2.4);yield*d.rest(1.6)}},
];

// ---------- the runner
export function makeDemo(A){ // A: what the studio lends: $, S (get/set), G, C, start state, sync, panel, speak, hush, talking, clear, view, notice, dials, engine life O
  const{$,G,C}=A,d={},body=$('#body'),hand=$('#hand'),card=$('#card'),veil=$('#veil'),btn=$('#demo');
  let main=null,before=null,track=null,want=null,cardT=null,fade=0,hx=null,hy=null,on=null;
  const frac=e=>(e.value-e.min)/(e.max-e.min),box=e=>{const r=e.getBoundingClientRect(),a=$('#app').getBoundingClientRect();return{x:r.left-a.left,y:r.top-a.top,w:r.width,h:r.height}};
  function*glide(f,sec){let t=0;while(t<sec){t+=yield;f(ease(Math.min(1,t/sec)))}}
  d.rest=function*(s){let t=0;while(t<s)t+=yield};
  d.par=function*(...g){let dt=0;for(;;){for(let i=0;i<g.length;i++)if(g[i]&&g[i].next(dt).done)g[i]=null;if(!g.some(Boolean))return;dt=yield}};
  d.chain=function*(...g){for(const x of g)yield*x};
  const put=()=>{hand.style.transform=`translate(${hx}px,${hy}px)`};
  // the panel scrolls until the control shows, then the finger travels to it
  function*reach(find,at){let e=find();if(!e)return null;if(body.contains(e)){const b=body.getBoundingClientRect(),r=e.getBoundingClientRect();if(r.height&&(r.top<b.top+8||r.bottom>b.bottom-14)){const y=body.scrollTop,z=y+r.top-b.top-(b.height-r.height)/2;yield*glide(k=>{body.scrollTop=lerp(y,z,k)},.32);e=find()||e}}
    const r=box(e);if(!r.w){hand.hidden=true;return e}hand.hidden=false;const x=at==null?r.x+r.w/2:r.x+13+(r.w-26)*at,y=r.y+r.h/2;if(hx==null){hx=x+40;hy=y+60}const a=hx,b=hy,far=Math.hypot(x-a,y-b);yield*glide(k=>{hx=lerp(a,x,k);hy=lerp(b,y,k);put()},.16+Math.min(.26,far/1400));return e}
  function*tap(e){if(!e)return;hand.classList.add('down');e.classList.add('hit');yield*d.rest(.11)}
  const lift=e=>{hand.classList.remove('down');e?.classList.remove('hit')};
  const chip=t=>()=>[...body.querySelectorAll('button')].find(b=>b.textContent.trim()===t);
  d.tab=function*(k){if(A.S.tab===k)return;const e=yield*reach(()=>$('#t-'+k));yield*tap(e);lift(e);e.click();yield*d.rest(.16)};
  d.press=function*(t){const f=chip(t),e=yield*reach(f);yield*tap(e);lift(e);(e?.isConnected?e:f())?.click();yield*d.rest(.14)};
  // a new room melts in over the old picture
  d.scene=function*(t){const f=chip(t),e=yield*reach(f);yield*tap(e);want=()=>{lift(e);(e?.isConnected?e:f())?.click()};while(want)yield;yield*d.rest(.2)};
  d.slide=function*(id,to,sec){const f=()=>$('#s-'+id),e0=f();if(!e0)return;const e=yield*reach(f,frac(e0));hand.classList.add('down');const a=+e.value;yield*glide(k=>{const q=f();if(!q)return;q.value=Math.round(lerp(a,to,k));q.dispatchEvent(new Event('input',{bubbles:true}));if(!hand.hidden){const r=box(q);hx=r.x+13+(r.w-26)*frac(q);hy=r.y+r.h/2;put()}},sec);hand.classList.remove('down')};
  d.line=function*(t){A.speak(t);while(A.talking())yield;A.hush();yield*d.rest(.12)};
  const rad=q=>{const o={...q};if('az'in o)o.az*=RAD;if('el'in o)o.el*=RAD;return o};
  d.cut=q=>{track=null;Object.assign(G,rad(q));Object.assign(C,G)};
  d.cam=(q,sec)=>{const z=rad(q),a={...G};if('az'in z){const t=2*Math.PI;z.az=a.az+((z.az-a.az+Math.PI)%t+t)%t-Math.PI}A.free();track=glide(k=>{for(const n in z)G[n]=lerp(a[n],z[n],k);A.dials()},sec);track.next()};
  d.title=(t,s)=>{card.querySelector('b').textContent=t;card.querySelector('span').textContent=s;card.hidden=false;cardT=(function*(){yield*glide(k=>{card.style.opacity=k},.5);yield*d.rest(2.4);yield*glide(k=>{card.style.opacity=1-k},.6);card.hidden=true})();cardT.next()};
  const face=()=>{btn.classList.toggle('on',!!main);btn.querySelector('span').textContent=main?'멈추기':'데모';btn.querySelector('path').setAttribute('d',main?'M7 7h10v10H7z':'M8 5.5l11 6.5-11 6.5z');btn.setAttribute('aria-label',main?'데모 멈추기':'데모 세 편 이어 보기')};
  const tidy=()=>{main=track=want=cardT=on=null;hx=hy=null;hand.hidden=card.hidden=true;hand.classList.remove('down');A.hush();face()};
  const back=()=>{A.S={...before,tab:'demo'};A.clear();G.az=0;G.el=.03;A.view('face');A.sync();A.panel()};
  function*reel(list){for(const f of list){want=()=>{A.S=A.stage(before,f);A.clear();A.sync();A.panel();on=f;d.next=f.film(d);d.next.next()};while(want)yield;hand.hidden=true;hx=null;yield*(function*(g){let dt=yield;for(;;){if(g.next(dt).done)return;dt=yield}})(d.next)}want=back;while(want)yield}
  d.play=ids=>{if(main)tidy();else before=structuredClone(A.S);A.open();main=reel(ids?DEMOS.filter(f=>ids.includes(f.id)):DEMOS);main.next();face()};
  // the stop button puts things back; touching any control keeps the scene and hands it over
  d.stop=keep=>{if(!main)return;const s=before;tidy();if(!keep)return back();const S=A.S;S.lines=s.lines;S.on={...s.on};A.sync();A.notice('이제 직접 움직여 보세요')};
  d.step=dt=>{if(track&&track.next(dt).done)track=null;if(cardT&&cardT.next(dt).done)cardT=null;if(fade>0){fade=Math.max(0,fade-dt/.7);veil.style.opacity=ease(fade);if(!fade)veil.hidden=true}
    if(main&&main.next(dt).done){tidy();A.notice('데모가 끝났어요. 이제 직접 움직여 보세요',3400)}};
  // called right after the picture is drawn: keep it as the veil, then change the room behind it
  d.after=cv=>{if(!want)return;veil.width=cv.width;veil.height=cv.height;const g=veil.getContext('2d');g.clearRect(0,0,veil.width,veil.height);g.drawImage(cv,0,0);veil.hidden=false;veil.style.opacity=1;fade=1;const f=want;want=null;f()};
  Object.defineProperties(d,{on:{get:()=>!!main},now:{get:()=>on&&on.id},before:{get:()=>main?before:null},fade:{get:()=>fade?ease(fade):0},veil:{value:veil},title_:{get:()=>card.hidden?null:{a:+card.style.opacity,t:card.querySelector('b').textContent,s:card.querySelector('span').textContent}}});
  return d}
