// what she does: faces, mouth shapes for Korean speech, motions, breath, blinking, hair that follows.
import {jawOf,SHAPES} from './face.js';import {rest,mix,eul,joints} from './body.js';import {rot3} from './engine.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},nz=(t,s)=>Math.sin(t+s)*.5+Math.sin(t*1.73+s*2.1)*.3+Math.sin(t*2.9+s*.7)*.2,PI=Math.PI;
// ---------- faces. lid: her left upper, left lower, right upper, right lower
export const FACES=[
 ['base','기본',{}],
 ['smile','미소',{smileL:.6,smileR:.6,cheekL:.3,cheekR:.3,lid:[.04,.16,.04,.16]}],
 ['laugh','활짝 웃음',{smileL:1.05,smileR:1.05,upUp:.75,loDown:.25,jaw:.045,cheekL:.8,cheekR:.8,lid:[.14,.32,.14,.32],browOutL:.2,browOutR:.2}],
 ['eyesmile','눈웃음',{smileL:.8,smileR:.8,cheekL:1,cheekR:1,lid:[.44,.36,.44,.36],browOutL:.25,browOutR:.25}],
 ['wink','윙크',{smileL:.9,smileR:.45,cheekL:1,lid:[1,.30,.05,.12],browDnL:.3,browOutR:.4,head:[0,0,-.07]}],
 ['flutter','설렘',{smileL:.7,smileR:.7,cheekL:.5,cheekR:.5,browInL:.45,browInR:.45,browOutL:.2,browOutR:.2,lid:[-.04,.10,-.04,.10],blush:.9,pup:1.18,head:[.03,0,.05]}],
 ['surprise','놀람',{jaw:.10,funnel:.45,pucker:.25,browInL:.95,browInR:.95,browOutL:.95,browOutR:.95,lid:[-.15,-.1,-.15,-.1],pup:.88,head:[-.05,0,0]}],
 ['worry','곤란함',{browInL:.9,browInR:.9,browOutL:-.3,browOutR:-.3,frownL:.3,frownR:.15,wide:.35,loDown:.2,lid:[.10,.18,.10,.18],head:[.02,0,.06]}],
 ['sad','슬픔',{frownL:.75,frownR:.75,browInL:.95,browInR:.95,browOutL:-.4,browOutR:-.4,chin:.55,lid:[.22,.16,.22,.16],gz:[.10,0],tear:.8,head:[.09,0,.03]}],
 ['sulk','시무룩',{frownL:.5,frownR:.5,pucker:.4,chin:.7,browInL:.3,browInR:.3,browDnL:.45,browDnR:.45,lid:[.16,.08,.16,.08],gz:[.08,.16],head:[.05,.08,0]}],
 ['angry','화남',{browDnL:1,browDnR:1,sneer:.5,frownL:.4,frownR:.4,press:.6,lid:[.07,.28,.07,.28],pup:.92,head:[.05,0,0]}],
 ['firm','단호함',{browDnL:.55,browDnR:.55,press:.75,frownL:.15,frownR:.15,chin:.3,lid:[.04,.14,.04,.14],head:[-.02,0,0]}],
 ['confident','자신감',{smileL:.8,smileR:.25,browOutR:.75,browInR:.2,browDnL:.25,lid:[.10,.20,.15,.26],head:[-.05,.04,-.03]}],
 ['sleepy','졸림',{lid:[.56,.06,.56,.06],browInL:.3,browInR:.3,browOutL:.25,browOutR:.25,jaw:.012,smileL:-.2,smileR:-.2,gz:[.08,0],pup:.95,head:[.10,0,.05]}],
 ['focus','집중',{browDnL:.4,browDnR:.4,press:.25,pucker:.12,lid:[.12,.24,.12,.24],head:[.03,0,0]}],
];
// ---------- mouth shapes for speech
const VI={A:{jaw:.135,upUp:.25,loDown:.25},X:{jaw:.10,funnel:.28,pucker:.12,upUp:.1},E:{jaw:.080,wide:.36,upUp:.22,loDown:.22},I:{jaw:.030,wide:.58,upUp:.24,loDown:.28},O:{jaw:.075,pucker:.95,funnel:.42},U:{jaw:.028,pucker:1.15,funnel:.22},D:{jaw:.03,wide:.4,loDown:.35,upUp:.15},M:{press:.95},S:{jaw:.014,wide:.3,upUp:.25,loDown:.35},N:{jaw:.045,upUp:.15,loDown:.15,tg:1},_:{}};
const JU=['A','E','A','E','X','E','X','E','O','OA','OE','OE','O','U','UX','UE','UI','U','D','DI','I'],CH=['','','N','N','N','N','M','M','M','S','S','','S','S','S','','N','M',''],JO=new Set([16,17,18,26]),NJ=new Set([4,5,6,7,8,9,10,12,13,14,15,25]);
const NUM={0:'영',1:'일',2:'이',3:'삼',4:'사',5:'오',6:'육',7:'칠',8:'팔',9:'구','%':'퍼센트','+':'플러스'},LAT={a:'에이',b:'비',c:'씨',d:'디',e:'이',f:'에프',g:'지',h:'에이치',i:'아이',j:'제이',k:'케이',l:'엘',m:'엠',n:'엔',o:'오',p:'피',q:'큐',r:'알',s:'에스',t:'티',u:'유',v:'브이',w:'더블유',x:'엑스',y:'와이',z:'제트'};
/** text -> {keys:[[time,shape]],dur,chars:[time of each letter]} */
export function speech(text,rate=1){const K=[],C=[],W=[];let fresh=true;let t=.06,g=1,nth=0;const u=.165/rate,put=(d,v)=>{K.push([t+d,v,g])};
  for(const c0 of text){C.push(t);const s=NUM[c0]||LAT[c0.toLowerCase()]||c0;for(const c of s){const k=c.charCodeAt(0)-0xac00;/* no two syllables are spoken alike: the first of a word is the clearest */if(k>=0&&k<11172){if(nth===0){/* a new word: the first of a phrase is said with more weight */const h=((k*31+W.length*57)%89)/89;W.push([t+.05,fresh?1:.35+.6*h,fresh,h]);fresh=false}g=(nth===0?1.08:.86)+.20*(((k*7919+nth*31)%97)/97-.5);nth++}else{nth=0;g=1}if(k>=0&&k<11172){const ch=k/588|0,ju=(k%588)/28|0,jo=k%28,v=JU[ju],w=u*(jo?1.12:1);let a=0;if(CH[ch]){put(0,CH[ch]);a=.30}if(v.length>1){put(w*a,v[0]);put(w*(a+.28),v[1])}else put(w*a,v);if(JO.has(jo))put(w*.78,'M');else if(NJ.has(jo))put(w*.76,'N');t+=w*(LAT[c0.toLowerCase()]?.8:1)}
      else if(/[.!?。…]/.test(c)){put(0,'_');t+=.42/rate;fresh=true}else if(/[,;:~]/.test(c)){put(0,'_');t+=.24/rate;fresh=true}else if(/\s/.test(c)){put(0,'_');t+=.07/rate}else if(/[ㅋㅎ]/.test(c)){put(0,'A');put(u*.5,'S');t+=u}else t+=.02}}
  put(0,'_');return{keys:K,dur:t+.16,chars:C,words:W}}
// ---------- motions. Each takes the resting pose and bends it. w: how far into it (0 to 1)
const wst=(t,d,a,b)=>ss(0,a,t)*(1-ss(d-b,d,t)),arm=(P,s,q,w)=>{const A=P['arm'+s],g=s==='L'?1:-1,k=w+.2*(ss(0,1,w)-w),B=Math.sin(k*PI);const o=mix(A,{id:0,...q},k);o.j=mix(A.j||joints(s,A),joints(s,q),k);o.p=[o.p[0]+g*.05*B*(q.arc??1),o.p[1],o.p[2]+.05*B*(q.az??q.arc??1)];P['arm'+s]=o};
const mir=q=>({...q,p:[-q.p[0],q.p[1],q.p[2]],f:[-q.f[0],q.f[1],q.f[2]],n:[-q.n[0],q.n[1],q.n[2]],pole:[-q.pole[0],q.pole[1],q.pole[2]]}),OPEN=[.12,.06,.06,.09,.12];
const plus=(a,b)=>{for(let i=0;i<3;i++)a[i]+=b[i]};
export const STANCE=[['easy','편한 자세',P=>P],['clasp','두 손 모으기',P=>{P.armL={p:[.045,1.0,.215],f:[-.75,-.6,.1],n:[-.2,-.2,-1],pole:[1,-.3,-.4],c:[.25,.25,.28,.3,.32],up:0,fw:.05};P.armR={p:[-.04,1.01,.235],f:[.75,-.6,.1],n:[.2,-.2,-1],pole:[-1,-.3,-.4],c:[.25,.22,.25,.28,.3],up:0,fw:.05};return P}],
 ['hip','한 손 허리',P=>{P.armR={p:[-.205,1.115,.075],f:[.62,-.72,.30],n:[.60,.10,-.45],pole:[-1,-.1,-.75],c:[.1,.35,.4,.45,.5],up:.02,fw:0};P.hip[0]-=.012;P.hipR[2]+=.03;P.spine[2]-=.035;return P}]];
export const MOVES=[
 ['nod','끄덕임',1.7,(P,t,d)=>{const w=wst(t,d,.2,.35),a=.15*Math.sin(t*2*PI/.62)*w+.04*w;P.neck[0]+=a*.45;P.head[0]+=a}],
 ['shake','고개 젓기',1.9,(P,t,d)=>{const w=wst(t,d,.25,.4),a=.26*Math.sin(t*2*PI/.70)*w;P.neck[1]+=a*.45;P.head[1]+=a*.75;P.head[0]+=.03*w}],
 ['tilt','갸웃',2.4,(P,t,d)=>{const w=wst(t,d,.5,.6);P.neck[2]-=.07*w;P.head[2]-=.17*w;P.head[1]+=.08*w;P.chest[2]-=.02*w}],
 ['bow','인사',3.1,(P,t,d)=>{const k=ss(.35,1.15,t)*(1-ss(1.95,2.75,t)),h=ss(0,.45,t)*(1-ss(2.6,d,t)),q=STANCE[1][2](rest());arm(P,'L',{...q.armL,arc:.6},h);arm(P,'R',{...q.armR,arc:.6},h);plus(P.hipR,[.40*k,0,0]);plus(P.hip,[0,-.012*k,-.085*k]);P.spine[0]+=.10*k;P.chest[0]+=.05*k;P.neck[0]+=.05*k;P.head[0]+=.06*k;{/* her hands stay before her skirt and her fingers hang down as she bends, they do not go into it with her chest */const c=Math.cos(.55*k),s=Math.sin(.55*k),B=v=>[v[0],v[1]*c+v[2]*s,-v[1]*s+v[2]*c];for(const a of[P.armL,P.armR]){a.f=B(a.f);a.n=B(a.n);a.p=[a.p[0],a.p[1]+.030*k,a.p[2]+.075*k]}}P.down=ss(.25,.75,t)*(1-ss(2.15,2.6,t))}],
 ['wave','손 흔들기',3.4,(P,t,d)=>{const w=wst(t,d,.95,.95),e=ss(.66,1.05,t)*(1-ss(d-.85,d-.45,t)),a=(t-.70)*2*PI/.58,s=Math.sin(a)*e,l=Math.sin(a-.75)*e;/* the forearm swings from the elbow, the hand comes after it */arm(P,'R',{p:[-.282-.042*s,1.474-.008*s*s,.196],f:[-.10-.36*l,1,.14],n:[.12,-.12,1],pole:[.05,-1,-.24],c:[.15,.09-.03*l,.09,.12+.02*l,.18+.04*l],sp:1.05,up:.05,fw:.05,arc:.15,az:2.6},w);P.chest[2]+=.020*w;P.head[2]+=.05*w+.008*l;P.head[0]+=.02*ss(.3,.7,t)*(1-ss(.8,1.2,t));P.hip[0]+=.008*w}],
 ['explain','설명하기',4.8,(P,t,d)=>{const w=wst(t,d,.70,.80);talkHands(P,w,t,EXPL)}],
 ['point','여기 보세요',3.1,(P,t,d)=>{const w=wst(t,d,.72,.76);arm(P,'L',{p:[.345,1.385,.225],f:[.75,.35,.35],n:[-.1,.65,.75],pole:[.35,-1,-.2],c:[.12,.05,.08,.12,.16],sp:.5,up:.05,fw:.06},w);P.chest[1]+=.10*w;P.head[1]+=.16*w*ss(.3,.7,t)*(1-ss(1.6,2.0,t));P.hip[0]-=.01*w}],
 ['think','생각하기',4.7,(P,t,d)=>{const w=wst(t,d,.85,1.2);arm(P,'R',{p:[-.060,1.487,.222],f:[.30,1,-.20],n:[.35,.05,-1],pole:[-.45,-1,.05],c:[.35,.55+3.4*w*(1-w),1.15,1.3,1.35],up:.02,fw:.12},w);arm(P,'L',{p:[-.045,1.215,.215],f:[-1,-.05,.12],n:[.05,-.10,-1],pole:[.8,-.8,-.1],c:[.2,.3,.35,.4,.4],up:0,fw:.10},w);P.head[2]+=.07*w;P.head[1]+=.09*w;P.head[0]-=.03*w}],
 ['cheer','파이팅',2.7,(P,t,d)=>{const w=wst(t,d,.54,.68),pump=(a,x=t)=>ss(a,a+.16,x)*(1-ss(a+.18,a+.46,x)),k=pump(.56)+pump(1.14),dn=ss(.36,.52,t)*(1-ss(.54,.66,t))+ss(.98,1.10,t)*(1-ss(1.12,1.24,t)),l=pump(.60)+pump(1.18);/* down a little first, then up, the hands a moment after the elbows */const q={p:[.205-.006*k,1.372+.072*k-.022*dn,.215+.018*k],f:[-.08-.05*l,1,.10+.10*l],n:[-.50,0,.87],pole:[.45,-1,-.35],c:[.95,1.45,1.5,1.5,1.5],th:1,up:.03+.02*k,fw:.06,arc:.4,az:1.6};arm(P,'L',q,w);arm(P,'R',mir(q),w*ss(0,.2,w));P.hip[1]+=-.012*dn+.004*k;P.chest[0]+=.02*dn-.03*k;P.head[0]+=.045*dn-.035*k;P.head[2]+=.02*w}],
 ['clap','박수',3.0,(P,t,d)=>{const w=wst(t,d,.58,.66),k=.5+.5*Math.cos((t-.5)*2*PI/.36),o=.018+.055*(1-k);const q={p:[o+.012,1.245,.260],f:[-.10,.72,.62],n:[-1,0,-.08],pole:[.75,-1,-.15],c:[.12,.08,.08,.1,.12],up:.01,fw:.08};arm(P,'L',q,w);arm(P,'R',mir({...q,f:[-.06,.50,.80]}),w);P.head[0]+=.02*k*w}],
 ['stretch','기지개',4.7,(P,t,d)=>{const w=wst(t,d,1.1,1.55),k=ss(1.0,1.6,t)*(1-ss(2.4,3.1,t));/* the hands go up wide of her face and meet over her head, not in it */const q={p:[.122,1.876+.026*k,.016],f:[-.82,.56,.02],n:[-.10,.10,1],pole:[1,.05,-.25],c:[.25,.30,.36,.42,.46],up:.20,fw:.02,arc:3.9,az:.8};arm(P,'L',q,w);arm(P,'R',mir(q),w);P.chest[0]-=.07*k;P.spine[0]-=.05*k;P.head[0]-=.06*k;P.footL.heel=.12*k;P.footR.heel=.12*k;P.hip[1]+=.010*k}],
 ['step','한 걸음',3.2,(P,t,d)=>{const f=(a,b)=>ss(a,b,t),r1=f(.25,.75),l1=f(.85,1.35),r2=f(1.75,2.25),l2=f(2.35,2.85),up=(a,b)=>t>a&&t<b?Math.sin((t-a)/(b-a)*PI):0,D=.17;const fr=r1*D-l2*0-(r2)*0,fl=l1*D;const zR=D*(r1-f(2.35,2.85)),zL=D*(l1-f(1.75,2.25));P.footR.p=[0,.030*(up(.25,.75)+up(2.35,2.85)),zR];P.footL.p=[0,.030*(up(.85,1.35)+up(1.75,2.25)),zL];P.footL.heel=.25*ss(.45,.8,t)*(1-ss(.8,.95,t));P.footR.heel=.25*ss(1.95,2.3,t)*(1-ss(2.3,2.45,t))*0;plus(P.hip,[-.018*Math.sin(cl((t-.55)/1.1,0,1)*PI)*0+.014*(up(.25,.75)-up(.85,1.35)-up(1.75,2.25)+up(2.35,2.85)),-.008*(up(.25,1.35)+up(1.75,2.85)),(zR+zL)/2]);const s=zR-zL;P.armL.p[2]+=s*.5;P.armR.p[2]-=s*.5;P.chest[1]+=s*.4}],
 ['turn','한 바퀴',3.6,(P,t,d)=>{const a=ss(.1,d-.15,t);P.root=2*PI*a;const k=(a*4)%1,o=(a*4|0)%2,h=a>0&&a<1?Math.sin(k*PI):0;P[o?'footR':'footL'].p=[0,.022*h,0];P.hip[1]-=.004*h}],
];
// hands that go along with what is said: a stroke, a short rest in the air, the next stroke. The wrist follows the arm, the fingers follow the wrist, and one hand is a little behind the other
const GP={/* hands as people hold them when they talk: fingers forward, palms towards each other or a little up, the wrists straight */low:{p:[.142,1.130,.252],f:[-.30,.26,.92],n:[-.88,.24,-.26],pole:[.45,-1,-.45],c:[.20,.24,.31,.38,.46],sp:.45},
 out:{p:[.254,1.172,.212],f:[.56,.16,.81],n:[-.30,.95,.02],pole:[.20,-1,-.50],c:[.10,.13,.18,.25,.33],sp:.80},
 open:{p:[.234,1.195,.222],f:[.58,.24,.78],n:[-.42,.90,.03],pole:[.24,-1,-.52],c:[.10,.14,.19,.26,.34],sp:.75},
 high:{p:[.246,1.275,.206],f:[.30,.80,.52],n:[-.86,.10,.34],pole:[.24,-1,-.6],c:[.04,.08,.13,.19,.27],sp:.75},
 mid:{p:[.155,1.196,.256],f:[-.05,.58,.81],n:[-.95,.20,-.20],pole:[.42,-1,-.45],c:[.08,.12,.18,.25,.33],sp:.60},
 near:{p:[.112,1.182,.258],f:[-.32,.50,.80],n:[-.82,.42,-.59],pole:[.5,-1,-.4],c:[.20,.24,.30,.38,.46],sp:.40}};for(const k in GP)Object.assign(GP[k],{up:.012,fw:.05,arc:.8});
const PAIR=[['out','out'],['mid','mid'],['open','low'],['low','open'],['near','near'],['open','open'],['low','high'],['mid','out'],['out','mid']],mj=x=>{x=cl(x,0,1);return x*x*x*(10-15*x+6*x*x)},hsh=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const EXPL=[[-1,'low','low'],[.30,'out','out'],[1.45,'near','near'],[2.20,'low','high'],[3.10,'open','open']];
/** where the hand is at time t on a track of [time, left, right] */
const onTrack=(K,t,side)=>{let i=0;while(i+1<K.length&&K[i+1][0]<=t)i++;const b=GP[K[i][side]],a=i?GP[K[i-1][side]]:b,/* one hand leads, the other comes a little later; which one changes from stroke to stroke */dl=(i+side)%2?.17:0,k=lag=>i?mj((t-lag-dl-K[i][0])/.58):1,/* once there the hand is not held stiff: it sinks a little and the fingers let go */dn=i&&K[i][side]!=='low'?mj((t-dl-K[i][0]-.62)/1.1)-.42*Math.max(0,Math.sin(cl((t-dl-K[i][0]-.86)/.52,0,1)*PI)):0,o=mix(a,b,k(0)),q=mix(a,b,k(.07)),c=mix(a,b,k(.11)),h=Math.sin(PI*k(0))*(a===b?0:1);return{...o,f:q.f,n:q.n,c:c.c,sp:c.sp,p:[o.p[0]-.006*dn,o.p[1]+.018*h-.040*dn,o.p[2]+.020*h],f:[q.f[0],q.f[1]-.22*dn,q.f[2]],c:c.c.map((v,j)=>v+dn*[.02,.05,.08,.10,.12][j])}};
const talkHands=(P,w,t,K)=>{const L=onTrack(K,t,1),R=onTrack(K,t-.06,2),d=(o,s)=>{const a=nz(t*2.3,s),b=nz(t*1.9,s+4);o.p=[o.p[0]+.009*b,o.p[1]+.014*a,o.p[2]+.010*b];o.f=[o.f[0]+.05*b,o.f[1]+.10*a,o.f[2]];o.c=o.c.map((c,i)=>c*(1+.16*nz(t*1.3+i*.55,s+i))+.02*nz(t*2.1,s+i*2.3));return o};arm(P,'L',d(L,3),w);arm(P,'R',mir(d(R,8)),w*ss(0,.25,w));
  let i=0;while(i+1<K.length&&K[i+1][0]<=t)i++;const e=(t-K[i][0])/.62,b=e>0&&e<1?Math.sin(PI*mj(e)):0,sA=j=>cl((GP[K[j][2]].p[1]-GP[K[j][1]].p[1])*3,-.05,.05),/* her weight goes over with the hands, never in one step */s=i?sA(i-1)+(sA(i)-sA(i-1))*mj(e*.62/.95):sA(i);P.head[0]+=.040*b*w;P.neck[0]+=.012*b*w;P.chest[1]-=s*1.7*w;P.chest[2]+=s*.45*w;P.chest[0]+=.016*b*w;P.hip[0]-=s*.24*w;P.head[1]+=s*.9*w};
const talkTrack=t=>{const T=1.30,n=Math.floor(t/T),at=i=>T*i+.42*(hsh(i)-.5),g=i=>{const a=PAIR[(((i*5+Math.floor(hsh(i*3+1)*2))%PAIR.length)+PAIR.length)%PAIR.length];return[at(i),a[0],a[1]]};return[g(n-2),g(n-1),g(n),g(n+1)]};
/* the hands arrive together with a stressed word, rest there, and go on to the next one; between two thoughts they sink a little */
export const wordTrack=s=>{const K=[[-2,'low','low'],[-1,'low','low']];let last=-9,n=0;for(const[a,q,f]of s.words){const e=a-.36;if(e<.02||e-last<(f?.75:1.05)||(!f&&q<.5))continue;if(last>0&&e-last>2.3)K.push([last+1.35,'low','low']);const h=PAIR[(n*5+Math.floor(hsh(n*3+s.words.length)*3))%PAIR.length];K.push([e,h[0],h[1]]);last=e;n++}K.push([Math.max(last+.9,s.dur-.25),'low','low']);return K};
/* how strongly she speaks at this moment: it swells just before a stressed word and dies away after it */
export const stress=(s,T)=>{let e=0,f=0;for(const[a,q,fr]of s.words){const x=T-a;if(x<-.2||x>.6)continue;const v=q*mj((x+.14)/.20)*(1-mj((x-.08)/.42));e=Math.max(e,v);if(fr)f=Math.max(f,mj((x+.16)/.22)*(1-mj((x-.15)/.55)))}return[e,f]};
/* the head turns a little to a new side with every phrase and with some words, and stays there */
const headAt=(s,T)=>{let y=0,r=0,p=0,n=0,la=-9;for(const[a,q,f,h]of s.words){if(!(f||q>.72)||a-la<.8)continue;la=a;const k=mj((T-a+.12)/.50);if(k<=0)break;const ty=(hsh(n*7+3+h*9)-.5)*.17,tr=(hsh(n*5+1+h*7)-.5)*.10,tp=(hsh(n*3+2+h*5)-.6)*.05;y+=(ty-y)*k;r+=(tr-r)*k;p+=(tp-p)*k;n++}const o=mj((s.dur-T)/.45);return[p*o,y*o,r*o]};
export const talkMove=(P,t,w,s,T)=>{if(!s||!s.words.length){talkHands(P,w,t,talkTrack(t));P.head[1]+=.050*nz(t*1.4,6)*w;P.head[2]+=.020*nz(t*1.1,9)*w;return}talkHands(P,w,T,s.track||(s.track=wordTrack(s)));const[e,f]=stress(s,T),H=headAt(s,T);
  P.head[0]+=(H[0]+.052*e-.022*f)*w;P.neck[0]+=.020*e*w;P.head[1]+=H[1]*w;P.neck[1]+=H[1]*.30*w;P.chest[1]+=H[1]*.38*w;P.spine[1]+=H[1]*.16*w;P.chest[2]+=H[2]*.28*w;P.head[2]+=H[2]*w;P.neck[2]+=H[2]*.35*w;P.chest[0]+=.012*e*w;P.spine[0]+=.006*e*w;for(const a of[P.armL,P.armR])a.up=(a.up||0)+(.010*e+.008*f)*w;
  /* small beats of the hands on the words between */for(const a of[P.armL,P.armR]){a.p[1]-=.012*e*w;a.p[2]+=.006*e*w;a.f=[a.f[0],a.f[1]-.13*e*w,a.f[2]+.05*e*w]}};
const ZERO={jaw:0,tg:0,blush:0,tear:0,pup:1,lid:[0,0,0,0],gz:[0,0],head:[0,0,0]};for(const k of SHAPES)if(k.slice(0,3)!=='jaw')ZERO[k]=0;
const blend=(o,q,k)=>{for(const n in q){const v=q[n];if(Array.isArray(v)){for(let i=0;i<v.length;i++)o[n][i]+=v[i]*k}else if(n==='pup')o.pup+=(v-1)*k;else o[n]=(o[n]||0)+v*k}};
export function makeLife(E,M,F,B,rnd=Math.random){
  const aim=[0,0];
  const O={face:'base',strength:1,move:null,moveT:0,speed:1,stance:'easy',blink:true,breath:true,sway:true,physics:true,follow:false,look:[0,0],talk:null,talkT:0,gesture:true,man:{head:[0,0,0],lid:[0,0],gaze:[0,0],pup:0,brow:0,browA:0,jaw:0,pucker:0,smile:0,blush:0,tear:0,arms:0,bend:0,hair:0},mic:0,ext:null};
  const cur=JSON.parse(JSON.stringify(ZERO));let t=0,bT=-1,bN=1.6,sac=[0,0],sN=[0,0],sT=.6,L=[0,0],st=0,stFrom=null,prev=null,vis={},pv=null,vel=[0,0],h=[0,0,0,0],hv=[0,0,0,0],amp=0,tw=0,stW=1,lastSt='easy',poseWas=null;
  const byF=Object.fromEntries(FACES.map(f=>[f[0],f])),byM=Object.fromEntries(MOVES.map(m=>[m[0],m])),byS=Object.fromEntries(STANCE.map(m=>[m[0],m]));
  const face=()=>byF[O.face][2];
  function speechAt(T,s){const K=s.keys;let i=0,j=K.length;while(i<j){const m=i+j>>1;if(K[m][0]<=T)i=m+1;else j=m}return Math.max(0,i-1)}
  // one mouth shape melts into the next: each moment is made of the sounds just before and just after it, the jaw slower than the lips, and lips that must meet do meet
  const HAN=[.05,.13,.20,.24,.20,.13,.05],SK=['jaw','press','pucker','funnel','wide','upUp','loDown','tg'];
  function mouthAt(T,s){const o={};for(const k of SK){const r=k==='jaw'?.088:k==='press'?.030:.064;let v=0;for(let q=0;q<7;q++){const K=s.keys[speechAt(T+(q-3)/3*r,s)],a=VI[K[1]][k]||0;v+=HAN[q]*a*(k==='press'?1:K[2]??1)}o[k]=k==='press'?Math.min(1,v*1.15):v}
    const c=1-.85*ss(.45,.95,o.press);o.jaw*=c;o.upUp*=c;o.loDown*=c;return o}
  const FW={hip:[26,.95],hipR:[24,.92],spine:[21,.88],chest:[18,.82],neck:[17,.80],head:[16,.76]},FA={p:[30,.80],j:[22,.78],pole:[14,1],c:[17,.80]};
  const spring=(o,k,x,w,z,dt)=>{let q=Fo[k];if(!q||dt>.09){Fo[k]=q={x,v:0};return x}const n=Math.max(1,Math.ceil(dt/.006)),d=dt/n;for(let i=0;i<n;i++){q.v+=((x-q.x)*w*w-q.v*2*z*w)*d;q.x+=q.v*d}return q.x};
  const weigh=(P,dt)=>{if(!O.physics)return;for(const k in FW){const[w,z]=FW[k];for(let i=0;i<3;i++)P[k][i]=spring(P,k+i,P[k][i],w,z,dt)}for(const a of['armL','armR']){const A=P[a];for(const k in FA){const[w,z]=FA[k];A[k]=A[k].map((v,i)=>spring(P,a+k+i,v,w,z,dt))}for(const k of['up','fw','id','sp','th'])A[k]=spring(P,a+k,A[k]||0,24,1,dt)}};
  O.play=(k,then)=>{cut();O.move=k;O.moveT=0;O.after=then||null};O.say=(s)=>{O.talk=s;O.talkT=0};O.stop=()=>{cut();O.talk=null;O.move=null};
  // a motion that is broken off goes over into the next one from where she is
  const glide=(a,b,k)=>{if(typeof b==='number')return typeof a==='number'?a+(b-a)*k:b;if(Array.isArray(b))return Array.isArray(a)?b.map((x,i)=>glide(a[i],x,k)):b;if(b&&typeof b==='object'){const o={};for(const n in b)o[n]=glide(a?a[n]:undefined,b[n],k);return o}return b};
  const shAt=()=>shift[0]+(shift[1]-shift[0])*mj((t-shift[2])/1.45);let fWas=false,talkWas=null,talkTw=0,shift=[0,0,0],shN=1.5,brT=0,eyeL=[0,0],eyeV=[0,0],Lv=[0,0],Ls=[0,0],gW=false;const Fo={};let mvWas=null,mvFrom=null,mvW=1;const cut=()=>{if(O.move&&mvWas){mvFrom=mvWas;if(mvFrom.root)mvFrom.root=((mvFrom.root+PI)%(2*PI)+2*PI)%(2*PI)-PI;mvW=0}};
  O.update=dt=>{dt=Math.min(dt,.1);t+=dt;const goal=JSON.parse(JSON.stringify(ZERO)),m=O.man;blend(goal,face(),O.strength);
    // speech
    let sh=null;if(O.talk){talkWas=O.talk;O.talkT+=dt;talkTw=O.talkT;if(O.talkT>O.talk.dur)O.talk=null;else sh=mouthAt(O.talkT+.040,O.talk)}
    if(O.mic>0){const a=O.mic;sh={jaw:.15*a,upUp:.25*a,loDown:.3*a,wide:.25*a*(.5+.5*Math.sin(t*7)),funnel:.25*a*(.5-.5*Math.sin(t*5))}}
    if(sh){const q={...sh};if(q.press&&goal.jaw)q.jaw=-goal.jaw;blend(goal,q,1);const damp=.86-.36*Math.min(1,sh.pucker||0);goal.smileL*=damp;goal.smileR*=damp;{const c=1-.8*Math.min(1,sh.press||0);goal.upUp*=c;goal.loDown*=c}/* while she speaks the corners of her mouth let go of the smile a little, and wide sounds do not open into a laugh */{const q=.6;goal.smileL-=q;goal.smileR-=q;goal.jaw*=1-.16*Math.min(1,Math.max(0,goal.smileL+q)*1.5)-.06}}
    goal.jaw+=m.jaw*.2;goal.pucker+=m.pucker;goal.smileL+=m.smile;goal.smileR+=m.smile;goal.blush+=m.blush;goal.tear+=m.tear;goal.pup+=m.pup*.35;for(const s of'LR'){goal['browIn'+s]+=m.brow+m.browA*.8;goal['browOut'+s]+=m.brow-m.browA*.4}goal.lid[0]+=m.lid[0];goal.lid[2]+=m.lid[1];
    if(O.talk&&O.talk.words){const[e,f]=stress(O.talk,O.talkT);/* her brows and lids go with the weight of the words */for(const n of'LR'){goal['browIn'+n]+=.16*e+.30*f;goal['browOut'+n]+=.12*e+.26*f}goal.lid[0]-=.05*f;goal.lid[2]-=.05*f;if(f>.5&&!fWas&&t-bT>1.1&&bT<0&&rnd()<.7)bN=Math.min(bN,t+.02);fWas=f>.5}
    if(O.ext)O.ext(goal,O);
    const kf=1-Math.exp(-dt*8),km=1-Math.exp(-dt*(sh||O.talk?25:11));for(const k in goal){const kk=k==='jaw'?(sh||O.talk?1-Math.exp(-dt*17):km):k==='press'||k==='pucker'||k==='funnel'||k==='wide'||k==='upUp'||k==='loDown'||k==='tg'?km:kf;if(Array.isArray(goal[k]))for(let i=0;i<goal[k].length;i++)cur[k][i]+=(goal[k][i]-cur[k][i])*kk;else cur[k]+=(goal[k]-cur[k])*kk}
    // blinking, small eye movements
    let b=0;if(O.blink){if(t>bN&&bT<0){bT=t;bN=t+2.2+rnd()*3.4+(rnd()<.12?-1.9:0)}if(bT>=0){const q=(t-bT)/.40;/* down in a tenth of a second, a moment's rest, up more slowly: a film shows the lids on their way both times */b=q<.29?Math.pow(q/.29,1.25):q<.40?1:1-Math.pow(ss(.40,1,.40+.60*Math.pow((q-.40)/.60,.85)),1);if(q>1){b=0;bT=-1}}}else bT=-1;
    if(t>sT){sT=t+.7+rnd()*2.3;sN=[(rnd()-.5)*.05,(rnd()-.5)*.028]}for(const i of[0,1])sac[i]+=(sN[i]*(O.eye?.45:1)-sac[i])*Math.min(1,dt*28);
    amp+=((O.sway?1:0)-amp)*Math.min(1,dt*2.5);for(const i of[0,1]){const g=O.follow?O.look[i]:0;/* the eyes go first, the head swings after them and settles */const n=Math.max(1,Math.ceil(dt/.008)),d=dt/n;for(let q=0;q<n;q++){eyeV[i]+=((g-eyeL[i])*900-eyeV[i]*56)*d;eyeL[i]+=eyeV[i]*d;Lv[i]+=((g-L[i])*52-Lv[i]*12.6)*d;L[i]+=Lv[i]*d}}
    if(O.follow){/* a blink often goes with a long way of the eyes */const q=Math.hypot(O.look[0]-eyeL[0],O.look[1]-eyeL[1]);if(q>.30&&!gW&&O.blink&&bT<0&&rnd()<.8)bN=Math.min(bN,t+.03);gW=q>.16}
    // the pose
    const P=rest();byS[O.stance][2](P);for(const s of'LR'){const A=P['arm'+s];A.id??=0;A.j=joints(s,A)}if(O.stance!==lastSt){stFrom=poseWas;stW=0;lastSt=O.stance}
    if(stW<1&&stFrom){stW=Math.min(1,stW+dt/.7);const k=ss(0,1,stW);for(const a of['armL','armR'])P[a]=mix(stFrom[a],P[a],k);for(const a of['hip','hipR','spine'])P[a]=mix(stFrom[a],P[a],k)}
    poseWas=JSON.parse(JSON.stringify(P));
    tw+=(((O.talk||O.mic>.05)&&O.gesture&&!O.move?1:0)-tw)*Math.min(1,dt*2.6);if(tw>.01)talkMove(P,t,tw,O.talk||talkWas,O.talk?O.talkT:talkTw);
    if(O.move){const mv=byM[O.move];O.moveT+=dt*O.speed;if(O.moveT>=mv[2]){const f=O.after;O.move=null;f&&f()}else mv[3](P,O.moveT,mv[2])}
    if(mvW<1&&mvFrom){mvW=Math.min(1,mvW+dt/.55);const Q=glide(mvFrom,P,ss(0,1,mvW));for(const n in Q)P[n]=Q[n]}mvWas=O.move||mvW<1?JSON.parse(JSON.stringify(P)):null;
    const A=amp;if(t>shN){/* now and then she shifts her weight to the other leg */shift=[shAt(),(shift[1]>0?-1:1)*(.45+.55*rnd()),t];shN=t+4.2+rnd()*4.5}const sw=nz(t*.42,1)*.45+shAt()*2.0;plus(P.hip,[sw*.0055*A,-Math.abs(sw)*.0008*A,nz(t*.33,5)*.003*A]);P.hipR[2]+=sw*.010*A;P.spine[2]-=sw*.013*A;P.spine[0]+=nz(t*.30,7)*.006*A;P.chest[1]+=nz(t*.27,9)*.012*A;P.neck[0]+=nz(t*.41,11)*.008*A;P.head[1]+=nz(t*.35,13)*.026*A;P.head[0]+=nz(t*.44,15)*.013*A;P.head[2]+=nz(t*.29,17)*.014*A;
    /* she breathes in quicker than out, deeper before she speaks */brT+=dt*(O.talk?1.9:1.55);const bq=(brT/(2*PI))%1,br=O.breath?(bq<.42?2*mj(bq/.42)-1:1-2*mj((bq-.42)/.50)):0;P.chest[0]-=br*.0115;P.spine[0]+=br*.0035;P.neck[0]+=br*.004;P.armL.up=(P.armL.up||0)+br*.0125;P.armR.up=(P.armR.up||0)+br*.0125;
    for(const i of[0,1])Ls[i]+=(L[i]-Ls[i])*(1-Math.exp(-dt*5.5));/* the shoulders follow the head a moment later, the chin dips a little on the way */P.head[1]+=L[0]*.37;P.neck[1]+=L[0]*.16;P.head[0]+=-L[1]*.36+.030*Math.min(1,Math.abs(Lv[0])/2.4);P.neck[0]-=L[1]*.12;P.head[2]-=L[0]*.075;P.chest[1]+=Ls[0]*.17;P.spine[1]+=Ls[0]*.07;P.chest[2]-=Ls[0]*.030;P.hip[0]+=Ls[0]*.010;P.armL.fw=(P.armL.fw||0)-Ls[0]*.06;P.armR.fw=(P.armR.fw||0)+Ls[0]*.06;
    for(let i=0;i<3;i++){P.head[i]+=cur.head[i]+m.head[i]*.7;P.neck[i]+=m.head[i]*.3}
    P.spine[0]+=m.bend*.25;P.chest[0]+=m.bend*.12;if(m.arms){const q={p:[.40,1.30,.10],f:[.6,-.5,.1],n:[-.2,-.6,.4],pole:[.2,-1,-.6],c:OPEN,sp:.4,up:.05,fw:0};arm(P,'L',q,m.arms);arm(P,'R',mir(q),m.arms)}
    weigh(P,dt);if(O.poseHook)O.poseHook(P,t);B.pose(P,O.physics?dt:0);
    // hair: two short pendulums, one after the other
    const W=B.W,p=B.at('head',[.09,1.56,.08]),C=W.chest.R,upv=[C[3],C[4],C[5]],tx=cl(-Math.atan2(upv[2],upv[1])*.0+Math.atan2(C[7]*-1,C[4])*0,-.3,.3);const pitch=Math.atan2(C[7],C[8]),roll=Math.atan2(C[3],C[4]);
    if(!pv||!O.physics){pv=p;vel=[0,0,0];if(!O.physics)h=[0,0,0,0],hv=[0,0,0,0]}else{const v=[0,1,2].map(i=>(p[i]-pv[i])/Math.max(dt,.004)),a=[0,1,2].map(i=>cl((v[i]-vel[i])/Math.max(dt,.004),-25,25));vel=v;pv=p;const sub=3,d=dt/sub;for(let q=0;q<sub;q++)for(const i of[0,1]){const k=i?46:62,c=i?6.5:8.5,g=i?1.5:1;const gx=cl(-pitch*.55,-.34,.02),gz=cl(-roll*.6,-.25,.25);hv[i]+=(-(h[i]-gx)*k-hv[i]*c-a[2]*g*1.7*-1)*d;hv[i+2]+=(-(h[i+2]-gz)*k-hv[i+2]*c-a[0]*g*2.5)*d;h[i]=cl(h[i]+hv[i]*d,-.42,.035);h[i+2]=cl(h[i+2]+hv[i+2]*d,-.32,.32)}}
    const u=m.hair;E.S.sway=[rot3(h[0]+u*.0,0,h[2]*.8+u*.10*Math.sin(t*2.2)),rot3(h[1]*.6,0,h[3]*.7+u*.12*Math.sin(t*2.2-.8))];
    // hand it over
    const j=jawOf(cl(cur.jaw,-.01,.26)),w={jawS:j.jawS,jawC:j.jawC};for(const k of SHAPES)if(k in cur&&!(k in w))w[k]=cur[k];F.apply(w);const S=E.S;S.jaw=j.mat;S.open=cl(cur.jaw*9+Math.max(0,cur.upUp)*.35+Math.max(0,cur.loDown)*.35+Math.max(0,cur.funnel)*.4,0,1);S.tongue=[cur.tg*.9,cur.tg*.2,0,0];S.mouthLight=.4+.4*S.open;S.br=br*1.15;
    // the eyes hold whoever looks at the picture, whatever the head does; a finger or the sliders lead them away
    let ax=0,ay=0;if(O.eye){const q=E.meet(O.eye),w=q.w*(1-ss(.04,.22,Math.hypot(L[0],L[1])));ax=cl(q.g[0],-.24,.24)*w;ay=cl(q.g[1],-.40,.40)*w}/* when she bows her eyes go down with her */const dn=P.down||0;ax=ax*(1-dn)+.20*dn;ay*=1-dn;aim[0]+=(ax-aim[0])*Math.min(1,dt*14);aim[1]+=(ay-aim[1])*Math.min(1,dt*14);
    const gx=cl(aim[0]+cur.gz[0]+sac[1]+m.gaze[1]*-.3-L[1]*.52-(eyeL[1]-L[1])*.90,-.34,.34),gy=cl(aim[1]+cur.gz[1]+sac[0]+m.gaze[0]*.5+L[0]*.45+(eyeL[0]-L[0])*.95,-.55,.55);S.gaze=[gx,gy];const lo=cl(gx*1.3,-.14,.36);for(const i of[0,2]){const o=Math.max(cur.lid[i],cur.lid[i]*.5+.42*dn);S.lid[i]=cl(o+(1-o)*b*(o<.9?1:0)+.03+lo*(1-.6*dn),-.2,1);S.lid[i+1]=cl(cur.lid[i+1]+b*.12,-.2,.42)}
    S.pup=cl(cur.pup,.6,1.45);S.makeup=[cl(cur.blush,0,1),cl(cur.tear,0,1)];return P};
  return O}
