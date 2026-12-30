// The only persistent extension setting is an ordered list of pinned room IDs.
const PIN_KEY='list:pinnedRooms', PIN_LIMIT=5
const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"><path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-5 3v-4a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3Z"/><path d="M7 9h10M7 13h7"/></svg>'

function preview(raw) {
  const text=String(raw??'')
    .replace(/<!--[\s\S]*?(?:-->|$)/g,' ')
    .replace(/<(think|thinking|style|script|details|hud|ooc|status)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,' ')
    .replace(/<[^>]*?(?:>|$)/g,' ')
    .replace(/!\[[^\]]*]\([^)]*\)|\{\{[^{}]*}}/g,' ')
    .replace(/(?:^|\n)\s*[\[【(]?\s*(?:OOC\b|!반응)[^\n]*/gi,' ')
    .replace(/^\s*[*_#>~\x60\s]*(?:[\[【][^\]】\n]*(?:\||│|｜|T\s*[:#]?\s*\d+)[^\]】\n]*(?:[\]】]|$)|(?:T\s*[:#]?\s*\d+|턴\s*\d+)\s*[·|｜][^\n]*)/i,'')
    .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
    .replace(/&(?:nbsp|amp|quot|apos|#39|lt|gt);/g,m=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'",'&lt;':'<','&gt;':'>'})[m])
    .replace(/[*_\x60]+/g,'').replace(/^\s*[>#]+\s*/,'').replace(/\s+/g,' ').trim()
  return text
}
function searchText(value) {
  return value.normalize('NFC').toLowerCase().replace(/·/g,' ').trim()
}
function shortDate(room) {
  return room.replace(/^(\d{4})\. (\d+)\. (\d+)\. /,'$2/$3 ').replace(/:\d\d$/,'')
}
function brief(row) {
  const name=(row.character_name||'').trim(), room=(row.name||'').trim()
  const auto=/^(?:\d{4}\s*[-./]\s*\d{1,2}\s*[-./]\s*\d{1,2}\.?|\d{1,2}\/\d{1,2}\/\d{4})(?:[T,\s]+(?:오전|오후|AM|PM)?\s*\d{1,2}:\d\d(?::\d\d)?(?:\s*[AP]M)?)?$/i.test(room)
  const main=(!room||auto)&&name?name:(!name||row.metadata?.group||room.startsWith(name)?room:name+' · '+room)
  const src=row.character_image_id?'images/'+encodeURIComponent(row.character_image_id)
    :row.character_id?'characters/'+encodeURIComponent(row.character_id)+'/avatar':''
  return {id:row.id,title:main||'새 채팅',room,auto,character:row.character_id,src:src?'/api/v1/'+src+'?size=sm&thumbnail_version=3':'',
    sub:preview(row.last_message_preview),count:row.message_count,
    updated:row.updated_at,last:row.last_message_preview??'',
    key:searchText([name,room,auto?shortDate(room):''].join(' '))}
}
function sameRooms(targets,rows) {
  return targets.every(before=>rows.some(now=>now.id===before.id &&
    now.room===before.room && now.title===before.title && now.character===before.character &&
    now.count===before.count && now.updated===before.updated && now.last===before.last))
}

const actionFill='linear-gradient(120deg,var(--red),color-mix(in srgb,var(--red) 83%,black))'
const styleText = `
.rpcl {--accent:var(--lumiverse-primary,#94aaca);--edge:color-mix(in srgb,currentColor 11%,transparent);
  --danger:var(--lumiverse-danger,#e99b93);font:400 13px/1.4 "프리텐다드",Pretendard,system-ui,sans-serif;color:inherit;min-width:0;
  width:100%;box-sizing:border-box;padding:0 10px 12px;isolation:isolate}
.rpcl *{box-sizing:border-box}
.rpcl button,.rpcl input{font:inherit;color:inherit;border:0;background:none;margin:0;padding:0;box-shadow:none}
.rpcl button{cursor:pointer;transition:background-color .13s}
.rpcl button:disabled{opacity:.46;cursor:default}
.rpcl [hidden]{display:none!important}
.rpcl button:focus-visible,.rpcl .rc-field:focus-within{outline:2px solid var(--accent);outline-offset:-2px}
.rpcl .rc-top{display:flex;align-items:center;gap:6px;padding:9px 4px}
.rpcl .rc-top.rc-picking{position:sticky;top:0;z-index:2;padding:9px 14px;background:var(--lumiverse-bg,#1c1d20);border-radius:10px}
.rpcl .rc-field{flex:1;display:flex;min-width:0;gap:8px;align-items:center;height:36px;padding:0 11px;border:1px solid var(--edge);border-radius:11px;background:color-mix(in srgb,currentColor 4%,transparent)}
.rpcl .rc-field input{min-width:0;width:100%;height:100%;outline:none}
.rpcl .rc-field input::placeholder{color:inherit;opacity:.55}
.rpcl .rc-top svg{flex:none;opacity:.72}
.rpcl .rc-reload,.rpcl .rc-select,.rpcl .rc-cancel,.rpcl .rc-commit{display:flex;align-items:center;justify-content:center;gap:4px;flex:none;height:34px;padding:0 7px;font-size:12px;white-space:nowrap;border-radius:9px}
.rpcl .rc-select:hover,.rpcl .rc-commit{color:var(--danger);background:color-mix(in srgb,var(--danger) 12%,transparent)}
.rpcl .rc-commit:enabled:hover{background:color-mix(in srgb,var(--danger) 22%,transparent)}
.rpcl .rc-cancel:hover{background:color-mix(in srgb,currentColor 7%,transparent)}
.rpcl .rc-prompt{flex:1;min-width:0;font-size:12px}
.rpcl .rc-picking :is(.rc-prompt,.rc-cancel,.rc-commit){display:flex;align-items:center;height:34px;line-height:1.25;padding-block:0}
.rpcl .rc-picking .rc-commit{padding-inline:10px}
.rpcl .rc-status{display:flex;align-items:center;justify-content:space-between;padding:4px 10px 6px;font-size:11.5px;opacity:.68;font-variant-numeric:tabular-nums}
.rpcl .rc-pinned{padding-bottom:7px;margin-bottom:7px;border-bottom:1px solid var(--edge)}
.rpcl .rc-pin-title{display:flex;align-items:center;gap:6px;padding:3px 9px 5px;font-size:11.5px;color:var(--accent)}
.rpcl .rc-stars{letter-spacing:2px;line-height:1;font-size:15px;transform:translateY(2px)}
.rpcl .rc-pin-count{margin-left:auto;font-variant-numeric:tabular-nums;opacity:.8}
.rpcl .rc-heading{padding:1px 9px 5px;opacity:.65;font-size:11.5px}
.rpcl .rc-row{display:flex;width:100%;text-align:left;min-width:0;gap:10px;align-items:center;border-radius:11px;padding:7px 8px;margin-bottom:1px}
.rpcl .rc-row:hover,.rpcl .rc-reload:hover{background:color-mix(in srgb,currentColor 6%,transparent)}
.rpcl .rc-row[aria-current=true]{background:color-mix(in srgb,var(--accent) 16%,transparent)}
.rpcl .rc-row[aria-checked=true]{background:color-mix(in srgb,var(--danger) 10%,transparent)}
.rpcl .rc-box{display:grid;place-items:center;flex:none;width:16px;height:16px;border-radius:5px;border:1px solid color-mix(in srgb,currentColor 36%,transparent)}
.rpcl .rc-box svg{visibility:hidden;width:13px;height:13px}
.rpcl [aria-checked=true] .rc-box{background:var(--danger);border-color:var(--danger);color:var(--lumiverse-bg-deep,#17181c)}
.rpcl [aria-checked=true] .rc-box svg{visibility:visible}
.rpcl .rc-face{position:relative;flex:0 0 38px;height:38px;border-radius:10px;background:color-mix(in srgb,var(--accent) 18%,transparent);display:grid;place-items:center;font-size:15px}
.rpcl .rc-face img{position:absolute;inset:0;display:block;width:100%;height:100%;border-radius:inherit;object-fit:cover;object-position:50% 26%}
.rpcl [aria-current=true] .rc-face::after{content:"";position:absolute;bottom:-2px;right:-2px;width:8px;height:8px;background:color-mix(in srgb,var(--accent) 70%,white);border:2px solid var(--lumiverse-bg-deep,#17181c);border-radius:50%}
.rpcl .rc-text{display:block;min-width:0;flex:1}
.rpcl .rc-name,.rpcl .rc-sub{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.rpcl .rc-name{font-weight:600;font-size:13px}
.rpcl .rc-sub{margin-top:2px;font-size:11.5px;opacity:.68}
.rpcl .rc-empty{padding:32px 8px;opacity:.68;text-align:center}
.rpcl .rc-error:not(:empty){padding:10px 8px;font-size:12px;color:var(--lumiverse-danger,#d89b90)}
.rpcl .rc-more{display:block;margin:8px auto;padding:7px 12px;border-radius:8px;border:1px solid var(--edge)}
.rpcl .rc-confirm{--red:var(--lumiverse-danger,#e34942);--ink:var(--lumiverse-text,#eee);
  position:fixed;inset:0;margin:auto;width:min(420px,calc(100% - 32px));max-height:calc(100% - 32px);
  padding:26px 24px 24px;overflow:auto;border:1px solid color-mix(in srgb,var(--red) 22%,var(--edge));
  border-radius:16px;box-shadow:0 18px 56px #0004;background:radial-gradient(100% 90% at 50% 0%,color-mix(in srgb,var(--red) 10%,transparent),transparent 75%),var(--lumiverse-bg,#1e1f21);
  color:var(--ink);font:inherit;font-size:calc(14px * var(--lumiverse-font-scale,1));text-align:center;word-break:keep-all;overflow-wrap:anywhere}
.rpcl .rc-confirm::backdrop{background:rgba(0,0,0,.55);backdrop-filter:blur(4px)}
.rpcl .rc-x{position:absolute;top:12px;right:12px;width:32px;height:32px;display:grid;place-items:center;border-radius:9px;color:var(--lumiverse-text-muted,#bbb)}
.rpcl .rc-alert-icon{width:56px;height:56px;display:grid;place-items:center;margin:0 auto 16px;border-radius:14px;
  background:color-mix(in srgb,var(--red) 12%,transparent);border:1px solid color-mix(in srgb,var(--red) 30%,transparent);color:var(--red)}
.rpcl .rc-alert-icon svg{width:25px;height:25px}
.rpcl .rc-confirm h3{margin:0 0 12px;font:600 1.2857em/1.3 Pretendard,"프리텐다드",system-ui,sans-serif;color:inherit}
.rpcl .rc-details{line-height:1.6;color:var(--lumiverse-text-muted,#c5c5c5);text-wrap:pretty}
.rpcl .rc-rooms{white-space:pre-line;max-height:28dvh;overflow:auto;margin-bottom:16px}
.rpcl .rc-warning{color:color-mix(in srgb,#ff4545 70%,var(--ink));font-weight:600;text-wrap:balance}
.rpcl .rc-choice{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:22px}
.rpcl .rc-choice button{height:46px;display:grid;place-items:center;min-width:0;padding:0;margin:0;border:0;box-shadow:none;
  border-radius:10px;appearance:none;font:600 1em/1 Pretendard,"프리텐다드",system-ui,sans-serif}
.rpcl .rc-back{background:color-mix(in srgb,var(--ink) 8%,transparent)}
.rpcl .rc-back:hover,.rpcl .rc-x:hover{background:color-mix(in srgb,var(--ink) 13%,transparent)}
.rpcl .rc-delete{background:${actionFill};color:white}
.rpcl .rc-delete:hover{filter:brightness(1.08)}
@media(max-width:380px){.rpcl .rc-confirm{padding:24px 16px 16px}.rpcl .rc-top.rc-picking{padding-inline:12px}}
`

function el(tag,cls,parent,text) {
  const n=document.createElement(tag)
  if(cls)n.className=cls
  if(text!=null)n.textContent=text
  parent.append(n)
  return n
}
function symbol(parent,d) {
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
  for(const [k,v] of Object.entries({width:16,height:16,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v)
  const path=document.createElementNS(ns,'path')
  path.setAttribute('d',d);svg.append(path);parent.append(svg)
}
function roomName(row) {
  return row.title+(row.auto && row.room!==row.title?' · '+row.room:'')
}
function confirmRemoval(panel,targets,current) {
  const n=targets.length
  const names=targets.slice(0,4).map(row=>{
    const name=roomName(row).replace(/\s+/g,' ').trim()
    const size=Number.isFinite(row.count)?' (메시지\u00a0'+row.count+'개)':''
    return '「'+(name.length>68?name.slice(0,65)+'…':name)+'」'+size
  })
  if(n>4)names.push('외 '+(n-4)+'개')
  if(n===1 && targets[0].sub)names.push('마지막 메시지 · '+Array.from(targets[0].sub).slice(0,58).join('')+(targets[0].sub.length>58?'…':''))
  const dialog=el('dialog','rc-confirm',panel)
  const cross=el('button','rc-x',dialog)
  cross.setAttribute('aria-label','닫기')
  symbol(cross,'M6 6l12 12M18 6L6 18')
  symbol(el('div','rc-alert-icon',dialog),'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 7.5v5M12 16.5v.1')
  const title=el('h3','',dialog,n===1?'채팅방을 삭제할까요?':'채팅방 '+n+'개를 삭제할까요?')
  title.id='rpcl-confirm-title'
  const info=el('div','rc-details',dialog)
  info.id='rpcl-confirm-details'
  dialog.setAttribute('aria-labelledby',title.id)
  dialog.setAttribute('aria-describedby',info.id)
  el('div','rc-rooms',info,names.join('\n'))
  if(targets.some(row=>row.id===current))el('div','rc-home',info,n===1?'삭제 후 홈으로 이동합니다.':'현재 열린 방도 포함되어 있어 삭제 후 홈으로 이동합니다.')
  el('div','rc-warning',info,'채팅방과 메시지는 영구 삭제되며 복구할 수 없습니다.')
  const choice=el('div','rc-choice',dialog)
  const back=el('button','rc-back',choice,'취소')
  const remove=el('button','rc-delete',choice,n===1?'삭제':n+'개 삭제')
  for(const b of [back,remove,cross])b.type='button'
  back.autofocus=true
  return new Promise((resolve,reject)=>{
    let settled=false
    function finish(confirmed=false){
      if(settled)return
      settled=true
      if(dialog.open)dialog.close()
      dialog.remove()
      resolve(confirmed)
    }
    cross.onclick=back.onclick=()=>finish()
    remove.onclick=()=>finish(true)
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish()})
    dialog.addEventListener('close',()=>finish())
    dialog.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.stopPropagation();e.preventDefault();finish()}
    })
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return
      const b=dialog.getBoundingClientRect()
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)finish()
    })
    try{dialog.showModal();back.focus()}
    catch(err){dialog.remove();reject(err)}
  })
}
function askName(ctx,row) {
  const modal=ctx.ui.showModal({title:'채팅방 이름 변경',width:380})
  const form=el('div','rc-rename',modal.root)
  el('style','',form,`
    .rc-rename{font:400 13px/1.5 Pretendard,"프리텐다드",system-ui,sans-serif;color:var(--lumiverse-text,inherit);padding:4px 0}
    .rc-rename label{display:block;margin-bottom:9px;opacity:.74;overflow-wrap:anywhere}
    .rc-rename input{width:100%;min-width:0;box-sizing:border-box;background:color-mix(in srgb,currentColor 5%,transparent);border:1px solid var(--lumiverse-border,#666);border-radius:9px;color:inherit;padding:10px;font:inherit}
    .rc-rename input:focus-visible{outline:1px solid var(--lumiverse-primary,#94aaca)}
    .rc-rename .rc-actions{display:flex;justify-content:flex-end;gap:6px;margin-top:16px}
    .rc-rename button{display:grid;place-items:center;height:34px;font:inherit;line-height:1;cursor:pointer;border:0;background:none;color:inherit;padding:0 15px;border-radius:8px}
    .rc-rename .rc-save{--red:var(--lumiverse-danger,#e34942);background:${actionFill};color:white;font-weight:600}
    .rc-rename .rc-save:enabled:hover{filter:brightness(1.08)}
    .rc-rename button:disabled{opacity:.45;cursor:default}
  `)
  const label=el('label','',form,roomName(row))
  const input=el('input','',form)
  input.type='text';input.id='rpcl-new-name';label.htmlFor=input.id
  input.value=row.room;input.autocomplete='off';input.placeholder='채팅방 이름 (선택)'
  const actions=el('div','rc-actions',form)
  const cancel=el('button','rc-dismiss',actions,'취소'),save=el('button','rc-save',actions,'저장')
  cancel.type=save.type='button'
  const validate=()=>{save.disabled=input.value.trim()===row.room}
  validate();input.addEventListener('input',validate)
  return new Promise(resolve=>{
    let name=null
    modal.onDismiss(()=>resolve(name))
    cancel.addEventListener('click',()=>modal.dismiss())
    save.addEventListener('click',()=>{
      validate()
      if(save.disabled)return
      name=input.value.trim();modal.dismiss()
    })
    input.addEventListener('keydown',e=>{
      if(e.isComposing||e.keyCode===229)return
      if(e.key==='Enter'||e.key==='Escape'){
        e.stopPropagation();e.preventDefault()
        if(e.key==='Enter')save.click()
        else modal.dismiss()
      }
    })
    input.focus();input.select?.()
  })
}
export function setup(ctx) {
  const tab=ctx.ui.registerDrawerTab({id:'recent',title:'채팅 목록',headerTitle:'채팅 목록',shortName:'채팅',iconSvg:icon,
    description:'최근 채팅방 검색, 고정, 이름 변경, 선택 삭제',keywords:['채팅 목록','최근 대화','고정','삭제','chats','recent']})
  const panel=el('section','rpcl',tab.root)
  el('style','',panel,styleText)
  const top=el('div','rc-top',panel),field=el('label','rc-field',top)
  symbol(field,'M17 17l4 4 M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0')
  const input=el('input','',field)
  input.type='search';input.autocomplete='off';input.placeholder='캐릭터·채팅방 검색'
  input.setAttribute('aria-label',input.placeholder)
  const reload=el('button','rc-reload',top)
  reload.type='button';reload.title='새로고침';reload.setAttribute('aria-label',reload.title)
  symbol(reload,'M20 10a8 8 0 1 0-.7 5M20 4v6h-6')
  const select=el('button','rc-select',top)
  symbol(select,'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7')
  el('span','',select,'삭제')
  select.title='삭제할 채팅방 선택 · 한 방만 삭제하려면 우클릭'
  const prompt=el('span','rc-prompt',top,'삭제할 방 선택')
  const cancel=el('button','rc-cancel',top,'취소'),commit=el('button','rc-commit',top)
  for(const btn of [select,cancel,commit])btn.type='button'
  prompt.hidden=cancel.hidden=commit.hidden=true
  const status=el('div','rc-status',panel)
  const label=el('span','',status,'최근 대화순'),count=el('span','',status)
  count.setAttribute('aria-live','polite')
  const error=el('div','rc-error',panel);error.setAttribute('role','alert')
  const list=el('div','rc-list',panel),more=el('button','rc-more',panel,'더 보기')
  more.type='button';more.hidden=true
  let rows=[],dead=false,seq=0,timer,shown=60,busy=false,loaded=false
  let selecting=false,view=0,removing=false,pins=[],pinRevision=0,pinsReady=false
  let reviewing=null
  const changedNotice='대화가 바뀌어 삭제를 멈췄어요. 목록을 확인하고 다시 선택해 주세요.'
  const checkFailed='최신 대화를 확인하지 못해 삭제를 멈췄어요. 새로고침 후 다시 시도해 주세요.'
  const selected=new Set()
  const active=()=>ctx.state.get('chat.active')?.chatId
  const visible=()=>{if(dead)return false;const d=ctx.state.get('ui.drawer');return d?.open&&d.tabId===tab.tabId}
  function mark(){
    for(const node of list.querySelectorAll('.rc-row'))node.setAttribute('aria-current',String(node.dataset.id===active()))
  }
  function setPins(value){
    pinRevision++
    pinsReady=true
    const next=Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'))].slice(0,PIN_LIMIT):[]
    if(next.length===pins.length&&next.every((id,i)=>pins[i]===id))return
    pins=next
    if(loaded&&visible()&&!removing)render()
  }
  function listedPins(){
    return pins.filter(id=>rows.some(r=>r.id===id))
  }
  async function savePins(ids){
    await ctx.settings.set(PIN_KEY,ids)
    if(!dead)setPins(ids)
  }
  async function pinRoom(id,pin){
    if(!pinsReady)throw Error('pins unavailable')
    const ids=listedPins().filter(key=>key!==id)
    if(pin&&ids.length>=PIN_LIMIT){
      error.textContent='최대 5개까지 고정할 수 있어요. 다른 방의 고정을 먼저 해제해 주세요.'
      return
    }
    await savePins(pin?[id,...ids]:ids)
  }
  function controls(){
    top.classList.toggle('rc-picking',selecting)
    field.hidden=reload.hidden=select.hidden=selecting
    prompt.hidden=cancel.hidden=commit.hidden=!selecting
    select.disabled=busy||!loaded||!rows.length
    cancel.disabled=busy
    commit.disabled=busy||!selected.size
    commit.textContent=removing?'삭제 중…':selected.size+'개 삭제'
  }
  function selection(on){
    selecting=on
    selected.clear()
    error.textContent=''
    render()
    if(on)cancel.focus()
    else select.focus()
  }
  function render(){
    const q=searchText(input.value).split(/\s+/)
    const matches=rows.filter(row=>q.every(k=>row.key.includes(k)))
    const duplicates=new Map()
    for(const r of rows)duplicates.set(r.character,(duplicates.get(r.character)||0)+1)
    const fixed=pins.map(id=>matches.find(r=>r.id===id)).filter(Boolean)
    const regular=matches.filter(r=>!pins.includes(r.id))
    const displayed=[...fixed,...regular].slice(0,shown)
    if(selecting){
      const ids=new Set(displayed.map(row=>row.id))
      for(const id of selected)if(!ids.has(id))selected.delete(id)
    }
    controls()
    label.textContent=q[0]?'검색 결과':fixed.length?'전체 채팅':'최근 대화순'
    count.textContent=matches.length+'개'
    const frag=document.createDocumentFragment()
    let pinned
    if(fixed.length){
      pinned=el('div','rc-pinned',frag)
      const heading=el('div','rc-pin-title',pinned)
      el('span','rc-stars',heading,'***').setAttribute('aria-hidden','true')
      el('span','',heading,'상단 고정')
      el('span','rc-pin-count',heading,listedPins().length+' / '+PIN_LIMIT)
      if(regular.length)el('div','rc-heading',frag,'최근 대화순')
    }
    for(const row of displayed){
      const item=el('button','rc-row',pins.includes(row.id)?pinned:frag)
      item.type='button';item.dataset.id=row.id
      item.title=roomName(row)
      item.setAttribute('aria-current',String(row.id===active()))
      if(selecting){
        item.setAttribute('role','checkbox')
        item.setAttribute('aria-checked',String(selected.has(row.id)))
        const box=el('span','rc-box',item)
        box.setAttribute('aria-hidden','true')
        symbol(box,'M4 12l5 5L20 6')
      }
      const face=el('span','rc-face',item,Array.from(row.title)[0]);face.setAttribute('aria-hidden','true')
      if(row.src){
        const img=el('img','',face)
        img.alt='';img.loading='lazy';img.decoding='async'
        img.addEventListener('error',()=>img.remove(),{once:true});img.src=row.src
      }
      const block=el('span','rc-text',item)
      const stamp=row.auto&&duplicates.get(row.character)>1?' · '+shortDate(row.room):''
      el('span','rc-name',block,row.title+stamp)
      el('span','rc-sub',block,row.sub||(row.count?'미리보기 없음':'아직 메시지가 없어요'))
    }
    if(!matches.length)el('div','rc-empty',frag,!loaded?'채팅 목록을 불러오는 중…':q[0]?'일치하는 채팅방이 없어요.':'표시할 최근 채팅방이 없어요.')
    list.replaceChildren(frag);more.hidden=matches.length<=shown
  }
  async function load(){
    if(!visible()||removing)return
    const run=++seq
    panel.setAttribute('aria-busy','true')
    if(error.textContent!==changedNotice && error.textContent!==checkFailed)error.textContent=''
    if(!loaded)render()
    try{
      if(!loaded||!pinsReady){
        const rev=pinRevision
        try{
          const stored=await ctx.settings.get(PIN_KEY)
          if(!dead&&run===seq&&rev===pinRevision)setPins(stored)
        }catch{if(!dead&&run===seq){pinsReady=false;error.textContent='고정 목록을 읽지 못했어요. 새로고침해 주세요.'}}
        if(dead||run!==seq)return
      }
      const found=new Map()
      let offset=0
      while(true){
        const page=await ctx.chats.listRecent({limit:100,offset,sort:'recent',direction:'desc'})
        if(dead||run!==seq)return
        if(!Array.isArray(page?.data))throw Error('recent')
        const prev=found.size
        for(const row of page.data)if(row.id)found.set(row.id,brief(row))
        offset+=page.data.length
        if(offset>=page.total||!page.data.length||prev===found.size)break
      }
      rows=[...found.values()];loaded=true;render()
      if(reviewing&&!sameRooms(reviewing,rows))panel.querySelector('.rc-confirm')?.close()
      return true
    }catch{
      if(dead||run!==seq)return
      if(!loaded){list.replaceChildren();count.textContent=''}
      error.textContent='목록을 불러오지 못했어요. 새로고침을 눌러주세요.'
    }finally{if(run===seq&&!dead)panel.setAttribute('aria-busy','false')}
  }
  function later(delay=300){
    clearTimeout(timer)
    if(visible())timer=setTimeout(load,delay)
  }
  async function chatPermission(reason){
    const grants=await ctx.permissions.request(['chats'],{reason})
    if(!grants?.includes('chats'))throw Error('PERMISSION_DENIED')
  }
  async function renameRoom(row,token){
    const name=await askName(ctx,row)
    // null cancels the dialog. An empty string clears the room name.
    if(name===null||!visible()||token!==view)return
    await chatPermission('선택한 채팅방의 이름을 변경하려면 채팅 권한이 필요합니다.')
    if(!visible()||token!==view||!rows.some(r=>r.id===row.id&&r.room===row.room))return
    if(!/^[A-Za-z0-9_-]{1,128}$/.test(row.id))throw Error('invalid chat id')
    const result=await ctx.chats.update(row.id,{name})
    if(!result||result.id!==row.id)throw Error('rename')
    if(!dead)await load()
  }
  async function removeRooms(targets,token){
    const inView=()=>visible()&&view===token
    function stopRemoval(message){
      if(!inView())return
      selected.clear()
      render()
      error.textContent=message
      error.scrollIntoView?.({block:'nearest'})
    }
    function valid(){
      if(!inView())return false
      if(sameRooms(targets,rows)&&(!selecting||targets.every(r=>selected.has(r.id))))return true
      stopRemoval(changedNotice)
      return false
    }
    if(!targets.length||!valid())return
    if(targets.some(r=>!/^[A-Za-z0-9_-]{1,128}$/.test(r.id)))throw Error('invalid chat id')
    await chatPermission('선택한 채팅방을 삭제하려면 채팅 권한이 필요합니다. 삭제 전 대상을 다시 확인합니다.')
    if(!valid())return
    let confirmed
    reviewing=targets
    try{confirmed=await confirmRemoval(panel,targets,active())}
    finally{reviewing=null}
    if(!valid()||confirmed!==true)return
    // A reply may already be saved before the debounced drawer refresh fires.
    clearTimeout(timer)
    if(!await load())return stopRemoval(checkFailed)
    if(!valid())return
    // Pin the confirmed IDs. The frontend delete resolves void on success.
    removing=true;clearTimeout(timer);seq++;controls()
    panel.setAttribute('aria-busy','true')
    const removed=new Set()
    let failed=0
    try{
      for(const {id} of targets){
        if(dead||view!==token)break
        try{
          if(await ctx.chats.delete(id)===false)throw Error('delete')
          removed.add(id)
        }catch{failed++}
      }
    }finally{
      removing=false
      if(!dead)panel.setAttribute('aria-busy','false')
    }
    if(dead)return
    let pinError=false
    if(pins.some(id=>removed.has(id))){
      try{await savePins(pins.filter(id=>!removed.has(id)))}
      catch{pinError=true}
    }
    if(dead)return
    if(view===token){
      rows=rows.filter(row=>!removed.has(row.id))
      for(const id of removed)selected.delete(id)
      if(!failed)selecting=false
      render()
      if(failed)error.textContent=failed+'개 방을 삭제하지 못했어요. 새로고침 후 다시 확인해 주세요.'
      else if(pinError)error.textContent='채팅은 삭제했지만 고정 목록을 저장하지 못했어요.'
    }else later(0)
    if(removed.has(active())){
      try{await ctx.host.surfaces.invoke({kind:'route',id:'/'})}
      catch{if(!dead)error.textContent='삭제했지만 홈으로 이동하지 못했어요. 홈을 눌러주세요.'}
    }
  }
  async function roomAction(targets,position){
    if(dead||busy||!targets.length)return
    const token=view
    let action='delete'
    busy=true;controls();error.textContent=''
    try{
      if(position){
        const row=targets[0],pinned=pins.includes(row.id),full=listedPins().length>=PIN_LIMIT
        const menu=await ctx.ui.showContextMenu({position,items:[
          pinned?{key:'unpin',label:'고정 해제'}:{key:'pin',label:full?'상단 고정 (5/5)':'상단 고정',disabled:full},
          {key:'rename',label:'이름 변경하기'},
          {key:'line',label:'',type:'divider'},
          {key:'delete',label:'삭제하기',danger:true}
        ]})
        if(!visible()||token!==view||!rows.some(r=>r.id===row.id))return
        action=menu?.selectedKey
        if(action==='pin'||action==='unpin'){await pinRoom(row.id,action==='pin');return}
        if(action==='rename'){await renameRoom(row,token);return}
        if(action!=='delete')return
      }
      await removeRooms(targets,token)
    }catch(err){
      if(!dead&&view===token)error.textContent=/permission/i.test(String(err))
        ?'스핀들 설정에서 채팅 권한을 허용해 주세요.'
        :action==='rename'?'채팅방 이름을 변경하지 못했어요.'
        :action==='pin'||action==='unpin'?'고정 목록을 저장하지 못했어요.'
        :'삭제를 진행하지 못했어요. 목록을 새로고침해 주세요.'
    }finally{busy=false;if(!dead)controls()}
  }
  select.addEventListener('click',()=>{if(!busy)selection(true)})
  cancel.addEventListener('click',()=>{if(!busy)selection(false)})
  commit.addEventListener('click',()=>{if(selecting)roomAction(rows.filter(row=>selected.has(row.id)))})
  panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&selecting&&!busy){e.preventDefault();e.stopPropagation();selection(false)}
  })
  list.addEventListener('contextmenu',e=>{
    const button=e.target.closest('button[data-id]')
    if(!button||selecting)return
    e.preventDefault();e.stopPropagation()
    const row=rows.find(r=>r.id===button.dataset.id)
    if(!row||busy)return
    const rect=button.getBoundingClientRect()
    roomAction([row],{x:e.clientX||rect.left+18,y:e.clientY||rect.bottom})
  })
  input.addEventListener('input',()=>{shown=60;render()})
  more.addEventListener('click',()=>{shown+=60;render()})
  reload.addEventListener('click',()=>{error.textContent='';later(0)})
  list.addEventListener('click',async e=>{
    const button=e.target.closest('button[data-id]'),id=button?.dataset.id
    if(!id||busy||dead)return
    if(selecting){
      if(selected.has(id))selected.delete(id)
      else selected.add(id)
      button.setAttribute('aria-checked',String(selected.has(id)))
      controls()
      return
    }
    if(id===active())return
    busy=true
    try {
      await ctx.host.surfaces.invoke({kind:'route',id:'/chat/:chatId'},{chatId:id})
    }catch{if(!dead)error.textContent='이 채팅방을 열지 못했어요. 목록을 새로고침해 주세요.'}
    finally{busy=false;if(!dead)controls()}
  })
  const off=[ctx.state.subscribe('ui.drawer',()=>{
    if(visible()){later(0);return}
    panel.querySelector('.rc-confirm')?.close()
    clearTimeout(timer);seq++;view++;selected.clear();selecting=false;controls()
    rows=[];loaded=false;shown=60;input.value='';list.replaceChildren();count.textContent=''
  }),ctx.state.subscribe('chat.active',()=>{if(visible()){mark();later()}}),
    ctx.state.subscribe('chat.messageCount',()=>later(450))]
  for(const key of ['MESSAGE_SWIPED','MESSAGE_EDITED','GENERATION_ENDED'])off.push(ctx.events.on(key,()=>later()))
  off.push(ctx.events.on('CHAT_DELETED',()=>{if(!removing)later()}))
  off.push(ctx.settings.watch(PIN_KEY,setPins))
  later(0)
  return ()=>{dead=true;seq++;clearTimeout(timer);panel.querySelector('.rc-confirm')?.close();off.forEach(fn=>fn());panel.remove();tab.destroy()}
}
