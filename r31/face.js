// moves the face: smile, brows, jaw, lips. Built from the shape of the head itself, so nothing extra is downloaded.
const sst=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)},G=(d,s)=>Math.exp(-(d*d)/(s*s));
export const SHAPES=['jawS','jawC','smileL','smileR','frownL','frownR','pucker','wide','funnel','upUp','loDown','press','browInL','browInR','browOutL','browOutR','browDnL','browDnR','sneer','chin','cheekL','cheekR'];
export const JAW=[.005,1.676,.066]; // hinge
export function makeFace(E,M){
  const sk=E.skin,n=sk.n,V=sk.V,N=sk.N,f=M.face,mj=E.A(f.mj),mu=E.A(f.mu),mi=E.A(f.mi),md=E.A(f.md),cx=f.cx,ym=f.mid[1],hw=(f.cl[0]-f.cr[0])/2*1000,yc=(f.cl[1]+f.cr[1])/2;E.setInside(mi);
  const eL=M.eye.l.c,eR=M.eye.r.c,ex=(eL[0]+eR[0])/2,ey=(eL[1]+eR[1])/2,list={},ids=[];for(let i=0;i<n;i++)if(V[3*i+2]>.03&&V[3*i+1]>1.545)ids.push(i);
  const shape=(name,fn)=>{const I=[],D=[];for(const i of ids){const d=fn(i,(V[3*i]-cx)*1e3,(V[3*i+1]-ym)*1e3,(V[3*i+2]-.16)*1e3,mu[i]/255,mi[i]/255,md[i]/255*50);if(d&&Math.abs(d[0])+Math.abs(d[1])+Math.abs(d[2])>.012){I.push(i);D.push(d[0]/1e3,d[1]/1e3,d[2]/1e3)}}list[name]={i:Uint32Array.from(I),d:Float32Array.from(D),n:null}};
  const cy=(yc-ym)*1e3;
  shape('jawS',i=>{const w=mj[i]/255;return w<.004?null:[0,-(V[3*i+2]-JAW[2])*1e3*w,(V[3*i+1]-JAW[1])*1e3*w]});
  shape('jawC',i=>{const w=mj[i]/255;return w<.004?null:[0,(V[3*i+1]-JAW[1])*1e3*w,(V[3*i+2]-JAW[2])*1e3*w]});
  for(const[s,g]of[['L',1],['R',-1]]){
    shape('smile'+s,(i,x,y,z,t,ins)=>{const X=x*g;if(X<-hw)return null;const side=sst(-9,13,X),fz=sst(-95,-45,z),c=G(X-hw,15)*G(y-cy,11.5),far=G(X-hw-4,21)*G(y-cy-5,17),ap=G(X-34,15)*G(y-25,13),lips=side*G(y,9)*(1-c),fold=G((X-hw-6.5)-(-.42)*(y-9),3.1)*G(y-9,11);
      const u=c*.62+far*.38;return[g*(3.9*u+.9*ap+1.3*lips*Math.min(1,X/hw))*fz,(4.6*u+2.7*ap*sst(48,34,y)-.35*lips)*fz,(-2.9*u+2.0*ap-.9*lips-1.15*fold)*fz]});
    shape('frown'+s,(i,x,y,z)=>{const X=x*g;if(X<-hw)return null;const c=G(X-hw,13)*G(y-cy,11),far=G(X-hw-2,17)*G(y-cy+7,13);const u=c*.6+far*.4;return[-g*.7*u,-4.6*u,-.6*u]});
    shape('cheek'+s,(i,x,y,z)=>{const X=x*g;const ap=G(X-33,15)*G(y-33,13)*sst(56,43,y);return ap<.01?null:[g*.3*ap,2.6*ap,1.3*ap]});
    // brows; the lid itself stays where it is
    const X0=i=>(V[3*i]-ex)*1e3*g,Y0=i=>(V[3*i+1]-ey)*1e3,lidfree=y=>sst(8.5,17,y);
    shape('browIn'+s,(i)=>{const X=X0(i),y=Y0(i);if(y<8||V[3*i+2]<.09)return null;const w=G(X-13,13)*(y<20?1:G(y-20,24))*lidfree(y);return[-g*.7*w,5.2*w,.3*w]});
    shape('browOut'+s,(i)=>{const X=X0(i),y=Y0(i);if(y<8||V[3*i+2]<.07)return null;const w=G(X-40,17)*(y<20?1:G(y-20,24))*lidfree(y);return[0,5.4*w,.2*w]});
    shape('browDn'+s,(i)=>{const X=X0(i),y=Y0(i);if(y<8||V[3*i+2]<.09)return null;const w=G(X-16,17)*(y<18?1:G(y-18,19))*lidfree(y);return[-g*2.0*w,-3.7*w,.9*w*G(X-9,8)]});
  }
  const ell=(x,y)=>Math.hypot(Math.max(0,Math.abs(x)-hw*.55)/1.25,y);
  shape('pucker',(i,x,y,z,t,ins)=>{const w=G(ell(x,y),15.5)*sst(-55,-22,z);if(w<.004)return null;const ax=Math.abs(x)/hw,core=G(ell(x,y),8.5),/* the lips draw into a round, not into a point: they stay full towards the corners */bl=Math.sin(Math.PI*Math.min(1,Math.pow(ax,1.15)))*core;return[-x*.225*w,(t>.5?.35:-.45)*core*(1-ax*.6)*(1-ins*.5)-y*.10*w+(t>.5?-1.0:.8)*bl,(3.4+2.4*G(ax,.75))*w*(1-.35*ins)]});
  shape('wide',(i,x,y,z)=>{const X=Math.abs(x),g=x<0?-1:1,c=G(X-hw,15)*G(y-cy,10.5),l=G(y,9)*Math.min(1,X/hw)*(1-c)*sst(40,20,X);return[g*(3.6*c+1.5*l),.5*c,-1.9*c-.5*l]});
  shape('funnel',(i,x,y,z,t,ins)=>{const w=G(ell(x,y),12)*sst(-55,-22,z);if(w<.004)return null;const e=1-.55*Math.min(1,Math.abs(x)/hw);return[-x*.16*w,(t>.5?-2.3:2.2)*w*e*(1-.2*ins),2.9*w*e*(1-.3*ins)]});
  shape('upUp',(i,x,y,z,t,ins)=>{if(t>.8)return null;const w=(1-t)*sst(-60,-25,z)*sst(1.12,.35,Math.abs(x)/hw)*(y<9?1:G(y-9,9));return[0,3.2*w,(.6-1.1*ins)*w]});
  shape('loDown',(i,x,y,z,t,ins)=>{if(t<.2)return null;const w=t*sst(-60,-25,z)*sst(1.12,.35,Math.abs(x)/hw)*(y>-9?1:G(y+9,8));return[0,-3.4*w,(.5-1.0*ins)*w]});
  shape('press',(i,x,y,z,t,ins)=>{const w=G(ell(x,y),8.5)*sst(-40,-14,z)*(1-ins);if(w<.004)return null;const e=1-.4*Math.min(1,Math.abs(x)/hw);return[0,(t>.5?1.1:-1.15)*w*e*sst(0,3,Math.abs(y)),-1.7*w*e]});
  shape('sneer',(i,x,y,z)=>{const X=Math.abs(x-.3),g=x<0?-1:1,w=G(X-13,9)*G(y-29,9)*sst(-45,-15,z),u=G(X-12,10)*G(y-12,8)*sst(-30,-10,z);return w+u<.01?null:[g*.6*w,2.4*w+1.5*u,.2*w]});
  shape('chin',(i,x,y,z)=>{const w=G(x,17)*G(y+24,11)*sst(-50,-18,z);return w<.01?null:[0,2.0*w,1.0*w]});
  // how the light turns with each shape
  const id=sk.id,ix=sk.ix,nw=(()=>{let m=0;for(let i=0;i<n;i++)if(id[i]>m)m=id[i];return m+1})(),tri=[];const isF=new Uint8Array(n);for(const i of ids)isF[i]=1;for(let t=0;t<ix.length;t+=3)if(isF[ix[t]]||isF[ix[t+1]]||isF[ix[t+2]])tri.push(t);
  const P=new Float32Array(V.length),a=new Float32Array(nw*3),base=new Float32Array(nw*3);
  const nor=(out,P)=>{out.fill(0);for(const t of tri){const A=ix[t]*3,B=ix[t+1]*3,C=ix[t+2]*3,ux=P[B]-P[A],uy=P[B+1]-P[A+1],uz=P[B+2]-P[A+2],vx=P[C]-P[A],vy=P[C+1]-P[A+1],vz=P[C+2]-P[A+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let q=0;q<3;q++){const k=id[ix[t+q]]*3;out[k]+=x;out[k+1]+=y;out[k+2]+=z}}for(let i=0;i<nw;i++){const l=Math.hypot(out[3*i],out[3*i+1],out[3*i+2])||1;out[3*i]/=l;out[3*i+1]/=l;out[3*i+2]/=l}};
  nor(base,V);
  const K={jawS:.13,jawC:0};let todo=SHAPES.slice();
  // normals are worked out a few shapes at a time, so the first picture is not held up
  const step=()=>{const k=todo.shift();if(!k)return false;const s=list[k],h=K[k]??1;P.set(V);for(let j=0;j<s.i.length;j++)for(let c=0;c<3;c++)P[s.i[j]*3+c]+=s.d[3*j+c]*(h||0);nor(a,P);const I=[],D=[];for(const i of ids){const q=id[i]*3,x=a[q]-base[q],y=a[q+1]-base[q+1],z=a[q+2]-base[q+2];if(h&&Math.abs(x)+Math.abs(y)+Math.abs(z)>.012){I.push(i);D.push(x/h,y/h,z/h)}}s.ni=Uint32Array.from(I);s.nd=Float32Array.from(D);return true};
  const last={};let dirty=true;
  /** w: name -> strength. Returns true when something changed. */
  const apply=w=>{let ch=dirty;for(const k of SHAPES){const v=w[k]||0;if(Math.abs((last[k]||0)-v)>.0015){ch=true}}if(!ch)return false;dirty=false;const mv=sk.mv;mv.fill(0);for(const k of SHAPES){const v=w[k]||0;last[k]=v;if(Math.abs(v)<1e-4)continue;const s=list[k],I=s.i,D=s.d;for(let j=0,m=I.length;j<m;j++){const o=I[j]*6,q=3*j;mv[o]+=D[q]*v;mv[o+1]+=D[q+1]*v;mv[o+2]+=D[q+2]*v}if(s.ni){const J=s.ni,E=s.nd;for(let j=0,m=J.length;j<m;j++){const o=J[j]*6+3,q=3*j;mv[o]+=E[q]*v;mv[o+1]+=E[q+1]*v;mv[o+2]+=E[q+2]*v}}}E.pushSkin();return true};
  return{list,step,apply,get ready(){return!todo.length},touch(){dirty=true}}}
// jaw angle -> the two shape strengths and the matrix for the lower teeth
export const jawOf=a=>{const s=Math.sin(a),c=Math.cos(a),y=JAW[1],z=JAW[2];return{jawS:s,jawC:c-1,mat:new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,y-(c*y-s*z),z-(s*y+c*z),1])}};
