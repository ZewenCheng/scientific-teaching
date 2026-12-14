// 只在专用输入框出现完整 /teaching 前缀时显示。无联网、存储或发送操作。
(() => {
  'use strict'
  const modes = [
    ['overview', '看全局', '模块怎样连接'],
    ['zoom', '看局部', '模块里面怎么算'],
    ['trace', '跟样本', '数值和形状怎么变'],
    ['draw', '看图解', '画出运算与信息流'],
    ['derive', '推公式', '每一步为什么成立'],
    ['evolve', '看演进', '改变解决了什么问题']
  ]
  const allowed = [
    '#prompt-textarea', '#mobile-composer-prompt',
    '[contenteditable=true][aria-label="询问 ChatGPT"]',
    '[contenteditable=true][aria-label="Ask ChatGPT"]'
  ].join(',')
  const choices = text => {
    const match = /^\/teaching(?:[ \u00a0]+([a-z]*))?$/i.exec(text)
    return match ? modes.filter(([key]) => key.startsWith((match[1] || '').toLowerCase())) : []
  }
  const readPrefix = el => {
    if (el instanceof HTMLTextAreaElement) return el.value.slice(0, 25)
    if (!el.isContentEditable || el.childElementCount > 1 || el.querySelector('img,pre,code,[contenteditable=false]')) return ''
    return el.textContent.slice(0, 25)
  }
  let host, popup, field, items, selected, completing = false
  function close() {
    if (!host) return
    host.remove()
    host = popup = field = items = null
    document.removeEventListener('keydown', key, true)
    window.removeEventListener('resize', position)
    window.removeEventListener('scroll', position, true)
  }
  function position() {
    if (!field?.isConnected) return close()
    const r = field.getBoundingClientRect()
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return close()
    const w = Math.min(410, innerWidth - 24)
    const above = r.top > innerHeight - r.bottom
    Object.assign(host.style, {
      position:'fixed', zIndex:'2147483647', display:'block', width:w+'px',
      left:Math.max(12,Math.min(r.left,innerWidth-w-12))+'px',
      bottom:above ? innerHeight-r.top+10+'px' : 'auto',
      top:above ? 'auto' : r.bottom+10+'px'
    })
    popup.style.maxHeight = Math.max(70,(above?r.top:innerHeight-r.bottom)-22)+'px'
  }
  function pick(i) {
    if (!field || document.activeElement !== field || !items[i]) return close()
    const el = field, typed = readPrefix(el), name = items[i][0]
    if (!choices(typed).some(([k])=>k===name)) return close()
    // 避免替换正文、带附件的富文本或中途变更的草稿。
    if ((el.value ?? el.textContent).length !== typed.length) return close()
    const next = '/teaching '+name+' '
    close()
    completing = true
    try {
      if (el instanceof HTMLTextAreaElement) {
        el.setRangeText(next, 0, typed.length, 'end')
        el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertReplacementText',data:next}))
      } else {
        const selection = window.getSelection()
        if (!selection || !el.contains(selection.anchorNode)) return
        const range = document.createRange()
        range.selectNodeContents(el.firstElementChild?.tagName === 'P' ? el.firstElementChild : el)
        selection.removeAllRanges()
        selection.addRange(range)
        // 沿用浏览器原生编辑路径，富文本编辑器可同步内容并保留撤销。
        if (!document.execCommand('insertText',false,next)) selection.collapseToEnd()
      }
    } finally { completing = false }
  }
  function highlight() {
    Array.from(popup.querySelectorAll('button')).forEach((b,i)=>b.setAttribute('aria-selected',String(i===selected)))
    popup.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})
  }
  function key(e) {
    if (!field || e.target!==field || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    if (!['Tab','ArrowUp','ArrowDown','Escape'].includes(e.key)) return
    e.preventDefault()
    e.stopPropagation()
    if (e.key==='Escape') return close()
    if (e.key==='Tab') return pick(selected)
    selected = (selected+(e.key==='ArrowUp'?-1:1)+items.length)%items.length
    highlight()
  }
  function display(el,results) {
    close()
    field=el
    items=results
    selected=0
    host=document.createElement('div')
    const shadow = host.attachShadow({mode:'open'})
    const style=document.createElement('style')
    style.textContent=`
      section{font:14px/1.6 system-ui,sans-serif;background:#fff;color:#192b32;overflow:auto;
        border:1px solid #c4d4d4;border-radius:10px;box-shadow:0 4px 24px #14253020;padding:6px}
      small{display:block;margin:5px 9px;color:#526671}button{width:100%;display:grid;cursor:pointer;
        grid-template-columns:90px 58px 1fr;align-items:center;text-align:left;gap:6px;color:inherit;
        background:transparent;border:0;border-radius:5px;padding:7px 9px;font:inherit}
      code{font:bold 14px monospace}button[aria-selected=true],button:hover{color:#075c53;background:#e6f4f0}
      @media(max-width:420px){button{font-size:12px;grid-template-columns:77px 44px 1fr;padding:6px 3px}}
      @media(prefers-color-scheme:dark){section{background:#1b2830;color:#f6fafb;border-color:#51656e}
      small{color:#c0d1d2}button[aria-selected=true],button:hover{color:#d5fff3;background:#184c45}}`
    popup=document.createElement('section')
    popup.setAttribute('role','listbox')
    popup.setAttribute('aria-label','Teaching 指令')
    const hint=document.createElement('small')
    hint.textContent='/teaching　↑ ↓ 选择　Tab 补全　Esc 关闭'
    popup.append(hint)
    results.forEach(([name,cn,desc],i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.tabIndex=-1
      b.setAttribute('role','option')
      for (const [tag,text] of [['code',name],['span',cn],['span',desc]]) {
        const v=document.createElement(tag)
        v.textContent=text
        b.append(v)
      }
      b.addEventListener('pointerdown',e=>{ if(e.button===0){e.preventDefault();pick(i)} })
      popup.append(b)
    })
    shadow.append(style,popup)
    document.body.append(host)
    document.addEventListener('keydown',key,true)
    window.addEventListener('resize',position)
    window.addEventListener('scroll',position,true)
    position()
    if (popup) highlight()
  }
  document.addEventListener('input',e=>{
    if (completing || e.isComposing) return
    const el=e.target
    if (!(el instanceof HTMLElement) || !el.matches(allowed) || el!==document.activeElement) return close()
    const results=choices(readPrefix(el))
    if (results.length) display(el,results)
    else close()
  },true)
  document.addEventListener('focusout',e=>{if(e.target===field)close()},true)
})()
