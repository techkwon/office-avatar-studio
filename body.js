// bones: a pose is a handful of targets (where the wrists and feet are, how the back bends); the joints between are solved.
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mulS=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const MM=(a,b)=>{const o=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o},MV=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]],TR=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],ID=[1,0,0,0,1,0,0,0,1];
export const eul=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return[c*e+d*b*f,-c*f+d*b*e,d*a,a*f,a*e,-b,-d*e+c*b*f,d*f+c*b*e,c*a]};
const axis=(u,t)=>{const c=Math.cos(t),s=Math.sin(t),k=1-c,[x,y,z]=u;return[c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k]};
const frame=(u,n)=>{const a=norm(u),b=norm(cross(n,a)),c=cross(a,b);return[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]]};
/** from the turn A to the turn B, the short way */
const slerp=(A,B,t)=>{if(t>=1)return[...B];const D=MM(TR(A),B),c=Math.max(-1,Math.min(1,(D[0]+D[4]+D[8]-1)/2)),th=Math.acos(c);if(th<1e-5)return[...A];let u=[D[7]-D[5],D[2]-D[6],D[3]-D[1]];const l=len(u);if(l<1e-6)return t<.5?[...A]:[...B];return MM(A,axis(mulS(u,1/l),th*t))};
/** free up to two thirds of the way, then ever harder to go on: never past the end */
const easy=(x,lo,hi)=>{const m=x<0?lo:hi,q=Math.abs(x),e=m*.62;return q<=e?x:Math.sign(x)*(e+(m-e)*Math.tanh((q-e)/(m-e)))};
/** a turn as one arrow: along its axis, as long as its angle */
const logR=D=>{const c=Math.max(-1,Math.min(1,(D[0]+D[4]+D[8]-1)/2)),th=Math.acos(c);let u=[D[7]-D[5],D[2]-D[6],D[3]-D[1]];const l=len(u);if(th<1e-5)return[0,0,0];if(l<1e-5){const i=D[0]>D[4]?(D[0]>D[8]?0:2):(D[4]>D[8]?1:2);u=[D[i]+(i===0),D[3+i]+(i===1),D[6+i]+(i===2)];return mulS(norm(u),th)}return mulS(u,th/l)};
const expR=v=>{const l=len(v);return l<1e-7?[...ID]:axis(mulS(v,1/l),l)};
const FING=['thumb','idx','mid','ring','pinky'];let RA=null; // her arms as the sheet draws them
let HJ=null,two=null;
/** what a hand's direction means for the joints: how far the forearm turns, and which way and how far the wrist bends. Movements go over
    from joint to joint, so a hand never tumbles on its way. A wrist gives about so much to the side, and so much toward the back and the palm */
export const joints=(s,a)=>{const q=HJ[s],g=q.g,r=two(q.sh,a.p,q.l1,q.l2,a.pole||[g*.25,-.15,-1]),R2=MM(frame(sub(r.T,r.E),r.N),q.A2),u=norm(sub(r.T,r.E));let Ra=frame(a.f,a.n);
  const k=MV(TR(Ra),u),S1=Math.asin(Math.max(-1,Math.min(1,-g*k[1]))),F1=Math.atan2(-k[2],k[0]),S2=easy(S1,.38,.38),F2=easy(F1,.72,.80),c=Math.cos(S2),v=norm(MV(Ra,[c*Math.cos(F2),-g*Math.sin(S2),-c*Math.sin(F2)])),x=cross(v,u),l=len(x);if(l>1e-6)Ra=MM(axis(mulS(x,1/l),Math.atan2(l,dot(v,u))),Ra);
  const Q=MM(TR(R2),MM(Ra,q.F)),e=norm(cross(q.u2,q.n)),y=MV(Q,e),y2=norm(sub(y,mulS(q.u2,dot(y,q.u2)))),tw=Math.atan2(dot(cross(e,y2),q.u2),dot(e,y2));return[easy(tw,1.65,1.65),...logR(MM(TR(axis(q.u2,tw)),Q))]};
export function makeBody(E,M){const S_=E.S;
  const B=E.BI,J=Object.fromEntries(M.bones.map(b=>[b.n,b.at])),W={},out=E.bones;
  const put=(n,R,t)=>{W[n]={R,t};const o=B[n]*12;for(let r=0;r<3;r++){out[o+r*4]=R[r*3];out[o+r*4+1]=R[r*3+1];out[o+r*4+2]=R[r*3+2];out[o+r*4+3]=t[r]}},at=(n,p)=>add(MV(W[n].R,p),W[n].t),turn=(n,par,Q)=>{const c=J[n],p=W[par],R=MM(p.R,Q);put(n,R,add(MV(p.R,sub(c,MV(Q,c))),p.t))},fix=(n,R,c)=>put(n,R,sub(c,MV(R,J[n])));
  // resting shape of arms and hands
  const H={};for(const[s,g]of[['L',1],['R',-1]]){const h=J['hand'+s],d=norm(sub(J['mid'+s+'1'],h)),ac=norm(sub(J['pinky'+s+'1'],J['idx'+s+'1']));let n=norm(cross(d,ac));const th=dot(sub(J['thumb'+s+'3'],J['idx'+s+'1']),n);if(th<0)n=mulS(n,-1);const ax={};for(const f of FING){const a=J[f+s+'1'],b=J[f+s+'2'],c=J[f+s+'3'];const dd=norm(sub(c,a));ax[f]=norm(cross(dd,n));if(f==='thumb')ax[f]=norm(add(mulS(ax[f],.55),mulS(d,-.62*g*0-.0)));ax[f+'u']=norm(sub(b,a))}
    H[s]={d,n,F:TR(frame(d,n)),ax,g,sh:J['arm'+s],el:J['fore'+s],wr:h,l1:len(sub(J['fore'+s],J['arm'+s])),l2:len(sub(h,J['fore'+s])),u2:norm(sub(h,J['fore'+s]))};const P=[0,0,-1],N=cross(sub(h,J['arm'+s]),P);H[s].A1=TR(frame(sub(J['fore'+s],J['arm'+s]),N));H[s].A2=TR(frame(H[s].u2,N));(RA||(RA={}))['arm'+s]={p:[...h],f:[...H[s].d],n:[...H[s].n],pole:[g*.35,-.1,-1],c:[.04,.03,.05,.07,.10],sp:.22,up:0,fw:0,th:0,id:1}}
  const L={};for(const s of'LR'){const a=J['thigh'+s],b=J['shin'+s],c=J['foot'+s],N=cross(sub(c,a),[0,0,1]);L[s]={a,b,c,l1:len(sub(b,a)),l2:len(sub(c,b)),A1:TR(frame(sub(b,a),N)),A2:TR(frame(sub(c,b),N))}}
  HJ=H;const ST={L:{},R:{}};two=(S,T,l1,l2,pole,turned)=>{let d=sub(T,S),D=len(d);const mx=(l1+l2)*.9995,mn=Math.abs(l1-l2)*1.02+.02;if(D>mx){T=add(S,mulS(d,mx/D));D=mx}else if(D<mn){T=add(S,mulS(d,mn/D));D=mn}const u=norm(sub(T,S)),a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a));let p=sub(pole,mulS(u,dot(pole,u)));p=norm(p);if(turned)p=turned(p,u);return{E:add(add(S,mulS(u,a)),mulS(p,h)),T,N:cross(u,p)}};
  /** P: hip [x,y,z] shift, hipR, spine, chest, neck, head: [pitch,yaw,roll]; armL/armR {p,f,n,pole,c,sp}; footL/footR {p,yaw,heel} */
  function pose(P,dt){
    const rt=P.root||0,G=eul(0,rt,0),gc=[0,0,.03],g3=p=>add(MV(G,sub(p,gc)),gc),h=P.hipR,Q=MM(G,eul(...h)),c=J.hips;put('hips',Q,sub(g3(add(c,P.hip)),MV(Q,c)));turn('spine','hips',eul(...P.spine));turn('chest','spine',eul(...P.chest));turn('neck','chest',eul(...P.neck));turn('head','neck',eul(...P.head));
    for(const s of'LR'){const q=H[s],a=P['arm'+s],g=q.g;turn('clav'+s,'chest',eul(0,-g*(a.fw||0),g*(a.up||0)));const S=at('clav'+s,q.sh),C=W.chest,T0=add(MV(C.R,a.p),C.t),w=v=>MV(C.R,v),po=w(a.pole||[g*.25,-.15,-1]),r=two(S,T0,q.l1,q.l2,po,(p,u)=>{/* the elbow swings round the line from shoulder to wrist, it never changes sides from one picture to the next */const o=ST[s],c=x=>MV(TR(C.R),x);if(!o.e||!(dt>0)||dt>.09){o.e=c(p);o.ev=0;return p}const n=Math.max(1,Math.ceil(dt/.006)),d=dt/n;let e=MV(C.R,o.e);e=sub(e,mulS(u,dot(e,u)));if(len(e)<.05){o.e=c(p);o.ev=0;return p}e=norm(e);for(let i=0;i<n;i++){const an=Math.atan2(dot(cross(e,p),u),dot(e,p));o.ev+=(an*400-40*o.ev)*d;o.ev=Math.max(-9,Math.min(9,o.ev));e=MV(axis(u,o.ev*d),e)}o.e=c(e);return e});
     
      /* id: how much of the arm hangs just as the sheet draws it (there every bone keeps its first direction); a gesture leaves that smoothly, joint by joint */const id=a.id||0,ki=id>=1?1:id<=.3?0:((id-.3)/.7)**2,Rc=W['clav'+s].R;let R1=MM(frame(sub(r.E,S),r.N),q.A1);if(ki){R1=slerp(R1,Rc,ki)}fix('arm'+s,R1,S);let R2=MM(frame(sub(r.T,r.E),r.N),q.A2);const j=a.j||joints(s,a),tw=j[0];let Rh=MM(R2,MM(axis(q.u2,tw),expR(j.slice(1))));
      // the turn of the hand is shared with the forearm
      R2=MM(R2,axis(q.u2,tw*(a.tw??.6)));if(ki){R2=slerp(R2,Rc,ki);Rh=slerp(Rh,Rc,ki);if(S_.solo){/* at rest the backs of her hands look outwards, thumbs to the front */const ro=-g*ki*(S_.ro??.42);R2=MM(R2,axis(q.u2,ro*.45));Rh=MM(Rh,axis(q.u2,ro))}const E_=add(S,MV(R1,sub(q.el,q.sh)));fix('fore'+s,R2,E_);fix('hand'+s,Rh,add(E_,MV(R2,sub(q.wr,q.el))))}else{fix('fore'+s,R2,r.E);fix('hand'+s,Rh,r.T)}
      const cu=ki>=1&&!S_.solo?[0,0,0,0,0]:a.c||[.2,.25,.3,.35,.4],sp=a.sp||0;FING.forEach((n,i)=>{const k=cu[i],x=q.ax[n],y=i?[k*.95,k*1.15,k*.75]:[k*.45,k*.7,k*.8],s0=i?axis(q.n,g*sp*[0,-.10,-.02,.06,.13][i]*(1-Math.min(1,k))):ID;turn(n+s+'1','hand'+s,!i&&a.th?MM(axis(q.d,g*a.th*(S_.ta??.65)),MM(axis(q.n,-g*a.th*(S_.tb??-.18)),axis(x,y[0]))):MM(s0,(()=>{const b=axis(x,y[0]),e=i&&a.th?g*a.th*(S_.tc??1)*[0,.30,.06,-.06,-.16][i]:0;return e?MM(axis(q.n,e),MM(b,axis(q.n,-e))):b})()));turn(n+s+'2',n+s+'1',axis(x,y[1]));turn(n+s+'3',n+s+'2',axis(x,y[2]))})}
    for(const s of'LR'){const q=L[s],f=P['foot'+s],tj=J['toe'+s],Y=eul(0,(f.yaw||0)+rt,0),Rf=MM(Y,eul(f.heel||0,0,0)),Tt=g3(add(tj,f.p)),A=add(Tt,MV(Rf,sub(q.c,tj))),S=at('hips',q.a),r=two(S,A,q.l1,q.l2,MV(Y,[0,0,1]));fix('thigh'+s,MM(frame(sub(r.E,S),r.N),q.A1),S);fix('shin'+s,MM(frame(sub(r.T,r.E),r.N),q.A2),r.E);
      const d=sub(r.T,A);fix('foot'+s,Rf,add(A,d));fix('toe'+s,Y,add(Tt,d));const F=E.S.feet[s==='L'?0:1];F[0]=Tt[0];F[1]=Tt[2]-.075;F[2]=Math.max(0,Tt[1]-tj[1]+(f.heel||0)*.03)}
  }
  return{pose,J,W,at,H}}
// the way she stands when nothing is asked of her
export const rest=()=>({hip:[0,0,0],hipR:[0,0,0],spine:[0,0,0],chest:[0,0,0],neck:[0,0,0],head:[0,0,0],
  ...JSON.parse(JSON.stringify(RA)),footL:{p:[0,0,0],yaw:0,heel:0},footR:{p:[0,0,0],yaw:0,heel:0}});
/** the way a hand faces goes over by turning, never by passing through nothing */
export const face2=(a,b,t,o)=>{const R=slerp(frame(a.f,a.n),frame(b.f,b.n),t);o.f=[R[0],R[3],R[6]];o.n=[R[2],R[5],R[8]];return o};
export const mix=(a,b,t)=>{if(typeof a==='number')return a+(b-a)*t;if(Array.isArray(a))return a.map((v,i)=>v+(b[i]-v)*t);const o={};for(const k in a)o[k]=k in b?mix(a[k],b[k],t):a[k];for(const k in b)if(!(k in a))o[k]=b[k];return a.f&&a.n&&b.f&&b.n?face2(a,b,t,o):o};
