/* ============================================================
   VIO SCHOOL — WebGL plasma background
   Vanilla port of the shader-background component, re-coloured
   for the earthy VIO palette: warm ivory base, muted clay /
   sage / ochre plasma lines, slow + subtle so text stays
   readable. Only the active slide animates.
   ============================================================ */
(function () {
  var VS = '' +
    'attribute vec4 aVertexPosition;' +
    'void main(){ gl_Position = aVertexPosition; }';

  var FS = [
    'precision highp float;',
    'uniform vec2 iResolution;',
    'uniform float iTime;',
    'const float overallSpeed = 0.13;',
    'const float gridSmoothWidth = 0.015;',
    'const float scale = 5.0;',
    'const float minLineWidth = 0.012;',
    'const float maxLineWidth = 0.18;',
    'const float lineSpeed = 1.0 * overallSpeed;',
    'const float lineAmplitude = 1.0;',
    'const float lineFrequency = 0.2;',
    'const float warpSpeed = 0.2 * overallSpeed;',
    'const float warpFrequency = 0.5;',
    'const float warpAmplitude = 1.0;',
    'const float offsetFrequency = 0.5;',
    'const float offsetSpeed = 1.33 * overallSpeed;',
    'const float minOffsetSpread = 0.6;',
    'const float maxOffsetSpread = 2.0;',
    'const int linesPerGroup = 16;',
    '#define drawCircle(pos, radius, coord) smoothstep(radius + gridSmoothWidth, radius, length(coord - (pos)))',
    '#define drawSmoothLine(pos, halfWidth, t) smoothstep(halfWidth, 0.0, abs(pos - (t)))',
    '#define drawCrispLine(pos, halfWidth, t) smoothstep(halfWidth + gridSmoothWidth, halfWidth, abs(pos - (t)))',
    'float random(float t){ return (cos(t)+cos(t*1.3+1.3)+cos(t*1.4+1.4))/3.0; }',
    'float getPlasmaY(float x, float horizontalFade, float offset){ return random(x*lineFrequency + iTime*lineSpeed)*horizontalFade*lineAmplitude + offset; }',
    'void main(){',
    '  vec2 fragCoord = gl_FragCoord.xy;',
    '  vec2 uv = fragCoord.xy / iResolution.xy;',
    '  vec2 space = (fragCoord - iResolution.xy/2.0)/iResolution.x * 2.0 * scale;',
    '  float horizontalFade = 1.0 - (cos(uv.x*6.28)*0.5+0.5);',
    '  float verticalFade = 1.0 - (cos(uv.y*6.28)*0.5+0.5);',
    '  space.y += random(space.x*warpFrequency + iTime*warpSpeed)*warpAmplitude*(0.5+horizontalFade);',
    '  space.x += random(space.y*warpFrequency + iTime*warpSpeed+2.0)*warpAmplitude*horizontalFade;',
    '  float acc = 0.0;',
    '  for(int l=0; l<linesPerGroup; l++){',
    '    float normalizedLineIndex = float(l)/float(linesPerGroup);',
    '    float offsetTime = iTime*offsetSpeed;',
    '    float offsetPosition = float(l) + space.x*offsetFrequency;',
    '    float rand = random(offsetPosition + offsetTime)*0.5+0.5;',
    '    float halfWidth = mix(minLineWidth, maxLineWidth, rand*horizontalFade)/2.0;',
    '    float offset = random(offsetPosition + offsetTime*(1.0+normalizedLineIndex)) * mix(minOffsetSpread, maxOffsetSpread, horizontalFade);',
    '    float linePosition = getPlasmaY(space.x, horizontalFade, offset);',
    '    float line = drawSmoothLine(linePosition, halfWidth, space.y)/2.0 + drawCrispLine(linePosition, halfWidth*0.15, space.y);',
    '    float circleX = mod(float(l) + iTime*lineSpeed, 25.0) - 12.0;',
    '    vec2 circlePosition = vec2(circleX, getPlasmaY(circleX, horizontalFade, offset));',
    '    float circle = drawCircle(circlePosition, 0.01, space)*4.0;',
    '    line = line + circle;',
    '    acc += line * rand;',
    '  }',
    '  // warm ivory -> sand base gradient',
    '  vec3 paper = vec3(0.976, 0.953, 0.910);',
    '  vec3 sand  = vec3(0.918, 0.882, 0.812);',
    '  vec3 bg = mix(paper, sand, uv.x);',
    '  bg = mix(bg, vec3(0.886, 0.845, 0.760), (1.0 - verticalFade) * 0.12);',
    '  // earthy line tints',
    '  vec3 clay  = vec3(0.612, 0.416, 0.278);',
    '  vec3 sage  = vec3(0.486, 0.541, 0.369);',
    '  vec3 ochre = vec3(0.745, 0.541, 0.306);',
    '  vec3 tint = mix(clay, sage, horizontalFade);',
    '  tint = mix(tint, ochre, verticalFade*0.45);',
    '  float strength = clamp(acc, 0.0, 1.0) * 0.30;',
    '  vec3 col = mix(bg, tint, strength);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('shader compile:', gl.getShaderInfoLog(s)); gl.deleteShader(s); return null;
    }
    return s;
  }

  function makeInstance(canvas) {
    var gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) { console.warn('WebGL not supported — shader background skipped.'); return null; }
    var vs = compile(gl, gl.VERTEX_SHADER, VS);
    var fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('link:', gl.getProgramInfoLog(prog)); return null; }

    canvas.width = 1920; canvas.height = 1080;
    gl.viewport(0, 0, 1920, 1080);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, 'aVertexPosition');
    var uRes = gl.getUniformLocation(prog, 'iResolution');
    var uTime = gl.getUniformLocation(prog, 'iTime');

    var raf = null, running = false, start = Date.now();
    function frame() {
      if (!running) return;
      var t = (Date.now() - start) / 1000;
      gl.useProgram(prog);
      gl.uniform2f(uRes, 1920, 1080);
      gl.uniform1f(uTime, t);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(aPos);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(frame);
    }
    return {
      slide: canvas.closest('.slide'),
      start: function () { if (running) return; running = true; raf = requestAnimationFrame(frame); },
      stop: function () { running = false; if (raf) cancelAnimationFrame(raf); }
    };
  }

  function boot() {
    var insts = [];
    document.querySelectorAll('canvas[data-shader]').forEach(function (c) {
      var i = makeInstance(c); if (i) insts.push(i);
    });
    if (!insts.length) return;

    function update(active) {
      insts.forEach(function (i) { if (i.slide === active) i.start(); else i.stop(); });
    }

    var stage = document.querySelector('deck-stage');
    if (stage) stage.addEventListener('slidechange', function (e) { update(e.detail.slide); });

    // initial: animate whichever shader-slide is currently visible (else the first)
    var visible = insts.find(function (i) {
      return i.slide && getComputedStyle(i.slide).visibility !== 'hidden';
    });
    update(visible ? visible.slide : insts[0].slide);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
