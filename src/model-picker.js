// The source edition loads the author's unmodified SOG locally. Files never leave the browser.
window.chooseCampusModel=()=>new Promise(resolve=>{
 const panel=document.querySelector('#loading'),controls=document.querySelectorAll('#places,#mode,#reset,.hint')
 const hide=value=>controls.forEach(el=>el.hidden=value)
 hide(true)
 const original=panel.innerHTML
 panel.innerHTML=`
  <b style="font-size:24px">实景航拍</b>
  <p style="line-height:1.9;margin:8px 0">当前是源码版，可选择本机上的西电南校区模型。<br>
  此版本未附航拍模型。下方链接会打开原作者的下载页面。</p>
  <input type="file" id="sog-file" accept=".sog" hidden>
  <button id="choose-sog" style="background:#ffce73;color:#152f38">选择本地 SOG 模型</button>
  <a href="https://github.com/yuhaowang774/xdu-south-campus-3dgs/releases/tag/v1.0.0" target="_blank" rel="noopener" style="overflow-wrap:anywhere">从作者发布页下载 xdu-south-campus-cropped-8.0m.sog</a>
  <span id="file-status" role="status">文件只在本机读取。</span>`
 const input=panel.querySelector('#sog-file'),message=panel.querySelector('#file-status')
 const button=panel.querySelector('#choose-sog')
 button.onclick=()=>input.click()
 const back=e=>{if(e.key==='Escape')document.querySelector('#return').click()}
 window.addEventListener('keydown',back)
 input.onchange=async()=>{
  const file=input.files?.[0]
  if(!file)return
  input.value=''
  button.disabled=true
  message.textContent='正在核对模型文件…'
  try{
   if(file.size!==119294631)throw Error()
   const bytes=await file.arrayBuffer()
   const digest=await crypto.subtle.digest('SHA-256',bytes)
   const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
   if(hash!=='/*EXPECTED_HASH*/')throw Error()
   window.removeEventListener('keydown',back)
   panel.innerHTML=original
   hide(false)
   resolve(URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'})))
  }catch{
   message.textContent='未能验证模型，请选择作者发布的 8.0m 裁剪版原文件。'
   button.disabled=false
  }
 }
})
