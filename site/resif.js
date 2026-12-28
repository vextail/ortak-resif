import { indir } from './paket.js';
import { TURLER } from './turler.js';
import * as T from 'three';
import { EffectComposer } from './lib/pp/EffectComposer.js';
import { UnrealBloomPass } from './lib/pp/UnrealBloomPass.js';
import { ShaderPass } from './lib/pp/ShaderPass.js';
import * as D from './denge.js';
import { arayuzKur } from './arayuz.js';
import { baglan } from './ortak.js';
import { adi } from './oda.js';

const Q = new URLSearchParams(location.search);
const MOBIL = Q.has('k') ? Q.get('k') === '0' : matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const W = 7.5, H = 5.5, DP = 2.75, SU = 5.15;
const cv = document.getElementById('c');
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', stencil: true });
R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = true; R.info.autoReset = false;
const sahne = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, .5, 80);

/* ---------- ortak golgelendirici parcalari ---------- */
const U = { uT: { value: 0 }, uDur: { value: new T.Vector4(0, 0, 0, 0) }, uDu2: { value: new T.Vector4(0, 0, 0, 0) }, uKum: { value: null }, uKos: { value: null }, uBn: { value: 6 }, uB: { value: Array.from({ length: 12 }, () => new T.Vector4(0, -9, 0, 1)) }, uYan: { value: null }, uGur: { value: (() => { const a = new Uint8Array(32768); let s = 5; for (let i = 0; i < 32768; i++) a[i] = (s = s * 16807 % 2147483647) >> 7 & 255; const t = new T.Data3DTexture(a, 32, 32, 32); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })() }, uYanM: { value: new T.Matrix4() } };
const GURULTU = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
uniform highp sampler3D uGur;float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(uGur,(i+f+.5)/32.).r;}
float fbm(vec3 p){return gn(p)*.5+gn(p*2.03)*.27+gn(p*4.1)*.15+gn(p*8.3)*.08;}`;
const ORTAK = `precision highp float; uniform float uT; uniform sampler2D uKos; uniform vec4 uB[12]; uniform int uBn; uniform vec4 uDur;
const float W=${W.toFixed(2)},DP=${DP.toFixed(2)},SU=${SU.toFixed(2)};
const vec3 LED=vec3(.37,.52,1.0);
${GURULTU}
vec3 suRenk(float y){return mix(vec3(.0025,.010,.045),vec3(.010,.050,.19),smoothstep(-.5,5.2,y));}
float kostik(vec3 P){vec2 q=P.xz*.17+vec2(P.y*.03,0.);return texture2D(uKos,q).r*texture2D(uKos,q*.61+.37).r;}
float golge(vec3 P){float g=1.;for(int i=0;i<12;i++){if(i>=uBn)break;vec3 d=P-uB[i].xyz;float h=max(0.,-d.y);float r=uB[i].w*(.34+h*.13);g*=1.-step(0.05,-d.y)*.62/(1.+h*.35)*exp(-dot(d.xz,d.xz)/(r*r));}return g;}
vec3 isik(vec3 P,float L,float yuz){float k=kostik(P);return LED*L*mix(1.,k*2.6+.25,.62*yuz)*golge(P);}
vec3 sis(vec3 c,vec3 P,vec3 C){vec3 V=P-C;float d=length(V)*clamp((DP-P.z)/max(.001,C.z-P.z),0.,1.);vec3 T3=exp(-d*(vec3(.105,.045,.026)+uDur.x*vec3(.20,.17,.34)));float s=1.-exp(-d*(.075+uDur.x*.42));c=c*T3+mix(suRenk(P.y),vec3(.014,.050,.052)*(.35+.65*P.y/SU),uDur.x*.85)*s;return any(isnan(c))?vec3(0.):clamp(c,0.,24.);}
vec3 solgun(vec3 c,float n){float g=dot(c,vec3(.33));return mix(c,vec3(.80,.77,.74)*(.16+g*.95),smoothstep(0.,1.,uDur.y*1.35-.35*n)*.9);}
vec3 yosunlu(vec3 c,vec3 P,float l){float k=smoothstep(.75-.55*uDur.z,.95-.45*uDur.z,fbm(P*1.7+41.)+gn(P*19.)*.16);return mix(c,vec3(.075,.13,.035)*(.5+l*1.3),k*min(1.,uDur.z*1.5)*.85);}
float parla(vec3 N,vec3 V,float pw){vec3 a=normalize(vec3(-.35,1.,.25)),H=normalize(a+V);return pow(max(0.,dot(N,H)),pw);}
vec3 kabart(vec3 P,vec3 N,vec3 t,vec2 uv){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(uv),uy=dFdy(uv);vec3 a=cross(dy,N),b=cross(N,dx);vec3 S=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float m=inversesqrt(max(max(dot(S,S),dot(B,B)),1e-20));return normalize(S*t.x*m+B*t.y*m+N*t.z);}
`;
const VS = `varying vec3 vP,vN,vW;varying vec2 vU;varying vec4 vA,vB;varying float vL,vTip;attribute vec4 lt;attribute vec4 ca,cb;attribute vec2 uvk;
void main(){vP=position*uOl+uLo;vN=normal;vU=uvk;vA=ca;vB=cb;vL=lt.x*lt.x;vTip=lt.y;vec4 w=modelMatrix*vec4(vP,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const VSB = 'uniform vec3 uLo,uOl;' + VS;
const FV = 'varying vec3 vP,vN,vW;varying vec2 vU;varying vec4 vA,vB;varying float vL,vTip;';
// aynali kopyada goz, aynanin arkasina tasinir; boylece isik dogru kalir
const GOZ = 'uniform float uAy;vec3 goz(){return vec3(uAy==0.?cameraPosition.x:2.*uAy-cameraPosition.x,cameraPosition.yz);}';

const yuk = new T.TextureLoader();
const doku = (u, srgb) => { const t = yuk.load(u); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
const cevrik = (u, s) => { const t = doku(u, s); return t; };

/* ---------- kostik: her karede cizilen, dosenebilir isik agi ---------- */
const kosRT = new T.WebGLRenderTarget(MOBIL ? 256 : 512, MOBIL ? 256 : 512, { type: T.HalfFloatType, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: false });
U.uKos.value = kosRT.texture;
const kosS = new T.Scene(), kosK = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
kosS.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { uT: U.uT }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform float uT;
void main(){float t=uT*.42+23.;vec2 p=mod(v*6.28318*2.,6.28318)-250.,i=p;float c=1.;for(int n=0;n<5;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.0052),p.y/(cos(i.y+q)/.0052)));}c/=5.;c=1.17-pow(c,1.4);c=pow(abs(c),8.);gl_FragColor=vec4(vec3(min(c,3.)*1.35+.12),1.);}` })));

/* ---------- malzemeler ---------- */
const mat = (fs, u = {}, vs = VSB, ek = {}) => new T.ShaderMaterial({ uniforms: { ...U, uAy: { value: 0 }, ...u }, vertexShader: vs, fragmentShader: ORTAK + GOZ + fs, ...ek });
const taneD = doku('modeller/coral_gravel_Diffuse.jpg', 1), taneN = doku('modeller/coral_gravel_nor_gl.jpg'), kumD = doku('modeller/coast_sand_01_Diffuse.jpg', 1), kumN = doku('modeller/coast_sand_01_nor_gl.jpg');
const UC = `uniform sampler2D uD,uN;vec3 ucD(vec3 p,vec3 b){return texture2D(uD,p.zy).rgb*b.x+texture2D(uD,p.xz).rgb*b.y+texture2D(uD,p.xy).rgb*b.z;}
vec3 ucN(vec3 p,vec3 N,vec3 b,float g){vec3 x=texture2D(uN,p.zy).xyz*2.-1.,y=texture2D(uN,p.xz).xyz*2.-1.,z=texture2D(uN,p.xy).xyz*2.-1.;return normalize(N+g*(vec3(0.,x.y,x.x)*b.x+vec3(y.x,0.,y.y)*b.y+vec3(z.xy,0.)*b.z));}`;
const kayaM = mat(FV + UC + `void main(){vec3 N=normalize(vN),V=normalize(goz()-vP),b=pow(abs(N),vec3(4.));b/=b.x+b.y+b.z;
 vec3 M=ucN(vP*.62,N,b,.8);M=ucN(vP*2.1,M,b,1.);M=ucN(vP*4.7,M,b,.7);vec3 d=ucD(vP*.62,b);float l=dot(d,vec3(.33));
 float n=fbm(vP*1.5+3.),n2=fbm(vP*3.7+11.),n3=gn(vP*13.);
 float l2=dot(ucD(vP*2.1,b),vec3(.33));float l3=dot(ucD(vP*4.7,b),vec3(.33));l=l*.4+l2*.55+l3*.45;l=clamp(mix(.34,l,1.9),.02,1.2);vec3 c=vec3(.46,.42,.40)*(l*1.9+.05);
 c=mix(c,vec3(.40,.22,.33)*(l*1.8+.08),smoothstep(.50,.60,n+n3*.14)*.62);
 c=mix(c,vec3(.56,.30,.36)*(l*1.8+.1),smoothstep(.57,.63,n2+n3*.12)*.5);
 c=mix(c,vec3(.10,.26,.14)*(l*2.),smoothstep(.55,.66,fbm(vP*2.2+31.))*.6);
 c=yosunlu(c,vP,l);float sh=mix(.35,1.35,smoothstep(.1,1.,dot(M,normalize(N+vec3(0.,1.1,.35)))));
 vec3 L=isik(vP,vL,smoothstep(-.1,.7,N.y))*sh;vec3 o=c*L*1.25+LED*L*parla(M,V,34.)*.16;
 gl_FragColor=vec4(sis(o,vP,goz()),1.);}`, { uD: { value: taneD }, uN: { value: taneN } });
const kumM = mat(FV + `uniform sampler2D uD,uN,uKum;void main(){vec3 N=normalize(vN),V=normalize(goz()-vP);vec2 u=vP.xz*.36;
 vec3 t=texture2D(uN,u).xyz*2.-1.,t2=texture2D(uN,u*3.3).xyz*2.-1.;vec3 M=normalize(N+vec3(t.x,0.,-t.y)*.7+vec3(t2.x,0.,-t2.y)*.6);
 float l=dot(texture2D(uD,u*3.3).rgb,vec3(.33))*1.1+dot(texture2D(uD,u).rgb,vec3(.33))*.7;
 float yk=1.-smoothstep(.012,.06,length(fwidth(vP)));float g=mix(.55,gn(vP*52.)*.55+gn(vP*97.+5.)*.45,yk);g=clamp((g-.5)*2.1+.55,0.,1.);vec3 c=vec3(1.,.98,.96)*(.72+l*.75);c*=mix(.55,1.2,g)*(.80+.4*gn(vP*15.));c=mix(c,vec3(.62,.40,.50),smoothstep(.72,.8,gn(vP*33.+40.))*.5*yk);c*=1.-.35*smoothstep(.5,.7,fbm(vP*1.1+5.));
 c=mix(c,yosunlu(c,vP*.8+9.,g),.5);{vec2 q=vec2((vP.x+W)/(2.*W),(vP.z+.3)/(DP+.3));q+=(vec2(gn(vP*4.),gn(vP*4.+9.))-.5)*vec2(.035,.16);float v=texture2D(uKum,q).r*smoothstep(-.12,.05,q.y),n=clamp((fbm(vP*2.7+3.)*.6+gn(vP*16.)*.4-.5)*2.+.5,0.,1.);float k=smoothstep(.95-v*.85,1.25-v*.75,n)*.85+v*.18;vec3 t=mix(vec3(.17,.115,.055),vec3(.10,.11,.04),gn(vP*2.+50.))*(.55+g*.7);c=mix(c,t,min(k,.88));}float sh=mix(.5,1.2,clamp(dot(M,normalize(vec3(-.35,1.,.35))),0.,1.));vec3 L=isik(vP,vL,1.)*sh;
 float pir=smoothstep(.93,.99,gn(vP*61.+V*9.))*1.6*yk;
 gl_FragColor=vec4(sis(c*L*1.05+LED*L*pir,vP,goz()),1.);}`, { uD: { value: kumD }, uN: { value: kumN } });
// Mercan: mavi isikta kendi rengini yayan (floresan) doku. uTur: 0 dal, 1 beyin, 2 tabaka
const mercanM = (ad, tur) => mat(FV + `uniform sampler2D uD,uN;uniform float uTur;void main(){vec3 N=normalize(vN),V=normalize(goz()-vP);vec3 t=texture2D(uN,vU).xyz*2.-1.;t.xy*=1.5;vec3 M=kabart(vP,N,normalize(t),vU);
 float l=dot(texture2D(uD,vU).rgb,vec3(.33));float ay=clamp(l*2.1,0.,1.35);
 float f=uTur==1.?1.-smoothstep(.10,.34,l+gn(vP*5.)*.08):uTur==2.?smoothstep(.45,.9,fbm(vP*4.)*1.3+l*.35):smoothstep(.55,1.05,vTip+l*.35+gn(vP*9.)*.12-.1);
 vec3 c=mix(vA.rgb*vA.rgb,vB.rgb*vB.rgb,clamp(f,0.,1.));if(uTur==1.){float sag=vTip;c=mix(vec3(.10,.075,.085)*(.6+gn(vP*17.)),c,sag);}
 vec3 dk=texture2D(uD,vU).rgb;dk/=max(.02,dot(dk,vec3(.33)));float gr=dot(c,vec3(.33));float yer=fbm(vP*1.9+17.);
 c=mix(c,mix(vec3(gr),vec3(.34,.22,.15)*(gr*1.6+.12),.65),mix(.22,.62,smoothstep(.35,.62,yer))*(1.-.7*clamp(f,0.,1.)));c*=mix(vec3(1.),dk,.5);
 c=solgun(c,gn(vP*1.3));float dal=gn(vP*2.3)*.35+.8;
 vec3 L=isik(vP,vL,smoothstep(-.2,.6,N.y));float g=dot(L,vec3(.33));
 float sh=mix(.28,1.3,smoothstep(-.15,1.,dot(M,normalize(N*.7+vec3(0.,1.,.45)))));
 float kn=pow(max(0.,1.-max(0.,dot(M,V))),3.);
 vec3 o=c*(ay*.9+.12)*dal*sh*(g*1.55+L*.45)+c*kn*g*.5+LED*g*parla(M,V,50.)*.22;
 gl_FragColor=vec4(sis(o,vP,goz()),1.);}`, { uD: { value: cevrik(`modeller/${ad}_d.jpg`, 1) }, uN: { value: cevrik(`modeller/${ad}_n.jpg`) }, uTur: { value: tur } });
const yumusakM = mat(FV + `void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(goz()-vP);float n=fbm(vec3(vP.x,vP.y*.5,vP.z)*7.),n2=gn(vP*38.);vec3 M=normalize(N+(vec3(gn(vP*30.),gn(vP*30.+9.),gn(vP*30.+19.))-.5)*.5);
 vec3 c=mix(vA.rgb,vB.rgb,vTip*.45);c*=c;c*=.6+n*.6+n2*.2;c=solgun(c,.6);vec3 L=isik(vP,vL*.85+.05,smoothstep(0.,.7,N.y));float sar=.55+.45*dot(M,normalize(vec3(-.2,.8,.7)));
 vec3 o=c*L*(sar*1.5+.2)+c*pow(max(0.,1.-max(0.,dot(M,V))),2.5)*L*1.1+LED*L*parla(M,V,28.)*.12;gl_FragColor=vec4(sis(o,vP,goz()),1.);}`, {}, VSB, { side: T.DoubleSide });

/* ---------- salinan canlilar: dokunac, polip, zoa ---------- */
const AKIM = `vec3 akim(vec3 p,float f){float t=uT;return vec3(sin(t*.85+p.x*.55+p.z*.4+f*1.7)*.6+sin(t*1.7+p.y*1.3+f*5.)*.25+.25,0.,cos(t*.7+p.x*.8+f*2.3)*.5+sin(t*1.33+f*6.28)*.2);}
mat3 dik(vec3 n){vec3 a=abs(n.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.),x=normalize(cross(a,n)),z=cross(x,n);return mat3(x,n,z);}`;
const VSI = tur => `uniform float uT;uniform vec4 uDur,uDu2;varying vec3 vP,vN,vW;varying vec3 vA,vB;varying float vL,vH,vF;varying vec3 vO;uniform vec4 uB[12];attribute vec3 ip,in3,ra,rb;attribute vec4 is;${AKIM}
void main(){vec3 p=position,n=normal;float h=${tur === 'zoa' ? 'length(p.xz)' : 'p.y'};vH=h;vO=p;vF=is.z;vA=ra;vB=rb;vL=is.w;mat3 M=dik(normalize(in3));float s=is.x*(1.-uDu2.x*(.18+.4*fract(is.z*3.9)))*(1.-uDur.y*(.30+.35*fract(is.z*5.7)));float a=is.z*6.283;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));p.xz=r*p.xz;n.xz=r*n.xz;
 ${tur === 'tent' ? 'float kiv=(fract(is.z*7.3)-.35)*1.1;p.x+=kiv*h*h*.75;p.z+=sin(h*3.6+is.z*31.)*.055*h;p.y-=kiv*kiv*h*h*.3;' : ''}
 vec3 w=ip+M*(p*s);vec3 f=akim(ip,is.z)*${tur === 'tent' ? '.42*h*h' : tur === 'polip' ? '.32*h*h' : tur === 'sap' ? '.38*h*h' : '.05*smoothstep(.5,1.,h)'}*s;w+=f;w.y-=dot(f,f)/max(s,.01)*.5;${tur === 'tent' ? 'for(int i=0;i<2;i++){vec3 q=ip+M*vec3(kiv*h*h*.75,h,0.)*s+f-uB[i].xyz;q.y*=.75;float l=length(q),e=max(0.,uB[i].w*.34-l);w+=q/max(l,.08)*e*smoothstep(.1,.6,h)*.8;}' : ''}vP=w;vN=normalize(M*n);vec4 g=modelMatrix*vec4(w,1.);vW=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}`;
const FVI = 'varying vec3 vP,vN,vW,vO;varying vec3 vA,vB;varying float vL,vH,vF;';
const ornekM = tur => mat(FVI + `void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(goz()-vP);vec3 a=vA*vA,b=vB*vB,c;float ek=0.;
 ${tur === 'tent' ? 'float u=smoothstep(.80,.90,vH);c=mix(a*(.30+vH*1.5),b*1.35,u);c=mix(c,b*.5,smoothstep(.45,.85,vH)*(1.-u)*.35);c*=.8+.4*fract(vF*13.7);ek=u*.18;'
  : tur === 'polip' ? 'c=mix(a*.45,b,smoothstep(.25,1.,vH));c*=.55+.75*fract(vF*17.3);c*=mix(.35,1.,smoothstep(.3,.95,vH));c+=b*.35*(1.-smoothstep(.0,.16,length(vO.xz)))*step(.55,vH);ek=.05;'
  : tur === 'sap' ? 'c=mix(a*.62,mix(a,b,.42)*.62,smoothstep(.35,.95,vH));c*=.6+.55*fract(vF*17.3);c*=mix(.8,1.,smoothstep(.1,.8,vH))*(.72+.5*fbm(vP*2.6+3.));c=mix(c,b*.45,(1.-smoothstep(.02,.09,length(vO.xz)))*step(.88,vH));'
  : 'float r=vH,an=atan(vO.z,vO.x);c=mix(b*1.3,a,smoothstep(.16,.30,r));c=mix(c,b*.8,smoothstep(.40,.46,r)*(1.-smoothstep(.50,.58,r))*.8);c*=.75+.35*sin(an*26.)*smoothstep(.2,.5,r);c=mix(c,a*1.3+b*.2,smoothstep(.72,.95,r));c*=smoothstep(0.,.07,r)*.8+.2;'}
 c=solgun(c,fract(vF*9.1));vec3 L=isik(vP,min(vL,.62)*.9+.06,.8);float g=dot(L,vec3(.33));float sar=.45+.55*(dot(N,normalize(vec3(-.25,.85,.5)))*.5+.5);float kn=pow(max(0.,1.-abs(dot(N,V))),2.);
 vec3 o=c*sar*(g*1.75+L*.35)+c*kn*g*1.1+c*ek*g*2.+LED*g*parla(N,V,70.)*.45;gl_FragColor=vec4(sis(o,vP,goz()),1.);}`, {}, VSI(tur), { side: T.DoubleSide });
function dokunacG(ra = 7, sg = 11) { const p = [], n = [], ix = []; for (let i = 0; i <= sg; i++) { const y = i / sg < .5 ? i / sg * 1.55 : .775 + (i / sg - .5) * .45, u = Math.max(0, (y - .80) / .2); let r = .044 * (1 - .45 * y); if (y > .82) { const q = (y - .82) / .18; r = Math.max(.024 * (1 - q * q), .041 * Math.sqrt(Math.max(0, 1 - (q * 1.75 - .75) ** 2))); } if (i === sg) r = .004; for (let k = 0; k <= ra; k++) { const a = k / ra * 6.2832; p.push(Math.cos(a) * r, y, Math.sin(a) * r); n.push(Math.cos(a), y > .9 ? (y - .9) * 16 : 0, Math.sin(a)); } } for (let i = 0; i < sg; i++)for (let k = 0; k < ra; k++) { const a = i * (ra + 1) + k, b = a + ra + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } return [p, n, ix]; }
function polipG() { const p = [], n = [], ix = []; const ek = (v, m) => { p.push(...v); n.push(...m); return p.length / 3 - 1; }; for (let i = 0; i < 2; i++)for (let k = 0; k <= 5; k++) { const a = k / 5 * 6.2832; ek([Math.cos(a) * .075, i * .66, Math.sin(a) * .09], [Math.cos(a), 0, Math.sin(a)]); } for (let k = 0; k < 5; k++)ix.push(k, k + 6, k + 1, k + 6, k + 7, k + 1);
  for (let j = 0; j < 8; j++) { const a = j / 8 * 6.2832, c = Math.cos(a), s = Math.sin(a), q = []; [[.05, .62, .035], [.26, .86, .075], [.52, .98, .062], [.78, .92, .012]].forEach(([r, y, w]) => { q.push(ek([c * r - s * w, y, s * r + c * w], [-c * .4 - s * .3, .9, -s * .4 + c * .3]), ek([c * r + s * w, y, s * r - c * w], [-c * .4 + s * .3, .9, -s * .4 - c * .3])); }); for (let i = 0; i < 3; i++)ix.push(q[i * 2], q[i * 2 + 1], q[i * 2 + 2], q[i * 2 + 1], q[i * 2 + 3], q[i * 2 + 2]); } return [p, n, ix]; }
function sapG() { const p = [], n = [], ix = []; const hl = [[0, .070], [.45, .050], [.80, .055], [.90, .115], [.95, .06]]; hl.forEach(([y, r]) => { for (let k = 0; k <= 6; k++) { const a = k / 6 * 6.2832; p.push(Math.cos(a) * r, y, Math.sin(a) * r); n.push(Math.cos(a), y > .85 ? 1 : 0, Math.sin(a)); } }); for (let i = 0; i < 4; i++)for (let k = 0; k < 6; k++) { const a = i * 7 + k; ix.push(a, a + 7, a + 1, a + 7, a + 8, a + 1); }
  for (let j = 0; j < 8; j++) { const a = j / 8 * 6.2832, c = Math.cos(a), s = Math.sin(a), o = p.length / 3; [[.07, .90, .042], [.20, .98, .046], [.31, .97, .030]].forEach(([r, y, w]) => { for (const e of [-1, 1]) { p.push(c * r - s * w * e, y, s * r + c * w * e); n.push(c * .4 - s * .5 * e, .8, s * .4 + c * .5 * e); } }); ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4); } return [p, n, ix]; }
function zoaG() { const p = [], n = [], ix = [], N = 24; const hal = [[0, .22, 0, 1], [.14, .30, .3, .9], [.32, .34, 0, 1], [.58, .30, .25, .95], [.76, .20, .5, .8]]; hal.forEach(([r, y, nr, ny]) => { for (let k = 0; k < N; k++) { const a = k / N * 6.2832; p.push(Math.cos(a) * r, y, Math.sin(a) * r); n.push(Math.cos(a) * nr, ny, Math.sin(a) * nr); } }); for (let i = 0; i < 4; i++)for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N; ix.push(a, b, a + N, b, b + N, a + N); }
  for (let k = 0; k < N * 1.5; k++) { const a = k / (N * 1.5) * 6.2832, c = Math.cos(a), s = Math.sin(a), up = k % 2 ? .16 : .0, o = p.length / 3; [[.70, .23, .045], [.90, .27 + up * .6, .035], [1.04, .27 + up * 1.5, .012]].forEach(([r, y, w]) => { p.push(c * r - s * w, y, s * r + c * w, c * r + s * w, y, s * r - c * w); n.push(c * .3, .95, s * .3, c * .3, .95, s * .3); }); for (let i = 0; i < 2; i++)ix.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2); }
  for (let i = 0; i < 2; i++)for (let k = 0; k <= 8; k++) { const a = k / 8 * 6.2832; p.push(Math.cos(a) * (.34 + i * .3), -.5 + i * .72, Math.sin(a) * (.34 + i * .3)); n.push(Math.cos(a), -.2, Math.sin(a)); } const o = p.length / 3 - 18; for (let k = 0; k < 8; k++)ix.push(o + k, o + k + 9, o + k + 1, o + k + 9, o + k + 10, o + k + 1); return [p, n, ix]; }

/* ---------- yukle ve kur ---------- */
const al = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r; });
const [canM, canB, meta, paket, bbin] = await Promise.all([al('modeller/canli.json').then(r => r.json()), al('modeller/canli.bin').then(r => r.arrayBuffer()), al('modeller/resif.json').then(r => r.json()), al('modeller/resif.paket'), al('modeller/balik.bin').then(r => r.arrayBuffer())]);
const bin = await indir(paket, meta);
const tank = new T.Group(); sahne.add(tank);
const MT = { kaya: kayaM, kum: kumM, yumusak: yumusakM };
for (const ad in meta.gruplar) {
  if (ad === 'porites_clavus') continue; // sutun mercan kayadan kopuk duruyordu
  const e = meta.gruplar[ad], g = new T.BufferGeometry(), sf = e.n * 4;
  g.setAttribute('position', new T.BufferAttribute(new Uint16Array(bin, e.pos, sf), 4, true)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bin, e.nrm, sf), 4, true)); g.setAttribute('lt', new T.BufferAttribute(new Uint8Array(bin, e.lt, sf), 4, true));
  if (e.ca !== undefined) { g.setAttribute('ca', new T.BufferAttribute(new Uint8Array(bin, e.ca, sf), 4, true)); g.setAttribute('cb', new T.BufferAttribute(new Uint8Array(bin, e.cb, sf), 4, true)); }
  if (e.uv !== undefined) g.setAttribute('uvk', new T.BufferAttribute(new Uint16Array(bin, e.uv, e.n * 2), 2, true));
  g.setIndex(new T.BufferAttribute(new Uint32Array(bin, e.idx, e.t * 3), 1));
  const m = MT[ad] || mercanM(ad, ad.startsWith('favia') ? 1 : ad.startsWith('montipora') ? 2 : 0);
  m.uniforms.uLo = { value: new T.Vector3(...e.lo) }; m.uniforms.uOl = { value: new T.Vector3(e.hi[0] - e.lo[0], e.hi[1] - e.lo[1], e.hi[2] - e.lo[2]) };
  const o = new T.Mesh(g, m); o.name = ad; o.frustumCulled = false; tank.add(o);
}
for (const tur of ['tent', 'polip', 'sap', 'zoa']) {
  const e = meta.ornek[tur], a = new Float32Array(bin, e.off, e.n * 10), [p, n, ix] = tur === 'tent' ? dokunacG(MOBIL ? 5 : 8, MOBIL ? 10 : 16) : tur === 'polip' ? polipG() : tur === 'sap' ? sapG() : zoaG(), g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix);
if (tur === 'sap') e.n = Math.floor(e.n * (MOBIL ? .35 : .66));
  const N = e.n, ip = new Float32Array(N * 3), nn = new Float32Array(N * 3), is = new Float32Array(N * 4), ra = new Float32Array(N * 3), rb = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const o = i * 10; ip.set(a.subarray(o, o + 3), i * 3); nn.set(a.subarray(o + 3, o + 6), i * 3); is.set([a[o + 6], a[o + 7], a[o + 8], a[o + 9]], i * 4); const c = meta.renk[a[o + 7]]; ra.set(c[0], i * 3); rb.set(c[1], i * 3); }
  const S = (k, v, s) => g.setAttribute(k, new T.InstancedBufferAttribute(v, s)); S('ip', ip, 3); S('in3', nn, 3); S('is', is, 4); S('ra', ra, 3); S('rb', rb, 3); g.instanceCount = N;
  const o = new T.Mesh(g, ornekM(tur)); o.frustumCulled = false; o.name = tur; tank.add(o);
}

/* ---------- arka cam ve donanim ---------- */
const VD = 'varying vec3 vP,vN,vW;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vU=uv;vP=(uTersi*w).xyz;vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}';
const duzM = (fs, ek) => mat('varying vec3 vP,vN,vW;varying vec2 vU;' + fs, { uTersi: { value: new T.Matrix4() } }, 'uniform mat4 uTersi;' + VD, ek);
const arka = new T.Mesh(new T.PlaneGeometry(W * 2, SU), duzM(`void main(){float n=fbm(vP*vec3(1.1,1.6,1.)+7.),l=fbm(vP*vec3(9.,2.6,1.));float y=vP.y/SU;vec3 c=mix(vec3(.004,.010,.030),vec3(.016,.055,.16),pow(clamp(y,0.,1.),1.6));c+=vec3(.012,.045,.07)*smoothstep(.45,.75,n)*l*(.3+y);c+=vec3(.05,.12,.3)*smoothstep(.93,1.,y)*.6;float ped=0.;for(int i=0;i<3;i++){float x=vP.x-(float(i)-1.)*4.6;ped+=exp(-x*x*.22);}c*=.55+ped*.6;gl_FragColor=vec4(sis(c,vP,goz()),1.);}`));
arka.position.set(0, SU / 2, -DP); tank.add(arka);
const siyahM = duzM(`void main(){vec3 N=normalize(vN),V=normalize(goz()-vP);float a=fbm(vP*6.);vec3 c=mix(vec3(.018,.019,.022),vec3(.05,.06,.045),smoothstep(.5,.75,a));vec3 L=LED*(.35+.65*vP.y/SU)*(.35+.65*max(0.,N.y)+.25*max(0.,N.z));gl_FragColor=vec4(sis(c*L*1.6+LED*parla(N,V,18.)*.05,vP,goz()),1.);}`);
const kutu = (x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), siyahM); m.position.set(x, y, z); tank.add(m); return m; };
kutu(.15, 3.0, -2.45, 1.9, 4.5, .55); for (let i = 0; i < 15; i++)kutu(-.72 + i * .124, 5.12, -2.2, .062, .34, .06); kutu(.15, 4.90, -2.19, 1.9, .1, .05);
const boru = (x, y, z, r, l, ry, rz) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, l, 20), siyahM); m.position.set(x, y, z); m.rotation.set(0, ry, rz, 'YXZ'); tank.add(m); return m; };
boru(-6.75, 4.45, -1.2, .20, .55, .5, 1.57); boru(-6.42, 4.45, -1.38, .25, .2, .5, 1.57); boru(-7.25, 4.45, -.9, .16, .5, .5, 1.57); boru(6.8, 4.3, -1.3, .20, .5, -.5, 1.57); boru(6.5, 4.3, -1.46, .25, .2, -.5, 1.57);
boru(5.6, 4.9, -2.3, .13, 1.4, 0, 0); boru(5.6, 4.25, -2.1, .13, .6, 1.57, 1.3);

/* ---------- baliklar ---------- */
const be = meta.balik, bg = new T.BufferGeometry();
bg.setAttribute('position', new T.BufferAttribute(new Float32Array(bbin, be.pos, be.n * 3), 3)); bg.setAttribute('normal', new T.BufferAttribute(new Float32Array(bbin, be.nrm, be.n * 3), 3)); bg.setAttribute('uvk', new T.BufferAttribute(new Float32Array(bbin, be.uv, be.n * 2), 2)); bg.setIndex(new T.BufferAttribute(new Uint32Array(bbin, be.idx, be.t * 3), 1));
const TUR = { palyaco: { g: bg, pek: [.085, .150, -.18, -.02], yz: [.30, .50], pul: 1, isik: 1, sis: .005 } };
const balikT = { d: cevrik('modeller/balik_d.jpg', 1), n: cevrik('modeller/balik_n.jpg') };
const balikM = (b, tr = TUR.palyaco) => mat(`
#define PUL ${tr.pul.toFixed(1)}
uniform vec4 uPek;uniform vec2 uYz;uniform vec3 uGozR,uGozL;uniform float uIsik;varying vec3 vP,vN,vW,vO;varying vec2 vU;uniform sampler2D uD,uN;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(goz()-vP);vec3 t=texture2D(uN,vU).xyz*2.-1.;t.xy*=.9;vec3 M=kabart(vP,N,normalize(t),vU);vec3 c=texture2D(uD,vU).rgb*uIsik;
 vec3 gz=vO.x>0.?uGozR:uGozL;vec2 gd=(vO.zy-gz.xy)/max(gz.z,1e-4);float gl=length(gd),bebek=step(1e-4,gz.z)*smoothstep(1.08,.88,gl);c=mix(c,vec3(.004,.005,.008),bebek);M=normalize(mix(M,N,bebek)); // canli goz: koyu, parlak bebek
 vec2 pq=vO.zy*vec2(58.,66.);pq.x+=.5*mod(floor(pq.y),2.);vec2 pf=fract(pq)-.5;float pul=smoothstep(.62,.30,length(pf*vec2(1.,1.15)-vec2(-.16,0.)));float govde=PUL*smoothstep(.40,.30,abs(vO.z+.02))*smoothstep(.24,.17,abs(vO.y))*smoothstep(.03,.006,length(fwidth(vO)));c*=mix(1.,.95+.07*pul,govde);float puls=mix(.7,.45+h3(vec3(floor(pq),3.))*.9,govde);
 float gr=dot(c,vec3(.33));float ust=M.y*.5+.5;float k=mix(1.,kostik(vP)*2.2+.3,.5*smoothstep(0.,.8,N.y));vec3 beyaz=mix(LED,vec3(.8,.85,1.),.32);c=mix(vec3(dot(c,vec3(.33))),c,.9);
 vec3 L=beyaz*mix(.10,1.10,smoothstep(.12,1.,ust))*k*(.70+.30*vP.y/SU)*1.25+vec3(.035,.07,.15);
 float yuzgec=smoothstep(uYz.x,uYz.y,abs(vO.y+.02))+smoothstep(-.30,-.40,vO.z)+smoothstep(uPek.x+.01,uPek.y-.02,abs(vO.x));yuzgec=clamp(yuzgec,0.,1.);
 vec3 o=c*L*1.15;o+=c*c*yuzgec*beyaz*.35*(.5+.5*k);o+=PUL*c*vec3(1.,.35,.05)*.10;
 float kn=pow(max(0.,1.-max(0.,dot(M,V))),4.);o+=LED*(parla(M,V,34.)*.24+parla(M,V,8.)*.05)*puls*(1.-yuzgec*.7)+LED*kn*.07*ust;float goz_=smoothstep(.02,.0,gr-.03)*smoothstep(.30,.36,vO.z)*parla(N,V,90.);o+=LED*goz_*1.2*(1.-bebek)+LED*bebek*(parla(N,V,140.)*1.6+.55*smoothstep(.30,.12,length(gd-vec2(.30,.38)))+.05*smoothstep(.5,1.,gl));
 gl_FragColor=vec4(sis(o,vP,goz()),1.);}`, { uD: { value: (tr.d || balikT).d }, uN: { value: (tr.d || balikT).n }, uPek: { value: new T.Vector4(...tr.pek) }, uYz: { value: new T.Vector2(...tr.yz) }, uIsik: { value: tr.isik }, uGozR: { value: new T.Vector3(...(tr.goz?.[0] || [0, 0, 0])) }, uGozL: { value: new T.Vector3(...(tr.goz?.[1] || [0, 0, 0])) }, uFaz: b.faz, uGuc: b.guc, uDon: b.don, uGog: b.gog, uTersi: { value: new T.Matrix4() } },
  `uniform float uFaz,uGuc,uDon,uGog;uniform vec4 uPek;uniform vec2 uYz;uniform mat4 uTersi;varying vec3 vP,vN,vW,vO;varying vec2 vU;attribute vec2 uvk;
  void main(){vec3 p=position,n=normal;vO=p;vU=uvk;float s=.5-p.z;float zr=max(0.,s-.22);
  float gm=smoothstep(uPek.x,uPek.y,abs(p.x))*smoothstep(uPek.z,uPek.w,p.z);float sg=sign(p.x);p.z+=gm*sin(uGog+sg*.9)*.045;p.x+=gm*sg*(cos(uGog+sg*.9)*.03);p.y+=gm*sin(uGog*1.+1.2+sg)*.018;
  float ust=smoothstep(uYz.x*.55,uYz.y*.55,abs(p.y));p.x+=ust*sin(uFaz*.6+p.z*14.)*.006;
  float a=uGuc*zr*zr*.24*sin(uFaz-s*5.2)+uDon*zr*zr*.40+uGuc*.012*sin(uFaz+1.);float da=uGuc*(.48*zr*sin(uFaz-s*5.2)-zr*zr*1.25*cos(uFaz-s*5.2))+uDon*zr*.80;
  p.x+=a;n=normalize(n+vec3(0.,0.,1.)*n.x*da);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vP=(uTersi*w).xyz;vN=normalize(mat3(uTersi)*mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`, { side: T.DoubleSide });
const rast = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const yh = new Float32Array(bin, meta.yuk.off, meta.yuk.nx * meta.yuk.nz).slice();
const ZEMIN0 = yh.slice(), hucre = (x, z) => Math.min(meta.yuk.nz - 1, Math.max(0, Math.floor((z + DP) / (2 * DP) * meta.yuk.nz))) * meta.yuk.nx + Math.min(meta.yuk.nx - 1, Math.max(0, Math.floor((x + W) / (2 * W) * meta.yuk.nx)));
for (const o of tank.children) { const m = o.material.uniforms; if (o.name === 'tent') { const p = o.geometry.attributes.ip.array, q = o.geometry.attributes.is.array; for (let i = 0; i < p.length / 3; i++) if (q[i * 4 + 1] !== 3) { const k = hucre(p[i * 3], p[i * 3 + 2]); yh[k] = Math.max(yh[k], p[i * 3 + 1] + .25); } } else if (m?.uLo && o.name !== 'kum') { const p = o.geometry.attributes.position.array, a = m.uLo.value, b = m.uOl.value; for (let i = 0; i < p.length; i += 4) { const k = hucre(p[i] / 65535 * b.x + a.x, p[i + 2] / 65535 * b.z + a.z), y = p[i + 1] / 65535 * b.y + a.y; if (y > yh[k]) yh[k] = y; } } }
const engel = (x, z) => { let h = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) h = Math.max(h, zemin(x + a * .32, z + b * .28)); return h; };
const zemin = (x, z) => { const i = Math.min(meta.yuk.nx - 1, Math.max(0, Math.floor((x + W) / (2 * W) * meta.yuk.nx))), j = Math.min(meta.yuk.nz - 1, Math.max(0, Math.floor((z + DP) / (2 * DP) * meta.yuk.nz))); return yh[j * meta.yuk.nx + i]; };
const EV = (() => { const g = tank.children.find(o => o.name === 'tent').geometry.attributes, p = g.ip.array, q = g.is.array, v = new T.Vector3(); let n = 0; for (let i = 0; i < p.length / 3; i++) if (q[i * 4 + 1] === 3) { v.x += p[i * 3]; v.y += p[i * 3 + 1]; v.z += p[i * 3 + 2]; n++; } return v.divideScalar(n); })();
// taranmis canlilar
const canG = ad => { const e = canM[ad], g = new T.BufferGeometry(), F = (o, n) => new Float32Array(canB, o, n); g.setAttribute('position', new T.BufferAttribute(F(e.pos, e.n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(F(e.nrm, e.n * 3), 3)); g.setAttribute('uvk', new T.BufferAttribute(F(e.uv, e.n * 2), 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(canB, e.idx, e.t * 3), 1)); return g; };
const duzN = (() => { const t = new T.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
const canD = ad => ({ d: cevrik(`modeller/canli_${ad}_d.jpg`, 1), n: cevrik(`modeller/canli_${ad}_n.jpg`) });
TUR.kardinal = { g: canG('kardinal'), d: canD('kardinal'), pek: [.085, .20, .02, .14], yz: [.15, .24], pul: 0, isik: 1.55 };
TUR.kaya = { g: canG('kaya'), d: canD('kaya'), pek: [.075, .17, .05, .16], yz: [.08, .13], pul: 0, isik: 1.35 };
const SURU = [['palyaco', .98], ['palyaco', .76], ['kardinal', .80], ['kardinal', .72], ['kardinal', .66], ['kaya', .46]];
const balikKur = (tur, boy, i, p) => { const tr = TUR[tur], b = { tur, boy, faz: { value: i * 2 }, guc: { value: .3 }, don: { value: 0 }, gog: { value: i }, p, yon: i % 2 ? -1.2 : 1.2, egim: 0, hiz: .2, hedef: p.clone(), sure: 0, tempo: .3 };
  b.o = new T.Mesh(tr.g, balikM(b, tr)); b.o.scale.setScalar(boy); b.o.frustumCulled = false; b.o.name = 'balik'; tank.add(b.o); return b; };
const baliklar = SURU.map(([tur, boy], i) => balikKur(tur, boy, i, tur === 'palyaco' ? EV.clone().add(new T.Vector3(i ? .9 : -.8, .9 + i * .35, .55 + i * .15)) : tur === 'kardinal' ? new T.Vector3(-.3 + i * .15, 3 + (i - 2) * .5, .6 + (i - 2) * .5) : new T.Vector3(3.6, 1, 2.1)));
// kumun ince yuksekligi (kum aginin kendisinden)
const kumY = (() => { const g = tank.children.find(o => o.name === 'kum'), p = g.geometry.attributes.position.array, m = g.material.uniforms, a = m.uLo.value, b = m.uOl.value, nx = 300, ny = 120; const h = (i, j) => p[(j * (nx + 1) + i) * 4 + 1] / 65535 * b.y + a.y;
  return (x, z) => { const u = Math.max(0, Math.min(nx - .001, (x + W) / (2 * W) * nx)), v = Math.max(0, Math.min(ny - .001, (DP - z) / (2 * DP) * ny)), i = u | 0, j = v | 0, f = u - i, k = v - j; return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - k) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * k; }; })();
const acikKum = (x, z, pay = .10) => Math.abs(x) < W - .5 && z < DP - .3 && z > .2 && engel(x, z) - kumY(x, z) < pay && Math.hypot(x - EV.x, z - EV.z) > 1.45;
// kum kayabaligi: kumda oturur, arada kisa ve hizli sicrar
function kumBalik(b, dt, i) {
  const t = U.uT.value; b.sure -= dt;
  if (b.git > 0) { b.git -= dt; const h = 1.9 * Math.max(0, b.git / b.git0) + .25, nx = b.p.x + Math.sin(b.yon) * h * dt, nz = b.p.z + Math.cos(b.yon) * h * dt; if (acikKum(nx, nz)) { b.p.x = nx; b.p.z = nz; } else b.git = 0; b.guc.value = .9; b.faz.value += dt * 26; b.ucus = Math.min(.09, (b.ucus || 0) + dt * .5); }
  else { b.guc.value *= Math.exp(-dt * 6); b.ucus = (b.ucus || 0) * Math.exp(-dt * 7); b.faz.value += dt * 2;
    if (b.sure < 0) { for (let k = 0; k < 14; k++) { const a = b.yon + (rast() - .5) * (k < 7 ? 2.2 : 6.2), l = .5 + rast() * .9; if (salyangozlar.every(s => s.yz !== 'kum' || Math.hypot(b.p.x + Math.sin(a) * l - s.a, b.p.z + Math.cos(a) * l - s.b) > .42) && acikKum(b.p.x + Math.sin(a) * l, b.p.z + Math.cos(a) * l) && acikKum(b.p.x + Math.sin(a) * l * .5, b.p.z + Math.cos(a) * l * .5)) { b.yonH = a; b.git = b.git0 = .35 + rast() * .35; break; } } b.sure = 4 + rast() * 11; } }
  if (b.yonH !== undefined) { const f = Math.atan2(Math.sin(b.yonH - b.yon), Math.cos(b.yonH - b.yon)); const enD = b.git > 0 ? 4.5 : .35; b.w = (b.w || 0) + (Math.max(-enD, Math.min(enD, f * 7)) - (b.w || 0)) * Math.min(1, dt * 14); b.yon += b.w * dt; b.don.value += (Math.max(-.8, Math.min(.8, b.w * .22)) - b.don.value) * Math.min(1, dt * 9); } // ziplarken kivrilir, dururken ancak agirca doner
  if (!(b.git > 0)) { let e = 2.6, s = null; for (const y of yemler) if (y.yerde) { const u = Math.hypot(y.p.x - b.p.x, y.p.z - b.p.z); if (u < .22) y.yendi = true; else if (u < e && acikKum(y.p.x, y.p.z)) { e = u; s = y; } } if (s && b.sure > .6) { b.yonH = Math.atan2(s.p.x - b.p.x, s.p.z - b.p.z); b.git = b.git0 = Math.min(.7, .2 + e * .35); b.sure = 1.2 + rast(); } }
  b.gog.value += dt * (b.git > 0 ? 14 : 1.1); const d = .16 * b.boy, sx = Math.sin(b.yon), sz = Math.cos(b.yon), y0 = kumY(b.p.x + sx * d, b.p.z + sz * d), y1 = kumY(b.p.x - sx * d, b.p.z - sz * d);
  b.p.y = (y0 + y1) / 2 + .100 * b.boy + b.ucus; b.o.position.copy(b.p); b.o.rotation.set(-Math.atan2(y0 - y1, 2 * d) - .06, b.yon, 0, 'YXZ'); U.uB.value[i].set(b.p.x, b.p.y + .03, b.p.z, b.boy * .62);
}
/* ---------- tankin durumu ---------- */
const DENEME = Q.has('deneme'), DUR = Q.has('dur');
const T_ = { hiz: 1, ek: 0, d: D.yeni(Date.now()), simdi: () => Date.now() + T_.ek };
if (DUR || DENEME) { T_.ek = +(Q.get('saat') || 0) * 36e5; D.ilerle(T_.d, T_.simdi()); for (const k of ['aclik', 'mac', 'kir', 'tuz', 'isi', 'min', 'filtre', 'balik', 'mercan']) if (Q.has(k)) T_.d[k] = +Q.get(k); if (Q.has('cam')) T_.d.cam = D.HUY.map(h => Math.min(1, h * +Q.get('cam'))); if (Q.has('kum')) T_.d.kum = D.KHUY.map(h => Math.min(1, h * +Q.get('kum'))); }
let canlilik = 1; const yemler = [];
/* yem taneleri: suda savrulup coker, balik yetisirse yer, yoksa kumda kalip dagilir */
const YN = 150, yemG = new T.IcosahedronGeometry(1, 0), yemO = new T.InstancedMesh(yemG, mat(`varying vec3 vP,vN,vW,vR;void main(){vec3 N=normalize(vN);vec3 L=mix(LED,vec3(.8,.85,1.),.4)*(.35+.75*max(0.,N.y))*golge(vP+vec3(0.,.3,0.));gl_FragColor=vec4(sis(vR*L*1.5,vP,goz()),1.);}`, {}, 'attribute vec3 rk;varying vec3 vP,vN,vW,vR;void main(){vR=rk;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}'), YN);
{ const c = new Float32Array(YN * 3); for (let i = 0; i < YN; i++) c.set([[.50, .20, .08], [.42, .27, .10], [.26, .30, .10], [.55, .13, .07]][i % 4], i * 3); yemG.setAttribute('rk', new T.InstancedBufferAttribute(c, 3)); } yemO.frustumCulled = false; yemO.count = 0; sahne.add(yemO);
const yemDok = (yenen, no) => { const n = 30, x0 = -.9 + (no * .618 % 1) * 1.8; for (let i = 0; i < n && yemler.length < YN; i++) yemler.push({ p: new T.Vector3(x0 + (rast() - .5) * 2.4, SU - .02, 1.1 + (rast() - .5) * 1.3), r: .020 + rast() * .020, f: rast() * 9, v: .13 + rast() * .13, bek: rast() * 1.6, yenir: i < n * yenen, om: 14 + rast() * 16 }); };
const tozDok = () => { for (let i = 0; i < 90 && yemler.length < YN; i++) yemler.push({ p: new T.Vector3((rast() * 2 - 1) * 5, SU - .05 - rast() * .5, rast() * 2), r: .008 + rast() * .009, f: rast() * 9, v: .10 + rast() * .2, bek: rast() * 2.5, yenir: false, om: 3 + rast() * 5, toz: true }); };
function yemAra(b) { let e = 3.6, s = null; for (const y of yemler) { if (!y.yenir || y.bek > 0) continue; const u = y.p.distanceTo(b.p); if (y.p.y - engel(y.p.x, y.p.z) < .2 + b.boy * .15) continue; if (u < e) { e = u; s = y; } } if (s && e < .16 + b.boy * .34) s.yendi = true; return s && s.p; }
const _ym = new T.Matrix4(), _yq = new T.Quaternion(), _ye = new T.Euler(), _yo = new T.Vector3();
function yemAdim(dt) { const t = U.uT.value; for (let i = yemler.length - 1; i >= 0; i--) { const y = yemler[i]; if ((y.bek -= dt) > 0) continue; const tb = Math.max(kumY(y.p.x, y.p.z), y.p.z < 2.6 ? engel(y.p.x, y.p.z) - .12 : 0) + y.r; if (y.p.y > tb) { y.p.y = Math.max(tb, y.p.y - y.v * dt); y.p.x += (Math.sin(t * .7 + y.f) * .10 + .05) * dt; y.p.z += Math.cos(t * .6 + y.f * 2) * .06 * dt; } else { y.om -= dt; if (y.yenir) { y.yenir = false; y.yerde = true; } } if (y.yendi || y.om < 0) yemler.splice(i, 1); }
  let n = 0; for (const y of yemler) if (y.bek <= 0) { const k = y.r * Math.min(1, y.om / 4); _ye.set(y.f + t * .5 * (y.yenir ? 1 : 0), y.f * 3, y.f * 5); yemO.setMatrixAt(n++, _ym.compose(y.p, _yq.setFromEuler(_ye), _yo.set(k, k * .55, k * 1.2))); } yemO.count = n; yemO.instanceMatrix.needsUpdate = true; }
/* su girerken donus borusundan cikan ince kabarciklar */
const KN = 260, kab = Array.from({ length: KN }, () => ({ o: 9 })), kabG = new T.BufferGeometry(), kabP = new Float32Array(KN * 3).fill(-50); kabG.setAttribute('position', new T.BufferAttribute(kabP, 3)); let kabSure = 0, kabNok = null;
const kabO = new T.Points(kabG, new T.ShaderMaterial({ uniforms: { uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'uniform float uPx;varying float a;void main(){vec4 v=viewMatrix*vec4(position,1.);a=fract(position.x*7.3+position.z*3.1);gl_PointSize=uPx*(2.2+a*3.6)*30./max(1.,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float h=smoothstep(.5,.42,d)*(.25+.75*smoothstep(.22,.46,d))+smoothstep(.16,.02,length(q+vec2(.14,.16)))*.9;gl_FragColor=vec4(vec3(.40,.62,1.)*h*(.20+.25*a),1.);}' })); kabO.frustumCulled = false; kabO.renderOrder = 7; kabO.visible = false; sahne.add(kabO);
function kabAdim(dt) { if (kabSure <= 0 && !kabO.visible) return; kabSure -= dt; let c = 0; kab.forEach((k, i) => { k.o -= dt; if (k.o > 0 && k.p) { c++; k.p[0] += k.v[0] * dt; k.p[1] += k.v[1] * dt; k.p[2] += k.v[2] * dt; k.v[0] *= 1 - dt * .9; k.v[2] *= 1 - dt * .9; k.v[1] += (.75 - k.v[1]) * dt * 1.4; if (k.p[1] > SU - .03) k.o = 0; } else if (kabSure > 0 && rast() < dt * 2.2) { const s = i % 2 ? 1 : -1; if (kabNok) { k.p = [kabNok[0] + (rast() - .5) * .7, kabNok[1], kabNok[2] + (rast() - .5) * .4]; k.v = [(rast() - .5) * .5, -1.6 * rast(), (rast() - .5) * .5]; k.o = 1.5 + rast() * 2; c++; } else { k.p = [s * 6.3, 4.4, -1.4]; k.v = [-s * (1.2 + rast() * 2.2), -.7 + rast() * .5, .3 + rast() * 1.3]; k.o = 3 + rast() * 2; c++; } } kabP.set(k.o > 0 && k.p ? k.p : [0, -50, 0], i * 3); }); kabG.attributes.position.needsUpdate = true; kabO.visible = c > 0 || kabSure > 0; if (kabSure <= 0) kabNok = null; }
/* gorunen durum hedefe yumusak gecer; hesap her saniye ilerler */
let sayac = 0, bulut = 0; const durHedef = () => { const d = T_.d, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; return [Math.min(1, sm(13, 62, d.kir) + .16 * sm(.5, 1, d.filtre) + bulut), 1 - d.mercan, sm(.15, .9, D.yosun(d)) * .5 + sm(15, 55, d.kir) * .5, sm(35.6, 39, D.tuzluluk(d)), sm(.55, 1.5, d.mac)]; };
{ const h = durHedef(); U.uDur.value.set(...h.slice(0, 4)); U.uDu2.value.x = h[4]; canlilik = .38 + .62 * T_.d.balik; }
function durumAdim(dt) { T_.ek += dt * 1000 * (T_.hiz - 1); sayac -= dt; if (sayac < 0) { sayac = T_.hiz > 1 ? .1 : 1; D.ilerle(T_.d, T_.simdi()); camYaz(); arayuz?.ciz(); } bulut *= Math.exp(-dt / 5);
  const h = durHedef(), v = U.uDur.value, k = 1 - Math.exp(-dt / 1.3); v.x += (h[0] - v.x) * k; v.y += (h[1] - v.y) * k; v.z += (h[2] - v.z) * k; v.w += (h[3] - v.w) * k; U.uDu2.value.x += (h[4] - U.uDu2.value.x) * k; canlilik += (.38 + .62 * T_.d.balik - canlilik) * k; }
/* on camdaki yosun */
const camV = new Uint8Array(D.NX * D.NY), camT = new T.DataTexture(camV, D.NX, D.NY, T.RedFormat); camT.minFilter = camT.magFilter = T.LinearFilter; camT.unpackAlignment = 1;
const seferler = {};
const kumV = new Uint8Array(D.KX * D.KZ), kumT = new T.DataTexture(kumV, D.KX, D.KZ, T.RedFormat); kumT.minFilter = kumT.magFilter = T.LinearFilter; kumT.unpackAlignment = 1; U.uKum.value = kumT;
const camYaz = () => { const c = seferler.cam?.eski, k = seferler.kum?.eski; T_.d.cam.forEach((v, i) => camV[i] = Math.max(v, c ? c[i] : 0) * 255); T_.d.kum.forEach((v, i) => kumV[i] = Math.max(v, k ? k[i] : 0) * 255); camT.needsUpdate = kumT.needsUpdate = true; };
const CY = .28; // izgara kumun ustunden su cizgisine kadar
let arayuz = null, hat = null; camYaz();
// gezgin turlerin hedefleri
const surukle = new T.Vector3(-.5, 2.9, .8);
function hedefSec(b, i) {
  if (b.tur === 'kardinal') { if (i === 2) surukle.set(-1.6 + rast() * 2.6, 2.3 + rast() * 1.3, .5 + rast() * .9); const s = i === 2 ? 0 : 1; b.hedef.set(surukle.x + s * (.5 + rast() * .5) * (i === 3 ? -1 : 1), surukle.y + s * (rast() - .5) * .8, surukle.z + s * (rast() - .3) * .7); b.tempo = .16 + rast() * .16; b.sure = 6 + rast() * 8; }
  if (b.t0) { const [y0, y1] = b.t0.y; b.hedef.set((rast() * 2 - 1) * 4.6, y0 + rast() * (y1 - y0), .3 + rast() * 1.7); b.tempo = b.t0.tempo * (.7 + rast() * .6); b.sure = 9 + rast() * 10; } // gezgin: butun tanki dolasir
  if (T_.d.aclik > .7) { b.hedef.y += .8; b.hedef.z += .5; } b.hedef.z = Math.min(DP - .55, b.hedef.z); b.hedef.y = Math.min(SU - .7, Math.max(b.hedef.y, engel(b.hedef.x, b.hedef.z) + .3 + b.boy * .3));
}
function yuz(b, dt, i) {
  if (b.tur === 'kaya') return kumBalik(b, dt, i);
  b.sure -= dt; if (b.tur !== 'palyaco' && b.sure < 0) hedefSec(b, i);
  if (b.tur === 'palyaco' && b.sure < 0) { // palyaco: vaktinin cogu anemonun kollari arasinda, gerisi hemen cevresinde; uzaga nadiren ve kisa
    const z = rast(), a = rast() * 6.28; b.hal = b.hal === 'gezi' || z < .5 ? 'yuva' : z < .93 ? 'cevre' : 'gezi';
    const r = b.hal === 'yuva' ? rast() * .38 : b.hal === 'cevre' ? .55 + rast() * .6 : 1.2 + rast() * .7, y = b.hal === 'yuva' ? .42 + rast() * .16 : b.hal === 'cevre' ? .65 + rast() * .55 : 1 + rast() * .7;
    b.hedef.set(EV.x + Math.cos(a) * r, EV.y + y, Math.min(DP - .5, EV.z + Math.sin(a) * r * .7 + .1)); if (b.hal !== 'yuva') b.hedef.y = Math.min(SU - .5, Math.max(b.hedef.y, engel(b.hedef.x, b.hedef.z) + .35));
    b.tempo = b.hal === 'yuva' ? .28 : b.hal === 'cevre' ? .32 + rast() * .3 : .8; b.sure = b.hal === 'yuva' ? 4 + rast() * 6 : b.hal === 'cevre' ? 2 + rast() * 3 : 2.2; b.surt = rast() * 6; }
  const lok = yemAra(b); if (lok) { b.hedef.copy(lok); b.tempo = .95; b.hal = 'yem'; b.sure = .4; }
  const it = new T.Vector3(); b.it ??= new T.Vector3(); const d = b.hedef.clone().sub(b.p), u = d.length(), ist = Math.min(b.tempo, u * (lok ? 3 : .8)) * canlilik; const pay = b.hal === 'yuva' ? .16 : b.tur === 'palyaco' ? .24 : .12 + b.boy * .22, h = Math.min(SU - .35, engel(b.p.x, b.p.z) + pay);
  for (const o of baliklar) { if (o === b || o.tur === 'kaya') continue; const ay = b.p.clone().sub(o.p), en = b.hal === 'yuva' && o.tur === 'palyaco' ? .62 : (b.boy + o.boy) * .55; const ul = ay.length(); if (ul < en) { ay.normalize(); d.addScaledVector(ay, 1.2); const ic = (b.boy + o.boy) * .30 - ul; if (ic > 0) it.addScaledVector(ay, Math.min(ic, .5) * 3); } }
  { const cz = Math.cos(b.yon), cx = Math.sin(b.yon), y = b.boy * 1.1; // cama varmadan doner
    const on = b.p.z + Math.max(0, cz) * y - (DP - .5), ar = -1.6 - (b.p.z + Math.min(0, cz) * y), sg = b.p.x + Math.max(0, cx) * y - (W - .8), sl = -W + .8 - (b.p.x + Math.min(0, cx) * y);
    if (on > 0) d.z = Math.min(d.z, 0) - on * 3; if (ar > 0) d.z = Math.max(d.z, 0) + ar * 3; if (sg > 0) d.x = Math.min(d.x, 0) - sg * 3; if (sl > 0) d.x = Math.max(d.x, 0) + sl * 3; b.cam = Math.max(on, ar, sg, sl) > 0; }
  // mercani onceden gorur: tirmanabilecegi egimdeyse hafifce yukselir, degilse en acik yone sapar
  const ust = (a, l) => engel(b.p.x + Math.sin(a) * l, b.p.z + Math.cos(a) * l) + pay, asim = a => { let e = 0; for (const l of [.45, .85, 1.3]) { const x = b.p.x + Math.sin(a) * l, z = b.p.z + Math.cos(a) * l; e = Math.max(e, Math.min(SU, ust(a, l)) - b.p.y - l * .45, z > DP - .45 || z < -1.65 || Math.abs(x) > W - .75 ? (1.4 - l) * .6 : 0); } return e; };
  let yolY = 0, sap = null; const on0 = asim(b.yon), dip = Math.max(0, Math.min(SU, ust(b.yon, .5)) - b.p.y - .3); if (b.hal !== 'yuva' || u > .6) { for (const l of [.45, .85, 1.3]) { if (u < l * .7) break; yolY = Math.max(yolY, (Math.min(SU - .35, ust(b.yon, l)) - b.p.y) / l); }
    if ((b.bak = (b.bak || 0) - dt) < 0 || b.sap === undefined) { b.bak = .25; const hy = Math.atan2(d.x, d.z); b.sap = null; if (on0 > .02 || asim(hy) > .02) { let en = 9; for (let k = -5; k <= 5; k++) { const a = b.yon + k * .55, c = asim(a) * 4 + Math.abs(Math.atan2(Math.sin(a - hy), Math.cos(a - hy))) * .35 + Math.abs(k) * .06; if (c < en) { en = c; b.sap = a; } } } } sap = b.sap; } else b.sap = undefined;
  // balik oldugu yerde donmez: donus hizi ilerleme hizina bagli, yani yay cizer; dururken yuzgecleriyle ancak agir agir doner
  const yuvada = b.hal === 'yuva' && u < .45, vardi = !lok && u < .35 && on0 < .02, aci = Math.atan2(d.x, d.z) - b.yon, icte = !lok && !(on0 > .02) && !b.cam && u < 1.5 * b.boy && Math.cos(aci) < .35 && engel(b.p.x + Math.sin(b.yon) * .8, b.p.z + Math.cos(b.yon) * .8) < b.p.y && b.p.z + Math.cos(b.yon) * .6 < DP - .5 && b.p.z > -1.4, /* hedef donus yayinin icinde: once ileri acil */ ist_yon = yuvada ? b.yon + Math.sin(U.uT.value * .5 + b.surt) * .22 : sap !== null ? sap : vardi || icte ? b.yon : Math.atan2(d.x, d.z), f = Math.atan2(Math.sin(ist_yon - b.yon), Math.cos(ist_yon - b.yon));
  const enD = Math.min(b.tur === 'palyaco' ? 2.2 : 1.1, b.hiz / ((lok ? .5 : .65) * b.boy) + .10 + (dip > .15 ? .4 : 0)); b.w = (b.w || 0) + (Math.max(-enD, Math.min(enD, f * 1.7)) - (b.w || 0)) * Math.min(1, dt * 5); const don = b.w; b.yon += don * dt;
  const itis = yuvada || vardi ? 0 : Math.min(1, Math.abs(f) / .8) * .48 * b.boy * canlilik; b.hiz += (Math.max(ist * Math.max(.3, Math.cos(f)), itis) * Math.max(.3, 1 - dip * 1.5) - b.hiz) * Math.min(1, dt * (dip > .05 ? 3 : 1.6)); const burun = zemin(b.p.x + Math.sin(b.yon) * (.5 * b.boy + .1), b.p.z + Math.cos(b.yon) * (.5 * b.boy + .1)) + .06 - b.p.y; if (burun > 0) b.hiz *= Math.exp(-dt * 14); /* burnu degmeden durur */ b.p.x += Math.sin(b.yon) * b.hiz * dt; b.p.z += Math.cos(b.yon) * b.hiz * dt;
  { const sx = Math.cos(b.yon), sz = -Math.sin(b.yon), yan = it.x * sx + it.z * sz, fazla = yan - Math.max(-.08, Math.min(.08, yan)); it.x -= sx * fazla; it.z -= sz * fazla; b.it.lerp(it, Math.min(1, dt * 4)); b.p.addScaledVector(b.it, dt); } // itilince de yana kaymaz
  // yukselis ve alcalis ilerleme hizina bagli: egimli yuzer, asansor gibi cikmaz
  const vm = (burun > 0 ? .20 : .07) + b.hiz * (lok ? .75 : .5), alt = Math.max(h - b.p.y > 0 ? (h - b.p.y) * 1.5 : -9, yolY > 0 ? yolY * b.hiz * 1.1 : -9, burun > 0 ? .2 : -9), vy = Math.max(-vm, Math.min(vm, Math.max(alt, d.y * .5))); b.vy = (b.vy || 0) + (vy - (b.vy || 0)) * Math.min(1, dt * 2.5); b.p.y += b.vy * dt;
  b.p.z = Math.max(-1.6, Math.min(DP - .5, b.p.z)); b.p.x = Math.max(-W + .8, Math.min(W - .8, b.p.x)); const e = Math.max(-.45, Math.min(.45, -Math.atan2(b.vy, Math.max(.2, b.hiz)) * .8)); b.egim += (e - b.egim) * Math.min(1, dt * 3);
  b.don.value += (Math.max(-.85, Math.min(.85, don * b.boy / Math.max(.2, b.hiz) * 1.1)) - b.don.value) * Math.min(1, dt * 5); /* govde cizdigi yaya uyar */ const g = (yuvada ? .62 : .22) + Math.min(1, b.hiz) * .85 + Math.abs(don) * .12; b.guc.value += (g - b.guc.value) * Math.min(1, dt * 3); b.faz.value += dt * (4.5 + b.hiz * 11 / Math.max(.8, b.boy) + Math.abs(don) * 2); b.gog.value += dt * (7.5 - b.hiz * 2);
  b.o.position.copy(b.p); b.o.position.y += Math.sin(U.uT.value * 1.1 + i * 3) * .03; b.o.rotation.set(b.egim, b.yon, Math.sin(U.uT.value * .8 + i) * .05 - don * .06, 'YXZ'); U.uB.value[i].set(b.o.position.x, b.o.position.y, b.o.position.z, b.boy);
}

/* ---------- salyangozlar: kabuk taramasi + kasli ayak ---------- */
const salM = (d, ayak) => mat(`varying vec3 vP,vN,vW,vO;varying vec2 vU;uniform sampler2D uD,uN;void main(){vec3 N=normalize(vN),V=normalize(goz()-vP);if(dot(N,V)<0.)N=-N;${ayak ? 'vec3 q=vO*vec3(1.,.4,1.);float n=gn(q*26.)*.6+gn(q*61.)*.4,tb=1.-vU.y;vec3 M=normalize(N+(vec3(gn(q*38.),gn(q*38.+7.),gn(q*38.+13.))-.5)*mix(.55,.28,tb));float dalga=sin(vO.z*34.-uT*1.6+n*1.5)*.5+.5,orta=exp(-vO.x*vO.x*900.),kenar=smoothstep(.62,1.,vU.x);vec3 taban=mix(vec3(.36,.25,.15),vec3(.20,.135,.08),kenar)*(.80+n*.35)*(.90+.14*dalga)*(1.-orta*.28);taban=mix(taban,vec3(.16,.11,.07),smoothstep(.93,1.,vU.x));vec3 yan=mix(vec3(.09,.075,.055),vec3(.34,.28,.19),smoothstep(.45,.75,n));vec3 c=mix(yan,taban,tb);' : 'vec3 t=texture2D(uN,vU).xyz*2.-1.;vec3 M=kabart(vP,N,normalize(t),vU);vec3 c=texture2D(uD,vU).rgb*1.25;'}
 float us=M.y*.5+.5;vec3 b=mix(LED,vec3(.8,.85,1.),.3);vec3 L=b*mix(.14,1.05,us*us)*mix(1.,kostik(vP)*2.+.3,.4)*(.55+.45*vP.y/SU)+vec3(.05,.09,.18);vec3 o=c*L*1.25+LED*parla(M,V,${ayak ? '40.' : '22.'})*${ayak ? '.22' : '.09'};gl_FragColor=vec4(sis(o,vP,goz()),1.);}`, { uD: { value: d.d }, uN: { value: d.n }, uTersi: { value: new T.Matrix4() } }, 'attribute vec2 uvk;uniform mat4 uTersi;varying vec3 vP,vN,vW,vO;varying vec2 vU;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vU=uvk;vP=(uTersi*w).xyz;vW=w.xyz;vN=normalize(mat3(uTersi)*mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', { side: T.DoubleSide });
// ayak: yuzeye yapisan etli taban, onde iki dokunac; +z ileri, +y yuzeyden disari
const ayakG = (() => { const p = [], n = [], u = [], ix = [], NA = 72, H = [[0, .012, -1], [.35, .008, -1], [.7, .003, -1], [.93, 0, -1], [1, .012, -.2], [.985, .035, .5], [.93, .06, .8], [.80, .10, .7], [.68, .18, .3], [.62, .30, .1]];
  H.forEach(([rr, y, ny], i) => { for (let k = 0; k <= NA; k++) { const a = k / NA * 6.2832, c = Math.cos(a), sn = Math.sin(a), dal = 1 + (.018 * Math.sin(a * 3 + 1) + .012 * Math.sin(a * 7)) * rr; p.push(c * rr * .37 * dal * (1 - .10 * sn), y, sn * rr * .47 * dal + .02); const q = Math.sqrt(1 - ny * ny); n.push(c * q, ny, sn * q); u.push(rr, i < 4 ? 0 : 1); } });
  for (let i = 0; i < H.length - 1; i++)for (let k = 0; k < NA; k++) { const a = i * (NA + 1) + k; ix.push(a, a + NA + 1, a + 1, a + 1, a + NA + 1, a + NA + 2); }
  for (const s of [-1, 1]) { const o = p.length / 3; for (let i = 0; i <= 8; i++)for (let k = 0; k <= 6; k++) { const t = i / 8, a = k / 6 * 6.2832, r = .020 * (1 - t * .8); p.push(s * (.09 + t * .11 + t * t * .05) + Math.cos(a) * r, .06 + t * .07 + Math.sin(a) * r, .40 + t * .24); n.push(Math.cos(a), Math.sin(a), 0); u.push(.9, 1); } for (let i = 0; i < 8; i++)for (let k = 0; k < 6; k++) { const a = o + i * 7 + k; ix.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uvk', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; })();
const kabuk = { trokus: [canG('trokus'), salM(canD('trokus'))], ari: [canG('ari'), salM(canD('ari'))] }, ayakM = salM({ d: duzN, n: duzN }, 1);
// yuzey: 'on' ve 'sag' cam, 'kum'
const salyangozlar = [['trokus', .46, 'on', -6.3, 1.7, .5], ['trokus', .40, 'sag', .4, 2.6, 2.2], ['trokus', .42, 'on', 6.6, .95, -1.2], ['ari', .17, 'kum', -1.55, 1.9, 1], ['ari', .15, 'kum', 3.7, 2.2, 4], ['ari', .16, 'kum', -6.6, 1.9, 2]].map(([tur, boy, yz, a, b, yon]) => {
  const o = new T.Mesh(...kabuk[tur]), f = new T.Mesh(ayakG, ayakM); for (const m of [o, f]) { m.name = 'salyangoz'; m.frustumCulled = false; m.matrixAutoUpdate = false; tank.add(m); } return { tur, boy, yz, a, b, yon, yonH: yon, sure: rast() * 9, hiz: 0, o, f }; });
const _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(), _m = new T.Matrix4();
function surun(s, dt) {
  s.sure -= dt; if (s.sure < 0) { s.sure = 8 + rast() * 22; s.dur = rast() < .35; s.yonH = s.yon + (rast() - .5) * 1.8; } const top = s.dur ? 0 : s.tur === 'ari' ? .035 : .022; s.hiz += (top - s.hiz) * Math.min(1, dt); const sd = Math.atan2(Math.sin(s.yonH - s.yon), Math.cos(s.yonH - s.yon)), se = s.hiz / (.55 * s.boy); /* salyangoz da ancak ilerlerken, genis bir yayla doner */ s.yon += Math.max(-se, Math.min(se, sd * .25)) * dt;
  const da = Math.sin(s.yon) * s.hiz * dt, db = Math.cos(s.yon) * s.hiz * dt, na = s.a + da, nb = s.b + db;
  const uy = s.yz === 'kum' ? acikKum(na, nb, .12) : s.yz === 'on' ? Math.abs(na) < W - .4 && Math.abs(na) > 4.4 && nb > .75 && nb < SU - .5 : Math.abs(na) < DP - .4 && nb > .8 && nb < SU - .5;
  if (uy) { s.a = na; s.b = nb; } else { s.yonH = s.yon + .6; s.dur = false; s.yon += dt * .13; }
  if (s.yz === 'kum') { const e = .06; _y.set(kumY(s.a - e, s.b) - kumY(s.a + e, s.b), 2 * e, kumY(s.a, s.b - e) - kumY(s.a, s.b + e)).normalize(); _z.set(Math.sin(s.yon), 0, Math.cos(s.yon)); } else if (s.yz === 'on') { _y.set(0, 0, -1); _z.set(Math.sin(s.yon), Math.cos(s.yon), 0); } else { _y.set(-1, 0, 0); _z.set(0, Math.cos(s.yon), Math.sin(s.yon)); }
  _x.crossVectors(_y, _z).normalize(); _z.crossVectors(_x, _y); const nb2 = 1 + Math.sin(U.uT.value * 1.3 + s.boy * 90) * .03 * (s.hiz / .03); const k = s.yz === 'kum' ? [s.a, kumY(s.a, s.b) - .004, s.b] : s.yz === 'on' ? [s.a, s.b, DP - .012] : [W - .012, s.b, s.a];
  _m.makeBasis(_x.clone().multiplyScalar(s.boy), _y.clone().multiplyScalar(s.boy), _z.clone().multiplyScalar(s.boy * nb2)).setPosition(...k); s.f.matrix.copy(_m); s.f.matrixWorldNeedsUpdate = true; _m.makeBasis(_x.multiplyScalar(s.boy), _y.clone().multiplyScalar(s.boy), _z.multiplyScalar(s.boy)).setPosition(k[0] + _y.x * s.boy * .055, k[1] + _y.y * s.boy * .055, k[2] + _y.z * s.boy * .055); s.o.matrix.copy(_m); s.o.matrixWorldNeedsUpdate = true;
}

/* ---------- yan camlarin ic yansimasi: sahnenin aynali kopyasi, yalniz cam icinde gorunur ---------- */
const suz = (o, tut) => { // tut(x,y): bu koseyi iceren ucgenler kalir
  const g = o.geometry, n = new T.BufferGeometry(), p = g.attributes.position, m = o.material.uniforms; for (const k in g.attributes) n.setAttribute(k, g.attributes[k]);
  const ix = g.index.array, c = []; const lo = m.uLo?.value, ol = m.uOl?.value; for (let i = 0; i < ix.length; i += 3) { const a = ix[i]; if (tut(p.array[a * 4] / 65535 * ol.x + lo.x, p.array[a * 4 + 1] / 65535 * ol.y + lo.y)) c.push(ix[i], ix[i + 1], ix[i + 2]); }
  n.setIndex(new T.BufferAttribute(new Uint32Array(c), 1)); return n; };
const ornekSuz = (o, s) => { const g = o.geometry; if (!g.isInstancedBufferGeometry) return g; const n = new T.InstancedBufferGeometry(), ip = g.attributes.ip.array, k = []; for (let i = 0; i < g.instanceCount; i++) if (ip[i * 3] * s > 3.6) k.push(i); n.setIndex(g.index); for (const a in g.attributes) { const A = g.attributes[a]; if (!A.isInstancedBufferAttribute) { n.setAttribute(a, A); continue; } const z = A.itemSize, v = new Float32Array(k.length * z); k.forEach((i, j) => v.set(A.array.subarray(i * z, i * z + z), j * z)); n.setAttribute(a, new T.InstancedBufferAttribute(v, z)); } n.instanceCount = k.length; return n; };
const ust = new T.Group(); sahne.add(ust); ust.visible = false; // su yuzeyi yansimasina giren ust kesim
tank.children.forEach(o => { if (o.material.uniforms?.uLo) { if (o.name === 'kum') return; const m = new T.Mesh(suz(o, (x, y) => y > 2.7), o.material); m.frustumCulled = false; ust.add(m); } });
const aynalar = [];
if (!MOBIL) for (const s of [-1, 1]) {
  const g = new T.Group(); g.scale.x = -1; g.position.x = 2 * W * s; g.updateMatrixWorld(); const ters = g.matrixWorld.clone().invert(), hr = new Map(), cift = [];
  tank.children.forEach(o => { if (!o.isMesh) return; if (o.name === 'kaya' || 1) { let m = hr.get(o.material); if (!m) { const k = o.material; m = new T.ShaderMaterial({ uniforms: { ...k.uniforms, uAy: { value: W * s } }, vertexShader: k.vertexShader, fragmentShader: k.fragmentShader, side: k.side }); if (m.uniforms.uTersi) m.uniforms.uTersi = { value: ters }; m.stencilWrite = true; m.stencilRef = s < 0 ? 1 : 2; m.stencilFunc = T.EqualStencilFunc; hr.set(o.material, m); } const c = new T.Mesh(o.material.uniforms.uLo ? suz(o, x => x * s > 3.6) : ornekSuz(o, s), m); c.frustumCulled = false; c.renderOrder = -5; c.position.copy(o.position); c.rotation.copy(o.rotation); c.scale.copy(o.scale); g.add(c); if (o.name === 'balik') cift.push([c, o]); if (o.name === 'salyangoz') { c.matrixAutoUpdate = false; cift.push([c, o]); } } });
  sahne.add(g); aynalar.push({ g, cift });
  const maske = new T.Mesh(new T.PlaneGeometry(DP * 2, SU), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilRef: s < 0 ? 1 : 2, stencilZPass: T.ReplaceStencilOp })); maske.rotation.y = Math.PI / 2; maske.position.set(W * s, SU / 2, 0); maske.renderOrder = -10; sahne.add(maske); aynalar[aynalar.length - 1].maske = maske;
  const ton = new T.Mesh(maske.geometry, new T.MeshBasicMaterial({ color: new T.Color(.002, .008, .03), transparent: true, opacity: .38, depthWrite: false, side: T.DoubleSide })); ton.rotation.copy(maske.rotation); ton.position.copy(maske.position); ton.renderOrder = 1; sahne.add(ton);
}

/* ---------- su yuzeyi: alttan bakinca ayna ---------- */
const yanRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }); U.uYan.value = yanRT.texture; const yanK = new T.PerspectiveCamera();
const suM = mat(`varying vec3 vP;uniform sampler2D uYan;uniform mat4 uYanM;
float dal(vec2 p){float t=uT;return sin(p.x*2.1+t*1.3+sin(p.y*1.7+t))*.5+sin(p.y*3.3-t*1.7+p.x*1.1)*.35+(gn(vec3(p*2.6,t*.9))-.5)*1.6+(gn(vec3(p*6.5+t*.4,t*1.4))-.5)*.7;}
void main(){vec2 e=vec2(.03,0.);float a=dal(vP.xz);vec2 g=vec2(dal(vP.xz+e.xy)-a,dal(vP.xz+e.yx)-a)/.03*.035;vec3 V=normalize(cameraPosition-vP);bool alt=V.y<0.;vec3 N=normalize(vec3(-g.x,1.,-g.y));
 vec4 q=uYanM*vec4(vP+vec3(g.x,0.,g.y)*1.6,1.);vec2 u=q.xy/q.w*.5+.5;u.y+=g.y*.10;vec3 r=texture2D(uYan,clamp(u,.002,.998)).rgb;
 float ped=0.;for(int i=0;i<3;i++){vec2 d=vP.xz+g*7.-vec2((float(i)-1.)*4.6,.3);ped+=exp(-dot(d*vec2(.75,1.1),d*vec2(.75,1.1)));}
 float cz=pow(clamp(abs(g.x)*2.2+abs(g.y)*2.6,0.,1.),2.2);
 vec3 o=alt?r*.92+LED*(ped*.16+cz*.55*(.3+ped)):mix(vec3(.01,.04,.13),LED,.10+ped*.35+cz*.3);
 gl_FragColor=vec4(alt?sis(o,vP,cameraPosition):o,1.);}`, {}, 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', { side: T.DoubleSide });
const su = new T.Mesh(new T.PlaneGeometry(W * 2, DP * 2), suM); su.rotation.x = -Math.PI / 2; su.position.y = SU; sahne.add(su);

/* ---------- oda, dolap, cam ---------- */
const oda = new T.Group(); sahne.add(oda);
const duz = (fs, ek) => new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP;varying vec2 vU;varying vec3 vN;void main(){vU=uv;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: ORTAK + 'varying vec3 vP,vN;varying vec2 vU;' + fs, ...ek });
const ekle = (g, m, x, y, z, ro = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.renderOrder = ro; oda.add(o); return o; };
ekle(new T.PlaneGeometry(70, 40), duz(`void main(){float y=vP.y-6.4;float g=0.;for(int i=0;i<3;i++){float x=vP.x-(float(i)-1.)*4.6;g+=exp(-(x*x)*.034)/(1.+y*y*.24);}float n=fbm(vP*vec3(9.,9.,1.))*.10+fbm(vP*vec3(.5,.35,1.))*.35+.72;float yan=exp(-abs(vP.x)*.05);gl_FragColor=vec4((vec3(.034,.105,.32)*g*.42+vec3(.004,.010,.032)*yan)*n,1.);}`), 0, 4, -4.6);
const dolapM = duz(`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float d=.5-vP.y;float yuzey=fbm(vec3(vP.x*.7,vP.y*14.,vP.z))*.4+.8;vec3 c=vec3(.0045,.005,.008)*yuzey;c+=vec3(.012,.035,.12)*exp(-d*1.1)*max(0.,N.z)*.5*yuzey;c+=vec3(.05,.12,.40)*max(0.,N.y)*.10*yuzey;float ck=smoothstep(.018,.0,abs(abs(vP.x)-2.7))+smoothstep(.018,.0,abs(vP.y+.55));c*=1.-clamp(ck,0.,1.)*.75*step(.5,N.z);gl_FragColor=vec4(c,1.);}`);
ekle(new T.BoxGeometry(16.4, 9, 6.4), dolapM, 0, -4.62, 0);
const silikon = duz(`void main(){vec3 N=normalize(vN);float k=smoothstep(3.,5.6,vP.y);gl_FragColor=vec4(vec3(.0035,.004,.006)+vec3(.006,.020,.07)*k*(.4+.6*max(0.,N.z)),1.);}`);
for (const x of [-1, 1]) for (const z of [-1, 1]) ekle(new T.BoxGeometry(.17, H + .1, .17), silikon, x * (W + .05), H / 2 - .02, z * (DP + .03));
ekle(new T.BoxGeometry(W * 2 + .3, .16, .12), silikon, 0, -.03, DP + .06);
// cam ust kenari: isigi icinde tasir
const kenar = duz(`void main(){float n=gn(vec3(vP.x*3.,0.,1.))*.5+gn(vec3(vP.x*17.,vP.y*40.,3.))*.5;float ped=0.;for(int i=0;i<3;i++){float x=vP.x-(float(i)-1.)*4.6;ped+=exp(-x*x*.16);}float v=smoothstep(0.,.5,vU.y);gl_FragColor=vec4((vec3(.05,.24,.95)*(.30+ped*.75)*(.55+n*.7)+vec3(.35,.6,1.)*pow(clamp(vU.y,0.,1.),10.)*ped*.7)*(.80+v*.2),1.);}`);
ekle(new T.BoxGeometry(W * 2 + .2, .13, .14), kenar, 0, H + .02, DP + .05); ekle(new T.BoxGeometry(W * 2 + .2, .10, .14), kenar, 0, H + .02, -DP - .05);
for (const x of [-1, 1]) ekle(new T.BoxGeometry(.13, .10, DP * 2), kenar, x * (W + .04), H + .02, 0);
for (const x of [-2.4, 2.4]) ekle(new T.BoxGeometry(.75, .07, DP * 2), kenar, x, H - .06, 0);
// armatur
const arm = duz(`void main(){vec3 N=normalize(vN);vec3 c=vec3(.004,.005,.008)+vec3(.01,.03,.10)*max(0.,-N.y);gl_FragColor=vec4(c,1.);}`), ledM = duz(`void main(){vec2 u=fract(vU*vec2(9.,4.))-.5;float d=smoothstep(.36,.1,length(u));gl_FragColor=vec4(vec3(.16,.42,1.)*(.8+d*9.),1.);}`);
for (const x of [-4.6, 0, 4.6]) { ekle(new T.BoxGeometry(2.7, .28, 1.5), arm, x, 8.35, .3); const l = ekle(new T.PlaneGeometry(2.4, 1.2), ledM, x, 8.2, .3); l.rotation.x = Math.PI / 2; }
// on cam: oda yansimasi, su cizgisi, kurumus tuz izleri
const onCam = ekle(new T.PlaneGeometry(W * 2, H), duz(`void main(){vec3 V=normalize(vP-cameraPosition);vec3 r=reflect(V,vec3(0.,0.,1.));vec2 q=vP.xy+r.xy/max(.05,r.z)*14.;
 float pen=smoothstep(1.6,1.1,abs(q.x-11.))*smoothstep(3.6,2.9,abs(q.y-5.));pen*=1.-.8*smoothstep(.10,.03,abs(q.x-11.));float fr=.03+.97*pow(max(0.,1.-abs(V.z)),5.);
 vec3 c=vec3(.10,.13,.22)*pen*fr*.6+vec3(.010,.020,.045)*fr*2.;
 float b=vP.y-SU;float m=exp(-pow((b+sin(vP.x*3.+uT*1.4)*.008)/.022,2.));c+=LED*m*.42*(.5+.5*gn(vec3(vP.x*4.,uT*.6,0.)));
 float tuz=smoothstep(.60-.25*uDur.w,.80-.2*uDur.w,fbm(vec3(vP.x*5.,vP.y*3.,2.)))*exp(-abs(b-.08)*7.)*(1.+uDur.w*2.5);c+=vec3(.05,.09,.18)*tuz;
 float leke=smoothstep(.55,.8,fbm(vec3(vP.xy*.6,4.)))*.0035;c+=LED*leke;
 gl_FragColor=vec4(c,1.);}`, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthWrite: false }), 0, H / 2, DP + .03, 20);

const yosunCam = ekle(new T.PlaneGeometry(W * 2, SU - CY), new T.ShaderMaterial({ uniforms: { ...U, uCam: { value: camT } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vP;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: ORTAK + `varying vec3 vP;varying vec2 vU;uniform sampler2D uCam;void main(){vec2 k=vec2(${D.NX}.,${D.NY}.);vec2 e=(vec2(gn(vec3(vP.xy*5.,1.)),gn(vec3(vP.xy*5.,7.)))-.5)*.9/k;float v=texture2D(uCam,vU+e).r;
 float n=fbm(vec3(vP.xy*2.1,3.))*.55+gn(vec3(vP.xy*13.,5.))*.25+gn(vec3(vP.xy*34.,8.))*.20;float iz=gn(vec3(vP.x*22.,vP.y*1.6,2.));n=clamp((n*.88+iz*.12-.5)*1.9+.5,0.,1.);
 float ince=smoothstep(.10,1.,v)*.34*(.4+1.1*n),es=.98-v*.72,leke=smoothstep(es,es+.34,n)*.80*smoothstep(.02,.2,v);float a=clamp(max(ince,leke),0.,.86)*smoothstep(0.,.10,vU.y);
 float ped=0.;for(int i=0;i<3;i++){float x=vP.x-(float(i)-1.)*4.6;ped+=exp(-x*x*.12);}vec3 c=mix(vec3(.030,.085,.024),vec3(.050,.070,.018),gn(vec3(vP.xy*3.,9.)))*(.35+1.1*n)*(.45+.75*vP.y/SU)*(.5+.6*ped);gl_FragColor=vec4(c,a);}` }), 0, (SU + CY) / 2, DP - .035, 19);

/* ---------- isik huzmeleri ve su icinde suzulenler ---------- */
const huzme = new T.Group(); sahne.add(huzme); const hzM = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: ORTAK + `varying vec3 vP;void main(){float y=vP.y/SU;float o=0.;for(int i=0;i<3;i++){float cx=(float(i)-1.)*4.6;float x=(vP.x-cx)/(1.6-y*.55);o+=exp(-x*x*.55)*(gn(vec3(x*2.6+vP.z*3.,uT*.22,float(i)*7.+vP.z))*.55+gn(vec3(x*7.+vP.z*5.,uT*.4,float(i)*3.))*.45);}o=pow(max(0.,o-.22),1.5);gl_FragColor=vec4(LED*o*pow(clamp(y,0.,1.),1.2)*.045*smoothstep(1.,.96,y),1.);}` });
for (let i = 0; i < (MOBIL ? 3 : 7); i++) { const o = new T.Mesh(new T.PlaneGeometry(W * 2, SU), hzM); o.position.set(0, SU / 2, -2 + i * (MOBIL ? 1.8 : .72)); o.renderOrder = 6; huzme.add(o); }
{ const N = MOBIL ? 350 : 900, p = new Float32Array(N * 3), s = new Float32Array(N); for (let i = 0; i < N; i++) { p.set([(rast() * 2 - 1) * (W - .1), rast() * SU, (rast() * 2 - 1) * (DP - .1)], i * 3); s[i] = rast(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('f', new T.BufferAttribute(s, 1));
  const o = new T.Points(g, new T.ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `uniform float uT,uPx;attribute float f;varying float a;void main(){vec3 p=position;float t=uT;p.x=mod(p.x+${W.toFixed(1)}+t*(.05+f*.07)+sin(t*.4+f*30.)*.2,${(W * 2).toFixed(1)})-${W.toFixed(1)};p.y=mod(p.y-t*.025*f+sin(t*.5+f*50.)*.1,${SU});p.z+=cos(t*.3+f*70.)*.12;a=(.25+f*f*.75)*(.3+.7*p.y/${SU});vec4 v=viewMatrix*vec4(p,1.);gl_PointSize=uPx*(.9+f*f*f*2.6);gl_Position=projectionMatrix*v;}`, fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.35,.55,1.)*a*.34*smoothstep(.5,.1,d),1.);}' })); o.frustumCulled = false; o.renderOrder = 7; sahne.add(o); sahne.userData.toz = o; }

/* ---------- fotograf gibi son islem ---------- */
const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: MOBIL ? 2 : 4, stencilBuffer: true });
// sahne bir kez yumusatilmis hedefe cizilir, sonraki adimlar sade hedeflerde doner (yumusatma her adimda tekrarlanmaz)
const komp = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
const kopya = new ShaderPass(new T.ShaderMaterial({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D tDiffuse;void main(){gl_FragColor=vec4(clamp(texture2D(tDiffuse,v).rgb,0.,24.),1.);}' }), 'yok'); kopya.uniforms.tDiffuse.value = rt.texture; komp.addPass(kopya); const parilti = new UnrealBloomPass(new T.Vector2(4, 4), .34, .75, .72); komp.addPass(parilti);
const son = new ShaderPass(new T.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, uT: U.uT, uC: { value: new T.Vector2() }, uPoz: { value: 1.75 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D tDiffuse;uniform float uT,uPoz;uniform vec2 uC;
 float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
 void main(){vec2 d=v-.5;float r=dot(d,d);vec2 k=d*r*.0035;vec3 c=vec3(texture2D(tDiffuse,v+k).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-k).b);
 c*=uPoz*(1.-r*.75);c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
 float g=h(v*uC+fract(uT)*61.)+h(v*uC+fract(uT)*37.+9.)-1.;c+=g*.022*(1.-.6*c.g);gl_FragColor=vec4(c,1.);}` })); komp.addPass(son);

/* ---------- kamera ---------- */
const bak = { x: 0, y: 2.75, yk: 1, hx: 0, hy: 2.75, hyk: 1 };
if (Q.has('x')) { bak.x = bak.hx = +Q.get('x'); bak.y = bak.hy = +Q.get('y'); bak.yk = bak.hyk = +Q.get('z'); }
/* ---------- destekle gelen baliklar: modeli o an yuklenir, su yuzeyinden birakilir ---------- */
const turYukle = k => (turYukle[k] ||= (async () => { const e = await (await al(`modeller/tur_${k}.json`)).json(), b = await (await al(`modeller/tur_${k}.bin`)).arrayBuffer(), g = new T.BufferGeometry(), F = (o, n) => new Float32Array(b, o, n);
  g.setAttribute('position', new T.BufferAttribute(F(e.pos, e.n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(F(e.nrm, e.n * 3), 3)); g.setAttribute('uvk', new T.BufferAttribute(F(e.uv, e.n * 2), 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(b, e.idx, e.t * 3), 1));
  TUR[k] = { g, d: { d: cevrik(`modeller/tur_${k}_d.jpg`, 1), n: cevrik(`modeller/tur_${k}_n.jpg`) }, pek: e.pek, yz: e.yz, pul: 0, isik: e.isik || 1.4, goz: e.goz }; })().catch(() => { TUR[k] = TUR.kardinal; })); // model yoksa sahne bozulmaz
const gelenler = new Set(); async function balikGel(k, torenle, ad) {
  if (gelenler.has(k) || baliklar.length >= 12) return; gelenler.add(k); await turYukle(k); const b0 = TURLER.find(x => x.k === k), i = baliklar.length, x = torenle ? .4 : -3 + (i * 2.3) % 6;
  const b = balikKur(k, b0.boy, i, new T.Vector3(x, torenle ? SU - .45 : (b0.y[0] + b0.y[1]) / 2, 1.5)); b.t0 = b0; baliklar.push(b); U.uBn.value = baliklar.length;
  aynalar.forEach((a, q) => { const o = b.o, k = o.material, m = new T.ShaderMaterial({ uniforms: { ...k.uniforms, uAy: { value: W * (q ? 1 : -1) }, uTersi: { value: a.g.matrixWorld.clone().invert() } }, vertexShader: k.vertexShader, fragmentShader: k.fragmentShader, side: k.side }); m.stencilWrite = true; m.stencilRef = q ? 2 : 1; m.stencilFunc = T.EqualStencilFunc; const c = new T.Mesh(o.geometry, m); c.frustumCulled = false; c.renderOrder = -5; c.scale.copy(o.scale); a.g.add(c); a.cift.push([c, o]); });
  if (torenle) { b.yon = 0; b.egim = .5; b.vy = -.5; b.hedef.set(x, 3, 1.9); b.tempo = .3; b.sure = 5; kabNok = [x, SU - .15, 1.5]; kabSure = 1.6; bak.hx *= .2; const e = document.createElement('div'); e.className = 'baska yeni'; e.textContent = ad; document.getElementById('adlar').append(e); b.etiket = { e, t: 12 }; }
}
const etiketAdim = dt => { for (const b of baliklar) if (b.etiket) { const q = b.etiket; if ((q.t -= dt) < 0) { q.e.remove(); b.etiket = null; continue; } _pr.copy(b.o.position); _pr.y += .5 * b.boy; _pr.project(kam); q.e.style.transform = `translate(-50%,-100%) translate(${((_pr.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - _pr.y * .5) * innerHeight).toFixed(1)}px)`; q.e.style.opacity = Math.min(1, q.t); } };
function kamKur() {
  const as = kam.aspect; kam.fov = 27; const tn = Math.tan(kam.fov * Math.PI / 360); const tam = Math.min(Math.max(8.4 / tn / as, 3.6 / tn), as < 1 ? 4.6 / tn : 99); const m = (tam) / bak.yk;
  const gen = m * tn * as, sx = Math.max(0, W + .6 - gen); bak.hx = Math.max(-sx, Math.min(sx, bak.hx)); bak.hy = Math.max(.8, Math.min(4.4, bak.hy));
  if (as < 1) kam.setViewOffset(innerWidth, innerHeight, 0, Math.round(innerHeight * .035), innerWidth, innerHeight); else kam.clearViewOffset();
  kam.position.set(bak.x * .86, bak.y * .6 + 1.75, DP + m); kam.lookAt(bak.x, bak.y - .05, DP - 1.2);
}
// miknatisli cam silecegi: parmagin gectigi yeri temizler
const silecek = new T.Group(); { const g = new T.BoxGeometry(1.02, .60, .24, 10, 8, 4), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-.41, Math.min(.41, v.x)), Math.max(-.20, Math.min(.20, v.y)), Math.max(-.05, Math.min(.05, v.z))); v.sub(c); if (v.length() > .001) v.setLength(Math.min(v.length(), .10)); v.add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  const m = duz(`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);vec2 q=vU-.5;float yaz=smoothstep(.012,.004,abs(abs(q.y)-.17))*step(abs(q.x),.34)*step(.6,N.z);vec3 c=vec3(.012,.014,.019)*(.8+.4*gn(vP*60.));c+=vec3(.05,.12,.36)*max(0.,N.y)*.8+vec3(.03,.06,.15)*pow(max(0.,1.-dot(N,V)),2.)+LED*parla(N,V,26.)*.35+LED*yaz*.05;gl_FragColor=vec4(c,1.);}`); const o = new T.Mesh(g, m); o.renderOrder = 22; silecek.add(o); } silecek.position.set(0, 2.6, DP + .17); silecek.visible = false; sahne.add(silecek);
// kum supurgesi: kuma daldirilan seffaf boru, icinden tortu cekilir
const supurge = new T.Group(); { const g = new T.CylinderGeometry(.17, .17, 1.15, 28, 1, true), m = duz(`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float f=pow(1.-abs(dot(N,V)),2.2);float ak=gn(vec3(vU.x*16.,vU.y*7.-uT*5.5,2.))*.6+gn(vec3(vU.x*34.,vU.y*19.-uT*8.,5.))*.4;float t=smoothstep(.50,.72,ak)*(1.-vU.y*.55);vec3 c=mix(vec3(.10,.20,.42)*(.25+f),vec3(.20,.14,.08)*.8,t);c+=LED*(f*.55+smoothstep(.03,.0,abs(vU.x-.62))*.35)+LED*step(.975,vU.y)*.25;gl_FragColor=vec4(c,clamp(.10+f*.55+t*.75,0.,.92));}`, { transparent: true, depthWrite: false, side: T.DoubleSide }); const a = new T.Mesh(g, m); a.position.y = .52; a.renderOrder = 8; supurge.add(a);
  const yol = new T.CatmullRomCurve3([[0, 1.08, 0], [.03, 1.5, 0], [.22, 2.6, -.15], [.1, 4, -.3], [.3, 6.4, -.2]].map(q => new T.Vector3(...q))), h = new T.Mesh(new T.TubeGeometry(yol, 50, .055, 10), duz(`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float f=pow(1.-abs(dot(N,V)),2.);gl_FragColor=vec4(vec3(.012,.018,.03)+LED*(f*.22+parla(N,V,30.)*.4),1.);}`)); h.renderOrder = 0; supurge.add(h); } supurge.visible = false; sahne.add(supurge);
/* tek dokunusla temizlik: silecek cami serit serit, supurge kumu bastan sona gezer; herkes ayni anda gorur */
const _pr = new T.Vector3();
const TEMIZ = {
  cam: { o: silecek, sn: 9, nx: D.NX, ny: D.NY, y0: CY, y1: SU, rx: .95, ry: .62, etiket: .62, yol: t => { const n = 5, q = Math.min(n - 1e-6, t * n), i = Math.floor(q), f = q - i, g = f * f * (3 - 2 * f); return [(i % 2 ? 1 - 2 * g : 2 * g - 1) * (W - .7), SU - .5 - (i + Math.max(0, (f - .9) * 10)) * (SU - 1.05) / n]; } },
  kum: { o: supurge, sn: 9, nx: D.KX, ny: D.KZ, y0: -.3, y1: DP, rx: .6, ry: 9, etiket: 1.35, yol: t => [(t * 2 - 1) * (W - .6), 1.5 + Math.sin(t * 34) * .75] }
};
silecek.scale.setScalar(1.5);
const aletKoy = (alan, o, x, y) => { const e = (o.position.x - x) * .8; if (alan === 'cam') { o.rotation.z += (Math.max(-.12, Math.min(.12, e)) - o.rotation.z) * .2; o.position.set(x, y, DP + .22); } else { o.rotation.z += (Math.max(-.2, Math.min(.2, e)) - o.rotation.z) * .2; while (y < DP - .3 && (engel(x, y) - kumY(x, y) > .14 || Math.hypot(x - EV.x, y - EV.z) < 1.25)) y += .06; const z = o.visible ? o.position.z + (y - o.position.z) * .25 : y; o.position.set(x, kumY(x, z) - .06, z); } }; // boru mercana degil onundeki kuma iner
const seferBas = (alan, eski, ad) => { const A = TEMIZ[alan]; seferBit(alan); const e = document.createElement('div'); e.className = 'baska'; e.textContent = ad; document.getElementById('adlar').append(e); seferler[alan] = { t: 0, eski: Float32Array.from(eski), e }; aletKoy(alan, A.o, ...A.yol(0)); A.o.visible = true; };
const seferBit = alan => { const s = seferler[alan]; if (!s) return; s.e.remove(); TEMIZ[alan].o.visible = false; delete seferler[alan]; camYaz(); };
const seferAdim = dt => { for (const alan in seferler) { const A = TEMIZ[alan], s = seferler[alan]; const adet = Math.max(1, Math.ceil(dt / .02)); for (let q = 0; q < adet; q++) { s.t += dt / adet / A.sn; if (s.t >= 1) break; const [x, y] = A.yol(s.t); for (let j = 0; j < A.ny; j++)for (let i = 0; i < A.nx; i++) if (Math.abs((i + .5) / A.nx * 2 * W - W - x) < A.rx && Math.abs(A.y0 + (j + .5) / A.ny * (A.y1 - A.y0) - y) < A.ry) s.eski[j * A.nx + i] = 0; } if (s.t >= 1) { seferBit(alan); continue; }
  aletKoy(alan, A.o, ...A.yol(s.t)); camYaz(); _pr.copy(A.o.position); _pr.y += A.etiket; _pr.project(kam); s.e.style.transform = `translate(-50%,-100%) translate(${((_pr.x * .5 + .5) * innerWidth).toFixed(1)}px,${((.5 - _pr.y * .5) * innerHeight).toFixed(1)}px)`; } };
/* tanktan gelen haberler */
function haberAl(m) {
  if (m.t === 'is' && TEMIZ[m.o.k]) seferBas(m.o.k, Array.from(m.o.k === 'cam' ? camV : kumV, v => v / 255), adi(m.o.ad)); if (m.d) { T_.d = m.d; camYaz(); } if (m.simdi && !DENEME) T_.ek = m.simdi - Date.now();
  if (m.t === 'is') { const { k, r, n } = m.o; if (k === 'yem') yemDok(1 - r.artan, n); if (k === 'mercan') tozDok(); if (k === 'su') kabSure = 5; if (k === 'tatli') kabSure = 2; if (k === 'mineral') { bulut = .42; kabSure = 1; } if (k === 'filtre') { bulut = .14; kabSure = 3; } }
  if (m.t === 'tam') for (const g of m.halk.gelen) balikGel(g.k, false); if (m.t === 'gel') balikGel(m.o.r.k, true, TURLER.find(x => x.k === m.o.r.k).ad);
  arayuz ? arayuz.olay(m) : olaylar.push(m);
}
const olaylar = [];
let sur = null; const parmak = new Map(); let ac = 0;
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); parmak.set(e.pointerId, [e.clientX, e.clientY]); ac = 0;  };
cv.onpointermove = e => {  const o = parmak.get(e.pointerId); if (!o) return; const k = 2 * Math.tan(kam.fov * Math.PI / 360) * (kam.position.z - DP) / innerHeight; if (parmak.size === 1) { bak.hx -= (e.clientX - o[0]) * k; bak.hy += (e.clientY - o[1]) * k; } parmak.set(e.pointerId, [e.clientX, e.clientY]); if (parmak.size === 2) { const [a, b] = [...parmak.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ac) bak.hyk = Math.max(1, Math.min(4, bak.hyk * u / ac)); ac = u; } };
cv.onpointerup = cv.onpointercancel = e => { parmak.delete(e.pointerId); ac = 0; };
cv.addEventListener('wheel', e => { e.preventDefault(); bak.hyk = Math.max(1, Math.min(4, bak.hyk * Math.exp(-e.deltaY * .001))); }, { passive: false });
let kalite = Math.min(devicePixelRatio, MOBIL ? 1.5 : 1.75);
function boyut() { const w = innerWidth, h = innerHeight; R.setPixelRatio(1); const a = Math.round(w * kalite), b = Math.round(h * kalite); R.setSize(a, b, false); komp.setSize(a, b); rt.setSize(a, b); son.uniforms.uC.value.set(a, b); yanRT.setSize(a >> 1, b >> 1); kam.aspect = w / h; sahne.userData.toz.material.uniforms.uPx.value = b / 560; kabO.material.uniforms.uPx.value = b / 1080; }
addEventListener('resize', () => { boyut(); ciz(); }); boyut();

function ciz() {
  for (const a of aynalar) for (const [c, o] of a.cift) { if (o.matrixAutoUpdate) { c.position.copy(o.position); c.rotation.copy(o.rotation); } else { c.matrix.copy(o.matrix); c.matrixWorldNeedsUpdate = true; } }
  kamKur(); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); R.info.reset();
  R.setRenderTarget(kosRT); R.render(kosS, kosK);
  if (kam.position.y < SU) { // yuzeyin altindaki ayna goruntusu
    const y2 = 2 * SU - kam.position.y; yanK.copy(kam); yanK.position.y = y2; yanK.up.set(0, -1, 0); const d = new T.Vector3(0, 0, -1).applyQuaternion(kam.quaternion); yanK.lookAt(yanK.position.x + d.x, y2 - d.y, yanK.position.z + d.z); yanK.updateMatrixWorld(); U.uYanM.value.multiplyMatrices(yanK.projectionMatrix, yanK.matrixWorldInverse);
    const g = [su, oda, huzme, sahne.userData.toz, ...tank.children.filter(o => o.name && o.name !== 'balik'), ...aynalar.flatMap(a => [a.g, a.maske])]; g.forEach(o => o.visible = false); ust.visible = true; R.setRenderTarget(yanRT); R.clear(); R.render(sahne, yanK); g.forEach(o => o.visible = true); ust.visible = false;
  }
  R.setRenderTarget(rt); R.clear(); R.render(sahne, kam); R.setRenderTarget(null); komp.render();
}
function adim(dt) { U.uT.value += dt; baliklar.forEach((b, i) => yuz(b, dt, i)); salyangozlar.forEach(s => surun(s, dt)); yemAdim(dt); kabAdim(dt); durumAdim(dt); seferAdim(dt); etiketAdim(dt); const k = 1 - Math.exp(-dt * 7); bak.x += (bak.hx - bak.x) * k; bak.y += (bak.hy - bak.y) * k; bak.yk += (bak.hyk - bak.yk) * k; }
await new Promise(r => { T.DefaultLoadingManager.onLoad = r; setTimeout(r, 15000); });
const son0 = Q.has('t') ? +Q.get('t') : 3; for (let i = 0; i < son0 * 30; i++) adim(1 / 30);
arayuz = arayuzKur({ T_, D, deneme: DENEME, is: k => hat.is(k), oy: k => hat.oy(k), kir: alan => { const v = alan === 'cam' ? camV : kumV; let t = 0; for (const x of v) t += x; return t / v.length / 255; }, ileri: h => T_.hiz = h, sifirla: () => { const z = D.yeni(T_.simdi()); Object.assign(T_.d, z); camYaz(); } });
hat = await baglan({ tek: DENEME || DUR, kayitsiz: DENEME || DUR, saat: T_.simdi, veri: DENEME || DUR ? { d: T_.d } : null, al: haberAl, turler: Q.has('sahte') ? TURLER : undefined }); arayuz.hat(hat); arayuz.ciz();
window.resif = { balikGel, kab: () => kabSure, arayuz, hat, seferler, T_, D, yemDok, tozDok, yemler, kam, salyangozlar, kumY, acikKum, U, bak, baliklar, R, sahne, ciz, adim, zemin, EV, son, parilti, komp, rt }; if (DENEME && Q.has('ihmal')) window.resif.oyna = (await import('./cekim.js')).ihmalKur({ T_, D, hat, sifirla: () => { Object.assign(T_.d, D.yeni(T_.simdi())); camYaz(); arayuz.ciz(); } });
ciz(); document.getElementById('y').classList.add('g'); window.hazir = true;
const SINIR = Q.has('hiz') ? 0 : 1000 / 45; let on = performance.now(), say = 0, top = 0;
if (!Q.has('dur')) R.setAnimationLoop(t => { if (t - on < SINIR) return; const dt = Math.min(.05, (t - on) / 1000); top += t - on; on = t; adim(dt); ciz(); if (++say === 60) { window.fps = 60000 / top; if (window.fps < 27 && kalite > .8) { kalite *= .85; boyut(); ciz(); } say = top = 0; } });
