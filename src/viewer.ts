import {GlobalWorkerOptions,getDocument} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {file} from './ui'
GlobalWorkerOptions.workerSrc=worker
export function viewer(box:HTMLElement){
 const pdf=box.querySelector<HTMLElement>('#pdf')!,select=box.querySelector('select')!,scale=box.querySelector('span')!
 let zoom=1,task:ReturnType<typeof getDocument>|undefined,version=0
 const url=()=>file(select.value==='1')+'.pdf'
 async function refresh(){
 const n=++version
 scale.textContent=Math.round(zoom*100)+'%'
 if(!task)task=getDocument({url:url()})
 try{
 const doc=await task.promise
 const pages:HTMLCanvasElement[]=[]
 for(let i=1;i<=doc.numPages;i++){
 if(n!==version||!box.isConnected)return
 const page=await doc.getPage(i),canvas=document.createElement('canvas')
 const width=Math.max(260,Math.min(810,pdf.clientWidth-32))*zoom
 const viewport=page.getViewport({scale:width*Math.min(devicePixelRatio+0.5,2)/page.getViewport({scale:1}).width})
 canvas.width=viewport.width;canvas.height=viewport.height;canvas.style.width=width+'px'
 canvas.setAttribute('aria-label',select.selectedOptions[0].text+' page '+i)
 await page.render({canvas,viewport}).promise
 pages.push(canvas)
 }
 if(n===version)pdf.replaceChildren(...pages)
 }catch{if(n===version)pdf.innerHTML='<a href="'+url()+'">Open PDF directly ↗</a>'}
 }
 select.onchange=()=>{void task?.destroy();task=undefined;zoom=1;pdf.scrollTop=0;void refresh()}
 box.onclick=async e=>{
 const a=(e.target as Element).closest('button')?.dataset.action
 if(a==='print'){
 const frame=document.createElement('iframe')
 frame.hidden=true;frame.src=url();box.append(frame)
 frame.onload=()=>{try{frame.contentWindow!.print()}catch{window.open(url(),'_blank')}}
 }else if(a==='full'){
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.fullscreenEnabled)await box.requestFullscreen()
 else box.classList.toggle('big')
 }else if(a==='plus'||a==='minus'){zoom=Math.max(.5,Math.min(2.5,zoom+(a==='plus'?.25:-.25)));void refresh()}
 }
 const observer=new ResizeObserver(()=>{if(pdf.clientWidth)void refresh()});observer.observe(box)
 const cleanup=new MutationObserver(()=>{if(!box.isConnected||box.closest('dialog:not([open])')){observer.disconnect();cleanup.disconnect();version++;void task?.destroy()}})
 cleanup.observe(document.body,{childList:true,attributes:true,attributeFilter:['open'],subtree:true})
}

