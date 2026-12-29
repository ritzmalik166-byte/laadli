"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/hooks";

/**
 * Brings a flat cut-out to life without redrawing it. The original artwork is
 * drawn in WebGL and lit with a light map built by scripts/optimize-images.mjs:
 * a warm key light gives volume, metal catches highlights, and each preset adds
 * its own movement. The plain <img> stays as the fallback.
 */
type Preset = "swing" | "peacock" | "canopy" | "tree";

const WARP: Record<Preset, string> = {
  // the whole painting of Radha Krishna beneath the tree: the swing sways from its branch,
  // they breathe and glance, silk stirs, the peacock turns and ripples its train, leaves lift
  tree: `
    float swing = smoothstep(.27,.33,uv.x)*(1.-smoothstep(.8,.86,uv.x))*smoothstep(.1,.24,uv.y)*(1.-smoothstep(.8,.86,uv.y));
    d.x += sin(t*.85)*.0055*(uv.y-.1)*swing;
    float kc = exp(-pow((uv.x-.47)/.07,2.)-pow((uv.y-.43)/.07,2.)), rc = exp(-pow((uv.x-.71)/.07,2.)-pow((uv.y-.46)/.06,2.));
    d.y += sin(t*1.5)*.0017*kc + sin(t*1.5+1.3)*.0016*rc;
    d.x += (uv.x-.47)*sin(t*1.5)*.02*kc + (uv.x-.71)*sin(t*1.5+1.3)*.02*rc;
    float kh = exp(-pow((uv.x-.46)/.05,2.)-pow((uv.y-.3)/.05,2.)), rh = exp(-pow((uv.x-.72)/.045,2.)-pow((uv.y-.35)/.045,2.));
    d.x += sin(t*.6)*.0026*kh + sin(t*.6+2.)*.0022*rh;
    float hem = smoothstep(.6,.7,uv.y)*(1.-smoothstep(.78,.84,uv.y))*smoothstep(.36,.42,uv.x)*(1.-smoothstep(.78,.84,uv.x));
    d.x += (sin(t*1.25+uv.y*11.+uv.x*5.)*.0026+sin(t*2.1+uv.x*19.)*.0009)*hem;
    float drape = exp(-pow((uv.x-.33)/.05,2.)-pow((uv.y-.55)/.08,2.)) + exp(-pow((uv.x-.85)/.04,2.)-pow((uv.y-.55)/.07,2.));
    d.x += sin(t*1.4+uv.y*14.)*.003*drape;
    float neck = exp(-pow((uv.x-.29)/.035,2.)-pow((uv.y-.7)/.045,2.));
    d.x += (sin(t*.75)*.006+sin(t*2.)*.0012)*neck; d.y += sin(t*.75+1.1)*.002*neck;
    float train = smoothstep(.32,.4,uv.x)*(1.-smoothstep(.64,.7,uv.x))*smoothstep(.77,.8,uv.y)*(1.-smoothstep(.87,.9,uv.y));
    d.y += (sin(uv.x*22.-t*1.3)*.0022+sin(uv.x*41.-t*2.2)*.0007)*train;
    float bird = exp(-pow((uv.x-.89)/.03,2.)-pow((uv.y-.355)/.025,2.));
    d.y += abs(sin(t*1.1))*.003*bird; d.x += sin(t*.9)*.0015*bird;
    float leaf = (1.-smoothstep(.2,.32,uv.y))*(1.-smoothstep(.85,1.,uv.x)*.7) + exp(-pow((uv.y-.86)/.04,2.))*smoothstep(.75,.85,uv.x);
    d.x += (sin(t*.9+uv.y*9.+uv.x*4.)*.0032+sin(t*1.8+uv.x*27.+uv.y*19.)*.0011)*leaf;
    d.y += (sin(t*1.05+uv.x*10.)*.0034+sin(t*2.4+uv.x*31.)*.0009)*leaf;`,
  // breathing, garland, veil and silk hems. The ropes stay still.
  swing: `
    float body = smoothstep(.13,.24,uv.x)*(1.-smoothstep(.76,.86,uv.x));
    float chest = exp(-pow((uv.y-.41)/.11,2.))*body;
    d.y += sin(t*1.5)*.0016*chest;
    d.x += (uv.x-.45)*sin(t*1.5)*.006*chest;
    float hem = smoothstep(.62,.84,uv.y)*(1.-smoothstep(.86,.93,uv.y));
    d.x += (sin(t*1.25+uv.y*9.+uv.x*4.)*.0052+sin(t*2.1+uv.x*17.)*.0016)*hem;
    d.y += sin(t*1.6+uv.x*13.)*.0022*hem;
    float legs = smoothstep(.8,.92,uv.y);
    d.x += sin(t*1.12)*.0045*legs;
    float garland = smoothstep(.33,.62,uv.y)*(1.-smoothstep(.62,.68,uv.y))*exp(-pow((uv.x-.385)/.07,2.));
    d.x += sin(t*1.25-.6)*.0035*garland;
    float heads = exp(-pow((uv.y-.27)/.09,2.))*body;
    d.x += sin(t*.62)*.0022*heads;`,
  // head and neck turn, crest flutter, a slow ripple down the train
  peacock: `
    float neck = (1.-smoothstep(.07,.46,uv.y))*(1.-smoothstep(.17,.3,uv.x));
    d.x += (sin(t*.7)*.0075+sin(t*1.9)*.0018)*neck;
    d.y += sin(t*.7+1.1)*.0035*neck;
    float crest = (1.-smoothstep(.07,.16,uv.y))*neck;
    d.x += sin(t*3.4+uv.y*40.)*.0028*crest;
    float breast = exp(-pow((uv.x-.13)/.07,2.)-pow((uv.y-.45)/.12,2.));
    d.x += (uv.x-.14)*sin(t*1.7)*.03*breast;
    float train = smoothstep(.3,.6,uv.x)*smoothstep(.35,.5,uv.y)*(1.-smoothstep(.93,1.,uv.y));
    d.y += (sin(uv.x*13.-t*1.3)*.0058+sin(uv.x*29.-t*2.2+uv.y*9.)*.0018)*train;`,
  // leaves lift at the tips, the trunk on the right barely moves
  canopy: `
    float tip = 1.-smoothstep(.45,1.,uv.x)*.82;
    d.x += (sin(t*.9+uv.y*7.)*.0042+sin(t*1.7+uv.x*21.+uv.y*15.)*.0016)*tip;
    d.y += (sin(t*1.05+uv.x*8.)*.0055+sin(t*2.3+uv.x*26.)*.0014)*tip;`,
};

// after the opening, one picture at a time, once Radha Krishna have fully appeared
const SETTLE: Record<Preset, number> = { tree: 1900, swing: 1900, peacock: 2400, canopy: 2900 };

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const frag = (preset: Preset) => `
precision highp float;
varying vec2 v; uniform sampler2D art, light; uniform float t; uniform vec2 key; uniform vec2 px;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 uv=v, d=vec2(0.);
  ${WARP[preset]}
  uv-=d;
  vec4 c=texture2D(art,uv);
  if(c.a<.004){gl_FragColor=vec4(0.);return;}
  vec3 col=c.rgb/c.a;
  vec3 m=texture2D(light,uv).rgb;
  vec3 n=vec3(m.rg*2.-1.,0.); n.z=sqrt(max(.05,1.-dot(n.xy,n.xy)));
  float metal=smoothstep(.18,.75,m.b);
  float lum=dot(col,vec3(.3,.59,.11));
  // photographic response: deeper mid shadows, less flat paint
  col=mix(vec3(lum),col,.95);
  col=mix(col,col*col*(3.-2.*col),.28);
  vec3 L=normalize(vec3(key,.78));
  float diff=dot(n,L);
  float wrap=clamp((diff+.42)/1.42,0.,1.);
  float form=mix(.5,1.32,wrap);
  col*=mix(vec3(.80,.86,1.12),vec3(1.09,1.02,.92),wrap)*form;
  // light passing softly through skin and petals at the terminator
  float warm=smoothstep(.05,.35,wrap)*(1.-smoothstep(.35,.75,wrap));
  col+=vec3(.05,.016,.008)*warm*(1.-metal);
  // highlights: tight and gold on metal, broad and faint on silk
  vec3 H=normalize(L+vec3(0.,0.,1.));
  float nh=max(dot(n,H),0.);
  float glint=.75+.25*sin(t*1.7+uv.x*31.+uv.y*23.);
  col+=vec3(1.,.8,.46)*pow(nh,34.)*metal*.42*glint*(.35+lum)*${preset === "peacock" ? ".15" : "1."};
  col+=col*pow(nh,9.)*.16*(1.-metal);
  // cool rim from the night sky
  float rim=pow(1.-n.z,2.6)*max(0.,dot(n.xy,vec2(.85,-.35)));
  col+=vec3(.34,.48,.86)*rim*${preset === "peacock" ? ".12" : ".42"};
  ${preset === "peacock" ? `
  // feathers shift colour with the angle of the light
  float blue=smoothstep(.02,.22,max(col.b,col.g*.9)-col.r);
  float ph=dot(n.xy,key)*3.2+uv.x*7.-uv.y*4.+t*.45;
  vec3 iri=.5+.5*cos(ph+vec3(2.6,.4,-1.2));
  col=mix(col,col*(.9+iri*.2),blue*.25);` : ""}
  col+=(hash(gl_FragCoord.xy+fract(t)*61.)-.5)*.022;
  gl_FragColor=vec4(clamp(col,0.,1.)*c.a,c.a);
}`;

const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });

export default function LivingArt({ preset, width, height, alt, eager }: { preset: Preset; width: number; height: number; alt: string; eager?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!;
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    let raf = 0, seen = false, ready = false, dead = false, last = 0;
    const still = prefersStill();
    const key = { x: -0.5, y: -0.55, tx: -0.5, ty: -0.55 };
    let uni: Record<string, WebGLUniformLocation | null> = {};

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.min(width, Math.round(el.clientWidth * dpr)), h = Math.round((w * height) / width);
      if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    };
    const draw = (now: number) => {
      raf = 0;
      if (dead || !ready) return;
      if (now - last > 30) { // about 30fps is plenty for slow movement
        last = now;
        key.x += (key.tx - key.x) * 0.045; key.y += (key.ty - key.y) * 0.045;
        gl.uniform1f(uni.t, still ? 0 : (now / 1000) % 3600);
        gl.uniform2f(uni.key, key.x, key.y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (seen && !still && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const wake = () => { if (!raf && ready) raf = requestAnimationFrame(draw); };

    // while the opening plays, the picture stands in: setting this up would make it stutter
    const quiet = new Promise<void>((ok) => { if (document.querySelector(".darshan")) window.addEventListener("darshan:gone", () => setTimeout(ok, SETTLE[preset]), { once: true }); else ok(); });
    Promise.all([load(`/art/${preset}.webp`), load(`/art/${preset}-light.webp`), quiet]).then(([art, light]) => {
      const imgs = [art, light];
      if (dead) return;
      const prog = gl.createProgram()!;
      for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag(preset)]] as const) {
        const s = gl.createShader(type)!; gl.shaderSource(s, code); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error("LivingArt", gl.getShaderInfoLog(s)); return; }
        gl.attachShader(prog, s);
      }
      gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      imgs.forEach((img, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      });
      uni = Object.fromEntries(["art", "light", "t", "key"].map((n) => [n, gl.getUniformLocation(prog, n)]));
      gl.uniform1i(uni.art, 0); gl.uniform1i(uni.light, 1);
      ready = true; size(); last = 0; draw(performance.now());
      el.dataset.live = "";
    }).catch(() => { /* the <img> stays visible */ });

    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }, { rootMargin: "80px" });
    io.observe(el);
    const ro = new ResizeObserver(() => { size(); last = 0; wake(); });
    ro.observe(el);
    // the light follows the pointer, very gently
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      key.tx = (e.clientX / innerWidth - 0.5) * 1.3 - 0.12; key.ty = (e.clientY / innerHeight - 0.5) * 0.8 - 0.42;
    };
    const lost = (e: Event) => { e.preventDefault(); ready = false; delete el.dataset.live; };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    cv.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); delete el.dataset.live;
      window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", wake); cv.removeEventListener("webglcontextlost", lost);
    };
  }, [preset, width, height]);

  return (
    <div ref={root} className="living" style={{ aspectRatio: `${width}/${height}` }}>
      <img src={`/art/${preset}.webp`} width={width} height={height} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
      <canvas ref={canvas} aria-hidden />
    </div>
  );
}
