/* Small WebGL2 helpers and every shader used on the wall. */

const COMMON = `#version 300 es
precision highp float;
precision highp sampler2D;
`;

const NOISE = `
uint hsh(uvec2 p){uint h=p.x*374761393u+p.y*668265263u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
float h21(ivec2 p){return float(hsh(uvec2(p+4096))&0xffffffu)/16777215.;}
vec2 h22(ivec2 p){uint a=hsh(uvec2(p+4096)),b=hsh(uvec2(p+9173));return vec2(a&0xffffffu,b&0xffffffu)/16777215.;}
`;

/* Sun, sky light, two street lamps and the visitor's torch; palm and coping shadows */
const LIGHT = `
uniform sampler2D uWallT,uNoiseT,uPaperT,uPalm;
uniform vec3 uEye,uSunDir,uSun,uAmb,uLampC;
uniform vec3 uLamp[2];
uniform vec4 uTorch;
uniform float uTime,uTop,uBottom,uPalmK,uNeutral;
float shade(vec3 P){
  vec2 q=P.xy+uSunDir.xy/max(uSunDir.z,.3)*(1.6-P.z);
  q+=vec2(sin(uTime*.8+P.y*.35)+.5*sin(uTime*1.7+P.x*.6),.6*cos(uTime*.95+P.x*.3))*.075;
  float s=texture(uPalm,vec2(q.x/23.,.62-q.y/11.5),2.3).r;
  float sh=1.-s*.86*uPalmK;
  float drop=.36*max(uSunDir.y,0.)/max(uSunDir.z,.25);
  return sh*(1.-.92*smoothstep(uTop-drop-.05,uTop-drop+.05,P.y));
}
vec3 lit(vec3 P,vec3 N,vec3 alb,float gloss,float spec){
  vec3 V=normalize(uEye-P);
  if(uNeutral>.5){
    vec3 L=normalize(vec3(-.42,.55,.95));
    float d=max(dot(N,L),0.)/.823;
    vec3 H=normalize(L+V);
    return alb*(.42+.58*d)+vec3(pow(max(dot(N,H),0.),gloss))*spec;
  }
  float sh=shade(P);
  vec3 c=uSun*max(dot(N,uSunDir),0.)*sh+uAmb*(.86+.2*N.y);
  vec3 H=normalize(uSunDir+V);
  vec3 sp=uSun*sh*pow(max(dot(N,H),0.),gloss)*spec;
  for(int i=0;i<2;i++){
    vec3 L=uLamp[i]-P;float d2=dot(L,L);L*=inversesqrt(d2);
    float a=smoothstep(-.02,.62,L.y)/(1.+d2*.078);
    vec3 lc=uLampC*a;
    c+=lc*max(dot(N,L),0.);
    sp+=lc*pow(max(dot(N,normalize(L+V)),0.),gloss)*spec;
  }
  if(uTorch.w>.001){
    vec3 L=uTorch.xyz-P;float d2=dot(L,L);L*=inversesqrt(d2);
    float a=uTorch.w/(1.+d2*.16);
    c+=vec3(1.,.93,.8)*a*max(dot(N,L),0.);
  }
  return alb*c+sp;
}
vec4 tone(vec3 c,float a){
  c=mix(c,1.-exp(-(c-.72)/.42)*.28,step(.72,c));
  return vec4(pow(max(c,0.),vec3(1./2.2))*a,a);
}
`;

const FULL_VS = COMMON + `
layout(location=0) in vec2 a;out vec2 v;
void main(){v=a;gl_Position=vec4(a*2.-1.,.9999,1.);}`;

/* Quad in the wall plane */
const FLAT_VS = COMMON + `
layout(location=0) in vec2 a;
uniform mat4 uVP;uniform vec4 uBox;uniform float uZ,uRot;
out vec2 v;out vec2 vL;out vec3 vP;
void main(){
  v=a;vL=(a-.5)*uBox.zw;
  float c=cos(uRot),s=sin(uRot);
  vP=vec3(uBox.xy+vec2(c*vL.x-s*vL.y,s*vL.x+c*vL.y),uZ);
  gl_Position=uVP*vec4(vP,1.);
}`;

const SKY_FS = COMMON + NOISE + `
in vec2 v;out vec4 o;
uniform vec3 uTopC,uBotC,uDiscC;uniform vec4 uDisc;uniform vec2 uRes;uniform float uStars,uTime,uBand,uShift;
uniform sampler2D uNoiseT;
void main(){
  float k=clamp((v.y-uBand)/(1.-uBand),0.,1.);
  vec3 c=mix(uBotC,uTopC,pow(k,.75));
  vec2 p=v*uRes;
  float cl=texture(uNoiseT,vec2(p.x/uRes.y*.16+uShift*.004+uTime*.0012,k*.10+.3)).r*.65+texture(uNoiseT,vec2(p.x/uRes.y*.5+uShift*.004,k*.35)).r*.35;
  c=mix(c,mix(vec3(1.),uDiscC,.35),smoothstep(.52,.78,cl)*.55*(1.-uStars));
  float d=length(p-uDisc.xy)/uDisc.z;
  c+=uDiscC*(exp(-d*.75)*.55+exp(-d*.22)*.22)*uDisc.w;
  c=mix(c,uDiscC*1.12,smoothstep(1.04,.96,d)*uDisc.w);
  vec2 g=p/uRes.y*70.;ivec2 id=ivec2(floor(g));vec2 h=h22(id);
  float st=step(.82,h21(id+77))*smoothstep(.16,.0,length(fract(g)-.2-.6*h));
  c+=st*uStars*(.55+.45*sin(uTime*2.+h.x*40.));
  o=vec4(c,1.);
}`;

const PALMS_FS = COMMON + `
in vec2 v;in vec3 vP;out vec4 o;uniform sampler2D uPalm;uniform vec3 uC;uniform float uTime,uFlip;
void main(){
  vec2 u=vec2(mix(v.x,1.-v.x,uFlip)*.5+uFlip*.5,1.-v.y);
  u.x+=sin(uTime*.8+v.y*3.)*.004*v.y;
  float a=texture(uPalm,u).r;o=vec4(uC*a,a);
}`;

/* Tileable plaster and crumpled paper. Height goes first, packed in two channels; a second pass turns it into normals. */
const BAKE_WALL = COMMON + NOISE + `
in vec2 v;out vec4 o;
float pn(vec2 p,ivec2 n){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  #define Q(a_,b_) h21(ivec2((i.x+a_)%n.x,(i.y+b_)%n.y))
  return mix(mix(Q(0,0),Q(1,0),f.x),mix(Q(0,1),Q(1,1),f.x),f.y);}
float fb(vec2 p,ivec2 n,int k){float s=0.,a=.5;for(int i=0;i<k;i++){s+=a*pn(p,n);p*=2.;n*=2;a*=.5;}return s;}
float pits(vec2 p,int n){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float m=9.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 c=ivec2((i.x+x+n)%n,(i.y+y+n)%n);
    vec2 r=vec2(x,y)+h22(c)-f;float s=h21(c+31);if(s>.72)m=min(m,length(r)/(.12+.5*(s-.72)));}
  return 1.-smoothstep(.5,1.,m);}
float H(vec2 u){
  float w=fb(u*4.,ivec2(4),4);
  float h=.62*fb(u*vec2(5.,7.),ivec2(5,7),5);
  h+=.20*abs(fb(vec2(u.x*4.,u.y*26.)+vec2(0,w*3.),ivec2(4,26),4)-.47);
  h+=.10*fb(u*70.,ivec2(70),3);
  h-=.07*pits(u*22.,22);
  return h;}
void main(){float h=clamp(H(v)*.8+.1,0.,.9999)*255.;o=vec4(floor(h)/255.,fract(h),pn(v*300.,ivec2(300)),1.);}`;

/* Tileable noises: soft, cracks, streaks, grain */
const BAKE_NOISE = COMMON + NOISE + `
in vec2 v;out vec4 o;
float pn(vec2 p,ivec2 n){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(Q(0,0),Q(1,0),f.x),mix(Q(0,1),Q(1,1),f.x),f.y);}
float fb(vec2 p,ivec2 n,int k){float s=0.,a=.5;for(int i=0;i<k;i++){s+=a*pn(p,n);p*=2.;n*=2;a*=.5;}return s;}
float cr(vec2 p,int n){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 c=ivec2((i.x+x+n)%n,(i.y+y+n)%n);
    float d=length(vec2(x,y)+h22(c)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
  return b-a;}
void main(){
  vec2 w=vec2(fb(v*8.,ivec2(8),4),fb(v*8.+3.,ivec2(8),4))-.5;
  vec2 q=v*5.+w*1.3+5.;
  o=vec4(clamp((fb(v*5.,ivec2(5),6)-.22)*1.75,0.,1.),smoothstep(0.,.10,cr(q-floor(q/5.)*5.,5)),
    clamp((fb(vec2(v.x*60.,v.y*4.),ivec2(60,4),3)-.12)*1.35,0.,1.),pn(v*512.,ivec2(512)));
}`.replace('float pn(', `
#define Q(a_,b_) h21(ivec2((i.x+a_)%n.x,(i.y+b_)%n.y))
float pn(`);

const BAKE_PAPER = COMMON + NOISE + `
in vec2 v;out vec4 o;
float cell(vec2 p,int n){ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 c=ivec2((i.x+x+n)%n,(i.y+y+n)%n);
    vec2 r=vec2(x,y)+h22(c)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}
  return sqrt(b)-sqrt(a);}
float H(vec2 u){
  float h=0.;vec2 q=u*3.;
  h+=.55*min(cell(q,3),.5);h+=.30*min(cell(u*7.+7.,7),.5);h+=.13*min(cell(u*15.,15),.5);return h;}
void main(){float h=clamp(H(v)*.8+.1,0.,.9999)*255.;o=vec4(floor(h)/255.,fract(h),h21(ivec2(v*512.)),1.);}`;
const BAKE_NORMAL = COMMON + `
in vec2 v;out vec4 o;uniform sampler2D uArt;uniform float uK;
void main(){
  ivec2 n=textureSize(uArt,0),i=ivec2(v*vec2(n));
  #define R(a_,b_) (dot(texelFetch(uArt,(i+ivec2(a_,b_)+n)%n,0).rg,vec2(1.,1./255.))-.1)/.8
  vec2 g=vec2(R(1,0)-R(-1,0),R(0,1)-R(0,-1))*float(n.x)*.5*uK;
  vec2 q=-g/sqrt(1.+dot(g,g));
  o=vec4(q*.5+.5,R(0,0),texelFetch(uArt,i,0).b);
}`;

const WALL_FS = COMMON + LIGHT + `
in vec3 vP;out vec4 o;uniform float uDado;
void main(){
  vec3 P=vP;
  vec4 a=texture(uWallT,P.xy/8.),b=texture(uWallT,P.yx*.41+.3);
  vec2 n=(a.xy-.5)*2.+(b.xy-.5)*1.1;
  vec4 n1=texture(uNoiseT,P.xy*.031),n2=texture(uNoiseT,P.xy*.17+.37),n3=texture(uNoiseT,P.xy*.83);
  float hgt=a.z;
  vec3 lime=mix(vec3(.80,.775,.725),vec3(.70,.675,.63),n1.r*.7);
  lime*=.93+.14*hgt;
  /* old layers under the lime: blue wash, then grey cement */
  float p=n1.r*.62+n2.r*.30+n3.r*.08;
  float l1=smoothstep(.775,.782,p),l2=smoothstep(.825,.832,p);
  vec3 blue=mix(vec3(.13,.31,.48),vec3(.22,.42,.56),n2.r);
  vec3 cem=mix(vec3(.30,.27,.24),vec3(.42,.38,.33),n3.r);
  vec3 c=mix(mix(lime,blue,l1),cem,l2);
  float edge=smoothstep(.735,.775,p)*(1.-l1)+smoothstep(.81,.825,p)*(1.-l2)*l1;
  c*=1.+.10*edge;
  n+=vec2(dFdx(p),dFdy(p))*0.;
  /* painted band at the foot of the wall */
  float dy=P.y-(uBottom+uDado)+(n2.r-.5)*.10+(n3.r-.5)*.05;
  float da=smoothstep(.012,-.012,dy)*(1.-smoothstep(.70,.78,p+.12*smoothstep(-.5,-1.2,P.y-uBottom-uDado)));
  c=mix(c,mix(vec3(.035,.13,.27),vec3(.06,.20,.36),n2.r*.8+hgt*.2),da);
  /* hairline cracks, rain stains, splashes near the ground */
  float ck=1.-texture(uNoiseT,P.xy*.055+.11).g;ck*=smoothstep(.45,.75,texture(uNoiseT,P.xy*.02+.6).r);
  c*=1.-.62*ck*ck;
  float rain=texture(uNoiseT,vec2(P.x*.035,P.y*.02)).b*smoothstep(uTop-3.6,uTop,P.y);
  c*=1.-.34*rain*rain;
  c*=mix(vec3(1.),vec3(.52,.47,.42),smoothstep(uBottom+.75,uBottom,P.y+(n2.r-.5)*.8)*.75);
  vec3 N=normalize(vec3(n*(.9-.3*da),1.));
  o=tone(lit(P,N,c,18.,.02),1.);
}`;

const COPING_FS = COMMON + LIGHT + `
in vec3 vP;in vec2 vL;in vec2 v;out vec4 o;uniform vec4 uBox;uniform float uPart;
void main(){
  float k=vP.x/.30;float f=fract(k)-.5;float id=floor(k);
  vec3 g=mix(vec3(.012,.10,.062),vec3(.03,.19,.105),fract(sin(id*12.98)*43758.5));
  if(uPart>.5){ /* lip under the tiles */
    vec3 c=vec3(.52,.49,.44)*(.55+.45*texture(uNoiseT,vP.xy*.3).r);
    vec3 q=vP;q.y=uTop-3.;
    o=tone(lit(q,vec3(0,0,1),c,20.,.0)*(.62+.38*v.y),1.);return;
  }
  float y=v.y*uBox.w;float r=.138;
  float top=y-(uBox.w-.15);
  float a=1.;
  if(top>0.)a=smoothstep(.0,.007,r*r-(f*f*.09+top*top));
  if(a<.02)discard;
  float x=clamp(f*.30/r,-1.,1.);
  vec3 N=normalize(vec3(x*.9,.35+max(top,0.)*2.,sqrt(max(0.,1.-x*x*.8))));
  vec3 q=vP;q.y=uTop-3.;
  vec3 c=g*(.7+.5*texture(uNoiseT,vP.xy*.6).r);
  o=tone(lit(q,N,c,60.,.55),1.)*a;
}`;

const GROUND_VS = COMMON + `
layout(location=0) in vec2 a;uniform mat4 uVP;uniform vec4 uBox;uniform float uZ;out vec3 vP;out vec2 vL;
void main(){vL=a;vP=vec3(uBox.x+(a.x-.5)*uBox.z,uZ,a.y*uBox.w);gl_Position=uVP*vec4(vP,1.);}`;
const GROUND_FS = COMMON + LIGHT + `
in vec3 vP;out vec4 o;
void main(){
  vec2 p=vP.xz;vec2 g=p/.9;vec2 f=abs(fract(g)-.5);vec2 id=floor(g);
  float j=smoothstep(.485,.465,max(f.x,f.y));
  float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);
  vec3 c=mix(vec3(.23,.21,.19),vec3(.40,.37,.33),.35+.4*texture(uNoiseT,p*.21).r+.25*h);
  c*=mix(.42,1.,j);
  c*=.75+.4*texture(uWallT,p/3.).z;
  float ao=smoothstep(0.,.9,vP.z);
  vec3 q=vec3(vP.x,uBottom+1.5+vP.z,0.);
  float sh=shade(q);
  vec3 L=uSun*max(uSunDir.y,.0)*sh*1.25*smoothstep(-.15,.25,vP.z)+uAmb*(.35+.75*ao);
  for(int i=0;i<2;i++){vec3 d=uLamp[i]-vP;float d2=dot(d,d);L+=uLampC*max(d.y,0.)*inversesqrt(d2)/(1.+d2*.05)*1.1;}
  if(uTorch.w>.001){vec3 d=uTorch.xyz-vP;L+=vec3(1.,.93,.8)*uTorch.w/(1.+dot(d,d)*.16)*.6;}
  o=tone(c*L,1.);
}`;

/* Rolled paint, lane after lane */
const PATCH_FS = COMMON + LIGHT + `
in vec3 vP;in vec2 vL;out vec4 o;
uniform vec4 uBox;uniform vec3 uC;uniform float uProg,uWet,uSeed,uDir;
float h1(float x){return fract(sin(x*91.17+uSeed*7.3)*43758.5453);}
void main(){
  vec2 p=vL;p.x*=uDir;vec2 hf=uBox.zw*.5-vec2(.12,.42);
  float lw=.72;float n=ceil(hf.x*2./lw);lw=hf.x*2./n;
  float k=(p.x+hf.x)/lw;
  vec4 a=texture(uWallT,vP.xy/8.),z=texture(uNoiseT,vP.xy*.13+uSeed),s=texture(uNoiseT,vec2(vP.x*.33,vP.y*.045)+uSeed);
  float al=0.,tone1=0.,edge=0.;
  float ragX=(z.r-.5)*.16+(s.b-.5)*.10;
  for(int i=-1;i<2;i++){
    float id=floor(k)+float(i);if(id<0.||id>n-1.)continue;
    float up=mod(id,2.);
    float t=clamp((uProg*(n+3.)-id)/3.,0.,1.);t=t*t*(3.-2.*t);if(t<=0.)continue;
    float top=hf.y+(h1(id)-.5)*.42,bot=-hf.y-(h1(id+40.)-.5)*.42;
    float y0=bot,y1=top;if(t<1.){if(up>.5)y0=mix(top,bot,t);else y1=mix(bot,top,t);}
    float dx=min(k-id+.22,id+1.22-k)*lw+ragX*.30;
    float dy=min(p.y-y0,y1-p.y);
    float dry=smoothstep(.75,.0,dy)*.72+smoothstep(.10,.0,dx)*.42;
    float e=min(dx,dy)+(s.b-.5)*.075*smoothstep(.4,0.,dy)+(z.r-.5)*.10+(texture(uNoiseT,vP.xy*vec2(.34,.2)+uSeed).r-.5)*.13*smoothstep(.5,0.,dy);
    float c=smoothstep(-.012,.02,e)*smoothstep(-.10,.10,a.z+.30-dry*(.42+.5*s.b));
    if(c>al){tone1=h1(id+9.);edge=smoothstep(.09,.0,abs(min(k-id,id+1.-k)*lw-.03));}
    al=max(al,c);
  }
  if(al<.01)discard;
  vec2 nn=(a.xy-.5)*1.0+(texture(uWallT,vP.yx*.41+.3).xy-.5)*.5;
  float str=s.b;
  vec3 c=uC*(.90+.10*tone1+.10*(str-.5))+edge*uC*.16*tone1;
  vec3 N=normalize(vec3(nn+vec2((str-.5)*.10,0.),1.));
  float g=.03+uWet*.30;
  o=tone(lit(vP+vec3(0,0,.01),N,c,mix(16.,70.,uWet),g),1.)*al;
}`;

/* Brush lettering (3-tile atlas) and printed text painted on the wall */
const PAINT_FS = COMMON + LIGHT + `
in vec2 v;in vec3 vP;out vec4 o;
uniform sampler2D uArt;uniform int uMode;uniform vec3 uC;uniform float uProg,uWet,uDir,uRough,uGlow;uniform vec4 uBox;
void main(){
  vec2 t=vec2(v.x,1.-v.y);
  vec4 a=texture(uWallT,vP.xy/8.);
  vec2 nn=(a.xy-.5)*1.5;float al;vec3 c;float wet=uWet;
  float grit=smoothstep(.10,.34,a.z+(texture(uNoiseT,vP.xy*.9).r-.5)*.30);
  if(uMode==1){
    float cov=texture(uArt,vec2(t.x,t.y/3.)).r*smoothstep(.004,.018,min(t.y,1.-t.y));
    float br=texture(uArt,vec2(t.x,(1.+t.y)/3.)).r;
    float tm=textureLod(uArt,vec2(t.x,(2.+t.y)/3.),0.).r;
    float d=uProg*1.04-tm-(br-.5)*.02;
    al=cov*smoothstep(0.,.012,d);
    if(al<.01)discard;
    vec2 e=vec2(1.2/uBox.z*.02,1.2/uBox.w*.02);
    float bx=texture(uArt,vec2(t.x+e.x,(1.+t.y)/3.)).r-texture(uArt,vec2(t.x-e.x,(1.+t.y)/3.)).r;
    float by=texture(uArt,vec2(t.x,(1.+t.y+e.y)/3.)).r-texture(uArt,vec2(t.x,(1.+t.y-e.y)/3.)).r;
    float cx=texture(uArt,vec2(t.x+e.x*2.,t.y/3.)).r-texture(uArt,vec2(t.x-e.x*2.,t.y/3.)).r;
    float cy=texture(uArt,vec2(t.x,(t.y+e.y*2.)/3.)).r-texture(uArt,vec2(t.x,(t.y-e.y*2.)/3.)).r;
    nn=nn*.6+vec2(-bx,by)*1.5+vec2(-cx,cy)*.35;
    al*=mix(1.,smoothstep(.16,.42,br*.8+grit*.4),uRough);
    c=uC*(.80+.36*br);
    wet=max(wet,1.-smoothstep(0.,.35,d));
  }else{
    vec4 s=texture(uArt,t);al=s.a;
    if(al<.01)discard;
    c=pow(s.rgb/max(s.a,.001),vec3(2.2));
    float x=uDir>0.?t.x:1.-t.x;
    al*=smoothstep(0.,.08,uProg*1.25-x-(texture(uNoiseT,vP.xy*.21).b-.5)*.22);
    al*=mix(1.,.30+.70*grit,uRough);
  }
  vec3 N=normalize(vec3(nn,1.));
  vec3 q=lit(vP,N,c,mix(24.,60.,wet),uMode==1?.05+wet*.55:.02+wet*.16);
  q+=c*uGlow*step(.6,c.r)*step(.3,c.g)*step(c.b,.3);
  o=tone(q,1.)*al;
}`;

/* Paint left by the visitor */
const RIBBON_VS = COMMON + `
layout(location=0) in vec2 p;layout(location=1) in vec4 d;layout(location=2) in vec3 c;
uniform mat4 uVP;out vec3 vP;out vec4 vD;out vec3 vC;
void main(){vP=vec3(p,.19);vD=d;vC=c;gl_Position=uVP*vec4(vP,1.);}`;
const RIBBON_FS = COMMON + LIGHT + `
in vec3 vP;in vec4 vD;in vec3 vC;out vec4 o;
void main(){
  float s=vD.x,l=vD.y,load=vD.z,sd=vD.w; /* across, along, paint left, seed */
  float br=texture(uNoiseT,vec2(s*.062+sd,l*.016+sd*.7)).b*.62+texture(uNoiseT,vec2(s*.15+sd*2.,l*.02)).b*.38;
  float br2=texture(uNoiseT,vec2(s*.24+sd,l*.03)).b;
  float h=texture(uWallT,vP.xy/8.).z;
  float dry=1.-load;
  float e=1.-abs(s)+(br-.5)*.45;
  float al=smoothstep(.0,.16,e)*smoothstep(dry*1.05-.12,dry*1.05+.10,br*.75+h*.55+load*.25);
  al*=smoothstep(-.02,.10,l+(br2-.5)*.4);
  if(al<.02)discard;
  float dx=dFdx(br*.6+br2*.4),dy=dFdy(br*.6+br2*.4);
  vec3 N=normalize(vec3(-vec2(dx,dy)*2.6+(texture(uWallT,vP.xy/8.).xy-.5)*.8,1.));
  o=tone(lit(vP,N,vC*(.74+.42*br)*(1.-.18*smoothstep(.72,1.,abs(s))),46.,.20),1.)*al;
}`;

/* Paper: rolls, peels, tears. The same mesh is drawn again, flattened, for its shadow. */
const PAPER_VS = COMMON + `
layout(location=0) in vec2 a;
uniform mat4 uVP,uM;uniform vec2 uSize;uniform vec4 uRoll,uRollB;uniform float uFold,uFoldB,uCoil,uTime,uSeed,uWave,uCast,uBase;
uniform vec3 uCastL;
out vec2 vS;out vec3 vN;out vec3 vP;out float vLift;
void bend(inout vec3 p,inout vec3 n,vec4 r,float fold){
  float s=dot(p.xy,r.xy)-r.z;if(s<=0.||r.w<=0.)return;
  float R=r.w,th,al,z,rr=R;
  if(fold>.5){th=min(s/R,3.1416);al=R*sin(th);z=R*(1.-cos(th));if(s>R*3.1416){al=-(s-R*3.1416);z=2.*R;}}
  else{float k=uCoil;rr=sqrt(max(R*R-2.*k*s,.0004));th=(R-rr)/k;al=rr*sin(th);z=R-rr*cos(th);}
  p.xy+=r.xy*(al-s);
  float c=cos(th),q=sin(th);
  vec3 nn=vec3(-r.xy*q,c);
  p.z=p.z*c+z;n=normalize(nn+vec3(n.xy*c,0.));
}
void main(){
  vec2 s=(a-.5)*uSize;vS=s;
  vec3 p=vec3(s,0.),n=vec3(0,0,1);
  if(uWave>0.){
    float w=uWave*(sin(s.x*1.7+uSeed*9.+uTime*1.1)*.5+sin(s.y*2.3+uSeed*5.-uTime*.9+s.x*.8)*.5);
    p.z+=w;
    n=normalize(vec3(-uWave*(cos(s.x*1.7+uSeed*9.+uTime*1.1)*.85+cos(s.y*2.3+uSeed*5.-uTime*.9+s.x*.8)*.4),-uWave*cos(s.y*2.3+uSeed*5.-uTime*.9+s.x*.8)*1.15,1.));
  }
  bend(p,n,uRoll,uFold);
  bend(p,n,uRollB,uFoldB);
  vLift=p.z;
  vec4 w=uM*vec4(p,1.);
  vN=normalize(mat3(uM)*n);
  if(uCast>.5&&uCast<1.5){float h=max(w.z-uBase,0.);w.xy-=uCastL.xy/max(uCastL.z,.3)*h;w.z=uBase+.001;vLift=h;}
  vP=w.xyz;
  gl_Position=uVP*vec4(w.xyz,1.);
}`;

const TEAR = `
uniform vec4 uTear;uniform float uSide;uniform int uMask;uniform vec4 uRoll;uniform vec2 uSize;
float tearX(float y){
  float k=y/uSize.y+.5;float m=min(uSize.x,uSize.y);
  return mix(uTear.y,uTear.x,k)
    +(textureLod(uNoiseT,vec2(k*.35+uTear.z,uTear.z*3.1),0.).r-.5)*.16*m
    +(textureLod(uNoiseT,vec2(k*1.7+uTear.z,.37),0.).r-.5)*.045*m
    +(textureLod(uNoiseT,vec2(k*9.,uTear.z+.7),0.).r-.5)*.012*m;
}
`;

const PAPER_FS = COMMON + LIGHT + TEAR + `
in vec2 vS;in vec3 vN,vP;in float vLift;out vec4 o;
uniform sampler2D uArt;uniform float uSeed,uRag,uOn,uCrumple,uGloss,uSpec,uAlphaArt,uReady,uCast,uCastA,uDimP,uBorder,uFade,uBlur;uniform vec2 uHalf;
vec2 er(vec2 x){vec2 s=sign(x),a=abs(x);x=1.+(.278393+(.230389+.078108*(a*a))*a)*a;x*=x;return s-s/(x*x);}
void main(){
  if(uCast>1.5){
    vec2 a=er((vS+uHalf)/(uBlur*1.414)),b=er((vS-uHalf)/(uBlur*1.414));
    float k=.25*(a.x-b.x)*(a.y-b.y)*uCastA;o=vec4(vec3(.006,.008,.02)*k,k);return;
  }
  vec2 uv=vS/uSize+.5;
  float al=1.;
  vec2 e2=uSize*.5-abs(vS);float ed=min(e2.x,e2.y);
  if(uRag>0.){
    float r=(texture(uNoiseT,vS*.31+uSeed).r-.45)*.060+(texture(uNoiseT,vS*1.7+uSeed).r-.5)*.035;
    float g=ed-uRag*(.02+max(r,0.));al=smoothstep(0.,max(fwidth(ed),.0015)*1.2,g);
  }
  float torn=0.,fib=0.;
  if(uMask>0){
    float d=(vS.x-tearX(vS.y))*uSide,s=dot(vS,uRoll.xy)-uRoll.z;
    float w=max(fwidth(vS.x),.0015);
    fib=texture(uNoiseT,vS*vec2(2.6,1.9)+uSeed).r*.7+texture(uNoiseT,vS*9.).r*.3;
    float m=min(uSize.x,uSize.y);
    if(uMask==1){if(s>0.){al*=smoothstep(w,-w,d);torn=smoothstep(-.050*m*fib-.004,-.050*m*fib+.004,d);}}
    else{if(s<0.)discard;al*=smoothstep(-w,w,d-.006*m*fib);torn=smoothstep(.026*m*fib+.004,.026*m*fib-.004,d);}
  }
  vec3 V=normalize(uEye-vP);
  vec3 N=normalize(vN);
  bool front=dot(N,V)>0.;
  vec4 t=texture(uArt,vec2(uv.x,1.-uv.y));
  if(uAlphaArt>.5){al*=t.a;t.rgb/=max(t.a,.001);}
  if(al<.02)discard;
  if(uCast>.5){float k=uCastA*smoothstep(0.,.05,vLift)*exp(-vLift*.28);o=vec4(vec3(.005,.008,.02)*k,k)*al;return;}
  vec4 pn=texture(uPaperT,vS*.27+uSeed);
  vec2 cr=(pn.xy-.5)*2.*uCrumple;
  float dk=mix(.42,1.,smoothstep(.0,.35,dot(t.rgb,vec3(.3,.5,.2))));cr*=dk;
  if(uOn>0.){vec4 w=texture(uWallT,vP.xy/8.);cr+=(w.xy-.5)*.85*uOn*dk;}
  vec3 pap=vec3(.80,.785,.75);
  vec3 c;
  if(front){
    c=mix(pap,uAlphaArt>.5?pow(t.rgb,vec3(2.2)):t.rgb,uReady);
    if(uBorder>0.)c=mix(pap,c,smoothstep(uBorder-.004,uBorder+.004,ed));
    c=mix(c,vec3(.86,.85,.825)*(.86+.22*fib),torn);
    if(uOn>0.)c*=1.-.10*uOn*(1.-smoothstep(0.,.35,ed))*texture(uNoiseT,vS*.5+uSeed).r;
  }else{
    N=-N;cr=-cr;
    c=mix(pap,t.rgb,.10)*(.90+.10*pn.a);
    if(uAlphaArt>.5)c=vec3(.78,.77,.73);
  }
  N=normalize(N+vec3(cr,0.));
  vec3 q=vP;
  o=tone(lit(q,N,c,uGloss,uSpec)*uDimP,1.)*al*uFade;
}`;

/* Soft contact shadow of a flat sheet */
const SHADOW_FS = COMMON + `
in vec2 vL;out vec4 o;uniform vec2 uHalf;uniform float uBlur,uA;
vec2 er(vec2 x){vec2 s=sign(x),a=abs(x);x=1.+(.278393+(.230389+.078108*(a*a))*a)*a;x*=x;return s-s/(x*x);}
void main(){
  vec2 a=er((vL+uHalf)/(uBlur*1.414)),b=er((vL-uHalf)/(uBlur*1.414));
  float k=.25*(a.x-b.x)*(a.y-b.y)*uA;o=vec4(vec3(.01,.012,.03)*k,k);
}`;

const DIM_FS = COMMON + `
in vec2 v;out vec4 o;uniform float uA;uniform vec3 uC;
void main(){float g=length((v-.5)*vec2(1.1,1.2));float k=uA*(.90+.10*smoothstep(.2,.8,g));o=vec4(uC*k,k);}`;

/* Things that stand in front of the wall, drawn on a canvas (lamps) */
const PROP_FS = COMMON + LIGHT + `
in vec2 v;in vec3 vP;out vec4 o;uniform sampler2D uArt;uniform float uGlow;
void main(){
  vec4 t=texture(uArt,vec2(v.x,1.-v.y));if(t.a<.01)discard;
  vec3 c=pow(t.rgb/t.a,vec3(2.2));
  float bulb=smoothstep(.75,.95,c.r)*step(c.b,c.r);
  vec3 q=vP;q.z=0.;
  vec3 l=lit(q,vec3(0,0,1),c,20.,0.)*.9+c*.02;
  l=mix(l,vec3(1.6,1.15,.62)*uGlow+c*.4*(uSun+uAmb),bulb);
  o=tone(l,1.)*t.a;
}`;
const GLOW_FS = COMMON + `
in vec2 v;out vec4 o;uniform vec3 uC;uniform float uA;
void main(){float d=length(v-.5)*2.;float k=pow(max(1.-d,0.),2.6)*uA;o=vec4(uC*k,0.);}`;

const PROGRAMS = {
  sky: [FULL_VS, SKY_FS], palms: [FLAT_VS, PALMS_FS], wall: [FLAT_VS, WALL_FS], coping: [FLAT_VS, COPING_FS],
  ground: [GROUND_VS, GROUND_FS], patch: [FLAT_VS, PATCH_FS], paint: [FLAT_VS, PAINT_FS], ribbon: [RIBBON_VS, RIBBON_FS],
  paper: [PAPER_VS, PAPER_FS], shadow: [FLAT_VS, SHADOW_FS], dim: [FULL_VS, DIM_FS], prop: [FLAT_VS, PROP_FS], glow: [FLAT_VS, GLOW_FS],
  bakeWall: [FULL_VS, BAKE_WALL], bakeNoise: [FULL_VS, BAKE_NOISE], bakePaper: [FULL_VS, BAKE_PAPER], bakeNormal: [FULL_VS, BAKE_NORMAL]
};

export function createGL(canvas) {
  const gl = canvas.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'});
  if (!gl) return null;
  /* no graphics card behind it: the plain page serves better than a slideshow */
  const info = gl.getExtension('WEBGL_debug_renderer_info'), card = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(card) && !/[?&](debug|wall)\b/.test(location.search)) return null;
  const progs = {};
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const maxAniso = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
  const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);

  function compile(type, src, name) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return [s, name];
  }
  /* compile everything first, read results after: lets the driver work in parallel */
  const pending = [];
  for (const [name, [vs, fs]] of Object.entries(PROGRAMS)) {
    const p = gl.createProgram(), a = compile(gl.VERTEX_SHADER, vs, name)[0], b = compile(gl.FRAGMENT_SHADER, fs, name)[0];
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    pending.push([name, p, a, b]);
  }
  for (const [name, p, a, b] of pending) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return null;
      throw new Error(name + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p));
    }
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    let unit = 0;
    for (let i = 0; i < n; i++) {
      const f = gl.getActiveUniform(p, i), key = f.name.replace('[0]', '');
      u[key] = {loc: gl.getUniformLocation(p, f.name), type: f.type, unit: f.type === gl.SAMPLER_2D ? unit++ : -1};
    }
    progs[name] = {p, u};
  }

  let cur = null;
  function use(name) { cur = progs[name]; gl.useProgram(cur.p); return cur; }
  function set(k, v) {
    const f = cur.u[k];
    if (!f) return;
    switch (f.type) {
      case gl.FLOAT: gl.uniform1f(f.loc, v); break;
      case gl.FLOAT_VEC2: gl.uniform2fv(f.loc, v); break;
      case gl.FLOAT_VEC3: gl.uniform3fv(f.loc, v); break;
      case gl.FLOAT_VEC4: gl.uniform4fv(f.loc, v); break;
      case gl.INT: gl.uniform1i(f.loc, v); break;
      case gl.FLOAT_MAT4: gl.uniformMatrix4fv(f.loc, false, v); break;
      case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + f.unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(f.loc, f.unit); break;
    }
  }
  const sets = o => { for (const k in o) set(k, o[k]); };

  function grid(n) {
    const v = new Float32Array((n + 1) * (n + 1) * 2), ix = new Uint16Array(n * n * 6);
    let k = 0;
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { v[k++] = x / n; v[k++] = y / n; }
    k = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = y * (n + 1) + x, b = a + 1, c = a + n + 1, d = c + 1;
      ix[k++] = a; ix[k++] = b; ix[k++] = c; ix[k++] = b; ix[k++] = d; ix[k++] = c;
    }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return {vao, n: ix.length};
  }
  function draw(m) { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }

  function params(mip, wrap) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (mip && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
  }
  function texture(src, {srgb = true, mip = true, repeat = false, premul = false, old = null} = {}) {
    const t = old || gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    params(mip, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  }
  function solid(r, g, b) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255]));
    params(false, gl.CLAMP_TO_EDGE); return t;
  }
  const quad = grid(1);
  function target(size, levels) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return t;
  }
  function pass(name, t, size, uniforms) {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, size, size); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    use(name); if (uniforms) sets(uniforms); draw(quad);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f);
  }
  function bake(name, size, relief) {
    const t = target(size, Math.log2(size) + 1);
    if (relief) { const h = target(size, 1); pass(name, h, size); pass('bakeNormal', t, size, {uArt: h, uK: relief}); gl.deleteTexture(h); }
    else pass(name, t, size);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); params(true, gl.REPEAT);
    return t;
  }
  return {gl, use, set, sets, grid, draw, texture, solid, bake, quad, maxSize};
}

/* ---- matrices (column-major) ---- */
export const mat = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2), d = 1 / (n - f);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * d, -1, 0, 0, 2 * f * n * d, 0]);
  },
  look(e, c) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx; l = Math.hypot(xx, xz); xx /= l; xz /= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    return new Float32Array([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0,
      -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
  },
  inv(m) {
    const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m;
    const A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g,
      G = i * o - j * n, H = i * p - k * n, I = i * q - l * n, J = j * p - k * o, K = j * q - l * o, L = k * q - l * p;
    const t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
    return new Float32Array([(f * L - g * K + h * J) * t, (c * K - b * L - d * J) * t, (o * F - p * E + q * D) * t, (k * E - j * F - l * D) * t,
      (g * I - e * L - h * H) * t, (a * L - c * I + d * H) * t, (p * C - n * F - q * B) * t, (i * F - k * C + l * B) * t,
      (e * K - f * I + h * G) * t, (b * I - a * K - d * G) * t, (n * E - o * C + q * A) * t, (j * C - i * E - l * A) * t,
      (f * H - e * J - g * G) * t, (a * J - b * H + c * G) * t, (o * B - n * D - p * A) * t, (i * D - j * B + k * A) * t]);
  },
  /* translate * rotZ * rotY * rotX * scale */
  model(x, y, z, rz = 0, ry = 0, rx = 0, s = 1) {
    const a = Math.cos(rz), b = Math.sin(rz), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rx), f = Math.sin(rx);
    return new Float32Array([a * c * s, b * c * s, -d * s, 0, (a * d * f - b * e) * s, (b * d * f + a * e) * s, c * f * s, 0,
      (a * d * e + b * f) * s, (b * d * e - a * f) * s, c * e * s, 0, x, y, z, 1]);
  },
  xyz(m, x, y, z) {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
  }
};
