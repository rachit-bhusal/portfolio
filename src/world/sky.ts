import * as T from 'three'
import { skyAt, type SkySample } from '../astronomy.ts'
import type { Climate } from '../climate'
import { randomizer } from './kit'

// A periodic, six-octave density field. Blend across the edges before
// uploading so no seam passes through the sky, even on a long ride.
function cloudNoise() {
  const random = randomizer(146)
  const size = 512
  const data = new Float32Array(size * size)
  let weight = 1,
    total = 0
  for (let n = 8; n <= 256; n *= 2) {
    const grid = Float32Array.from({ length: n * n }, random)
    const at = (x: number, y: number) => grid[(x % n) + (y % n) * n]
    for (let y = 0; y < size; y++) {
      const v = (y * n) / size,
        j = Math.floor(v),
        fy = T.MathUtils.smoothstep(v - j, 0, 1)
      for (let x = 0; x < size; x++) {
        const u = (x * n) / size,
          i = Math.floor(u),
          fx = T.MathUtils.smoothstep(u - i, 0, 1)
        const a = T.MathUtils.lerp(at(i, j), at(i + 1, j), fx)
        const b = T.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), fx)
        data[x + y * size] += weight * T.MathUtils.lerp(a, b, fy)
      }
    }
    total += weight
    weight *= 0.56
  }
  const noise = new T.DataTexture(
    Uint8Array.from(data, (x) => (255 * x) / total),
    size,
    size,
    T.RedFormat,
  )
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.magFilter = T.LinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  return noise
}

const vertexShader = `
varying vec3 sightline;
void main() {
  gl_Position = vec4(position.xy, 1., 1.);
  // Include the off-axis hero projection but only the rotation of the view.
  vec4 eye = inverse(projectionMatrix) * gl_Position;
  sightline = transpose(mat3(viewMatrix)) * eye.xyz;
}`

const fragmentShader = `
varying vec3 sightline;
uniform vec3 sunDir, moonDir, pole;
uniform vec4 weatherMix, lights;
uniform float drift, illuminated;
uniform sampler2D noiseMap, lunarMap;

float stars(vec3 ray) {
  vec3 p=ray*154., cell=floor(p);
  vec3 q=fract(cell*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  float m=fract((q.x+q.y)*q.z);
  return smoothstep(.962,1.,m)*(1.-smoothstep(.014,.23,length(fract(p)-.5)));
}

vec3 moonSurface(vec3 ray,vec3 sky,float night) {
  // Angular sizes are slightly enlarged for legibility at phone resolution.
  float radius=.013;
  vec3 offset=(ray-moonDir*dot(ray,moonDir))/radius;
  float d=length(offset);
  float edge=max(.008,.55*fwidth(d));
  if(d>1.+edge || dot(ray,moonDir)<0. || moonDir.y < -radius) return sky;
  float z=sqrt(max(0.,1.-d*d));
  vec3 normal=normalize(offset-moonDir*z);
  vec3 east=normalize(cross(moonDir,pole));
  vec3 north=cross(east,moonDir);
  vec2 uv=vec2(.5+atan(dot(normal,east),z)/6.283185,
               .5+asin(clamp(dot(normal,north),-1.,1.))/3.141593);
  vec3 rock=textureLod(lunarMap,uv,max(0.,log2(125.*edge))).rgb;
  // Use the actual bright-limb angle in the observer's sky and the
  // illuminated fraction at the Moon, including near conjunction.
  vec3 tangent=sunDir-moonDir*dot(moonDir,sunDir);
  float cosPhase=2.*illuminated-1.;
  float light=z*cosPhase+dot(normal,tangent)/max(.00001,length(tangent))*sqrt(max(0.,1.-cosPhase*cosPhase));
  float bright=smoothstep(-edge,edge,light);
  vec3 surface=vec3(.99,.98,.94)*(.34+rock*1.18)*(.72+.28*sqrt(max(0.,light)));
  vec3 shadow=mix(sky,vec3(.055,.08,.135)+rock*.088,night);
  vec3 face=mix(shadow,mix(sky,surface,.53+.47*night),bright);
  return mix(sky,face,1.-smoothstep(1.-edge,1.+edge,d));
}

void main(){
  vec3 ray=normalize(sightline);
  float y=max(ray.y,0.);
  float night=lights.y, dusk=lights.w, cloud=weatherMix.w;
  float ds=length(ray-sunDir), dm=length(ray-moonDir);
  float day=smoothstep(-.1,.015,sunDir.y);
  float haze=exp(-y*5.8);
  vec3 blue=mix(vec3(.11,.40,.73),vec3(.48,.73,.91),exp(-y*2.8));
  blue=mix(blue,vec3(.98,.894,.755),haze);
  blue=mix(blue,vec3(.55,.64,.72),.6*cloud*cloud);
  vec3 evening=mix(vec3(.22,.29,.49),vec3(.96,.55,.37),exp(-y*3.9));
  evening+=vec3(.28,.29,.095)*exp(-ds*2.);
  vec3 col=mix(blue,evening,dusk);
  col=mix(col,mix(vec3(.025,.054,.131),vec3(.19,.265,.398),exp(-y*5.)),night);
  col+=vec3(.85,.9,1.)*stars(ray)*night*smoothstep(.04,.35,y);
  col=mix(col,vec3(1.,.96,.87),day*(.28*exp(-ds*3.8)+.72*exp(-ds*29.)));
  float disc=1.-smoothstep(.010,.010+max(.0005,fwidth(ds)),ds);
  col=mix(col,mix(vec3(1.,1.,.985),vec3(1.,.91,.645),dusk),disc*smoothstep(-.011,0.,sunDir.y));
  col+=vec3(.44,.57,.78)*exp(-dm*13.)*illuminated*night*.32;
  col=moonSurface(ray,col,night);

  // Intersect two distant decks. Perspective compresses the bases at the
  // horizon. The higher, thin deck has a different scale and wind speed.
  vec2 p=ray.xz/(y+.105);
  vec2 wind=vec2(-1.,.28)*drift;
  float high=texture2D(noiseMap,p*vec2(.083,.29)+wind*.51+.317).r;
  vec2 uv=p*.145+wind;
  // Four slices through a shallow volume. Each slice erodes towards
  // the cloud top and occludes the next, keeping the lower edges soft.
  float alpha=0., lightSum=0.;
  float threshold=.768-.54*cloud;
  vec2 toSun=sunDir.xz*.03;
  float silver=exp(-ds*4.);
  for(int i=0;i<4;i++){
    float h=float(i)/3.;
    vec2 layer=uv+p*(h*.027);
    float body=texture2D(noiseMap,layer).r;
    float detail=texture2D(noiseMap,layer*4.7-wind*.38+.25).r;
    float field=.78*body+.22*detail;
    float boundary=threshold+.135*h*h;
    float density=smoothstep(boundary-.055,boundary+.085,field);
    float relief=body-texture2D(noiseMap,layer+toSun).r;
    float glow=clamp(.62+relief*2.7+(.56-field)*1.55+h*.39+silver*(1.-density),0.,1.);
    float weight=(1.-alpha)*density;
    lightSum+=weight*glow;
    alpha+=weight;
  }
  float shade=(lightSum+.031)/(alpha+.05);
  vec3 base=mix(vec3(.60,.69,.79),vec3(.24,.29,.38),cloud*cloud);
  vec3 tip=mix(vec3(1.,.995,.975),vec3(.67,.72,.79),cloud*cloud);
  base=mix(base,vec3(.39,.315,.435),dusk);
  tip=mix(tip,vec3(1.,.707,.45),dusk);
  vec3 vapor=mix(base,tip,shade);
  vapor=mix(vapor,mix(vec3(.069,.095,.163),vec3(.255,.306,.419),shade)*(.78+.22*illuminated),night);
  float veil=smoothstep(.52,.83,high)*(.1+.24*cloud);
  float horizon=smoothstep(.012,.115,y);
  col=mix(col,mix(tip,vec3(.26,.32,.44),night),veil*horizon);
  col=mix(col,vapor,alpha*.995*horizon);
  col*=1.-weatherMix.y*.23;
  gl_FragColor=vec4(col,1.);
}`

function direction(az: number, alt: number) {
  return new T.Vector3().setFromSphericalCoords(
    1,
    ((90 - alt) * Math.PI) / 180,
    ((180 - az) * Math.PI) / 180,
  )
}
function vectors(s: SkySample) {
  return {
    sun: direction(s.sunAz, s.sunAlt),
    moon: direction(s.moonAz, s.moonAlt),
    pole: new T.Vector3(s.poleX, s.poleY, s.poleZ),
  }
}

export function firmament(
  scene: T.Scene,
  initial: Climate,
  weatherMix: T.Vector4,
  lights: T.Vector4,
  redraw: () => void,
) {
  const noise = cloudNoise()
  const map = new T.TextureLoader().load('/lroc_color_poles_1k.jpg', redraw)
  const current = vectors(initial)
  const uniforms = {
    sunDir: { value: current.sun },
    moonDir: { value: current.moon },
    pole: { value: current.pole },
    illuminated: { value: initial.illuminated },
    noiseMap: { value: noise },
    lunarMap: { value: map },
    drift: { value: 0 },
    weatherMix: { value: weatherMix },
    lights: { value: lights },
  }
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader,
      fragmentShader,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 1000
  scene.add(mesh)

  let start = vectors(initial),
    end = start,
    epoch = initial.instant
  const aim = new T.Vector3(),
    rotation = new T.Quaternion(),
    identity = new T.Quaternion()
  function set(s: Climate) {
    epoch = s.instant
    start = vectors(s)
    // The climate clock refreshes every 30s and on visibility changes.
    end = s.automatic ? vectors(skyAt(s, epoch + 60000)) : start
    uniforms.illuminated.value = s.illuminated
  }
  set(initial)
  const axes = ['sun', 'moon', 'pole'] as const
  function update(dt: number, wind: number, reduce: boolean) {
    const t = T.MathUtils.clamp((Date.now() - epoch) / 60000, 0, 1)
    const blend = reduce ? 1 : 1 - Math.exp(-dt * 3.6)
    for (const key of axes) {
      aim.lerpVectors(start[key], end[key], t).normalize()
      rotation.setFromUnitVectors(current[key], aim)
      current[key].applyQuaternion(rotation.slerp(identity, 1 - blend)).normalize()
    }
    if (!reduce) uniforms.drift.value += dt * wind * 0.00032
  }
  return {
    ...current,
    set,
    update,
    dispose() {
      noise.dispose()
      map.dispose()
    },
  }
}
