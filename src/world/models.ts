import * as T from 'three'
import {Batch,slate,red,gold,white,timber,glass,cyan,pi} from './kit'
export function temple(b:Batch,x:number,z:number){
 for(let i=0;i<3;i++)b.box(x,.085+i*.16,z,2.45-i*.23,.17,2.45-i*.23,i===1?'#aea390':'#f8dfbd')
 for(let i=0;i<3;i++){
 const y=.48+i*.94,s=1-i*.215
 b.box(x,y+.33,z,s*1.8,.67,s*1.8,'#a6301a')
 for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2){
 b.box(x+j*s*.94,y+.36,z+k*s*.94,.105,.78,.105,timber)
 b.box(x+j*.41*s,y+.35,z+k*.91*s,.49*s,.49,.04,'#452734')
 b.box(x+j*.91*s,y+.35,z+k*.41*s,.04,.49,.49,'#452734')
 }
 for(let k=-3;k<=3;k++){b.box(x+k*.21*s,y+.34,z+.94*s,.035,.56,.045,'#ff9443')}
 b.box(x,y+.64,z,2.18*s,.13,s*2.18,gold)
 for(let k=0;k<4;k++){
 const edge=(j:number,r:number,h:number)=>[x+Math.cos((j+.5)*pi/2)*r*s,y+h,z+Math.sin((j+.5)*pi/2)*r*s]
 for(let j=0;j<8;j++){
 const a=edge(k,2,.85),d=edge(k+1,2,.85),mid=[(a[0]+d[0])/2,y+.67,(a[2]+d[2])/2]
 const p=(f:number)=>a.map((v,i)=>(1-f)**2*v+2*f*(1-f)*mid[i]+f*f*d[i])
 const inner=(f:number)=>edge(k,.62,1.22).map((v,i)=>v*(1-f)+edge(k+1,.62,1.22)[i]*f)
 b.quad(p(j/8),p((j+1)/8),inner((j+1)/8),inner(j/8),j%2?'#283345':'#394859')
 b.beam(p(j/8),p((j+1)/8),.07,red)
 }
 b.beam(edge(k,2,.85),edge(k,.62,1.22),.054,gold)
 b.ball(...edge(k,2,.86) as [number,number,number],.07,.09,.07,gold)
 }
 }
 b.tube(x,3.82,z,.25,.72,gold,0);b.ball(x,3.93,z,.125,.125,.125,gold)
}
export function house(b:Batch,x:number,z:number,s:number,color:string){
 b.box(x,.55*s,z,1.53*s,1.12*s,1.26*s,white)
 for(const k of [-1,1]){
 b.box(x+.44*s*k,1.27*s,z,1.08*s,.145*s,1.68*s,color,0,-k*.49)
 b.box(x+k*.49*s,.6*s,z+.643*s,.31*s,.43*s,.04,glass)
 b.box(x+k*.49*s,.61*s,z+.668*s,.04,.44*s,.04,timber)
 b.box(x+k*.77*s,.57*s,z,.05,.51*s,.69*s,glass)
 b.box(x,.93*s,z+k*.65*s,1.6*s,.12*s,.08,red)
 }
 b.box(x,.37*s,z+.65*s,.39*s,.75*s,.05,timber)
 b.box(x+.39*s,1.46*s,z-.21*s,.27*s,.62*s,.3*s,timber)
}
export function campus(b:Batch,x:number,z:number){
 b.box(x,.7,z,3.65,1.42,1.55,'#c46143')
 b.box(x,1.45,z,3.86,.19,1.8,white)
 b.box(x,.14,z+.92,2.19,.28,.65,white)
 for(let k=-4;k<=4;k++){
 for(const h of [.46,1.07])b.box(x+k*.39,h,z+.79,.245,.42,.05,slate)
 if(Math.abs(k)<=2)b.tube(x+k*.41,.89,z+1.1,.08,1.31,white)
 }
 b.box(x,1.53,z+.85,2.23,.16,.88,white)
 b.tri([x-1.16,1.6,z+1.3],[x+1.16,1.6,z+1.3],[x,2.06,z+1.3],white)
 b.tube(x,1.96,z,.56,1,white,.56,4,pi/4)
 b.tube(x,2.57,z,.73,.71,slate,.03,4,pi/4)
 b.tube(x,2.17,z+.414,.22,.04,slate,.22,16,0,0,pi/2)
 b.tube(x,2.17,z+.44,.168,.03,white,.168,16,0,0,pi/2)
 b.box(x,2.21,z+.47,.03,.12,.03,slate)
 b.box(x+.05,2.17,z+.47,.12,.03,.03,slate)
}
export function lab(b:Batch,x:number,z:number){
 for(const [y,r,h,c] of [[.12,1.49,.24,white],[.29,1.4,.12,slate],[.77,1.31,.9,'#147da2'],[1.23,1.46,.16,white],[1.37,1.31,.09,cyan],[1.49,1.28,.16,slate]] as const)b.tube(x,y,z,r,h,c,r,24)
 for(let i=0;i<12;i++)b.box(x+1.34*Math.sin(i*pi/6),.8,z+1.34*Math.cos(i*pi/6),.095,1,.09,white,i*pi/6)
 b.ball(x,1.53,z,1.14,1.07,1.14,'#8cd4ed')
 b.box(x,2.32,z,.57,.22,1.42,slate,0,0,-.3)
 b.tube(x,2.58,z+.64,.25,1.24,white,.32,16,0,0,1.05)
 b.tube(x,2.91,z+1.2,.35,.19,slate,.35,16,0,0,1.05)
 b.tube(x,2.968,z+1.3,.26,.03,cyan,.26,16,0,0,1.05)
}
export function rover(){
 const b=new Batch(),rubber='#172432',orange='#ff630f'
 b.box(0,.28,0,.83,.28,1.43,rubber)
 b.box(0,.48,0,.93,.32,1.49,orange)
 b.box(0,.71,-.09,.84,.42,.9,'#184263')
 b.box(0,.95,-.09,.94,.12,.99,white)
 for(const k of [-1,1]){
 for(const z of [-.47,.31])b.box(k*.412,.73,z,.063,.44,.07,orange)
 b.box(k*.304,.5,.76,.193,.145,.054,'#ffffc1')
 b.box(k*.304,.5,-.76,.2,.145,.054,red)
 b.box(0,.275,k*.766,1.01,.1,.09,slate)
 }
 b.box(0,.49,.759,.3,.095,.05,rubber)
 b.beam([-.32,.89,-.4],[-.39,1.44,-.55],.029,slate)
 b.ball(-.39,1.44,-.55,.07,.07,.07,gold)
 const body=b.mesh(),group=new T.Group(),wheels=[]
 group.add(body)
 for(const k of [-1,1])for(const z of [-.46,.46]){
 const w=new Batch()
 w.tube(0,0,0,.274,.23,rubber,.274,14,0,pi/2)
 w.tube(k*.121,0,0,.157,.03,white,.157,10,0,pi/2)
 w.box(k*.15,0,0,.026,.08,.2,slate)
 const wheel=w.mesh();wheel.position.set(k*.48,.28,z);wheels.push(wheel);group.add(wheel)
 }
 return {group,body,wheels}
}
export function balloon(){
 const b=new Batch()
 for(let k=0;k<16;k++){
 const p=(i:number,r:number,y:number)=>[Math.sin(i*pi/8)*r,y,Math.cos(i*pi/8)*r]
 const layers=[[.23,0],[.73,.74],[.84,1.19],[.68,1.58],[.43,1.82],[0,1.9]]
 for(let j=1;j<layers.length;j++){
 const a=layers[j-1],d=layers[j]
 b.quad(p(k,a[0],a[1]),p(k+1,a[0],a[1]),p(k+1,d[0],d[1]),p(k,d[0],d[1]),k%2?'#ff612c':'#ffecbc')
 }
 if(k%4===0)b.beam(p(k,.22,0),p(k,.17,-.36),.027,timber)
 }
 b.tube(0,-.45,0,.16,.25,'#ad592b',.215,8)
 b.tube(0,0,0,.24,.14,red)
 return b.mesh()
}
