// The small programs the light layer runs on the graphics chip, in the order it runs them.
// S: the picture. I: the info picture, where red is shadow, green is water, stone or people, and blue is snow.
// Lengths are in pixels; K is one drawing unit. Colours are kept at a quarter so that light can go past white.
export const FULL = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const HEAD = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform float T;
float h21(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.; a*=.5; } return s; }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
`;
// Snow, water, stone and people, each in the light of the shot
export const LIT = HEAD + `
uniform sampler2D S,I; uniform float hy,mode,K,wl; uniform vec3 lamp,moon,gate; uniform vec3 moonC,skin; uniform float dark; uniform float cs,rim,bump,moonR;
vec3 px(vec2 p){ return lin(texture(S,p/R).rgb); }
vec3 inf(vec2 p){ return texture(I,p/R).rgb; }
float ht(vec2 w){ w=w*vec2(.42,.8)+vec2(vn(w*.3)*1.2,0.); return vn(w)*1.5+vn(w*2.1+9.)*.45; }
float ch(vec2 p){ vec3 m=inf(p); return smoothstep(.2,.42,m.g)*(1.-smoothstep(.55,.8,m.g))*(1.-smoothstep(.1,.25,m.b)); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec3 c=px(p), m=inf(p);
  float lum=dot(c,vec3(.3,.6,.1));
  float d=clamp((p.y-hy)/(R.y-hy),.02,1.); float z=1./(d+.12); vec2 w=vec2((p.x/R.x-.5)*z*R.x/K/95., z*2.4);
  // snow: only pale, cold colours on the ground
  float snow=smoothstep(.4,.9,m.b)*smoothstep(.12,.3,lum)*smoothstep(-.02,.05,c.b-c.r*.42);
  if(snow>.01){
    float e=.09*z, h=ht(w); vec3 n=normalize(vec3((h-ht(w+vec2(e,0)))/e,(h-ht(w+vec2(0,e)))/e,2.2));
    // soft shadow: blur grows with the distance from the foot
    float sh=0.; float rad=K*(1.+5.*d); vec2 rx=vec2(rad,0.), ry=vec2(0.,rad*.6);
    if(m.r+inf(p+rx).r+inf(p-rx).r+inf(p+ry).r+inf(p-ry).r>.004) for(int i=0;i<24;i++){ float a=float(i)*2.4, r=sqrt(float(i)/24.)*rad; sh+=inf(p+vec2(cos(a),sin(a)*.6)*r).r; } sh/=24.; sh=smoothstep(.05,.95,sh);
    vec3 md=normalize(vec3((moon.x-p.x)/R.x*1.6,-.9,.75)); float nm=max(0.,dot(n,md));
    vec3 s=c*mix(1.,.62*mix(1.,.2+1.45*nm,.8),bump)*mix(vec3(1),mix(vec3(.78,.86,1.08),moonC,nm),bump);
    s*=mix(vec3(1),vec3(.30,.36,.62),sh*dark);
    // lantern: warm, on the bumps, and a redder glow that spreads further through the snow
    vec2 q=(lamp.xy-p)*vec2(1.,2.1)/K; float r=length(q); vec3 ld=normalize(vec3(q.x/60.,-q.y/60.,.55));
    float fall=lamp.z/(1.+r*r/2600.); s+=c*vec3(1.35,.72,.24)*.62*fall*(.25+1.1*max(0.,dot(n,ld)));
    s+=c*vec3(1.,.3,.12)*lamp.z*.2*exp(-r/105.);
    vec2 g=(gate.xy-p)*vec2(1.,1.5)/K; s+=c*vec3(1.3,.75,.35)*gate.z/(1.+dot(g,g)/3200.)*(.3+max(0.,dot(n,normalize(vec3(g.x/70.,-g.y/70.,.5)))));
    // tiny ice crystals: rough snow, but a few faces catch the light
    vec2 gp=p/(K*2.6); float gl=h21(floor(gp)); float tw=.5+.5*sin(T*2.+gl*4000.); s+=bump*step(.9945,gl)*smoothstep(.5,.15,length(fract(gp)-.5))*tw*tw*(1.-sh*dark)*(.25+vec3(1.,.8,.5)*fall*1.6+.35*moonC*nm);
    c=mix(c,s,snow);
  }
  if(mode>1.5 && m.g>.05){ // still, rippled water that mirrors what stands above it
    float dy=p.y-wl; vec2 rp=vec2(p.x,wl-dy*.92); float far=clamp(dy/(R.y-wl),0.,1.);
    vec2 wv=vec2(p.x/K/(20.+far*30.),dy/K/(2.2+far*9.)); float a=(vn(wv*.7+vec2(T*.12,-T*.35))-.5)*.75, b=(vn(wv*1.6+vec2(-T*.2,T*.5))-.5)*.6;
    vec3 rf=vec3(0); for(int i=-2;i<=2;i++) rf+=px(clamp(rp+vec2((a*26.+b*10.)*K*(.25+far),(b*30.*(.3+far)+float(i)*3.*(.5+far*2.))*K),vec2(0),R)); rf/=5.;
    float fr=mix(.92,.5,far); vec3 deep=vec3(.02,.035,.12); vec3 wc=mix(deep,rf,fr);
    float gx=(p.x-moon.x)/K; wc+=vec3(.8,.64,.48)*exp(-gx*gx/(200.+far*900.))*smoothstep(.5,.62,.47+a+b*.7)*.55;
    c=mix(c,wc,smoothstep(.6,.95,m.g));
  } else if(mode>.5 && mode<1.5 && m.g>.7){ // stone, lit from below, with a normal map made from its own drawing
    float e=1.4*R.x/375.; vec3 L=vec3(.3,.6,.1); float hx=dot(px(p+vec2(e,0))-px(p-vec2(e,0)),L), hyy=dot(px(p+vec2(0,e))-px(p-vec2(0,e)),L);
    float gr=fbm(p/K*.9)-.5; vec3 n=normalize(vec3(-hx*5.+gr*.5,-hyy*5.+gr*.4,1.));
    float up=max(0.,dot(n,normalize(vec3(-.25,.75,.6)))), mo=max(0.,dot(n,normalize(vec3(.8,-.5,.5)))); float low=clamp((p.y-(wl-190.*K))/(190.*K),0.,1.)*step(p.y,wl+12.*K);
    c=c*(.42+.5*mo*moonC)+c*vec3(1.7,1.,.46)*up*mix(.35,1.15,low);
  }
  // lantern light on everything near it, and light boosted past white so it can bloom
  vec2 q=(lamp.xy-vec2(0,14.*K)-p)/K; c*=1.+vec3(1.,.55,.18)*lamp.z*.55*exp(-dot(q,q)/1500.)*(1.-snow)*(1.-smoothstep(.2,.42,m.g));
  c*=1.+.45*smoothstep(.45,.85,lum)*smoothstep(1.15,1.45,c.r/max(c.b,.01))*(1.-snow)*step(m.g,.2)*smoothstep(moonR*1.3,moonR*1.9,length(p-moon.xy)/K);
  // The people: the same light as the place they stand in. The outline alone says which way each part faces.
  float who=smoothstep(.2,.42,m.g)*(1.-smoothstep(.55,.8,m.g))*(1.-smoothstep(.1,.25,m.b));
  if(who>.02){
    vec2 a=lamp.xy-vec2(0,8.*cs)-p, la=normalize(a+.001), lm=normalize(moon.xy-p); float s1=0.,s2=0.,s3=0.;
    for(int i=1;i<=7;i++){ float t=float(i)*3.1*cs; s1+=ch(p+la*t); s2+=ch(p+lm*t); s3+=ch(p-lm*t); }
    s1=1.-s1/7.; s2=1.-s2/7.; s3=1.-s3/7.;
    float near=lamp.z/(1.+dot(a,a)/(cs*cs*2400.)), r1=1.-ch(p+la*2.6*cs), r2=1.-ch(p+lm*2.2*cs);
    vec3 b=c; c=b*skin*(1.-.55*s3);                                  // the scene's own colour, darker on the far side
    c+=b*moonC*.45*s2+b*vec3(1.5,.75,.28)*near*(.22+1.2*s1);          // round shading from the moon and the lantern
    c+=(.10+b*.5)*moonC*vec3(.75,.9,1.15)*r2*rim+vec3(1.,.5,.16)*(.22+b*.6)*r1*near*1.1;  // thin edges of light
    c+=(.018*moonC*s2+vec3(.05,.022,.006)*near*s1);                    // black hair still catches a little
    c+=b*vec3(1.8,1.1,.35)*smoothstep(.35,.7,b.r)*smoothstep(1.5,3.,b.r/max(b.b,.01))*exp(-dot(a,a)/(cs*cs*260.));  // the flame
    c=mix(b,c,who);
  }
  o=vec4(c*.25,1);
}`;
// What is bright enough to glow
export const BRIGHT = HEAD + `uniform sampler2D S; uniform float bars; void main(){ vec2 uv=gl_FragCoord.xy/R; vec3 c=texture(S,uv).rgb*4.; float l=max(c.r,max(c.g,c.b)); float y=1.-uv.y; o=vec4(c*smoothstep(.55,1.3,l)*step(bars,y)*step(y,1.-bars)*.25,1); }`;
export const BLUR = HEAD + `uniform sampler2D S; uniform vec2 D; void main(){ vec3 s=vec3(0); float k=0.; for(int i=-8;i<=8;i++){ float g=exp(-float(i*i)/26.); s+=g*texture(S,(gl_FragCoord.xy+D*float(i))/R).rgb; k+=g; } o=vec4(s/k,1); }`;
// Beams away from L
export const RAYS = HEAD + `uniform sampler2D S; uniform vec2 L; void main(){ vec2 uv=gl_FragCoord.xy/R, d=(L-uv)/40.; vec3 s=vec3(0); float k=1.; uv+=d*h21(gl_FragCoord.xy); for(int i=0;i<40;i++){ s+=texture(S,uv).rgb*k; uv+=d; k*=.965; } vec2 a=(gl_FragCoord.xy-L*R)/R.x; o=vec4(s/22.*smoothstep(.02,.45,length(a)),1); }`;
// Mist, glow, beams, film colours and a little grain
export const OUT = HEAD + `uniform sampler2D S,B,W,G,I; uniform float hy,K,ray,mist,dip; uniform float bars; uniform vec3 lamp,tint;
void main(){
  vec2 uv=gl_FragCoord.xy/R; vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); float y=p.y/R.y;
  if(y<bars||y>1.-bars){ o=vec4(.02,.027,.059,1); return; }
  vec3 c=texture(S,uv).rgb*4.;
  vec2 fp=vec2(p.x/K/150.+T*.06,p.y/K/38.-T*.02); float f=vn(fp)*.6+vn(fp*2.1+17.)*.32; float band=exp(-pow((p.y-hy-6.*K)/(46.*K),2.)); vec2 q=(lamp.xy-p)/K; vec2 mk=texture(I,p/R).gb; float who=smoothstep(.2,.42,mk.x)*(1.-smoothstep(.55,.8,mk.x)), air=1.-.85*who;
  float fg=mist*.55*band*smoothstep(.25,.8,f)*air; c=mix(c,tint+vec3(1.2,.6,.2)*lamp.z*exp(-dot(q,q)/9000.),fg);
  c+=vec3(1.,.5,.16)*lamp.z*.10*exp(-length(q)/40.)*(.6+.8*f)*air;                      // light hanging in the cold air
  c+=(texture(B,uv).rgb*4.*.15+texture(W,uv).rgb*4.*.17+texture(G,uv).rgb*4.*ray*.75)*air;
  c=c*(1.+c*.12)/(1.+c*.42);                                                      // film curve: bright things roll off
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.14); c*=mix(vec3(.86,.97,1.13),vec3(1.09,1.,.90),smoothstep(.04,.5,l));
  vec2 v=uv-.5; c*=(1.-dot(v,v)*.55)*dip;
  c=pow(max(c*1.12,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.22); c+=(h21(gl_FragCoord.xy+fract(T)*91.)-.5)*.012;
  o=vec4(c,1);
}`;
