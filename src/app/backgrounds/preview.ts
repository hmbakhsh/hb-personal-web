import type { Version } from "./gradient";

// Match the export's colour fields, with grain fixed to the screen so moving
// the light doesn't reseed the rest of the image.
const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 size, light;
uniform vec3 colors[6];
uniform float angle, bend, blur, grain, spark;
uniform uint seed;
uniform int shape;
out vec4 pixel;

float hash(uint x) {
  x ^= x >> 16;
  x *= 0x7feb352du;
  x ^= x >> 15;
  x *= 0x846ca68bu;
  return float(x ^ (x >> 16)) / 4294967296.;
}
float noiseAt(vec2 p) {
  ivec2 cell = ivec2(floor(p));
  uint k = uint(cell.x + cell.y * 256) + seed;
  vec2 f = smoothstep(0.,1.,fract(p));
  return mix(mix(hash(k),hash(k+1u),f.x),mix(hash(k+256u),hash(k+257u),f.x),f.y)-.5;
}
float ease(float x) {return smoothstep(0.,1.,x);}
float bell(vec2 p) {return exp(-dot(p,p)/blur);}

void main(){
  vec2 pos = vec2(gl_FragCoord.x, size.y-gl_FragCoord.y);
  vec2 uv = (pos-.5)/size;
  float aspect = size.x/size.y;
  vec2 ratio = vec2(aspect,1.);
  float c=cos(angle), s=sin(angle);
  vec2 q = .5+mat2(c,s,-s,c)*((uv-.5)*ratio)/ratio;
  float x=q.x, y=q.y;
  vec2 offset=(q-.5)*ratio;
  if(shape==6) y=.07+length(offset+vec2(.1,-.1))*1.08;
  if(shape==7) y-=bend*.17*exp(-7.*(x-.66)*(x-.66));
  if(shape==8){
    float twist=(1.4+bend*3.6)*exp(-3.*dot(offset,offset));
    float a=cos(twist), b=sin(twist);
    vec2 spun=.5+mat2(a,b,-b,a)*offset/ratio;
    x=spun.x;
    y=spun.y;
  }
  if(shape==9) y+=.22-1.15*(x-.5)*(x-.5)*aspect;
  if(shape==10) y=.16+abs(offset.y)*1.48;
  if(shape==11) y=.5+.38*sin(10.*offset.y+2.6*x)+.18*offset.y;
  float u=x+.08*sin(6.*y+2.*x)*bend;
  float v=y+bend*(.13*cos(5.*x+1.2*y)+.055*sin(8.*y+4.*x))+.038*x;
  vec3 cream=colors[0], rose=colors[1], mist=colors[2], sea=colors[3], moss=colors[4], pine=colors[5];
  vec3 col=mix(mist,sea,ease(u*.79+v*.16));
  col=mix(col,cream,ease(.88-u*2.-v));
  float edge=blur*(.53-.49*ease(u*1.32));
  col=mix(col,moss,ease(.5+(v-.26)/edge)*.94);
  col=mix(col,pine,ease((v-.32)*4.)*ease(u*1.8)*.93);
  col=mix(col,cream,.47*ease((u-.53)*2.4)*exp(-(v-.369)*(v-.369)/.008));
  float lip=blur*(.155-.121*ease(u*1.42));
  col=mix(col,mist,ease(.5+(v-.63+.095*u)/lip));
  col=mix(col,sea,ease((u-.34)*1.65)*ease((v-.545)/.11));
  col=mix(col,moss,ease(.5+(v-.91+.057*cos(6.*u))/(.31*blur)));
  col=mix(col,pine,ease(.5+(v-1.05+.115*cos(6.*u+1.1))/(.22*blur))*.94);

  vec2 d=(uv-light)*vec2(min(aspect,1.6),1.);
  vec2 band=mat2(.67,.742,-.742,.67)*d;
  float spread=.153+.102*ease(.5+band.x*3.);
  col=mix(col,rose,.92*bell(band/vec2(spread,.465)));
  col=mix(col,cream,.76*bell((d-vec2(.4,.36))/vec2(.34,.195)));
  col=mix(col,cream,.99*bell((d+vec2(.215,.3))/vec2(.295,.246)));

  uint k=uint(pos.x)+uint(pos.y)*uint(size.x)+seed;
  float n=(hash(k)+hash(k+1234567u)+hash(k+4321987u)-1.5)*grain*.43;
  float mask=bell((band+vec2(.032,.069))/vec2(.155,.295));
  if(spark>0. && mask>.004 && max(abs(d.x),abs(d.y))<.64){
    vec2 ft=d*1293.;
    float warp=noiseAt(ft/32.)*4.+noiseAt(ft/vec2(11,10))*2.;
    vec2 p=ft+ft.yx*vec2(.14,.39)+vec2(0,warp);
    float ripple=sin(p.y*.57+noiseAt(ft/vec2(49,34))*4.+noiseAt(ft/vec2(13,16))*2.);
    float field=.21*ripple+1.57*noiseAt(p/vec2(6.5,3.8))+.94*noiseAt(p/vec2(3.1,2.1))+.38*noiseAt(p/vec2(1.6,1.4));
    float shine=ease((field+.06+(hash(k+7654321u)-.5)*.48)/1.12);
    float strength=mask*spark;
    col=mix(col,cream,strength*shine*.81);
    col=mix(col,mist,strength*shine*.24);
    n+=strength*(shine*26.-9.+field*8.);
  }
  pixel=vec4((col+n)/255.,1.);
}`;

export function createPreview(surface: HTMLCanvasElement | OffscreenCanvas) {
  const gl = surface.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return null;
  const program = gl.createProgram()!;
  function attach(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  attach(
    gl.VERTEX_SHADER,
    `#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,
  );
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Using CPU preview", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const locations = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!locations.has(name))
      locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name)!;
  };
  let palette: string[] | undefined;
  return (w: number, h: number, version: Version) => {
    if (gl.isContextLost()) return null;
    if (surface.width !== w || surface.height !== h) {
      surface.width = w;
      surface.height = h;
      if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h)
        return null;
      gl.viewport(0, 0, w, h);
    }
    const [angle, bend, soft, grain, spark, x, y] = version.v;
    gl.uniform2f(uniform("size"), w, h);
    gl.uniform2f(uniform("light"), x / 100, y / 100);
    gl.uniform1f(uniform("angle"), (angle * Math.PI) / 180);
    gl.uniform1f(uniform("bend"), bend / 100);
    gl.uniform1f(uniform("blur"), 0.35 + soft * 0.014);
    gl.uniform1f(uniform("grain"), grain);
    gl.uniform1f(uniform("spark"), spark / 100);
    gl.uniform1i(uniform("shape"), version.i);
    gl.uniform1ui(uniform("seed"), version.seed);
    if (palette !== version.c) {
      palette = version.c;
      gl.uniform3fv(
        uniform("colors[0]"),
        version.c.flatMap((hex) =>
          hex
            .slice(1)
            .match(/../g)!
            .map((v) => parseInt(v, 16)),
        ),
      );
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
