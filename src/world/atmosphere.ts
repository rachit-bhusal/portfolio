import * as T from 'three'
import type { Climate } from '../climate'
import { clay, randomizer } from './kit'
import { ground, type Point } from './places'
import type { countryside } from './sound'
const declaration = `
uniform vec4 seasonMix, weatherMix, lights;
uniform vec3 riderPos;
varying float kind;
varying vec3 site;
`
const sceneSurface = `
float green=seasonMix.x,hot=seasonMix.y,fall=seasonMix.z,bare=seasonMix.w;
float snow=weatherMix.x,wet=weatherMix.y;
float up=dot(normal,viewMatrix[1].xyz);
vec3 base=diffuseColor.rgb;
if(kind==1.||kind==2.){
 float luma=.38+base.r+base.g*.35;
 vec3 grass=mix(vec3(.34,.5,.105),vec3(.124,.29,.055),hot);
 grass=mix(grass,vec3(.51,.273,.061),fall);
 grass=mix(grass,vec3(.31,.24,.135),bare);
 base=grass*luma;
}
if(kind==2.||kind==12.)base=mix(base,vec3(.96,.81,.83),snow);
if(kind==3.)base*=vec3(.87,1.16,.91);
if(kind>=7.&&kind<=10.){
 vec3 autumn=kind==7.?vec3(.62,.115,.018):kind==8.?vec3(.89,.44,.032):kind==9.?vec3(.45,.029,.018):vec3(.34,.113,.029);
 base=mix(base*vec3(.68,.96,.72),vec3(.31,.56,.089),green);
 base=mix(base,autumn,fall)*(.93+.115*sin(site.x*16.+site.y*12.)+.07*sin(site.z*21.));
}
if(kind==5.){
 float ice=smoothstep(.35,1.,snow)*smoothstep(.1,.8,.5+.3*sin(site.z*4.)+.22*cos(site.x*7.));
 base=mix(base,vec3(.46,.69,.77),ice);
 float glint=sin(site.x*25.+sin(site.z*11.+lights.x))+sin(site.z*21.-lights.x);
 totalEmissiveRadiance+=vec3(.86,.46,.105)*smoothstep(.93,1.7,glint)*lights.y*(1.-ice);
 roughnessFactor=.22+ice*.31;
}
if(kind==6.){
 float pane=floor(site.x*5.)+floor(site.y*7.)*4.+floor(site.z*5.);
 float on=step(.28,fract(sin(pane*.926)*417.7));
 totalEmissiveRadiance+=vec3(1.,.49,.105)*(lights.y*.95+snow*.22)*on*(.95+.05*sin(pane+lights.x));
}
if(kind!=5.&&kind!=6.){
 float coat=smoothstep(.18,.88,up)*snow;if(kind==3.)coat=smoothstep(.21,.48,up)*snow*.76;
 if(kind==4.){
 // Dark churned grooves hold moisture after the raised shoulders have dried.
 float mud=(1.-smoothstep(.07,.22,base.r))*(.72+.27*sin(site.x*6.+site.z*3.));
 roughnessFactor=mix(roughnessFactor,.26,mud);
 base*=1.-.28*mud;
 coat*=.54+.32*smoothstep(.05,.22,base.r)-.12*mud;
 }
 base=mix(base*(1.-wet*.38),vec3(.845,.918,.995),coat);
 roughnessFactor=mix(roughnessFactor,.17,wet*.86);
}
diffuseColor.rgb=base;
`
const riderSurface = `
vec2 weaveUV=vec2(site.x+site.z*.713,site.y+site.z*.318)*2.7;
vec3 nap=texture2D(grain, weaveUV).rgb-.5;
float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
float leather=step(.096,diffuseColor.r)*(1.-step(.11,diffuseColor.g));
float fabric=kind==1.||kind==5.||kind==4.?1.:0.;
normal=normalize(normal+vec3(nap.xy,0.)*mix(.042,.12,fabric));
roughnessFactor=.68+nap.z*.13-.12*leather+.15*fabric;
if(kind==7.){
  roughnessFactor=.47+.15*nap.z;
  totalEmissiveRadiance+=vec3(.041,.032,.028)*rim;
}
if(kind==8.){
 metalnessFactor=.53;roughnessFactor=.31;
 totalEmissiveRadiance+=vec3(.17,.091,.025)*(.36+rim);
}
if(kind==3.)totalEmissiveRadiance+=vec3(.07,.033,.018);
if(site.y<2.03&&kind==0.){
 float sheen=.018+.024*lights.y;
 totalEmissiveRadiance+=vec3(1.,.74,.51)*sheen*(.29+rim);
}
diffuseColor.rgb*=1.+nap.z*(.04+.105*fabric);

float coat=lights.z,wet=weatherMix.y;
if(kind==1.||kind==5.)diffuseColor.rgb=mix(diffuseColor.rgb,kind==1.?vec3(.12,.062,.034):vec3(.062,.035,.03),coat);
if(kind==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.051,.023,.014),coat);
if(kind==3.)roughnessFactor=mix(roughnessFactor,.24,seasonMix.y);
if(kind==4.)roughnessFactor-=wet*.12*step(.88,fract(sin(dot(floor(site.xz*210.),vec2(10.,23.)))*453.7));
diffuseColor.rgb*=1.-.23*wet;
roughnessFactor=mix(roughnessFactor,.29,wet);
`
export function atmosphere(
  scene: T.Scene,
  soil: T.MeshStandardMaterial,
  coat: T.MeshStandardMaterial,
  initial: Climate,
  audio: ReturnType<typeof countryside>,
  backdrop: T.MeshStandardMaterial,
) {
  let target = initial
  const state = { ...initial },
    seasons = new T.Vector4(),
    weather = new T.Vector4(),
    lights = new T.Vector4(),
    rider = new T.Vector3()
  const shared = {
    seasonMix: { value: seasons },
    weatherMix: { value: weather },
    lights: { value: lights },
    riderPos: { value: rider },
  }
  // A small repeating normal and roughness map in bind coordinates stays put through skinning.
  const pixels = new Uint8Array(128 * 128 * 4)
  const seeded = randomizer(117)
  for (let i = 0; i < 128 * 128; i++) {
    const bias = (i + (i >> 7)) % 2 ? 1 : -1
    pixels.set(
      [
        128 + bias * 54 + seeded() * 110 - 55,
        128 - bias * 42 + seeded() * 132 - 66,
        seeded() * 255,
        255,
      ],
      i * 4,
    )
  }
  const grain = new T.DataTexture(pixels, 128, 128)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.magFilter = T.LinearFilter
  grain.minFilter = T.LinearMipMapLinearFilter
  grain.generateMipmaps = true
  grain.needsUpdate = true
  const materials = [clay, soil, coat, backdrop]
  const original = materials.map((m) => m.onBeforeCompile)
  materials.forEach((m, i) => {
    const attr = i === 2 ? 'fabric' : 'habitat'
    m.customProgramCacheKey = () => 'landscape' + i
    m.onBeforeCompile = (s, r) => {
      original[i].call(m, s, r)
      Object.assign(s.uniforms, shared)
      s.vertexShader =
        declaration +
        'attribute float ' +
        attr +
        ';\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    kind=${attr};
    site=(modelMatrix*vec4(position,1.)).xyz;
    ${
      i === 2
        ? `
     site=position;
     if(kind==6.)transformed.x+=sign(position.x)*.009*lights.z;
     if(kind==1.||kind==5.)transformed+=normal*.008*lights.z;
    `
        : `
     if(kind==2.||kind==12.){
       float close=1.-smoothstep(.04,.48,distance(site.xz,riderPos.xz));
       transformed.x+=sin(lights.x*2.4+site.z*8.+site.x)*weatherMix.z*.017+close*.039;
       transformed.y-=close*.039;
     }
     if(kind>=7.&&kind<=10.){
      transformed.x+=sin(lights.x+position.y*1.27)*weatherMix.z*.018;
      transformed-=normal*seasonMix.w*.015;
    }
    `
    }
   `,
        )
      if (i === 2) s.uniforms.grain = { value: grain }
      s.fragmentShader =
        (i === 2 ? 'uniform sampler2D grain;\n' : '') +
        declaration +
        s.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `
     #include <normal_fragment_maps>
     ${i === 2 ? riderSurface : sceneSurface}
   `,
        )
    }
  })
  const random = randomizer(146)
  // One tiled cloud field generated once and sampled by the distant sky.
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')!
  for (let n = 4; n <= 128; n *= 2) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = n
    const a = tile.getContext('2d')!
    for (let i = 0; i < n * n; i++) {
      const v = Math.floor(random() * 255)
      a.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
      a.fillRect(i % n, Math.floor(i / n), 1, 1)
    }
    g.globalAlpha = n === 4 ? 1 : 1.9 / Math.pow(n, 0.69)
    g.drawImage(tile, 0, 0, 512, 512)
  }
  const noise = new T.CanvasTexture(c)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { ...shared, noiseMap: { value: noise } },
      depthWrite: false,
      vertexShader: 'varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `
  varying vec2 coord;uniform sampler2D noiseMap;uniform vec4 weatherMix,lights,seasonMix;
  void main(){
    vec2 uv=coord;float night=lights.y, sunset=lights.w,cloud=weatherMix.w;
    vec3 top=mix(vec3(.26,.62,.87),vec3(.64,.67,.76),weatherMix.x);
    top=mix(top,vec3(.55,.32,.42),sunset);
    vec3 col=mix(vec3(1.,.91,.72),top,smoothstep(.48,1.08,uv.y));
    col=mix(col,vec3(1.,.55,.25),sunset*.73*(1.-smoothstep(.62,1.,uv.y)));
    col=mix(col,mix(vec3(.2,.27,.42),vec3(.028,.064,.15),uv.y),night);
    float disc=length((uv-vec2(.81,.79))*vec2(1.58,1.));
    col+=vec3(1.,.71,.28)*exp(-disc*9.)*.31*(1.-night);
    col=mix(col,mix(vec3(1.,.97,.82),vec3(.97,.96,1.),night),1.-smoothstep(.033,.037,disc));
    float field=texture2D(noiseMap,vec2(uv.x*.82+lights.x*.003*weatherMix.z,uv.y*1.52)).r;
    float opacity=smoothstep(.59-cloud*.39,.78-cloud*.35,field);
    vec3 vapor=mix(vec3(1.,.99,.96),vec3(.38,.44,.52),cloud*cloud);
    vapor*=.66+field*.62;
    col=mix(col,vapor*(1.-night*.69),min(.95,opacity*.69+cloud*.22)*smoothstep(.034,.22,disc+.046));
    col*=1.-weatherMix.y*.28;
    gl_FragColor=vec4(col,1.);
  }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 1000
  scene.add(sky)
  const buffer = new T.BufferGeometry()
  buffer.setAttribute(
    'position',
    new T.BufferAttribute(Float32Array.from({ length: 5600 * 3 }, random), 3),
  )
  const flakes = new T.Points(
    buffer,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...shared, origin: { value: new T.Vector3() }, amount: { value: new T.Vector4() } },
      vertexShader: `
   uniform vec4 lights,amount,weatherMix;uniform vec3 origin;varying float fade;
   void main(){
    float rain=weatherMix.y;
    float a=lights.x*mix(.106,1.28,rain);
    float y=fract(position.y-a*(.86+.25*position.x));
    vec2 xz=position.xz+vec2(lights.x*.034*weatherMix.z+.012*sin(lights.x+position.x*67.),0.);
    vec3 p=vec3((fract(xz.x)-.5)*13.,y*6.,(xz.y-.5)*13.)+origin;
    vec4 v=viewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=amount.z*clamp((13.+rain*48.)/max(.3,-v.z),1.,rain>.2?25.:6.);
    fade=smoothstep(0.,.06,y)*smoothstep(.62,2.,-v.z)*max(amount.x,rain)*.88;
   }`,
      fragmentShader: `
   uniform vec4 weatherMix;varying float fade;
   void main(){
    vec2 p=gl_PointCoord-.5;
    p.x=(p.x+.15*p.y*weatherMix.z)*(1.+weatherMix.y*6.);
    gl_FragColor=vec4(.91,.95,1.,(1.-smoothstep(.14,.51,length(p)))*fade);
   }`,
    }),
  )
  flakes.frustumCulled = false
  flakes.renderOrder = 1001
  scene.add(flakes)

  const mist = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.048, 1),
    new T.MeshBasicMaterial({ color: '#e8f7ff', opacity: 0.062, transparent: true, depthWrite: false }),
    10,
  )
  mist.frustumCulled = false
  const rings = new T.InstancedMesh(
    new T.RingGeometry(0.13, 0.144, 18),
    new T.MeshBasicMaterial({ color: '#d2e5ff', opacity: 0.43, transparent: true, depthWrite: false }),
    54,
  )
  rings.frustumCulled = false
  const pools = new T.InstancedMesh(
    new T.CircleGeometry(1, 19),
    new T.MeshStandardMaterial({
      color: '#728497',
      roughness: 0.051,
      transparent: true,
      opacity: 0.47,
      depthWrite: false,
    }),
    8,
  )
  const dummy = new T.Object3D()
  const branch: number[] = []
  function bolt(x: number, y: number, len: number, fork: boolean) {
    for (let i = 0; i < 10; i++) {
      const dx = (random() - 0.5) * len * 0.29
      branch.push(x, y, 0, x + dx, y - len * 0.1, 0)
      x += dx
      y -= len * 0.1
      if (fork && (i === 3 || i === 6)) bolt(x, y, len * 0.32, false)
    }
  }
  bolt(0, 3.5, 3.26, true)
  const flash = new T.LineSegments(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(branch, 3)),
    new T.LineBasicMaterial({ color: 0xe2eaff, transparent: true, opacity: 0.86 }),
  )
  scene.add(mist, rings, flash, pools)
  const dir = new T.Vector3(),
    nose = new T.Vector3()
  let next = 0,
    flick = 0
  const rainSpots = Array.from({ length: 54 }, () => [random() * 9 - 4.5, random() * 8 - 4, random()])
  const keys = [
    'spring',
    'summer',
    'fall',
    'bare',
    'winter',
    'rain',
    'snow',
    'storm',
    'wind',
    'cloud',
    'mist',
    'night',
    'sunset',
    'sun',
    'cover',
    'festive',
  ] as const
  function update(
    t: number,
    dt: number,
    home: boolean,
    pos: Point,
    camera: T.Camera,
    head: T.Bone,
    low: boolean,
    reduce: boolean,
  ) {
    for (const k of keys) {
      const rate =
        k === 'night' || k === 'sunset' || k === 'sun'
          ? 1.32
          : ['rain', 'snow', 'storm', 'cloud', 'mist'].includes(k)
            ? 0.89
            : 0.63
      state[k] = reduce ? target[k] : T.MathUtils.damp(state[k], target[k], rate, dt)
    }
    const s = state,
      wind = 0.23 + 1.19 * s.wind + 0.19 * Math.sin(0.8 * t) + 0.52 * s.storm
    seasons.set(s.spring, s.summer, s.fall, s.bare)
    weather.set(s.cover, s.rain, wind, s.cloud)
    lights.set(t, s.night, s.winter, s.sunset)
    const x = home ? 0 : pos.x,
      z = home ? 0 : pos.z,
      h = home ? 0 : ground(x, z)
    rider.set(x, h, z)
    const amount = flakes.material.uniforms.amount.value
    amount.set(s.snow, 0, low ? 0.74 : 1, 0)
    flakes.material.uniforms.origin.value.set(x, h, z + (home ? 1.35 : 0))
    flakes.visible = Math.max(s.rain, s.snow) > 0.01
    buffer.setDrawRange(0, low ? 1800 : 4800)
    mist.visible = s.winter > 0.04
    if (mist.visible) {
      head.localToWorld(nose.set(0.06, -0.306, 0.6))
      for (let i = 0; i < 10; i++) {
        const a = (t * 1.09 + i * 0.052) % 2.35,
          b = home ? 1 : 0.355
        dummy.position.copy(nose)
        dummy.position.x -= a * b * 0.31
        dummy.position.y += a * b * 0.126
        dummy.scale.setScalar(b * Math.max(0, Math.sin(a * 3.14)) * s.winter * (a + 1.63))
        dummy.updateMatrix()
        mist.setMatrixAt(i, dummy.matrix)
      }
      mist.instanceMatrix.needsUpdate = true
    }
    rings.visible = pools.visible = s.rain > 0.04
    if (rings.visible) {
      dummy.rotation.set(-Math.PI / 2, 0, 0)
      pools.material.opacity = 0.41 * s.rain
      for (let i = 0; i < rainSpots.length; i++) {
        const [u, v, o] = rainSpots[i],
          px = x + u,
          pz = z + v
        dummy.position.set(px, home ? 0.008 : ground(px, pz) + 0.012, pz)
        dummy.scale.setScalar(((t * 2.1 + o) % 1) * 0.61 * s.rain)
        dummy.updateMatrix()
        rings.setMatrixAt(i, dummy.matrix)
        if (i < 8) {
          const a = home ? u * 0.71 : i % 2 ? -0.51 : 0.56,
            b = home ? v * 0.217 : i * 2 - 7
          dummy.position.set(a, home ? 0.005 : ground(a, b) + 0.008, b)
          dummy.scale.set(0.36 * o + 0.19, 0.15, 1)
          dummy.updateMatrix()
          pools.setMatrixAt(i, dummy.matrix)
        }
      }
      pools.frustumCulled = false
      rings.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true
    }
    if (reduce || !target.lightning || target.storm === 0) {
      flick = 0
      next = t + 3.4
    } else if (s.storm > 0.7 && t > next) {
      next = t + 11 + random() * 15
      flick = 1
      camera.getWorldDirection(dir)
      flash.position.copy(camera.position).addScaledVector(dir, 8)
      flash.position.x += random() * 4 - 2
      flash.lookAt(camera.position)
      audio.thunder(1.4 + random() * 2.7)
    }
    flick = Math.max(0, flick - dt * 4.9)
    flash.visible = flick > 0
    flash.material.opacity = flick
    return flick
  }
  return {
    state,
    update,
    set(s: Climate) {
      target = s
    },
    dispose() {
      noise.dispose()
      grain.dispose()
      flash.geometry.dispose()
      flash.material.dispose()
      materials.forEach((m, i) => (m.onBeforeCompile = original[i]))
    },
  }
}
