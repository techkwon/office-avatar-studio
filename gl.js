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
export const BUNCH=`uniform vec2 uTl;float bunch(vec3 r){return smoothstep(.066,.092,r.z)*smoothstep(1.605,1.575,r.y);}`;
const BKD=`
#ifndef BKD
#define BKD
/* from behind the sheet shows her head broader and her clasp lower than from any other side: as one goes round her the hair goes over to that, and the picture of her back stays fixed on it */
vec3 bkD(vec3 p){float w=smoothstep(.10,.03,p.z),u=smoothstep(1.56,1.70,p.y);float c=smoothstep(1.737,1.79,p.y);return vec3(((p.x-.090)*mix(.178,.24,c)*step(p.x,.090)-.009*c*smoothstep(.095,.075,p.x))*u*w,(p.y>1.737?mix(-.046,.004,clamp((p.y-1.737)/.133,0.,1.)):-.046*smoothstep(1.48,1.737,p.y))*w,0.);}
/* and from the side her crown a little higher, the back of it a little fuller, the bunch in front a little further out */
vec3 sdD(vec3 p){float c=(p.z-.05)/.042;return vec3(0.,.018*exp(-c*c)*smoothstep(1.79,1.86,p.y),-.008*smoothstep(.02,-.04,p.z)*smoothstep(1.64,1.70,p.y)*smoothstep(1.86,1.80,p.y)+.015*smoothstep(.075,.10,p.z)*smoothstep(1.60,1.53,p.y)*smoothstep(1.38,1.46,p.y));}
#endif
`;
export const HAIR=BKD+`uniform float uBq,uSq;uniform mat3 uSw[2];uniform vec3 uSwP[2];uniform int uHead,uChest,uNeck;uniform vec3 uHx; /* the bunch a little nearer to the chest where the body sheet's side shows it so; our own hair a little inside its pictures */
vec3 shr(vec3 r){return mix(r,vec3(.0047,1.70,.045),uHx.y*smoothstep(1.59,1.65,r.y)*(1.-smoothstep(.065,.105,r.z)));}
vec3 hairAt(vec3 p){vec3 dq=uBq>.001?bkD(p)*uBq:vec3(0.);if(uSq>.001)dq+=sdD(p)*uSq;p+=dq;p.z-=uHx.x*smoothstep(.066,.096,p.z)*smoothstep(1.32,1.42,p.y)*(1.-smoothstep(1.50,1.545,p.y));float w=smoothstep(1.50,1.685,p.y);float fr=mix(.30,1.,smoothstep(-.01,.05,p.z)),t=smoothstep(1.60,1.42,p.y)*fr,u=smoothstep(1.48,1.30,p.y)*fr;vec3 q=mix(p,uSwP[0]+uSw[0]*(p-uSwP[0]),t);q=mix(q,uSwP[1]+uSw[1]*(q-uSwP[1]),u);vec4 h=vec4(q,1.);return mix(mix(bone(uChest)*h,bone(uNeck)*h,.35*(1.-w)),bone(uHead)*h,w);}
`;
export const BODYFIT=`uniform highp sampler2D tBf;uniform vec4 uBv,uGo[3];uniform vec2 uGy;uniform vec3 uBn;

#ifndef UPF
#define UPF
uniform vec2 uPf;
#endif
vec3 bodyfit(vec3 p){vec3 o=vec3(0.);float k=1.-smoothstep(1.545,1.615,p.y);if(k<=0.){/* her ears lie close behind the hair in the picture of her back */float e=p.x-.0047,d=abs(e)-.062;if(d>0.&&uPf.y+uBv.z>.002)o.x=-sign(e)*d*.8*(uPf.y+uBv.z)*smoothstep(1.61,1.64,p.y)*(1.-smoothstep(1.71,1.74,p.y));o.x+=.0052*uPf.y*smoothstep(-.030,-.044,p.x)*smoothstep(1.578,1.600,p.y)*(1.-smoothstep(1.650,1.672,p.y));return o;}for(int i=0;i<4;i++)if(uBv[i]>.002){int v=i==3?1:i;float h=v==0?p.x:v==1?p.z:-p.x;vec2 t=vec2(clamp((h*uGo[v].x+uGo[v].y)*uBn.z,uGo[v].z*uBn.z+.5,(uGo[v].z+uGo[v].w)*uBn.z-.5),clamp((p.y*uGy.x+uGy.y)*uBn.z,.5,uBn.y-.5))/uBn.xy;vec2 d=textureLod(tBf,t,0.).xy*2.*k*uBv[i];/* a finger drawn to its place in the picture looks bent from anywhere else */d*=mix(1.,smoothstep(.88,1.,uBv[i]),smoothstep(.95,.88,p.y)*smoothstep(.190,.210,abs(p.x-.0045)));float x=d.x/uGo[v].x;if(v==0)o.x+=x;else if(v==1)o.z+=x;else o.x-=x;o.y+=d.y/uGy.x;}return o;}`; // from further off the body takes the outlines of the body sheet in the same way (her front, her right side, her back, and her left as the right one's mirror)
export const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in float aL;layout(location=3)in vec3 aD;layout(location=4)in vec3 aDN;layout(location=5)in vec3 aN;layout(location=6)in uvec4 aB;layout(location=7)in vec4 aW;layout(location=8)in float aO;layout(location=9)in float aI;layout(location=10)in vec4 aS;centroid out vec4 vS4;
uniform float uHm;uniform vec3 uLo,uSz,uOff,uEye;uniform vec4 uUv;uniform mat4 uVP;uniform int uK;
centroid out vec2 vU;centroid out vec3 vN,vM,vQ,vR;out float vO,vI;
${RIG}
${HAIR}
// near one of the three pictures of the face sheet the wool and the chain take the outline that picture shows (offsets in its pixels)
uniform vec4 uCx[4],uCy[4];uniform highp sampler2D tVf;uniform vec3 uVw3;uniform float uVs;

#ifndef UPF
#define UPF
uniform vec2 uPf;
#endif
vec3 vfz=vec3(0.);vec3 viewfit(vec3 p){vec3 o=vec3(0.);if(uVs<.5)return o;if(uVs>2.5){/* from her right: the undersides of chin and nose as the sheet has them */if(uPf.x<.002)return o;vec2 q=vec2(dot(uCx[2].xyz,p)+uCx[2].w,dot(uCy[2].xyz,p)+uCy[2].w)*vec2(2592.,1968.)-vec2(1448.,0.);float d=-5.*smoothstep(470.,504.,q.y)*(1.-smoothstep(514.,540.,q.y))*smoothstep(404.,432.,q.x)-4.*smoothstep(350.,371.,q.y)*(1.-smoothstep(379.,392.,q.y))*smoothstep(534.,552.,q.x);return uCy[2].xyz/dot(uCy[2].xyz,uCy[2].xyz)*d*uPf.x/1968.;}for(int i=0;i<3;i++)if(uVw3[i]>.002){vec2 q=vec2(dot(uCx[i].xyz,p)+uCx[i].w,dot(uCy[i].xyz,p)+uCy[i].w)*vec2(2592.,1968.)-vec2(724.*float(i),0.);vec2 t=clamp((q-vec2(-32.,528.))/16.,vec2(0.),vec2(49.,30.))+.5;vec4 f=textureLod(tVf,vec2(t.x,t.y+31.*float(i))/vec2(50.,93.),0.);float h=uVw3[i];if(uVs>1.5){vec3 z=normalize(cross(uCy[i].xyz,uCx[i].xyz)),e=p-uLo-uSz*.5;e.y=0.;h*=smoothstep(-.15,.1,dot(normalize(e),z));vfz+=z*h;}vec2 d=(uVs>1.5?f.zw:f.xy)*h;o+=uCx[i].xyz/dot(uCx[i].xyz,uCx[i].xyz)*d.x/2592.+uCy[i].xyz/dot(uCy[i].xyz,uCy[i].xyz)*d.y/1968.;}return o;}
${BODYFIT}
void main(){vec3 p=uLo+aP*uSz;if(uVs>.5)p+=viewfit(p);vR=p;p+=bodyfit(p);p=lid(p+aD,aL*1.6);p=breath(p);vec3 n=aN+aDN;
vS4=aS;if(uK==1){p=shr(p);vec3 q=hairAt(p);vN=normalize(hairAt(p+aN*.002)-q);p=q;}
else{mat4x3 m=bone(int(aB.x))*aW.x+bone(int(aB.y))*aW.y+bone(int(aB.z))*aW.z+bone(int(aB.w))*aW.w;p=m*vec4(p,1.);vN=mat3(m)*n;}
p+=uOff;vM=aN;vQ=p;vU=uUv.xy+aU*uUv.zw;vO=mix(aO,max(aO,.97),clamp(aL*2.,0.,1.)*smoothstep(.10,.60,vR.x>(uE[0].x+uE[1].x)*.5?uLid.x:uLid.z));vI=aI;gl_Position=uVP*vec4(p,1.);if(uVs>1.5){vec4 q=uVP*vec4(p+vfz*.010,1.);gl_Position.z=q.z/q.w*gl_Position.w;}else if(uVs>.5&&uHm>.01&&vR.y<1.104){/* the hem lies over the skirt */vec4 q=uVP*vec4(p+normalize(uEye-p)*.010*uHm*smoothstep(1.104,1.094,vR.y),1.);gl_Position.z=q.z/q.w*gl_Position.w;}}`;
export const FS=`#version 300 es
${COMMON}
centroid in vec2 vU;centroid in vec3 vN,vM,vQ,vR;in float vO,vI;centroid in vec4 vS4;uniform sampler2D tC,tA,tD,tM,tWl,tOl;uniform vec2 uAr;uniform vec4 uLq;/* light on the cut-outs of the sheet, and how far they stand */uniform float uWl;uniform vec4 uCx[4],uCy[4];uniform float uMx,uPic;uniform vec4 uLb[3],uBk4,uWt,uWs;uniform vec2 uBkw,uDz[3];uniform sampler2D tG;uniform float uGp,uNr;uniform float uLd;/* how fine a mip of the sheet's pictures this look needs: the same all over, never guessed from neighbours */uniform float uGm;uniform vec4 uGn,uGw,uGo[3];uniform vec2 uGy;uniform vec3 uGh,uGl[4],uLv0[3];uniform vec4 uBs;uniform float uSq;uniform float uFar;uniform vec3 uWv,uLv[3],uZv[3],uK0,uA0,uG0;uniform vec3 uWx;uniform float uBd;const float BD[33]=float[33](.196,.173,.139,.117,.104,.095,.091,.089,.086,.089,.095,.111,.123,.150,.27,.247,.228,.242,.275,.150,.123,.122,.105,.097,.092,.092,.094,.097,.107,.123,.146,.177,.198);uniform float uNc;uniform sampler2D tF;uniform vec4 uLid;uniform float uA,uMouth;uniform vec4 uD,uS,uF,uTint;uniform int uKind;uniform float uEw;uniform vec3 uHc,uFt;uniform vec3 uEye,uMk;layout(location=0)out vec4 o;
${LIGHT}
${BUNCH}
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y)-.5;}
vec2 at(vec3 r,int v){return vec2(dot(uCx[v].xyz,r)+uCx[v].w,clamp(dot(uCy[v].xyz,r)+uCy[v].w,.001,.499));}
${BKD}
vec2 fu(vec3 r,int v,float row){const vec2 A=vec2(2172.,4096.);if(v==3){r+=bkD(r);return vec2(r.x*uBk4.x+uBk4.y+uBkw.x,3372.+clamp(r.y*uBk4.z+uBk4.w,2.,uBkw.y-2.))/A;}if(v==2&&row==2.)r+=sdD(r);vec2 p=vec2(dot(uCx[v].xyz,r)+uCx[v].w,dot(uCy[v].xyz,r)+uCy[v].w)*vec2(2592.,1968.);
if(row==2.&&p.y>712.){int k=v,u=v;p=vec2(dot(uCx[u].xyz,r)+uCx[u].w,dot(uCy[u].xyz,r)+uCy[u].w)*vec2(2592.,1968.);return vec2(clamp(p.x+uLb[k].x,uLb[k].w+2.,uLb[k].w+uLb[k].z-2.)+uLb[k].z,min(p.y+uLb[k].y,3370.))/A;}
p.y=clamp(p.y,2.,721.);if(row==3.)return(p+vec2(0.,1448.))/A;return(p*.5+vec2(row==2.||row==5.?0.:1086.,row<4.5?2172.:2534.))/A;}/* hair behind her neck is no hair of the front picture, but it is there: it stays as far as it lies within her outline */float keep(vec3 r,int q,float m){if(q>1||r.y>1.715||r.z>.035)return m;vec2 p=vec2(dot(uCx[q].xyz,r)+uCx[q].w,dot(uCy[q].xyz,r)+uCy[q].w)*vec2(2592.,1968.);return max(m,smoothstep(.035,.018,r.z)*smoothstep(1.715,1.695,r.y)*smoothstep(-2.,1.5,(textureLod(tOl,p/vec2(2172.,724.),0.).r-.5)*32.));}
float bk(vec3 r){return smoothstep(.035,-.010,r.z);}
vec4 pic(vec3 r,int v){if(v==3){float k=bk(r);vec3 m=vec3(2.*uMx-r.x,r.yz);return vec4(mix(texture(tM,at(m,2)).rgb,texture(tM,at(r,3)).rgb,k),1.);}vec2 q=at(r,v);vec3 c=texture(tM,q).rgb;return vec4(c,.55*textureLod(tM,q+vec2(0.,.5),2.6).g+.45*textureLod(tM,q+vec2(0.,.5),.6).g);}
/* where a button sits: between the sheet's directions the picture gives its place to the button of the model */
const vec2 BT[8]=vec2[8](vec2(.0130,1.4993),vec2(.0142,1.4393),vec2(.0152,1.3940),vec2(.0171,1.3368),vec2(.0171,1.2778),vec2(.0180,1.2195),vec2(.0171,1.1589),vec2(.0180,1.0901));
float clear(vec3 r){if(abs(r.x-.0155)>.02||r.z<.08)return 0.;float a=0.;for(int j=0;j<8;j++)a=max(a,smoothstep(.0145,.0125,distance(r.xy,BT[j]+vec2(-.0005,0.))));return a;}
/* kinds: 0 plain, 1 skin, 2 knit by place, 3 knit along the sleeve, 4 hair, 5 cloth, 6 leather, 7 hose, 8 lining, 9 metal */
void main(){
 if(uHc.x>.5&&vR.y>uHc.y&&vR.y<uHc.z&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<min(uHc.x*2.-1.,uHc.y>1.4&&uHc.y<1.5?smoothstep(.9,1.,min(uAr.x,uAr.y)):1.))discard;
 float hd=0.;vec2 hq=vec2(0.);vec3 c=texture(tC,vU).rgb;if(uPic<-.5){vec3 c2=texture(tC,vU+vec2(.21484375,.6484375)).rgb;vec2 e=step(vec2(.252,.1954),vU)*step(vU,vec2(.529,.3085));c=mix(c,c2,e.x*e.y*smoothstep(.20,.60,vR.x>uMx?uLid.x:uLid.z));}float a=1.;if(uA>0.){a=texture(tA,vU).r;a=clamp((a-.45)/max(fwidth(a)*1.5,.12)+.5,0.,1.);if(a<.02)discard;}
 /* straight along the sheet's directions no skin stands out past the outline the sheet draws */
 if(uPic<-.5&&uNr*max(uWs.x,max(uWs.y,uWs.z))>.5)for(int i=0;i<3;i++)if(uWs[i]>.5){vec2 p=vec2(dot(uCx[i].xyz,vR)+uCx[i].w,dot(uCy[i].xyz,vR)+uCy[i].w)*vec2(2592.,1968.);float t=min(1.,(uWs[i]*uNr-.5)*2.5),lx=p.x-724.*float(i);if(p.y>190.&&p.y<594.&&lx>8.&&lx<716.){float d=(textureLod(tOl,p/vec2(2172.,724.),0.).r-.5)*32.+13.*(1.-t);float k=clamp(d/max(length(vec2(dFdx(p.x),dFdy(p.x))),.35)+.5,0.,1.);if(i==0&&lx>395.){/* behind her left jaw: the hair the picture has there, not the ground */hd=max(hd,1.-k);hq=p;}else a=min(a,k);}if(a<.02)discard;}
 if(uPic>.5){vec4 w=vS4*vS4;float t=w.x+w.y+w.z+w.w;vec4 q=vec4(c,1.)*max(.12-t,0.);for(int i=0;i<4;i++)if(w[i]>.004){vec4 b=pic(vR,i);if(i==3)b.a=1.;q+=b*w[i];}q/=max(t,.12);vec3 sf=vec3(0.);float sw=0.;for(int i=0;i<4;i++)if(w[i]>.004){vec3 r=vR;int v=i;if(v==3){if(bk(r)>.5)v=3;else{r.x=2.*uMx-r.x;v=2;}}sf+=w[i]*textureLod(tM,at(r,v),2.4).rgb;sw+=w[i];}if(sw>.05){float l0=dot(q.rgb,vec3(.3,.6,.1)),l1=dot(sf/sw,vec3(.3,.6,.1));q.rgb*=mix(1.,clamp(1.+(l0-l1)/max(l0,.04)*.55,.6,1.5),clamp(sw*2.,0.,1.));}c=q.rgb*mix(.60,.77,smoothstep(1.56,1.655,vR.y));{float cr=smoothstep(1.762,1.786,vR.y)*smoothstep(.100,.060,vR.z)*smoothstep(.015,.050,vR.z);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.02,.90,.86),cr*.85);}a=smoothstep(.50,.80,q.a)*smoothstep(.44,.62,vU.y+.30*(q.a-.6));float n0=abs(dot(normalize(vN),normalize(uEye-vQ)));a*=smoothstep(.02,.17,n0);for(int i=0;i<4;i++)if(uWt[i]>.004)a*=1.-min(uWt[i],1.)*(1.-keep(vR,i,texture(tF,fu(vR,i,2.)).r)*(1.-clamp(uWt[i]-1.,0.,1.)*(i==2?mix(mix(1.,smoothstep(1.495,1.525,vR.y),smoothstep(.03,.06,vR.z)),smoothstep(1.600,1.635,vR.y),uFar):1.)));{float k=1.-uTl.y;a*=(1.-uTl.x*bunch(vR))*k*k*k;}if(a<.04)discard;{/* behind the ear: plain dark hair drawn back, whole */float x=abs(vR.x-.0045),b=smoothstep(1.622,1.632,vR.y)*smoothstep(1.722,1.708,vR.y)*smoothstep(-.030,-.018,vR.z)*smoothstep(.052,.044,vR.z)*smoothstep(.030,.040,x);c=mix(c,texture(tM,at(vR+vec3(0.,.058,-.012),2)).rgb*.72,b);a=mix(a,1.,b);a*=1.-smoothstep(.052,.058,x)*smoothstep(1.634,1.641,vR.y)*smoothstep(1.712,1.705,vR.y)*smoothstep(.0475,.0515,vR.z);if(a<.04)discard;}c*=1.+.7*uSq*smoothstep(.055,.085,vR.z)*smoothstep(1.62,1.56,vR.y);}
 vec3 v=normalize(uEye-vQ),n=normalize(vN);bool back=dot(n,v)<0.;if(back)n=-n;vec3 m=normalize(vM);vec3 ms=back?-m:m;float s=shade(vQ,n,gl_FragCoord.xy),nv=max(dot(n,v),0.),ao=vO;
 if(uPic<-.5){float q=min(1.,uWv.x+uWv.y+uWv.z);s=mix(s,1.,.85*q);ao=mix(ao,1.,.5*q);} /* skin that no picture reaches lies beside skin from a picture: no hard shadow there */
 c=pow(c,vec3(2.2))*uTint.rgb;vec3 nb=n,c0=c;float sheen=0.;
 float ribW=0.;
 if(uKind==2||uKind==3){ // wool: stitches, fuzz and flecks
  float det,h=.5;vec2 g=vec2(0.);vec3 q=vR/vec3(.0022*16.,.0018*16.,.0022*16.);
  if(uKind==2){vec3 w=pow(abs(m),vec3(5.));w/=w.x+w.y+w.z;h=texture(tD,q.xy).r*w.z+texture(tD,q.zy).r*w.x+texture(tD,vec2(q.x,q.z*1.2)).r*w.y;}
  else h=texture(tD,vU*uD.xy).r;
  float wpx=length(fwidth(vQ));det=1.-smoothstep(.00035,.0013,wpx);float rib=uF.x>0.?smoothstep(uF.x-.004,uF.x+.004,uF.y>0.?vU.y:1.-vU.y):0.;det*=1.-rib;
  /* the sheet's own knit, from as far as the sheet looks and further, where its pictures do not lie on her exactly */float wf=0.;if(uWl>0.){float of=uWl*(1.-max(max(uWx.x,max(uWx.y,uWx.z))*mix(1.,smoothstep(1.466,1.484,vR.y),uNr),max(max(uBs.x,uBs.y),max(uBs.z,uBs.w))));wf=of*smoothstep(.00030,.00055,wpx);ribW=rib*of;if(wf>.004){/* what the baked cloth holds of old seams goes with it */{float b=wf*smoothstep(1.484,1.474,vR.y)*smoothstep(1.10,1.13,vR.y);if(b>.004)c=mix(c,pow(texture(tC,vU,3.2).rgb,vec3(2.2))*uTint.rgb,b);}float k;vec3 z=vR/.1262;if(uKind==2){vec3 w=pow(abs(m),vec3(6.));w/=w.x+w.y+w.z;k=texture(tWl,z.xy).r*w.z+texture(tWl,z.zy).r*w.x+texture(tWl,z.xz).r*w.y;}else k=texture(tWl,vU*uD.xy*vec2(.2794,.2286)).r;c*=1.+(k-.5)*wf*2.1*(1.-.45*rib);}if(ribW>.004){/* the ribs of hem and cuffs, all the way round */float r=.5+.5*cos(6.2832*(vU.x*(uKind==2?118.:27.)+n3(vR*vec3(70.,26.,70.))*.22));c*=1.+ribW*mix(-.27,.08,smoothstep(.02,.62,r))*(1.-smoothstep(.0021,.0042,wpx));}}det*=1.-.85*wf;
  vec3 dx=dFdx(vQ),dy=dFdy(vQ);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);nb=normalize(n-det*.0009*sign(dt)*(hx*r1+hy*r2)/max(abs(dt),1e-12));
  float fl=n3(vR*vec3(900.,700.,900.))-.5,f2=n3(vR*2600.)-.5;c*=1.+(h-.52)*.62*det+(fl*.16+f2*.22)*det+(n3(vR*160.)-.5)*.07;
  sheen=1.;
 }
 if(uKind==1&&uD.w>0.){{/* pores as fine as the sheet's, where no picture reaches */float w=length(fwidth(vR));c*=1.+(n3(vR*1150.)-.5)*.115*(1.-smoothstep(.0009,.0021,w))+(n3(vR*520.+7.)-.5)*.050*(1.-smoothstep(.0018,.0040,w));}vec2 q=vU*vec2(2560.,2048.);float w=max(fwidth(q.x),fwidth(q.y)),mm=smoothstep(.12,.30,dot(c,vec3(.33)));c*=1.+2.1*uD.w*mm*(vn(q*vec2(.62,.80))*(1.-smoothstep(.5,1.5,w*.71))+vn(q*vec2(.27,.36)+9.)*1.1*(1.-smoothstep(.5,1.5,w*.31)));}
 if(uKind==1&&vR.y<1.10&&abs(vR.x)>.12){/* forearm, wrist and hand in the tones of the body sheet, one running into the other */float y=vR.y;vec3 k=mix(vec3(.97,.90,.84),vec3(1.,.945,.88),smoothstep(1.03,.99,y));k=mix(k,vec3(1.11,1.10,1.05),smoothstep(.985,.950,y));k=mix(k,vec3(1.04,.945,.895),smoothstep(.945,.900,y));k=mix(k,vec3(.985,.83,.78),smoothstep(.895,.845,y));c*=k;}
 vec3 cb=c;float wet=0.;if(uKind==1&&uMk.x+uMk.y>.004){vec2 q=vec2(abs(vR.x-.0055)-.037,vR.y-1.672)/vec2(.017,.0125);float bl=exp(-dot(q,q))*step(.09,vR.z)*uMk.x;c=mix(c,c*vec3(1.08,.62,.66),bl*.75);float x=abs(vR.x-.0055)-.0305+.0012*sin(vR.y*190.),y=vR.y;float run=exp(-x*x/(.0011*.0011))*smoothstep(1.6925,1.690,y)*smoothstep(1.652,1.657,y);float dr=length(vec2(x/.0019,(y-1.6545)/.0030));wet=max(run*.7,smoothstep(1.1,.6,dr))*step(.10,vR.z)*smoothstep(.15,.6,uMk.y);c*=1.-.10*wet;}
 s=mix(1.,s,uKind==1?.62:.60);vec3 e=irr(nb,ao,s);if(uKind==1)e*=1.09;
 if(uKind==1){e=mix(e,pow(max(e,vec3(1e-3)),vec3(.80,1.04,1.16)),step(dot(e,vec3(.33)),1.)*.9);if(vI>.01){float dp=smoothstep(.1637,.138,vR.z);c=mix(c,vec3(.25,.060,.055)*mix(1.,.10,dp),vI);e=mix(e,vec3(.25+.75*uMouth),vI);}}
 if(uKind==2||uKind==3)e=mix(e,pow(max(e,vec3(1e-3)),vec3(.84,1.05,1.05)),step(dot(e,vec3(.33)),1.)*.9);
 vec3 col=c*e;
 vec3 h=normalize(uL+v);float nh=max(dot(nb,h),0.),kl=s*dot(uKey,vec3(.33))*1.6;
 if(uKind==1)col+=uKey*s*(1.-vI)*(uS.y*(pow(nh,18.)*.30+pow(nh,80.)*.55)*(.25+.9*dot(c,vec3(.33))))+uKey*wet*(pow(nh,40.)*1.1+pow(nv,30.)*.10)+uAmb*uS.z*pow(1.-nv,4.);
 else if(sheen>0.)col+=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.22,1.16,1.15),.62)*(uAmb*.55+uKey*s*.9)*uS.z*pow(1.-nv,2.6);
 else if(uKind==5)col+=(uAmb*.4+uKey*s)*uS.z*pow(1.-nv,3.)*.5;
 else if(uKind==6)col+=uKey*s*(pow(nh,24.)*.10+pow(nh,160.)*.40)+uAmb*(.010+pow(1.-nv,4.)*.035);
 else if(uKind==7)col=mix(col,col*.62,pow(1.-nv,2.2)*.8)+uKey*s*pow(nh,14.)*.012;
 else if(uKind==9)col+=uKey*s*pow(nh,40.)*1.2*vec3(1.,.82,.55);
 else if(uKind==0)col+=uKey*s*pow(nh,60.)*uS.y;
 /* near the directions of the sheet the skin is the sheet's own, lit as the stage is lit now */
 if(uPic<-.5&&uWv.x+uWv.y+uWv.z>.004){vec3 k=vec3(0.),e1=irr(nb,1.,1.);float w=0.;for(int i=0;i<3;i++)if(uWv[i]>.004){vec3 vq=vR;float zd=dot(vR,uZv[i])-(textureLod(tF,fu(vR,i,5.),max(uLd-1.,uWx[i]<.5?4.:0.)).g*uDz[i].y+uDz[i].x);if(zd<-.012&&vR.y<1.64&&uWs[i]<.5)for(int j=1;j<5;j++){vec3 r2=vR-vec3(0.,.0055*float(j),0.);float z2=dot(r2,uZv[i])-(textureLod(tF,fu(r2,i,5.),max(uLd-1.,0.)).g*uDz[i].y+uDz[i].x);if(z2>-.012&&zd<-.012){vq=r2;zd=0.;}}float sl=dot(m,uZv[i]),g;{vec2 mk=textureLod(tF,fu(vq,i,4.),max(uLd-1.,0.)).gb;/* off its own direction the skin of a picture ends softly */if(uWx[i]<.99){mk.x=mix(min(mk.x,smoothstep(.42,.97,textureLod(tF,fu(vq,i,4.),4.2).g)),mk.x,uWx[i]);if(i==2&&vR.y<1.67){/* where her hair lay on the neck the picture gives way slowly, no edge */vec2 c=fu(vq,i,4.),e=vec2(13.,0.)/2172.,f=vec2(0.,13.)/4096.;float b=0.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++)b+=textureLod(tF,c+e*float(x)+f*float(y),3.).b;mk.y=max(mk.y,smoothstep(.0,.62,b/25.));}}g=uWv[i]*mk.x*mix(1.,smoothstep(.4,.8,uWx[i]),mk.y);}g*=mix(smoothstep(.26,.60,sl),1.,smoothstep(.35,.95,uWs[i]))*mix(smoothstep(-.026,-.004,zd),1.,max(uWs[i],i==2?smoothstep(1.645,1.625,vR.y)*smoothstep(.05,.03,vR.z):0.));if(g>.002){vec3 e0=mix(uG0,uA0,.5+.5*nb.y)+uK0*pow(clamp((dot(nb,uLv[i])+.42)/1.42,0.,1.),1.25);vec2 ql=fu(vq,i,3.);if(i==0){/* off the exact front no hair of the picture on the edge of her jaw: the skin just inside goes on */vec2 pl=ql*vec2(2172.,4096.)-vec2(0.,1448.);if(pl.x>395.&&pl.y>300.&&pl.y<594.){float dl=(textureLod(tOl,pl/vec2(2172.,724.),0.).r-.5)*32.;ql.x-=max(0.,3.-dl)*1.12*(1.-clamp((uWs[0]*uNr-.5)*2.5,0.,1.))*smoothstep(300.,330.,pl.y)/2172.;}}k+=g*pow(textureLod(tF,ql,uLd).rgb,vec3(2.2))*e1/e0;w+=g;}}{float vi=vI*(1.-max(uWs.x,max(uWs.y,uWs.z)));w*=1.-vi;if(w>.002)col=mix(col,k/w*uFt*(1.-vi)*(c/max(cb,vec3(1e-3))),min(w,1.));}}
 /* the clothes, hands and legs wear the body sheet's picture near its directions; near the neck the face sheet's wool */
 if(uGp>.5){float gr=uKind==2||uKind==3?dot(cb,vec3(.33))/max(dot(c0,vec3(.33)),1e-3):1.;vec3 e1=irr(nb,1.,1.);
  if(uGw.x+uGw.y+uGw.z+uGw.w>.004){vec3 k=vec3(0.);float w=0.,cv=0.;for(int i=0;i<4;i++)if(uGw[i]>.004){int v=i==3?1:i;vec3 r=vR,z=i==0?vec3(0.,0.,1.):i==1?vec3(-1.,0.,0.):i==2?vec3(0.,0.,-1.):vec3(1.,0.,0.);if(i==3)r.x=2.*uMx-r.x;float hz=v==0?r.x:v==1?r.z:-r.x,zz=v==0?r.z:v==1?-r.x:-r.z;vec2 p=vec2(clamp(hz*uGo[v].x+uGo[v].y,uGo[v].z+1.,uGo[v].z+uGo[v].w-1.),clamp(r.y*uGy.x+uGy.y,1.,uGh.z-1.)),q=vec2(p.x*.25,uGh.z+p.y*.25);
   float g=uGw[i];{float mk=texture(tG,q/uGh.xy).g;g*=mix(clamp((mk-.42)/.56,0.,1.),min(1.,mk*2.5),uBs[i]);}g*=mix(smoothstep(i==3||r.y<(v==1?.76:1.02)?-.045:-.016,i==3||r.y<(v==1?.76:1.02)?-.028:-.007,zz-(texture(tG,(q+vec2(uGh.x*.5,0.))/uGh.xy).g*.8-.4))*smoothstep(.16,.46,dot(m,z)+.4*step(r.y,.125)),1.,uBs[i]);if(g>.002){vec3 pc=texture(tG,p/uGh.xy).rgb;if(v==0&&sheen>0.){float k=clear(vR)*(1.-uBs[0]);if(k>0.)pc=mix(pc,.5*(texture(tG,(p+vec2(0.,.026*uGy.x))/uGh.xy).rgb+texture(tG,(p-vec2(0.,.026*uGy.x))/uGh.xy).rgb),k);}if(sheen>0.&&uGm>.01&&uWl>0.)pc=mix(pc,textureLod(tG,p/uGh.xy,1.9).rgb,uGm*.85);if(ribW*uGm>.004){vec2 dx=vec2(.0070*uGy.x*.25,0.);pc=mix(pc,.25*(texture(tG,(p-dx*1.5)/uGh.xy).rgb+texture(tG,(p-dx*.5)/uGh.xy).rgb+texture(tG,(p+dx*.5)/uGh.xy).rgb+texture(tG,(p+dx*1.5)/uGh.xy).rgb),min(1.,ribW*uGm));}/* wool wears no skirt, the skirt no wool */float gm=sheen>0.?uGm:0.;if(sheen<=0.&&uGm>.001)g*=uGn[i]/max(uGw[i],1e-4)*(1.-uGm);if(sheen>0.)g*=mix(mix(1.,smoothstep(.70,.86,dot(m,z)),smoothstep(1.110,1.100,vR.y)),1.,max(uBs[i],1.-uGm));if(sheen>0.)g*=mix(smoothstep(.54,.66,min(pc.r,textureLod(tG,p/uGh.xy,2.).r)),1.,max(uBs[i],1.-uGm));else if(uKind==5)g*=mix(smoothstep(1.092,1.076,vR.y),1.,max(uBs[i],1.-uGm))*mix(1.-smoothstep(.44,.56,pc.r)*smoothstep(.07,.03,pc.g-pc.b),1.,max(uBs[i],1.-uGm));cv=max(cv,g);g*=mix(1.,pow(clamp(dot(m,z),.05,1.),7.),gm);vec3 e0=mix(uG0,uA0,.5+.5*ms.y)+uK0*pow(clamp((dot(ms,uGl[i])+.42)/1.42,0.,1.),1.25);vec3 er=e1/e0;er*=min(1.,1.22/max(er.x,max(er.y,er.z)));if(sheen>0.)er=mix(er,uLq.rgb,uLq.a*(1.-uGm));k+=g*pow(pc,vec3(2.2))*er;w+=g;}}if(w>1e-9&&cv>.002){k/=w;w=mix(w,cv,sheen>0.?uGm:0.);k*=w;if(sheen>0.)k*=mix(vec3(1.),vec3(.850,.818,.845),uNr*step(1.12,vR.y));if(uBd>.002){/* the ribbed band round her neck, too fine for the body sheet */float t=clamp(vU.x*32.,0.,31.999);int i=int(t);float b=mix(BD[i],BD[i+1],smoothstep(0.,1.,t-float(i))),q=smoothstep(b+.035,b+.004,vU.y)*uBd*(1.-max(max(uBs.x,uBs.y),max(uBs.z,uBs.w)));if(q>.002){vec3 L3=vec3(.33);float r=dot(textureLod(tC,vU,max(uLd-.6,0.)).rgb,L3)/max(dot(textureLod(tC,vU,5.).rgb,L3),.05),e=exp(-pow((vU.y-b)/.016,2.));w*=1.;k*=mix(1.,pow(clamp(r,.6,1.5),2.8)*(1.-.12*e)*.965,q);}}col=mix(col,k/w*gr,min(w,1.));if(sheen>0.)col+=vec3(.62,.50,.49)*(uAmb*.55+uKey*.6)*(pow(1.-nv,3.2)*.34+smoothstep(.62,.12,nv)*.26*max(uBs.x,max(uBs.y,uBs.z)))*min(w,1.);}}
  if(uWv.x+uWv.y+uWv.z>.004){vec3 k=vec3(0.);float w=0.;for(int i=0;i<3;i++)if(uWv[i]>.004){vec2 p=vec2(dot(uCx[i].xyz,vR)+uCx[i].w,dot(uCy[i].xyz,vR)+uCy[i].w)*vec2(2592.,1968.);float x=p.x-724.*float(i);if(p.y<542.||p.y>721.||x<2.||x>722.)continue;float g=clamp((722.-p.y)/mix(uEw,min(uEw,14.),uNc),0.,1.)*max(uNr,uNc)*uWv[i]*textureLod(tF,fu(vR,i,6.),max(uLd-1.,0.)).g*mix(smoothstep(.08,.30,dot(m,uZv[i])),1.,uWs[i]);if(g>.002){vec3 e0=mix(uG0,uA0,.5+.5*ms.y)+uK0*pow(clamp((dot(ms,uLv0[i])+.42)/1.42,0.,1.),1.25);k+=g*pow(textureLod(tF,vec2(x+1060.+30.*clear(vR)*max(1.-uWs[i],smoothstep(10.,24.,uEw)),3374.+186.*float(i)+p.y-540.)/vec2(2172.,4096.),uLd).rgb,vec3(2.2))*e1/e0;w+=g;}}if(w>.002)col=mix(col,k/w*mix(gr,1.,.5),min(w,1.));}}
 if(uKind==8)col=vec3(.010,.008,.008);
 if(hd>.002)col=mix(col,pow(texture(tF,hq/vec2(2172.,4096.)).rgb,vec3(2.2)),hd);
 o=vec4(pow(max(col,vec3(0.)),vec3(1./2.2)),a);}`;
// shadow pass shares the vertex work
export const SFS=`#version 300 es
precision highp float;centroid in vec2 vU;uniform sampler2D tA;uniform float uA;out vec4 o;void main(){if(uA>0.&&texture(tA,vU).r<.45)discard;o=vec4(1.);}`;
const RIB=`uniform mat4 uVP;uniform vec2 uVw;uniform float uPx;out vec4 vC;out float vS;
void rib(vec3 P,vec3 T,float s,float w0,float al,vec3 c){vec4 p=uVP*vec4(P,1.),q=uVP*vec4(P+T*.002,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*uVw;d/=max(length(d),1e-5);vec2 n=vec2(-d.y,d.x);/* thin enough that the samples of a pixel can miss it: hundreds of hairs one over the other keep a smooth edge */float px=w0*uPx/p.w,w=max(px,.50);vC=vec4(c,al*min(px/w*1.25,1.));gl_Position=p+vec4(n*s*(w+.22)/uVw*2.*p.w,-.0004*p.w,0.);vS=s*(w+.22)/w;}`;
export const SF=`#version 300 es
precision highp float;
in vec4 vC;in float vS;layout(location=0)out vec4 o;void main(){o=vec4(vC.rgb,vC.a*clamp((1.35-abs(vS))*2.,0.,1.));}`;
export const HV=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
uniform usampler2D tP;uniform sampler2D tH,tM;uniform vec4 uCx[4],uCy[4];uniform float uMx;uniform vec3 uLo,uSz,uEye,uOff;uniform float uF,uBk;uniform int uDepth;uniform ivec2 uKR,uPart;uniform int uSub;uniform vec4 uLb[3],uBk4,uWt;uniform vec2 uBkw;uniform sampler2D tF;uniform sampler2D tOl;
${BUNCH}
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
${BKD}
vec2 fu(vec3 r,int v,float row){const vec2 A=vec2(2172.,4096.);if(v==3){r+=bkD(r);return vec2(r.x*uBk4.x+uBk4.y+uBkw.x,3372.+clamp(r.y*uBk4.z+uBk4.w,2.,uBkw.y-2.))/A;}if(v==2&&row==2.)r+=sdD(r);vec2 p=vec2(dot(uCx[v].xyz,r)+uCx[v].w,dot(uCy[v].xyz,r)+uCy[v].w)*vec2(2592.,1968.);
if(row==2.&&p.y>712.){int k=v,u=v;p=vec2(dot(uCx[u].xyz,r)+uCx[u].w,dot(uCy[u].xyz,r)+uCy[u].w)*vec2(2592.,1968.);return vec2(clamp(p.x+uLb[k].x,uLb[k].w+2.,uLb[k].w+uLb[k].z-2.)+uLb[k].z,min(p.y+uLb[k].y,3370.))/A;}
p.y=clamp(p.y,2.,721.);if(row==3.)return(p+vec2(0.,1448.))/A;return(p*.5+vec2(row==2.||row==5.?0.:1086.,row<4.5?2172.:2534.))/A;}/* hair behind her neck is no hair of the front picture, but it is there: it stays as far as it lies within her outline */float keep(vec3 r,int q,float m){if(q>1||r.y>1.715||r.z>.035)return m;vec2 p=vec2(dot(uCx[q].xyz,r)+uCx[q].w,dot(uCy[q].xyz,r)+uCy[q].w)*vec2(2592.,1968.);return max(m,smoothstep(.035,.018,r.z)*smoothstep(1.715,1.695,r.y)*smoothstep(-2.,1.5,(textureLod(tOl,p/vec2(2172.,724.),0.).r-.5)*32.));}
vec4 co(int i,int k){return texelFetch(tH,ivec2((i%256)*8+k,i/256),0);}
void main(){int i=gl_InstanceID+uPart.x,j=gl_VertexID>>1;float s=(gl_VertexID&1)==0?-1.:1.;vec3 r=pt(i,j),p=hairAt(shr(r)),T=normalize(hairAt(pt(i,min(j+1,(uKR.x-1)*uSub)))-hairAt(pt(i,max(j-1,0)))+vec3(1e-9));
float t=float(j)/float((uKR.x-1)*uSub),z=t*5.;int zi=min(int(z),4);float al=co(i,0).a,wd=co(i,1).a;vec3 k=mix(co(i,zi).rgb,co(i,zi+1).rgb,z-float(zi));
int vi=int(co(i,2).a*255.+.5);float dk=float(vi/4)/60.,rj=co(i,3).a,/* most hairs dark, a few light ones: strands, not bands */hl=smoothstep(.84,.97,rj),jt=.74+.26*rj+.62*hl;vi=vi%4;vec3 wa=co(i,6).rgb,wb=co(i,7).rgb;float sw[6]=float[6](wa.x,wa.y,wa.z,wb.x,wb.y,wb.z);float pw=mix(sw[zi],sw[zi+1],z-float(zi)),lw=smoothstep(1.69,1.57,r.y);jt=mix(jt,.80+.26*rj+.95*hl,lw);k=mix(k,vec3(dot(k,vec3(.33)))*vec3(1.16,.96,.86),lw*.4);k*=mix(1.,.50+.22*rj+.95*hl,lw);pw*=mix(1.,.3,lw);if(pw>.01&&uDepth==0){vec4 q=pic(r,vi);pw*=mix(1.,smoothstep(.4,.95,q.a),lw);k=mix(k,min(q.rgb*dk*jt*1.00,vec3(1.)),pw);{float cr=smoothstep(1.762,1.786,r.y)*smoothstep(.100,.060,r.z)*smoothstep(.015,.050,r.z);k=mix(k,vec3(dot(k,vec3(.33)))*vec3(1.02,.90,.86),cr*.85);}al*=mix(1.,vi==3?1.:smoothstep(.15,.75,q.a),smoothstep(.0,.5,pw)*(1.-lw));}
float tp=min(1.,min(t/.12+.15,(1.-t)/.25+.1)),cu=0.;if(uDepth==0)for(int q=0;q<4;q++)if(uWt[q]>.004)cu+=min(uWt[q],1.)*(1.-keep(r,q,textureLod(tF,fu(r,q,2.),.5).r)*(1.-clamp(uWt[q]-1.,0.,1.)*(q==2?mix(mix(1.,smoothstep(1.495,1.525,r.y),smoothstep(.03,.06,r.z)),smoothstep(1.600,1.635,r.y),uHx.z):1.)));cu=max(cu,max(uTl.y,uTl.x*bunch(r)));{/* hundreds of nearly clear hairs one over the other would end in grey: no hair rather than a trace of it */float rn=fract(sin(float(i)*12.9898)*43758.5453),f=1.-smoothstep(rn*.72,rn*.72+.28,cu);al*=f<.07?0.:f;}
if(uDepth==0){vec3 n=normalize(p-(bone(uHead)*vec4(.002+.05*smoothstep(1.60,1.45,r.y)*step(.03,r.x),mix(r.y,1.70,smoothstep(1.54,1.70,r.y)),.045,1.)));vec3 v=normalize(uEye-p);n=normalize(n-T*dot(n,T)+1e-5);float sh=uSp.z<=0.?1.:mix(1.,textureLod(tSh,vec3((uSh*vec4(p+n*.004,1.)).xyz*.5+.5-vec3(0.,0.,uSp.w*2.)),0.),uSp.z);sh=mix(sh,1.,min(1.,uHx.x*47.));k=pow(k,vec3(2.2));k*=1.+vec3(2.3,2.05,1.85)*uSq*smoothstep(.055,.085,r.z)*smoothstep(1.62,1.56,r.y);/* seen from the side her tail is as light as the sheet shows it */vec3 e=irr(n,1.,sh);float tl=dot(T,uL),th=dot(T,normalize(uL+v)),sp=pow(max(1.-th*th,0.),60.);k=k*e*(.72+.28*sqrt(max(1.-tl*tl,0.)))*1.10+uKey*sh*sp*.010*vec3(1.,.86,.72);k=pow(k,vec3(1./2.2));}
rib(p+uOff,T,s,wd*1.6e-4/uF,uDepth>0?1.:al*tp,k);/* first the mass alone, a little further back: it hides what lies behind it. fine loose hairs take no part */
if(uPart.y>0&&uDepth==0){vec3 P=p+uOff;vec4 c=uVP*vec4(P,1.),q=uVP*vec4(P+T*.002,1.),b=uVP*vec4(P+normalize(P-uEye)*uBk,1.);vec2 d=(q.xy/q.w-c.xy/c.w)*uVw;d/=max(length(d),1e-5);float w=max(wd*1.6e-4/uF*uPx/c.w*1.6*clamp(al*tp*1.3,0.,1.),.45);/* thin ends and the crown: no width, never a moved corner (that would stretch the ribbon over the screen) */if(tp<.42||(r.y>1.800&&r.z<.085))w=0.;w*=1.-smoothstep(.1,.45,cu);gl_Position=vec4(c.xy+vec2(-d.y,d.x)*s*w/uVw*2.*c.w,b.z/b.w*c.w,c.w);vC=vec4(k*.80,1.);vS=0.;if(wd<.56)gl_Position=vec4(0.,0.,2.,1.);}}`;
// near the directions of the sheet the hair wears the sheet's own picture: a relief card in front, and the hair of the model kept inside its outline
export const CV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aNm;out vec3 vNm;uniform vec3 uLo,uSz,uOff,uZ;uniform mat4 uVP;uniform vec4 uCx[4],uCy[4];uniform int uV;uniform vec4 uO,uBk4;uniform float uZb,uDc;uniform vec4 uLx,uLs;out vec2 vU;out float vT;out vec3 vP,vZ,vR;
${BUNCH}
${RIG}
${HAIR}
void main(){vec3 r=uLo+aP*uSz;vT=max(uTl.y,uV==2?uTl.x*bunch(r):0.);vec3 rb=uV==3?r+bkD(r):uV==2?r+sdD(r):r;vU=(uV==3?vec2(clamp(rb.x*uBk4.x+uBk4.y,1.,519.),clamp(rb.y*uBk4.z+uBk4.w,1.,679.)+3372.):max(vec2(dot(uCx[uV].xyz,rb)+uCx[uV].w,dot(uCy[uV].xyz,rb)+uCy[uV].w)*vec2(2592.,1968.),vec2(-9999.,1.))+uO.xy)/vec2(2172.,4096.);if(uLs.x>0.)vU=vec2(dot(uLx.xyz,r)+uLx.w,r.y*uLs.z+uLs.w)/uLs.xy;vec3 Z=uZ;if(uDc>1.5){r.x=2.*.0045-r.x;Z.x=-Z.x;}vR=r;vec3 p=hairAt(r)+uOff,z=normalize(hairAt(r+Z*.01)-hairAt(r));vec3 nm=aNm;if(uDc>1.5)nm.x=-nm.x;vNm=hairAt(r+nm*.004)-hairAt(r);vP=p;vZ=z;gl_Position=uVP*vec4(p,1.);vec4 q=uVP*vec4(p+z*(uV==3?mix((.003+(uZb-.003)*smoothstep(1.535,1.585,r.y))*(uZb<.05?smoothstep(.024,.044,distance(r,vec3(.0065,1.735,-.039))):1.),.07,clamp(uHx.y*17.,0.,1.)):uLs.x>0.?mix(.046,.055,smoothstep(1.57,1.61,r.y)):uZb),1.);gl_Position.z=q.z/q.w*gl_Position.w;}`;
export const CF=`#version 300 es
precision highp float;in vec2 vU;in float vT;in vec3 vP,vZ,vR,vNm;uniform vec3 uEye;uniform float uDc,uDl,uDt,uSd;uniform sampler2D tC;uniform vec3 uLr;uniform float uW,uT;uniform vec3 uNb;uniform float uEw;uniform vec4 uO;uniform float uDs;layout(location=0)out vec4 o;/* her long hair behind, which only the face sheet has, comes hair by hair as one goes near */float nbx(vec2 u,vec4 o_){float g=dot(textureLod(tC,u,0.).rgb-textureLod(tC,u,4.).rgb,vec3(.3,.6,.1));float n=smoothstep(.45,.999,uNb.x);/* it grows down lock by lock, the ends thin out */return smoothstep(-20.,34.,n*640.+170.-u.y*4096.-(clamp(.5+g*9.,0.,1.)-.5)*90.-24.*sin(u.x*2172.*.21)-16.*sin(u.x*2172.*.083+1.3))*smoothstep(.62,.50,mix(0.,dot(textureLod(tC,u,0.).rgb,vec3(.3,.6,.1)),step(n,.97)));}void main(){vec3 m=texture(tC,vU+uO.zw/vec2(2172.,4096.)).rgb;float a=mix(m.r,m.g,smoothstep(.93,1.,uT));if(uNb.x+uNb.y>0.&&vU.y*4096.>(vU.x*2172.>1448.&&vU.x*2172.<1698.?250.:430.)&&vU.y*4096.<724.)a=max(a,m.b*(vU.x*2172.>1448.&&vU.x*2172.<1836.&&!(vU.x*2172.>1670.&&vU.y*4096.>566.)?nbx(vU,uO)*clamp((724.-vU.y*4096.)*uNb.z,0.,1.):uNb.y));if(vU.y*4096.<724.){vec2 q=vU*vec2(2172.,4096.);float w=min(uEw,52.),e=(724.-q.y)/w;if(e<1.){/* the locks end at different heights */float n=.5+.27*sin(q.x*.31-q.y*.12+1.7*sin(q.x*.083))+.23*sin(q.x*.83-q.y*.3);a*=clamp((e-n*.45*smoothstep(3.,12.,uEw))/mix(.22,.55,smoothstep(3.,12.,uEw)),0.,1.);}}a=mix(clamp(a*1.09-.06,0.,1.),clamp(a*1.05-.005,0.,1.),smoothstep(.85,.98,uT));if(vU.y*4096.>2896.&&vU.y*4096.<3372.){/* the lower tail does not grow pale: its hairs come and go one by one */vec2 c=vU+uO.zw/vec2(2172.,4096.);float g=dot(textureLod(tC,vU,0.).rgb-textureLod(tC,vU,4.).rgb,vec3(.3,.6,.1));a*=smoothstep(0.,.75,(uDc<.5&&uDs>.5?uDs-1.:uW)*1.75-clamp(.5+g*9.,0.,1.))*(1.-vT);}else a*=uW*(1.-vT);/* where the relief is pulled long, seen aslant, it is no hair */{vec2 k=vec2(2172.,4096.),x=dFdx(vU)*k,y=dFdy(vU)*k;float n=dot(x,x)+dot(y,y),d=abs(x.x*y.y-x.y*y.x);a*=mix(smoothstep(.10,.30,d/max(n,1e-9)*2.),1.,uT);}if(uDc>.5){/* as a picture laid on our own hair: only its thick, only where the hair faces the way the picture was taken, never on ear or clasp */vec3 n=normalize(vNm+1e-9),nd=cross(dFdx(vP),dFdy(vP));/* nor over a step from hair to skin */float lw=step(2896.,vU.y*4096.)*step(vU.y*4096.,3372.);/* the lower tail is the picture's own, down to its single locks */a*=max(lw,smoothstep(.22,.50,abs(dot(nd,vZ))/max(length(nd),1e-12)));a*=mix(smoothstep(.40,.85,abs(dot(n,vZ)))*smoothstep(.10,.38,abs(dot(n,normalize(uEye-vP)))),smoothstep(.02,.16,abs(dot(n,normalize(uEye-vP)))),lw)*max(lw,smoothstep(.40,.72,textureLod(tC,vU+uO.zw/vec2(2172.,4096.),3.5).r-.45*smoothstep(.062,.050,vR.x)*smoothstep(1.61,1.60,vR.y)*step(-.01,vR.z)));float x=abs(vR.x-.0045);a*=1.-smoothstep(.046,.054,x)*smoothstep(1.612,1.630,vR.y)*smoothstep(1.714,1.702,vR.y)*smoothstep(-.008,.006,vR.z)*smoothstep(.100,.090,vR.z);vec2 q=vU*vec2(2172.,4096.);if(q.y<700.)a*=smoothstep(26.,36.,min(distance(q,vec2(1296.,256.)),distance(q,vec2(1562.,221.))));/* the three-quarter picture gives way to the side one before its own edge */if(uDc<1.5&&q.x>724.&&q.x<1448.&&q.y<330.)a*=smoothstep(1240.,1180.,q.x);a*=1.-smoothstep(1.792,1.808,vR.y)*step(vU.y*4096.,3372.);if(vU.y*4096.>3372.)a*=mix(1.,smoothstep(.70,.95,textureLod(tC,vU+uO.zw/vec2(2172.,4096.),4.5).r),smoothstep(1.70,1.76,vR.y));if(vU.y*4096.>3372.){/* no curl of the back picture on its own beside her nape */float t=smoothstep(1.635,1.605,vR.y);a*=smoothstep(1.838,1.815,vR.y)*smoothstep(-.075+.045*t,-.045+.035*t,vR.x*uSd)*smoothstep(1.545,1.60,vR.y);}if(uDc>1.5)a*=smoothstep(1.66,1.70,vR.y-.035*smoothstep(.02,.06,vR.z));/* no paper caught at the edge */a*=max(lw,smoothstep(.45,.34,dot(textureLod(tC,vU,max(uEw>12.?2.:0.,0.)).rgb,vec3(.3,.6,.1))));if(vU.y*4096.<724.)a*=smoothstep(.34,.25,dot(textureLod(tC,vU,2.6).rgb,vec3(.3,.6,.1)));{float k=smoothstep(.6,1.,mix(uDl,uDt,lw))*smoothstep(1.70,1.66,vR.y)*step(.01,vR.x);if(lw>.5&&k>.002){float g=dot(textureLod(tC,vU,0.).rgb-textureLod(tC,vU,4.).rgb,vec3(.3,.6,.1));a*=smoothstep(0.,.5,(1.-k)*1.5-clamp(.5-g*9.,0.,1.));}else a*=1.-k;}/* it stays whole under the picture from her left until that is whole itself */}if(uDc<.5&&vU.x*2172.>1448.&&vU.y*4096.<724.){vec2 q=vU*vec2(2172.,4096.);/* the paper behind her neck stays paper */if(q.x<1590.&&q.y>300.)a*=smoothstep(.70,.58,dot(textureLod(tC,vU,0.).rgb,vec3(.3,.6,.1)));}if(uDc<.5&&uW<.996&&vR.z>.07&&vR.y<1.64&&vU.x*2172.>1448.&&uO.z<.5){float g=dot(textureLod(tC,vU,1.).rgb-textureLod(tC,vU,4.5).rgb,vec3(.3,.6,.1));a=a/max(uW,.01)*smoothstep(0.,.6,uT*1.6-clamp(.5+g*9.,0.,1.));a=min(a,1.);}if(a<.004)discard;o=vec4(min(texture(tC,vU).rgb*uLr,vec3(1.)),a);}`;
// her left side, made up from the sheet's pictures and laid on our own hair
export const LF=`#version 300 es
precision highp float;in vec2 vU;in float vT;in vec3 vP,vZ,vR,vNm;uniform vec3 uEye,uLr;uniform sampler2D tC;uniform float uW,uDt;layout(location=0)out vec4 o;void main(){vec2 u=vec2(vU.x*.5,vU.y);if(vU.x<.004||vU.x>.996||vU.y<.002||vU.y>.998)discard;float a=texture(tC,u+vec2(.5,0.)).g*(1.-vT);{/* its hairs come and go one by one */float g=dot(textureLod(tC,u,0.).rgb-textureLod(tC,u,4.).rgb,vec3(.3,.6,.1));a*=smoothstep(0.,.4,mix(uDt,uW,smoothstep(1.41,1.47,vR.y))*1.4-clamp(mix(clamp(.5+g*9.,0.,1.),smoothstep(.06,-.05,vR.z),.72),0.,1.));}vec3 n=normalize(vNm+1e-9);float t=smoothstep(1.66,1.62,vR.y);
/* close behind the lobe the relief steps down to the neck: the picture goes over it whole */vec2 q=vU*vec2(600.,1024.);float wz=smoothstep(272.,286.,q.x)*smoothstep(395.,372.,q.x)*smoothstep(392.,406.,q.y)*smoothstep(520.,495.,q.y);a*=max(smoothstep(mix(.36,.14,t),mix(.80,.42,t),abs(dot(n,vZ)))*smoothstep(.10,.38,abs(dot(n,normalize(uEye-vP)))),wz);float x=vR.x-.0045,zb=.0945-.95*(vR.y-1.631);/* the ear stays free */a*=1.-smoothstep(.040,.048,x)*smoothstep(1.626,1.634,vR.y)*smoothstep(zb-.007,zb-.001,vR.z);/* nor does it lie on the skin before the ear */a*=1.-smoothstep(1.692,1.676,vR.y)*smoothstep(1.650,1.656,vR.y)*smoothstep(.050,.056,vR.z);a*=smoothstep(1.735,1.700,vR.y-.12*max(vR.z,0.));if(a<.004)discard;o=vec4(min(texture(tC,u).rgb*uLr,vec3(1.)),a);}`;
// cut-outs of the body sheet along her outline (and her hands), only from its three exact directions
export const RV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec4 aP;layout(location=1)in vec2 aU;layout(location=6)in uvec4 aB;layout(location=7)in vec4 aW;uniform vec3 uLo,uSz,uEye;uniform mat4 uVP;uniform float uK_;uniform vec4 uHw;uniform vec3 uHs;uniform float uHr;uniform vec2 uAr;out vec2 vU;out float vA,vC;out vec2 vR2,vP2;
${RIG}
void main(){int c=int(aP.w*65535.+.5),v=c>>3,k=c&7;vec3 p=uLo+aP.xyz*uSz,z=v==0?vec3(0.,0.,1.):v==1?vec3(-1.,0.,0.):vec3(0.,0.,-1.);vec4 W=aW/dot(aW,vec4(1.));mat4x3 m=bone(int(aB.x))*W.x+bone(int(aB.y))*W.y+bone(int(aB.z))*W.z+bone(int(aB.w))*W.w;vec3 P=m*vec4(breath(p),1.),e=normalize(uEye-P);float q=dot(normalize(mat3(m)*z),e);
{vC=k==1||k==6?1.:0.;{vec3 ex=v==0?vec3(1.,0.,0.):v==1?vec3(0.,0.,1.):vec3(-1.,0.,0.);vec3 rx=normalize(mat3(m)*ex);vec3 sx=normalize(cross(vec3(0.,1.,0.),e));vR2=vec2(dot(p,ex),p.y);vP2=vec2(dot(P,sx),dot(P,cross(e,sx)));}/* whole before anything of the model is taken away beneath */float s=smoothstep(.982,.996,q),g=min(1.,2.*uHs[v]);vA=k==2?min(1.,2.*(v==0?uHw.x:v==2?uHw.y:0.)):k==3?min(1.,2.*(v==0?uHw.z:v==2?uHw.w:uHr)):k==6?uK_*s:k>3?g:uK_*mix(s,g,smoothstep(1.34,1.41,p.y));/* the arms as the sheet has them, or the plain sleeves */if(k==6||k==1){vA*=k==6?(p.x>.0045?uAr.x:uAr.y):mix(1.,min(uAr.x,uAr.y),smoothstep(.98,1.04,p.y));}}vU=aU;gl_Position=uVP*vec4(P,1.);vec4 b=uVP*vec4(P+e*(k==2||k==3?.12:k==5?.05:k==4?mix(.045,.11,min(uAr.x,uAr.y)):.08),1.);gl_Position.z=b.z/b.w*gl_Position.w;if(vA<.004)gl_Position=vec4(0.,0.,2.,1.);}`;
export const RF=`#version 300 es
precision highp float;in vec2 vU;in float vA,vC;in vec2 vR2,vP2;uniform sampler2D tC;uniform vec3 uLr;layout(location=0)out vec4 o;void main(){vec2 u=vec2(vU.x*.5,vU.y);float a=texture(tC,u+vec2(.5,0.)).g*vA;/* where a move pulls the picture out of shape it gives way to the cloth beneath */if(vC>.01){mat2 W=mat2(dFdx(vP2),dFdy(vP2)),R=mat2(dFdx(vR2),dFdy(vR2));mat2 M=R*inverse(W);float A=dot(M[0],M[0])+dot(M[1],M[1]),D=abs(determinant(M)),S=sqrt(max(A*A-4.*D*D,0.)),lo=sqrt(max(.5*(A-S),0.)),hi=sqrt(.5*(A+S));a*=mix(1.,smoothstep(.62,.74,lo)*smoothstep(1.75,1.45,hi),vC);}a=clamp(a*1.03-.015,0.,1.);if(a<.004)discard;o=vec4(min(texture(tC,u).rgb*uLr,vec3(1.)),a);}`;
export const LV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=3)in vec3 aT;layout(location=4)in vec4 aW;uniform float uLk;uniform int uHead;
${RIG}
${RIB}
void main(){vec3 p=lid(aP,aW.w),q=lid(aP+aT*.001,aW.w);mat4x3 m=bone(uHead);p=m*vec4(breath(p),1.);q=m*vec4(breath(q),1.);rib(p,normalize(q-p),aW.x,aW.y,aW.z*uLk,vec3(44.,33.,30.)/255.);}`;
// short fibres of the wool
export const ZV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec4 aDir;layout(location=2)in vec4 aC;layout(location=6)in uvec4 aB;layout(location=7)in vec4 aW;uniform vec3 uEye;uniform vec2 uFz;
${RIG}
${BODYFIT}
${LIGHT}
${RIB}
void main(){int j=gl_VertexID>>1;float s=(gl_VertexID&1)==0?-1.:1.,t=float(j)/3.;mat4x3 m=bone(int(aB.x))*aW.x+bone(int(aB.y))*aW.y+bone(int(aB.z))*aW.z+bone(int(aB.w))*aW.w;vec3 p=m*vec4(breath(aP+bodyfit(aP)),1.),d=normalize(mat3(m)*aDir.xyz);float L=length(aDir.xyz)*.0074,r=fract(aDir.w*91.7)*6.2832;vec3 u=normalize(cross(d,vec3(.3,.9,.2))),w=cross(d,u);vec3 b=u*cos(r)+w*sin(r);float cv=.55;
vec3 P=p+d*L*t*(1.-.35*t)+b*L*cv*t*t,T=normalize(d*(1.-.7*t)+b*2.*cv*t);vec3 v=normalize(uEye-p),n=d;float nv=abs(dot(normalize(d),v));float sh=uSp.z<=0.?1.:mix(1.,textureLod(tSh,vec3((uSh*vec4(p+n*.005,1.)).xyz*.5+.5-vec3(0.,0.,uSp.w*2.)),0.),uSp.z);vec3 c=pow(aC.rgb,vec3(2.2))*(irr(n,1.,sh)*1.12+mix(.20,.40,1.-smoothstep(.05,.40,nv)));c=pow(c,vec3(1./2.2));
float qf=4.2e-5*uPx/(uVP*vec4(P,1.)).w,rm=1.-smoothstep(.03,.26,nv);c=mix(c,vec3(.93,.875,.865),.46*rm);rib(P,T,s,4.2e-5,uFz.x*(1.-uFz.y*mix(.93,.35,rm))*(1.-t*.7)*mix(.045,1.2,rm)*(1.+rm*3.6*smoothstep(.30,.04,qf)),c);}`;
export const QV=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=2)in float aL;layout(location=5)in vec3 aN;layout(location=6)in vec3 aC;uniform mat4 uVP;uniform int uHead;out vec3 vN,vP,vC,vR;
${RIG}
void main(){mat4x3 m=bone(uHead);vR=aP;vec3 p=m*vec4(breath(lid(aP,aL)),1.);vP=p;vN=mat3(m)*aN;vC=aC;gl_Position=uVP*vec4(p,1.);}`;
export const FV=`#version 300 es
precision highp float;
layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec4 uFl;out vec3 vP;void main(){vP=vec3(aP.x*uFl.y+uFl.z,uFl.x-.0004,aP.y*uFl.y+uFl.w);gl_Position=uVP*vec4(vP,1.);}`;
export const FF=`#version 300 es
${COMMON}
in vec3 vP;uniform vec4 uFl;uniform vec4 uFeet[2];uniform float uFk,uFs;layout(location=0)out vec4 o;
${LIGHT}
void main(){vec2 q=abs(vP.xz-uFl.zw)/uFl.y;float e=1.-smoothstep(.55,1.,length(q));float s=shade(vP,vec3(0.,1.,0.),gl_FragCoord.xy);float k=(1.-s)*uFs*smoothstep(0.,.6,dot(uKey,vec3(.33)));vec2 g2=(vP.xz-(uFeet[0].xy+uFeet[1].xy)*.5)/vec2(.24,.22);k=1.-(1.-k)*(1.-.07*exp(-dot(g2,g2)));float c=0.;for(int i=0;i<2;i++){vec2 d=(vP.xz-uFeet[i].xy)/vec2(.046,.112);float h=clamp(uFeet[i].z*12.,0.,1.);c+=exp(-dot(d,d)*mix(1.1,.35,h))*mix(.50,.10,h);}
float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;o=vec4(.13,.11,.12,(1.-(1.-k)*(1.-min(c,.75)))*e*uFk+n*.010*uFk*e);}`;
export const EV=`#version 300 es
precision highp float;
layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uC;uniform mat3 uGaze;out vec3 vG,vP;
void main(){vG=aP;vP=uC+uGaze*aP;gl_Position=uVP*vec4(vP,1.);}`;
export const EF=`#version 300 es
${COMMON}
in vec3 vG,vP;layout(location=0)out vec4 o;uniform vec3 uEye,uC,uWin,uEl;uniform mat3 uGaze;uniform sampler2D tIris,tOcc;uniform float uR,uIR,uSide,uIm,uPup;uniform mat3 uHd,uG0;uniform sampler2D tF;uniform vec4 uCx[4],uCy[4];uniform vec3 uC0,uPw,uLr;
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
  vec3 iris=mix(I.rgb,vec3(dot(I.rgb,vec3(.33)))*vec3(1.22,.95,.80),.25)*(.50+1.05*caust);iris*=mix(1.,.20,smoothstep(.70,.98,ir));
  iris*=1.+.40*smoothstep(.62,.30,ir);iris=mix(vec3(dot(iris,vec3(.33))),iris,.98)*vec3(.98,.82,.76);iris*=mix(1.,.44,smoothstep(-.10,.95,g.y/uIR));
  iris+=vec3(.0100,.0074,.0056);float lim=smoothstep(1.045,.915,t+.02*(n3(vec3(cos(ang),sin(ang),2.)*7.)-.5))*step(0.,g.z);
  vec3 L=vec3(1.,.985,.97)*irr+vec3(.17,.105,.09)*(1.-smoothstep(.0,.5,irr));
  vec3 sss=vec3(1.,.95,.93);float irS=max(irr,.30);vec3 Ls=vec3(1.,.985,.97)*irS+vec3(.17,.105,.09)*(1.-smoothstep(.0,.5,irS));vec3 c=mix(scl*mix(Ls,Ls*sss,.6),iris*(L*.55+vis*vec3(.75)),lim);
  vec3 nw=uGaze*normalize(mix(g/uR,cn,smoothstep(1.2,.8,t)));nw=normalize(nw+(vec3(n3(g*900.),n3(g*900.+5.),n3(g*900.+9.))-.5)*.045*(1.-lim));
  float nv=clamp(dot(nw,v),0.,1.);float F=.025+.975*pow(1.-nv,5.);vec3 R=reflect(-v,nw);
  float lidm=smoothstep(.0,.30,vis);vec3 s=mix(room(R,.06),room(R,.20),.48)*vec3(.88,.97,1.12);c*=uEl;c+=s*uEl*min(F,.16)*lidm*mix(1.0,1.75,lim);
  vec2 dp=(g.xy/uIR-vec2(-uSide*1.62,-.52))/vec2(.085,.060);c+=vec3(.95,.97,1.)*exp(-dot(dp,dp))*.75*uEl;
  o=vec4(tone(c),1.);
  if(uPw.x+uPw.y+uPw.z>.004){vec3 r=uC0+uG0*vG;for(int i=0;i<3;i++)if(uPw[i]>.004){vec2 p=vec2(dot(uCx[i].xyz,r)+uCx[i].w,dot(uCy[i].xyz,r)+uCy[i].w)*vec2(2592.,1968.),A=vec2(2172.,4096.);float m=uPw[i]*texture(tF,(p+vec2(0.,724.))/A).b*smoothstep(.0,.0030,vG.z);o.rgb=mix(o.rgb,min(texture(tF,p/A).rgb*uLr,vec3(1.)),m);}}
}`;
export const PF=`#version 300 es
${COMMON}
in vec3 vN,vP,vC,vR;uniform vec3 uEye,uEl;uniform float uKind;uniform sampler2D tF;uniform vec4 uCx[4],uCy[4];uniform vec3 uWv,uLr;layout(location=0)out vec4 o;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;float nv=clamp(dot(n,v),0.,1.);vec3 R=reflect(-v,n);
 if(uKind>2.5){o=vec4(vC*pow(uEl,vec3(.45)),1.);vec3 k=vec3(0.);float w=0.;for(int i=0;i<3;i++)if(uWv[i]>.004){vec2 p=vec2(dot(uCx[i].xyz,vR)+uCx[i].w,dot(uCy[i].xyz,vR)+uCy[i].w)*vec2(2592.,1968.);k+=uWv[i]*texture(tF,p/vec2(2172.,4096.)).rgb;w+=uWv[i];}if(w>.004)o.rgb=mix(o.rgb,min(k/w*uLr,vec3(1.)),min(w,1.));}
 else {vec3 k=normalize(vec3(-.46,.52,.72)),kx=normalize(cross(vec3(0,1,0),k)),ky=cross(k,kx);vec2 q=vec2(dot(R,kx),dot(R,ky))/max(dot(R,k),1e-3);vec2 b=smoothstep(vec2(.38,.48),vec2(.22,.32),abs(q));float key=b.x*b.y*smoothstep(0.,.2,dot(R,k));float F=.03+.97*pow(1.-nv,5.);vec3 g=vec3(1.,.985,.96)*key*7.5*uEl+.2;float w=clamp(dot(g,vec3(.33))*F*1.2,0.,.75)*(1.-.92*min(uWv.x+uWv.y+uWv.z,1.));o=vec4(tone(g/max(max(g.r,g.g),.3)*1.1),w);}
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
