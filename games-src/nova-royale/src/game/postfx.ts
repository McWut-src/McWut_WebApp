// Fullscreen WebGL post-processing pass. The 2D game canvas is uploaded as a
// texture each frame and re-rendered through a single fragment shader.

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_time;
uniform float u_chroma;
uniform float u_hurt;
uniform float u_storm;
uniform float u_lowhp;
uniform float u_flash;
uniform float u_bloom;
uniform vec4 u_waves[4];

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = v_uv;
  vec2 px = uv * u_res;

  // --- shockwave distortion -------------------------------------------
  vec2 offs = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 w = u_waves[i];
    if (w.w <= 0.0) continue;
    vec2 d = px - w.xy;
    float dist = length(d);
    float width = 52.0;
    float x = (dist - w.z) / width;
    if (abs(x) < 1.0) {
      float s = sin(x * 3.14159) * (1.0 - abs(x)) * w.w;
      offs += (d / max(dist, 0.001)) * s * 20.0;
    }
  }
  // storm heat-haze wobble
  offs += vec2(sin(px.y * 0.03 + u_time * 3.1), cos(px.x * 0.025 + u_time * 2.3)) * u_storm * 1.6;
  uv += offs / u_res;

  // --- chromatic aberration ----------------------------------------------
  vec2 center = uv - 0.5;
  float ca = (0.00028 + u_chroma * 0.00165) * length(center) * 2.0;
  vec2 dir = normalize(center + 0.00001);
  vec3 col;
  col.r = texture2D(u_tex, uv + dir * ca).r;
  col.g = texture2D(u_tex, uv).g;
  col.b = texture2D(u_tex, uv - dir * ca).b;

  // --- bloom (two-ring bright-pass blur) ---------------------------------
  vec3 bloom = vec3(0.0);
  vec2 texel = 1.0 / u_res;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398 + 0.39;
    vec2 o = vec2(cos(a), sin(a));
    vec3 s1 = texture2D(u_tex, uv + o * texel * 4.0).rgb;
    vec3 s2 = texture2D(u_tex, uv + o * texel * 11.0).rgb;
    bloom += max(s1 - 0.5, 0.0) + max(s2 - 0.45, 0.0) * 0.75;
  }
  col += bloom * (u_bloom / 8.0);

  // --- grade -----------------------------------------------------------
  col = (col - 0.5) * 1.07 + 0.5;
  col *= vec3(0.96, 1.02, 1.0);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(lum), u_lowhp * 0.6);

  // --- vignettes -------------------------------------------------------
  float r = length(center * vec2(1.0, 0.85));
  col *= mix(1.0, 0.72, smoothstep(0.22, 0.95, r));
  float edge = smoothstep(0.22, 0.8, length(center));
  float pulse = 0.6 + 0.4 * sin(u_time * 6.0);
  col = mix(col, vec3(0.92, 0.05, 0.12), clamp(edge * (u_hurt * 0.34 + u_lowhp * 0.24 * pulse), 0.0, 0.85));
  col = mix(col, vec3(0.78, 0.12, 0.72), edge * u_storm * 0.38);

  // explosion flash
  col += vec3(1.0, 0.82, 0.55) * u_flash * 0.32;

  // --- scanlines + grain -----------------------------------------------
  col *= 0.988 + 0.012 * sin(px.y * 3.14159);
  col += (hash(px + fract(u_time * 7.0) * 113.0) - 0.5) * 0.02;

  gl_FragColor = vec4(col, 1.0);
}
`;

export interface FxUniforms {
  time: number;
  chroma: number;
  hurt: number;
  storm: number;
  lowhp: number;
  flash: number;
  bloom: number;
  /** 4 waves × (x, y, radius, strength) in CSS pixels, origin bottom-left */
  waves: Float32Array;
  width: number;
  height: number;
}

type UniformName =
  | "u_tex"
  | "u_res"
  | "u_time"
  | "u_chroma"
  | "u_hurt"
  | "u_storm"
  | "u_lowhp"
  | "u_flash"
  | "u_bloom"
  | "u_waves[0]";

export class PostFX {
  private gl: WebGLRenderingContext;
  private canvas: HTMLCanvasElement;
  private program: WebGLProgram;
  private texture: WebGLTexture;
  private buffer: WebGLBuffer;
  private pixelBudget = 1800000;
  private allocatedWidth = 0;
  private allocatedHeight = 0;
  private loc: Record<UniformName, WebGLUniformLocation | null>;
  lost = false;

  static create(canvas: HTMLCanvasElement): PostFX | null {
    try {
      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance",
      });
      if (!gl) return null;
      return new PostFX(canvas, gl);
    } catch {
      return null;
    }
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    // Software WebGL still gets the post pass, but not a full retina-sized one.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info
      ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
      : "";
    if (/swiftshader|llvmpipe|software/i.test(renderer))
      this.pixelBudget = 440000;
    const vs = this.compile(gl.VERTEX_SHADER, VERT);
    const fs = this.compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!program) throw new Error("program");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = program;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    if (!buffer) throw new Error("buffer");
    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    if (!texture) throw new Error("texture");
    this.texture = texture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const names: UniformName[] = [
      "u_tex",
      "u_res",
      "u_time",
      "u_chroma",
      "u_hurt",
      "u_storm",
      "u_lowhp",
      "u_flash",
      "u_bloom",
      "u_waves[0]",
    ];
    this.loc = names.reduce(
      (acc, n) => ({ ...acc, [n]: gl.getUniformLocation(program, n) }),
      {} as Record<UniformName, WebGLUniformLocation | null>,
    );
    gl.uniform1i(this.loc.u_tex, 0);

    canvas.addEventListener("webglcontextlost", this.onLost);
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
  };

  private compile(type: number, src: string) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) ?? "compile failed");
    }
    return sh;
  }

  resize(w: number, h: number, cssW: number, cssH: number) {
    const scale = Math.min(1, Math.sqrt(this.pixelBudget / (w * h)));
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.gl.viewport(0, 0, w, h);
  }

  render(source: HTMLCanvasElement, u: FxUniforms) {
    if (this.lost) return;
    const gl = this.gl;
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    if (
      source.width !== this.allocatedWidth ||
      source.height !== this.allocatedHeight
    ) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        source,
      );
      this.allocatedWidth = source.width;
      this.allocatedHeight = source.height;
    } else
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        source,
      );
    gl.uniform2f(this.loc.u_res, u.width, u.height);
    gl.uniform1f(this.loc.u_time, u.time);
    gl.uniform1f(this.loc.u_chroma, u.chroma);
    gl.uniform1f(this.loc.u_hurt, u.hurt);
    gl.uniform1f(this.loc.u_storm, u.storm);
    gl.uniform1f(this.loc.u_lowhp, u.lowhp);
    gl.uniform1f(this.loc.u_flash, u.flash);
    gl.uniform1f(this.loc.u_bloom, u.bloom);
    gl.uniform4fv(this.loc["u_waves[0]"], u.waves);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy() {
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    // Release our allocations without invalidating a canvas reused by React.
    this.gl.deleteTexture(this.texture);
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.program);
  }
}
