// Screen-space rays share a horizon and lunar direction. Output is display-referred
// so the daytime sky's ACES exposure cannot dim the moon or crush the shadows.
export const nightFragment = /* glsl */ `
varying vec2 vUv;
uniform float aspect, time, phase, storm, drift, heightPx;
uniform sampler2D lunarMap, waves;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float stars(vec2 p,float scale) {
  vec2 grid=p*scale, cell=floor(grid);
  float seed=hash(cell);
  vec2 offset=.15+.7*vec2(hash(cell+4.),hash(cell+7.));
  float d=length(fract(grid)-offset)*heightPx/scale;
  float brightness=smoothstep(.79,1.,seed);
  return brightness*(.7+.25*sin(seed*202.+time*(.5+seed)))*
    (exp(-d*d/(.55+brightness))+.13*exp(-d*d*.12));
}
void main(){
  vec2 p=(vUv-.5)*vec2(aspect,1.);
  p.y+=.012+drift*.003*sin(time*.65);
  vec2 center=vec2(-min(.235,aspect*.17),.257);
  vec3 light=normalize(vec3(center,1.));
  vec3 silver=vec3(.73,.87,1.);
  float illumination=.6+.4*cos(phase);
  float dist=length(p-center);
  float radius=min(.049,aspect*.084);
  vec3 color;
  if(p.y>0.){
    float haze=exp(-p.y*7.);
    color=mix(vec3(.012,.028,.087),vec3(.16,.29,.43),haze);
    float glow=exp(-dist*5.5);
    color+=silver*illumination*(.19*glow+.28*exp(-abs(dist-radius)*47.));
    color+=vec3(.83,.91,1.)*(stars(p,37.)+stars(p+8.,69.)*.48)
           *smoothstep(.025,.16,p.y)*(1.-glow);
    vec2 q=vec2(p.x*4.+time*.014,p.y*15.);
    float wisp=noise(q)*.54+noise(q*2.16)*.27+noise(q*4.32)*.14+noise(q*9.)*.05;
    float cloud=smoothstep(.46,.86,wisp)*(.23+.7*haze);
    color=mix(color,vec3(.25,.36,.5)+glow*.32,cloud);
    vec2 disk=(p-center)/radius;
    if(length(disk)<1.04){
      vec3 n=normalize(vec3(disk,sqrt(max(0.,1.-dot(disk,disk)))));
      vec2 uv=vec2(.5+atan(n.x,max(.0001,n.z))/6.283185,.5+asin(clamp(n.y,-1.,1.))/3.141593);
      float albedo=texture2D(lunarMap,uv).r;
      float lit=dot(n,vec3(sin(phase),0.,cos(phase)));
      float sunlit=smoothstep(-.035,.045,lit)*(.79+.21*sqrt(max(lit,0.)));
      vec3 moon=vec3(1.,.985,.94)*(.28+albedo*.98)*sunlit+silver*(.13+.11*(1.-sunlit)*albedo);
      color=mix(color,moon,1.-smoothstep(1.-.85/(heightPx*radius),1.+.85/(heightPx*radius),length(disk)));
    }
    color=mix(color,vec3(.055,.082,.135)+wisp*.14+glow*.09,storm*.92);
  } else {
    // Perspective intersection with a horizontal plane, with crossed swell
    // and capillary waves sampled at different physical scales.
    vec3 view=normalize(vec3(-p,-1.));
    vec2 ocean=vec2(p.x,1.);
    ocean*=1.6/max(-p.y,.001);
    vec2 flow=vec2(time*.014,time*.021);
    vec2 a=texture2D(waves,ocean*.019+flow).rg-.5;
    vec2 b=texture2D(waves,ocean.yx*.051-flow*.73).gr-.5;
    vec2 c=texture2D(waves,ocean*.144+flow*1.43).rg-.5;
    vec2 slope=(a*.84+b*.52+c*.29)*(1.+storm*.55);
    slope.y+=.025*sin(ocean.y*2.1+time*1.75+sin(ocean.x));
    vec3 normal=normalize(vec3(slope.x,1.,slope.y));
    vec3 reflected=reflect(-view,normal);
    float shine=max(dot(reflected,light),0.);
    float fresnel=pow(1.-clamp(dot(view,normal),0.,1.),4.);
    float path=exp(-abs(p.x-center.x)*8.);
    color=mix(vec3(.008,.033,.073),vec3(.085,.19,.31),fresnel);
    color+=silver*illumination*(.11*path*fresnel+.27*pow(shine,60.)+1.22*pow(shine,620.))*(1.-storm*.85);
    color=mix(color,vec3(.115,.21,.325)+silver*.14*path*illumination,exp(p.y*96.));
  }
  gl_FragColor=vec4(color+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}
`;
