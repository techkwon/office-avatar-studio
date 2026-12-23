// shaders of the stage. Raw WebGL2, no libraries.
const COMMON=`precision highp float;
float hash21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=vec2(37.,17.)*i.z+i.xy;float a=hash21(u),b=hash21(u+vec2(1,0)),c=hash21(u+vec2(0,1)),d=hash21(u+1.);vec2 w=u+vec2(37.,17.);float e=hash21(w),g=hash21(w+vec2(1,0)),h=hash21(w+vec2(0,1)),j=hash21(w+1.);return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,g,f.x),mix(h,j,f.x),f.y),f.z);}
vec3 toS(vec3 a){a=clamp(a,0.,1.);return mix(a*12.92,1.055*pow(max(a,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,a));}
vec3 tone(vec3 c){c=c*(1.+c*.12)/(1.+c*.42)*1.27;return toS(c);}
`;
// light of the stage: key (with shadow), sky, and the shadow map
export const LIGHT=`uniform vec3 uL,uKey,uAmb,uGnd;uniform mat4 uSh;uniform highp sampler2DShadow tSh;uniform vec4 uSp;
/* uSp: texel, softness, strength, bias */
float shade(vec3 p,vec3 n,vec2 px){if(uSp.z<=0.)return 1.;vec4 q=uSh*vec4(p+n*.0035,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(.01)))||any(greaterThan(s.xy,vec2(.99))))return 1.;float a=6.2832*fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715)))),r=uSp.y;float k=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=a+float(i)*2.39996;k+=texture(tSh,vec3(s.xy+vec2(cos(t),sin(t))*sqrt(f)*r,s.z-uSp.w));}return mix(1.,smoothstep(.0,1.,k/12.),uSp.z);}
vec3 irr(vec3 n,float ao,float s){float d=clamp((dot(n,uL)+.42)/1.42,0.,1.);return mix(uGnd,uAmb,.5+.5*n.y)*mix(.42,1.,ao)+uKey*pow(d,1.25)*s;}
`;
// bones, breathing, lids
export const RIG=`uniform highp sampler2D tB;uniform vec4 uBr;
mat4x3 bone(int i){vec4 a=texelFetch(tB,ivec2(0,i),0),b=texelFetch(tB,ivec2(1,i),0),c=texelFetch(tB,ivec2(2,i),0);return mat4x3(a.x,b.x,c.x,a.y,b.y,c.y,a.z,b.z,c.z,a.w,b.w,c.w);}
vec3 breath(vec3 p){vec3 d=(p-vec3(0.,1.33,.06))/vec3(.17,.15,.14);float w=exp(-dot(d,d));p.z+=uBr.x*.0036*w*smoothstep(-.03,.08,p.z);p.y+=uBr.x*.0022*smoothstep(1.08,1.40,p.y)*(1.-smoothstep(1.41,1.50,p.y))*smoothstep(.32,.12,abs(p.x));return p;}
uniform vec4 uE[2];uniform vec4 uLid;uniform vec3 uGz; /* closing of the upper lid and rise of the lower: her right, her left */
vec3 lid(vec3 p,float a){if(a==0.)return p;bool r=p.x>(uE[0].x+uE[1].x)*.5;vec4 e=r?uE[0]:uE[1];vec2 l=r?uLid.xy:uLid.zw;a*=a<0.?l.x:l.y*8.;vec3 d=p-e.xyz;float c=cos(a),s=sin(a);d=vec3(d.x,d.y*c+d.z*s,-d.y*s+d.z*c);float R0=length(d);float gz=dot(d,uGz);vec3 dp=d-uGz*gz;float q=max(0.,1.-dot(dp,dp)/(.0074*.0074))*step(0.,gz);float R=e.w+.00016+.00034*min(1.,abs(a)*2.5)+.0011*q*q*(1.8-.8*q);if(R0<R)d*=R/R0;return e.xyz+d;}
`;
// hair hangs from the head and rests on the chest; the bunch swings
export const HAIR=`uniform mat3 uSw[2];uniform vec3 uSwP[2];uniform int uHead,uChest,uNeck;
vec3 hairAt(vec3 p){float w=smoothstep(1.50,1.685,p.y);float fr=mix(.30,1.,smoothstep(-.01,.05,p.z)),t=smoothstep(1.60,1.42,p.y)*fr,u=smoothstep(1.48,1.30,p.y)*fr;vec3 q=mix(p,uSwP[0]+uSw[0]*(p-uSwP[0]),t);q=mix(q,uSwP[1]+uSw[1]*(q-uSwP[1]),u);vec4 h=vec4(q,1.);return mix(mix(bone(uChest)*h,bone(uNeck)*h,.35*(1.-w)),bone(uHead)*h,w);}
`;
export const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in float aL;layout(location=3)in vec3 aD;layout(location=4)in vec3 aDN;layout(location=5)in vec3 aN;layout(location=6)in uvec4 aB;layout(location=7)in vec4 aW;layout(location=8)in float aO;layout(location=9)in float aI;layout(location=10)in vec4 aS;centroid out vec4 vS4;
uniform vec3 uLo,uSz,uOff;uniform vec4 uUv;uniform mat4 uVP;uniform int uK;
centroid out vec2 vU;centroid out vec3 vN,vM,vQ,vR;out float vO,vI;
${RIG}
${HAIR}
void main(){vec3 p=uLo+aP*uSz;vR=p;p=lid(p+aD,aL*1.6);p=breath(p);vec3 n=aN+aDN;
vS4=aS;if(uK==1){vec3 q=hairAt(p);vN=normalize(hairAt(p+aN*.002)-q);p=q;}
else{mat4x3 m=bone(int(aB.x))*aW.x+bone(int(aB.y))*aW.y+bone(int(aB.z))*aW.z+bone(int(aB.w))*aW.w;p=m*vec4(p,1.);vN=mat3(m)*n;}
p+=uOff;vM=aN;vQ=p;vU=uUv.xy+aU*uUv.zw;vO=mix(aO,max(aO,.97),clamp(aL*2.,0.,1.)*smoothstep(.10,.60,vR.x>(uE[0].x+uE[1].x)*.5?uLid.x:uLid.z));vI=aI;gl_Position=uVP*vec4(p,1.);}`;
export const FS=`#version 300 es
${COMMON}
centroid in vec2 vU;centroid in vec3 vN,vM,vQ,vR;in float vO,vI;centroid in vec4 vS4;uniform sampler2D tC,tA,tD,tM;uniform vec4 uCx[4],uCy[4];uniform float uMx,uPic;uniform vec4 uLid;uniform float uA,uMouth;uniform vec4 uD,uS,uF,uTint;uniform int uKind;uniform vec3 uEye,uMk;layout(location=0)out vec4 o;
${LIGHT}
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y)-.5;}
vec2 at(vec3 r,int v){return vec2(dot(uCx[v].xyz,r)+uCx[v].w,clamp(dot(uCy[v].xyz,r)+uCy[v].w,.001,.499));}
float bk(vec3 r){return smoothstep(.035,-.010,r.z);}
vec4 pic(vec3 r,int v){if(v==3){float k=bk(r);vec3 m=vec3(2.*uMx-r.x,r.yz);return vec4(mix(texture(tM,at(m,2)).rgb,texture(tM,at(r,3)).rgb,k),1.);}vec2 q=at(r,v);vec3 c=texture(tM,q).rgb;return vec4(c,.55*textureLod(tM,q+vec2(0.,.5),2.6).g+.45*textureLod(tM,q+vec2(0.,.5),.6).g);}
/* kinds: 0 plain, 1 skin, 2 knit by place, 3 knit along the sleeve, 4 hair, 5 cloth, 6 leather, 7 hose, 8 lining, 9 metal */
void main(){
 vec3 c=texture(tC,vU).rgb;if(uPic<-.5){vec3 c2=texture(tC,vU+vec2(.21484375,.6484375)).rgb;vec2 e=step(vec2(.252,.1954),vU)*step(vU,vec2(.529,.3085));c=mix(c,c2,e.x*e.y*smoothstep(.20,.60,vR.x>uMx?uLid.x:uLid.z));}float a=1.;if(uA>0.){a=texture(tA,vU).r;a=clamp((a-.45)/max(fwidth(a)*1.5,.12)+.5,0.,1.);if(a<.02)discard;}
 if(uPic>.5){vec4 w=vS4*vS4;float t=w.x+w.y+w.z+w.w;vec4 q=vec4(c,1.)*max(.12-t,0.);for(int i=0;i<4;i++)if(w[i]>.004){vec4 b=pic(vR,i);if(i==3)b.a=1.;q+=b*w[i];}q/=max(t,.12);vec3 sf=vec3(0.);float sw=0.;for(int i=0;i<4;i++)if(w[i]>.004){vec3 r=vR;int v=i;if(v==3){if(bk(r)>.5)v=3;else{r.x=2.*uMx-r.x;v=2;}}sf+=w[i]*textureLod(tM,at(r,v),2.4).rgb;sw+=w[i];}if(sw>.05){float l0=dot(q.rgb,vec3(.3,.6,.1)),l1=dot(sf/sw,vec3(.3,.6,.1));q.rgb*=mix(1.,clamp(1.+(l0-l1)/max(l0,.04)*.55,.6,1.5),clamp(sw*2.,0.,1.));}c=q.rgb*mix(.60,.77,smoothstep(1.56,1.655,vR.y));{float cr=smoothstep(1.762,1.786,vR.y)*smoothstep(.100,.060,vR.z)*smoothstep(.015,.050,vR.z);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.02,.90,.86),cr*.85);}a=smoothstep(.50,.80,q.a)*smoothstep(.44,.62,vU.y+.30*(q.a-.6));float n0=abs(dot(normalize(vN),normalize(uEye-vQ)));a*=smoothstep(.02,.17,n0);if(a<.04)discard;}
 vec3 v=normalize(uEye-vQ),n=normalize(vN);bool back=dot(n,v)<0.;if(back)n=-n;vec3 m=normalize(vM);float s=shade(vQ,n,gl_FragCoord.xy),nv=max(dot(n,v),0.),ao=vO;
 c=pow(c,vec3(2.2))*uTint.rgb;vec3 nb=n;float sheen=0.;
 if(uKind==2||uKind==3){ // wool: stitches, fuzz and flecks
  float det,h=.5;vec2 g=vec2(0.);vec3 q=vR/vec3(.0022*16.,.0018*16.,.0022*16.);
  if(uKind==2){vec3 w=pow(abs(m),vec3(5.));w/=w.x+w.y+w.z;h=texture(tD,q.xy).r*w.z+texture(tD,q.zy).r*w.x+texture(tD,vec2(q.x,q.z*1.2)).r*w.y;}
  else h=texture(tD,vU*uD.xy).r;
  float wpx=length(fwidth(vQ));det=1.-smoothstep(.00035,.0013,wpx);float rib=uF.x>0.?smoothstep(uF.x-.004,uF.x+.004,uF.y>0.?vU.y:1.-vU.y):0.;det*=1.-rib;
  vec3 dx=dFdx(vQ),dy=dFdy(vQ);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);nb=normalize(n-det*.0009*sign(dt)*(hx*r1+hy*r2)/max(abs(dt),1e-12));
  float fl=n3(vR*vec3(900.,700.,900.))-.5,f2=n3(vR*2600.)-.5;c*=1.+(h-.52)*.62*det+(fl*.16+f2*.22)*det+(n3(vR*160.)-.5)*.07;
  sheen=1.;
 }
 if(uKind==1&&uD.w>0.){vec2 q=vU*vec2(2560.,2048.);float w=max(fwidth(q.x),fwidth(q.y)),mm=smoothstep(.12,.30,dot(c,vec3(.33)));c*=1.+2.1*uD.w*mm*(vn(q*vec2(.62,.80))*(1.-smoothstep(.5,1.5,w*.71))+vn(q*vec2(.27,.36)+9.)*1.1*(1.-smoothstep(.5,1.5,w*.31)));}
 float wet=0.;if(uKind==1&&uMk.x+uMk.y>.004){vec2 q=vec2(abs(vR.x-.0055)-.037,vR.y-1.672)/vec2(.017,.0125);float bl=exp(-dot(q,q))*step(.09,vR.z)*uMk.x;c=mix(c,c*vec3(1.08,.62,.66),bl*.75);float x=abs(vR.x-.0055)-.0305+.0012*sin(vR.y*190.),y=vR.y;float run=exp(-x*x/(.0011*.0011))*smoothstep(1.6925,1.690,y)*smoothstep(1.652,1.657,y);float dr=length(vec2(x/.0019,(y-1.6545)/.0030));wet=max(run*.7,smoothstep(1.1,.6,dr))*step(.10,vR.z)*smoothstep(.15,.6,uMk.y);c*=1.-.10*wet;}
 s=mix(1.,s,uKind==1?.62:.60);vec3 e=irr(nb,ao,s);if(uKind==1)e*=1.09;
 if(uKind==1){e=mix(e,pow(max(e,vec3(1e-3)),vec3(.80,1.04,1.16)),step(dot(e,vec3(.33)),1.)*.9);if(vI>.01){float dp=smoothstep(.1637,.138,vR.z);c=mix(c,vec3(.25,.060,.055)*mix(1.,.10,dp),vI);e=mix(e,vec3(.25+.75*uMouth),vI);}}
 if(uKind==2||uKind==3)e=mix(e,pow(max(e,vec3(1e-3)),vec3(.84,1.05,1.05)),step(dot(e,vec3(.33)),1.)*.9);
 vec3 col=c*e;
 vec3 h=normalize(uL+v);float nh=max(dot(nb,h),0.),kl=s*dot(uKey,vec3(.33))*1.6;
 if(uKind==1)col+=uKey*s*(1.-vI)*(uS.y*(pow(nh,18.)*.30+pow(nh,80.)*.55)*(.25+.9*dot(c,vec3(.33))))+uKey*wet*(pow(nh,40.)*1.1+pow(nv,30.)*.10)+uAmb*uS.z*pow(1.-nv,4.);
 else if(sheen>0.)col+=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.22,1.16,1.15),.62)*(uAmb*.55+uKey*s*.9)*uS.z*pow(1.-nv,2.6);
 else if(uKind==5)col+=(uAmb*.4+uKey*s)*uS.z*pow(1.-nv,3.)*.5;
 else if(uKind==6)col+=uKey*s*(pow(nh,24.)*.10+pow(nh,160.)*.40)+uAmb*(.012+pow(1.-nv,4.)*.10);
 else if(uKind==7)col=mix(col,col*.62,pow(1.-nv,2.2)*.8)+uKey*s*pow(nh,14.)*.012;
 else if(uKind==9)col+=uKey*s*pow(nh,40.)*1.2*vec3(1.,.82,.55);
 else if(uKind==0)col+=uKey*s*pow(nh,60.)*uS.y;
 if(uKind==8)col=vec3(.010,.008,.008);
 o=vec4(pow(max(col,vec3(0.)),vec3(1./2.2)),a);}`;
// shadow pass shares the vertex work
export const SFS=`#version 300 es
precision highp float;centroid in vec2 vU;uniform sampler2D tA;uniform float uA;out vec4 o;void main(){if(uA>0.&&texture(tA,vU).r<.45)discard;o=vec4(1.);}`;
const RIB=`uniform mat4 uVP;uniform vec2 uVw;uniform float uPx;out vec4 vC;out float vS;
void rib(vec3 P,vec3 T,float s,float w0,float al,vec3 c){vec4 p=uVP*vec4(P,1.),q=uVP*vec4(P+T*.002,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*uVw;d/=max(length(d),1e-5);vec2 n=vec2(-d.y,d.x);float px=w0*uPx/p.w,w=max(px,.80);vC=vec4(c,al*min(px/w*1.25,1.));gl_Position=p+vec4(n*s*(w+.5)/uVw*2.*p.w,-.0004*p.w,0.);vS=s*(w+.5)/w;}`;
export const SF=`#version 300 es
precision highp float;
in vec4 vC;in float vS;layout(location=0)out vec4 o;void main(){o=vec4(vC.rgb,vC.a*clamp((1.35-abs(vS))*2.,0.,1.));}`;
export const HV=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
uniform usampler2D tP;uniform sampler2D tH,tM;uniform vec4 uCx[4],uCy[4];uniform float uMx;uniform vec3 uLo,uSz,uEye,uOff;uniform float uF,uBk;uniform int uDepth;uniform ivec2 uKR,uPart;uniform int uSub;
${RIG}
${HAIR}
${LIGHT}
${RIB}
vec3 p0(int i,int j){j=clamp(j,0,uKR.x-1);return uLo+vec3(texelFetch(tP,ivec2((i%uKR.y)*uKR.x+j,i/uKR.y),0).xyz)/65535.*uSz;}
/* smooth curve through the stored points */
vec3 pt(int i,int v){if(uSub==1)return p0(i,v);int j=v/uSub;float f=float(v-j*uSub)/float(uSub);vec3 b=p0(i,j);if(f<=0.)return b;vec3 a=p0(i,j-1),c=p0(i,j+1),d=p0(i,j+2);return b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-d+f*(3.*(b-c)+d-a)));}
/* the picture of the sheet at a place on the hair: colour, and how much of it is hair */
vec2 at(vec3 r,int v){return vec2(dot(uCx[v].xyz,r)+uCx[v].w,clamp(dot(uCy[v].xyz,r)+uCy[v].w,.001,.499));}
vec4 pic(vec3 r,int v){if(v==3){float k=smoothstep(.035,-.010,r.z);vec3 m=vec3(2.*uMx-r.x,r.yz);return vec4(mix(textureLod(tM,at(m,2),.6).rgb,textureLod(tM,at(r,3),0.).rgb,k),1.);}vec2 q=at(r,v);vec3 c=textureLod(tM,q,.6).rgb;return vec4(c,textureLod(tM,q+vec2(0.,.5),0.).g);}
vec4 co(int i,int k){return texelFetch(tH,ivec2((i%256)*8+k,i/256),0);}
void main(){int i=gl_InstanceID+uPart.x,j=gl_VertexID>>1;float s=(gl_VertexID&1)==0?-1.:1.;vec3 r=pt(i,j),p=hairAt(r),T=normalize(hairAt(pt(i,min(j+1,(uKR.x-1)*uSub)))-hairAt(pt(i,max(j-1,0)))+vec3(1e-9));
float t=float(j)/float((uKR.x-1)*uSub),z=t*5.;int zi=min(int(z),4);float al=co(i,0).a,wd=co(i,1).a;vec3 k=mix(co(i,zi).rgb,co(i,zi+1).rgb,z-float(zi));
int vi=int(co(i,2).a*255.+.5);float dk=float(vi/4)/60.,jt=.72+.60*co(i,3).a;vi=vi%4;vec3 wa=co(i,6).rgb,wb=co(i,7).rgb;float sw[6]=float[6](wa.x,wa.y,wa.z,wb.x,wb.y,wb.z);float pw=mix(sw[zi],sw[zi+1],z-float(zi)),lw=smoothstep(1.69,1.57,r.y);jt=mix(jt,.77+.45*co(i,3).a,lw);pw*=mix(1.,.3,lw);if(pw>.01&&uDepth==0){vec4 q=pic(r,vi);pw*=mix(1.,smoothstep(.4,.95,q.a),lw);k=mix(k,min(q.rgb*dk*jt*1.00,vec3(1.)),pw);{float cr=smoothstep(1.762,1.786,r.y)*smoothstep(.100,.060,r.z)*smoothstep(.015,.050,r.z);k=mix(k,vec3(dot(k,vec3(.33)))*vec3(1.02,.90,.86),cr*.85);}al*=mix(1.,vi==3?1.:smoothstep(.15,.75,q.a),smoothstep(.0,.5,pw)*(1.-lw));}
float tp=min(1.,min(t/.12+.15,(1.-t)/.25+.1));
if(uDepth==0){vec3 n=normalize(p-(bone(uHead)*vec4(.002+.05*smoothstep(1.60,1.45,r.y)*step(.03,r.x),mix(r.y,1.70,smoothstep(1.54,1.70,r.y)),.045,1.)));vec3 v=normalize(uEye-p);n=normalize(n-T*dot(n,T)+1e-5);float sh=uSp.z<=0.?1.:mix(1.,textureLod(tSh,vec3((uSh*vec4(p+n*.004,1.)).xyz*.5+.5-vec3(0.,0.,uSp.w*2.)),0.),uSp.z);k=pow(k,vec3(2.2));vec3 e=irr(n,1.,sh);float tl=dot(T,uL),th=dot(T,normalize(uL+v)),sp=pow(max(1.-th*th,0.),60.);k=k*e*(.72+.28*sqrt(max(1.-tl*tl,0.)))*1.10+uKey*sh*sp*.010*vec3(1.,.86,.72);k=pow(k,vec3(1./2.2));}
rib(p+uOff,T,s,wd*1.6e-4/uF,uDepth>0?1.:al*tp,k);/* first the mass alone, a little further back: it hides what lies behind it. fine loose hairs take no part */
if(uPart.y>0&&uDepth==0){vec3 P=p+uOff;vec4 c=uVP*vec4(P,1.),q=uVP*vec4(P+T*.002,1.),b=uVP*vec4(P+normalize(P-uEye)*uBk,1.);vec2 d=(q.xy/q.w-c.xy/c.w)*uVw;d/=max(length(d),1e-5);float w=max(wd*1.6e-4/uF*uPx/c.w*1.6*clamp(al*tp*1.3,0.,1.),.45);/* thin ends and the crown: no width, never a moved corner (that would stretch the ribbon over the screen) */if(tp<.42||(r.y>1.800&&r.z<.085))w=0.;gl_Position=vec4(c.xy+vec2(-d.y,d.x)*s*w/uVw*2.*c.w,b.z/b.w*c.w,c.w);vC=vec4(k*.80,1.);vS=0.;if(wd<.56)gl_Position=vec4(0.,0.,2.,1.);}}`;
export const LV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=3)in vec3 aT;layout(location=4)in vec4 aW;uniform int uHead;
${RIG}
${RIB}
void main(){vec3 p=lid(aP,aW.w),q=lid(aP+aT*.001,aW.w);mat4x3 m=bone(uHead);p=m*vec4(breath(p),1.);q=m*vec4(breath(q),1.);rib(p,normalize(q-p),aW.x,aW.y,aW.z,vec3(44.,33.,30.)/255.);}`;
// short fibres of the wool
export const ZV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec4 aDir;layout(location=2)in vec4 aC;layout(location=6)in uvec4 aB;layout(location=7)in vec4 aW;uniform vec3 uEye;uniform vec2 uFz;
${RIG}
${LIGHT}
${RIB}
void main(){int j=gl_VertexID>>1;float s=(gl_VertexID&1)==0?-1.:1.,t=float(j)/3.;mat4x3 m=bone(int(aB.x))*aW.x+bone(int(aB.y))*aW.y+bone(int(aB.z))*aW.z+bone(int(aB.w))*aW.w;vec3 p=m*vec4(breath(aP),1.),d=normalize(mat3(m)*aDir.xyz);float L=length(aDir.xyz)*.0074,r=fract(aDir.w*91.7)*6.2832;vec3 u=normalize(cross(d,vec3(.3,.9,.2))),w=cross(d,u);vec3 b=u*cos(r)+w*sin(r);float cv=.55;
vec3 P=p+d*L*t*(1.-.35*t)+b*L*cv*t*t,T=normalize(d*(1.-.7*t)+b*2.*cv*t);vec3 v=normalize(uEye-p),n=d;float nv=abs(dot(normalize(d),v));float sh=uSp.z<=0.?1.:mix(1.,textureLod(tSh,vec3((uSh*vec4(p+n*.005,1.)).xyz*.5+.5-vec3(0.,0.,uSp.w*2.)),0.),uSp.z);vec3 c=pow(aC.rgb,vec3(2.2))*(irr(n,1.,sh)*1.12+mix(.20,.40,1.-smoothstep(.05,.40,nv)));c=pow(c,vec3(1./2.2));
float qf=4.2e-5*uPx/(uVP*vec4(P,1.)).w,rm=1.-smoothstep(.05,.42,nv);c=mix(c,vec3(.93,.875,.865),.46*rm);rib(P,T,s,4.2e-5,uFz.x*(1.-t*.7)*mix(.34,1.5,rm)*(1.+rm*3.6*smoothstep(.30,.04,qf)),c);}`;
export const QV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=2)in float aL;layout(location=5)in vec3 aN;layout(location=6)in vec3 aC;uniform mat4 uVP;uniform int uHead;out vec3 vN,vP,vC;
${RIG}
void main(){mat4x3 m=bone(uHead);vec3 p=m*vec4(breath(lid(aP,aL)),1.);vP=p;vN=mat3(m)*aN;vC=aC;gl_Position=uVP*vec4(p,1.);}`;
export const FV=`#version 300 es
precision highp float;
layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec4 uFl;out vec3 vP;void main(){vP=vec3(aP.x*uFl.y+uFl.z,uFl.x-.0004,aP.y*uFl.y+uFl.w);gl_Position=uVP*vec4(vP,1.);}`;
export const FF=`#version 300 es
${COMMON}
in vec3 vP;uniform vec4 uFl;uniform vec4 uFeet[2];uniform float uFk,uFs;layout(location=0)out vec4 o;
${LIGHT}
void main(){vec2 q=abs(vP.xz-uFl.zw)/uFl.y;float e=1.-smoothstep(.55,1.,length(q));float s=shade(vP,vec3(0.,1.,0.),gl_FragCoord.xy);float k=(1.-s)*uFs*smoothstep(0.,.6,dot(uKey,vec3(.33)));vec2 g2=(vP.xz-(uFeet[0].xy+uFeet[1].xy)*.5)/vec2(.24,.22);k=1.-(1.-k)*(1.-.16*exp(-dot(g2,g2)));float c=0.;for(int i=0;i<2;i++){vec2 d=(vP.xz-uFeet[i].xy)/vec2(.055,.13);float h=clamp(uFeet[i].z*12.,0.,1.);c+=exp(-dot(d,d)*mix(1.1,.35,h))*mix(.62,.12,h);}
float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;o=vec4(.13,.11,.12,(1.-(1.-k)*(1.-min(c,.75)))*e*uFk+n*.010*uFk*e);}`;
export const EV=`#version 300 es
precision highp float;
layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uC;uniform mat3 uGaze;out vec3 vG,vP;
void main(){vG=aP;vP=uC+uGaze*aP;gl_Position=uVP*vec4(vP,1.);}`;
export const EF=`#version 300 es
${COMMON}
in vec3 vG,vP;layout(location=0)out vec4 o;uniform vec3 uEye,uC,uWin,uEl;uniform mat3 uGaze;uniform sampler2D tIris,tOcc;uniform float uR,uIR,uSide,uIm,uPup;uniform mat3 uHd;
vec3 room(vec3 d,float r){vec3 k=normalize(uWin),kx=normalize(cross(vec3(0,1,0),k)),ky=cross(k,kx);vec2 q=vec2(dot(d,kx),dot(d,ky))/max(dot(d,k),1e-3);float on=smoothstep(0.,.2,dot(d,k));q+=.05*(vec2(n3(vec3(q*5.,3.)),n3(vec3(q*5.,8.)))-.5);vec2 e=abs(q*mat2(.985,.17,-.17,.985))-vec2(.105,.160);float sd=length(max(e,0.))+min(max(e.x,e.y),0.)-.095;float b=smoothstep(r,-r,sd)*on;float br=.55+.45*smoothstep(-.16,.14,q.y+.35*q.x)-.30*smoothstep(.022,.0,abs(q.x-.035-.2*q.y));return mix(vec3(.62,.80,1.15),vec3(1.,1.02,1.05),smoothstep(.5,1.,br))*b*br*7.6+vec3(mix(.03,.16,smoothstep(-.3,.9,d.y)));}
void main(){
  vec3 v=normalize(uEye-vP),vl=v*uGaze;vec3 g=vG;float rho=length(g.xy);
  vec3 hd=normalize((vP-uC)*uHd);vec4 oc=1.4*texture(tOcc,vec2(atan(hd.x,hd.z)/2.6,asin(clamp(hd.y,-1.,1.))/2.2)+.5);
  float irr=pow(oc.r,1.45)*1.08,vis=oc.g;
  float t=rho/uIR;vec3 scl=vec3(.465,.455,.466);
  float cor=smoothstep(1.12,1.95,length(vec2(g.x*1.05,g.y*.8))/uIR);scl=mix(scl,vec3(.37,.27,.245),cor*.85);
  float ang=atan(g.y,g.x);float ve=0.;for(int i=0;i<4;i++){float f=float(i);float w=n3(vec3(g.xy*520.,f*9.))*2.2+n3(vec3(g.xy*1700.,f*5.))*.7;float a=ang*(5.+f*4.)+w+f*1.7;ve+=smoothstep(.985,1.,sin(a))*smoothstep(1.2,2.,t)*(.55-f*.1)*n3(vec3(g.xy*300.,f+3.));}
  scl=mix(scl,vec3(.38,.14,.12),clamp(ve,0.,1.)*.6);scl*=.94+.12*n3(g*260.);scl*=mix(vec3(1.),vec3(.76,.69,.68),smoothstep(1.30,2.05,abs(g.x)/uIR));{vec3 q0=normalize((vP-uC)*uHd);float th=atan(q0.x,q0.z)*uSide;scl*=mix(vec3(1.),vec3(.66,.58,.56),smoothstep(.50,.98,th))*mix(vec3(1.),vec3(1.02,.86,.84),smoothstep(-.40,-.80,th));}
  vec3 cn=normalize(vec3(g.xy*1.62,g.z));vec3 rf=refract(-vl,cn,1./1.336);float zI=sqrt(max(uR*uR-uIR*uIR,0.))-.0004;
  float h=max(g.z-zI,0.);vec2 ip=g.xy+rf.xy/max(-rf.z,.48)*h;float ir=length(ip)/uIR;ip*=mix(1./uPup,1.,smoothstep(.15,1.,ir));
  vec4 I=texture(tIris,ip/uIR*.48+.5,.7);I=I*I*uIm;
  float caust=pow(clamp(dot(normalize(vec3(ip/uIR,.55)),normalize(vec3(.50,-.58,.62))),0.,1.),2.5);
  vec3 iris=I.rgb*(.58+1.55*caust);iris*=mix(1.,.26,smoothstep(.76,1.0,ir));
  iris*=1.+.40*smoothstep(.62,.30,ir);iris=mix(vec3(dot(iris,vec3(.33))),iris,.98)*vec3(.98,.82,.76);iris*=mix(1.,.44,smoothstep(-.10,.95,g.y/uIR));
  iris+=vec3(.0100,.0074,.0056);float lim=smoothstep(1.045,.915,t+.02*(n3(vec3(cos(ang),sin(ang),2.)*7.)-.5))*step(0.,g.z);
  vec3 L=vec3(1.,.985,.97)*irr+vec3(.17,.105,.09)*(1.-smoothstep(.0,.5,irr));
  vec3 sss=vec3(1.,.95,.93);float irS=max(irr,.30);vec3 Ls=vec3(1.,.985,.97)*irS+vec3(.17,.105,.09)*(1.-smoothstep(.0,.5,irS));vec3 c=mix(scl*mix(Ls,Ls*sss,.6),iris*(L*.55+vis*vec3(.75)),lim);
  vec3 nw=uGaze*normalize(mix(g/uR,cn,smoothstep(1.2,.8,t)));nw=normalize(nw+(vec3(n3(g*900.),n3(g*900.+5.),n3(g*900.+9.))-.5)*.045*(1.-lim));
  float nv=clamp(dot(nw,v),0.,1.);float F=.025+.975*pow(1.-nv,5.);vec3 R=reflect(-v,nw);
  float lidm=smoothstep(.0,.30,vis);vec3 s=mix(room(R,.06),room(R,.20),.48)*vec3(.88,.97,1.12);c*=uEl;c+=s*uEl*min(F,.16)*lidm*mix(1.0,1.75,lim);
  vec2 dp=(g.xy/uIR-vec2(-uSide*1.62,-.52))/vec2(.085,.060);c+=vec3(.95,.97,1.)*exp(-dot(dp,dp))*.75*uEl;
  o=vec4(tone(c),1.);
}`;
export const PF=`#version 300 es
${COMMON}
in vec3 vN,vP,vC;uniform vec3 uEye,uEl;uniform float uKind;layout(location=0)out vec4 o;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;float nv=clamp(dot(n,v),0.,1.);vec3 R=reflect(-v,n);
 if(uKind>2.5)o=vec4(vC*pow(uEl,vec3(.45)),1.);
 else {vec3 k=normalize(vec3(-.46,.52,.72)),kx=normalize(cross(vec3(0,1,0),k)),ky=cross(k,kx);vec2 q=vec2(dot(R,kx),dot(R,ky))/max(dot(R,k),1e-3);vec2 b=smoothstep(vec2(.38,.48),vec2(.22,.32),abs(q));float key=b.x*b.y*smoothstep(0.,.2,dot(R,k));float F=.03+.97*pow(1.-nv,5.);vec3 g=vec3(1.,.985,.96)*key*7.5*uEl+.2;float w=clamp(dot(g,vec3(.33))*F*1.2,0.,.75);o=vec4(tone(g/max(max(g.r,g.g),.3)*1.1),w);}
}`;
// teeth and tongue
export const TV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=5)in vec3 aN;layout(location=6)in vec3 aC;layout(location=7)in float aK;uniform mat4 uVP;uniform int uHead;uniform mat4 uJaw;uniform vec4 uTg;out vec3 vN,vP,vC;out float vZ;
${RIG}
void main(){vec3 p=aP,n=aN;vZ=p.z;if(aK>1.5){float f=smoothstep(.129,.155,p.z);p.y+=uTg.x*.0095*f*f;p.z+=uTg.y*.006*f;p.x=.0055+(p.x-.0055)*(1.-uTg.z*.3*f);}if(aK>.5){p=(uJaw*vec4(p,1.)).xyz;n=mat3(uJaw)*n;}mat4x3 m=bone(uHead);p=m*vec4(p,1.);vP=p;vN=mat3(m)*n;vC=aC;gl_Position=uVP*vec4(p,1.);}`;
export const TF=`#version 300 es
${COMMON}
in vec3 vN,vP,vC;in float vZ;uniform vec3 uEye;uniform float uOpen;layout(location=0)out vec4 o;
${LIGHT}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;float d=smoothstep(.1317,.1587,vZ);vec3 c=pow(vC,vec3(2.2));vec3 e=irr(n,1.,.85)*mix(.14,1.02,d)*mix(.55,1.,uOpen);float nh=max(dot(n,normalize(uL+v)),0.);vec3 k=c*e+uKey*(pow(nh,60.)*.35+pow(nh,12.)*.03)*d*uOpen;o=vec4(pow(max(k,vec3(0.)),vec3(1./2.2)),1.);}`;
export const BV=`#version 300 es
layout(location=0)in vec2 aP;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,1.,1.);}`;
export const BF=`#version 300 es
precision highp float;in vec2 vU;uniform sampler2D tC;uniform vec4 uBg,uBx;uniform vec3 uB2;uniform float uImg;layout(location=0)out vec4 o;void main(){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec2 q=vU-vec2(.5,.55);vec3 c=mix(uBg.rgb,uB2,smoothstep(.15,.95,length(q*vec2(1.,1.15))));if(uImg>0.)c=texture(tC,vec2(uBx.x+vU.x*uBx.z,uBx.y+(1.-vU.y)*uBx.w)).rgb*uBg.rgb;o=vec4(c+n/255.,uBg.a);}`;
