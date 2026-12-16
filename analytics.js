// Site-wide GA4. Never pass player text, nicknames, challenge seeds or full URLs.
;(() => {
  'use strict'
  const id = 'G-3ZRTCCF3B8'
  const games = {'/':'home','/index.html':'home','/design.html':'design','/phd.html':'phd','/ridge.html':'ridge'}
  const game = games[location.pathname]
  if (!game || !/^G-[A-Z0-9]+$/.test(id) || !['https://yougaoren.com','https://www.yougaoren.com'].includes(location.origin)) return
  const key = 'ygr.analytics.v1'
  function get(k) { try { return localStorage.getItem(k) } catch { return null } }
  function put(k, val) { try { localStorage.setItem(k, val) } catch {} }
  let allowed = false, loaded = false, active = false, last = 0
  const stages = {design:[1,5,10,20], ridge:[50,100,250,500,1000,2000], phd:[4,8,12,16,20,24,28,32]}
  function gtag(){ window.dataLayer.push(arguments) }
  function enable() {
    if (allowed) return
    allowed = true
    window['ga-disable-'+id] = false
    window.dataLayer = window.dataLayer || []
    window.gtag = gtag
    if (loaded) {
      gtag('consent','update',{analytics_storage:'granted'})
      return
    }
    loaded = true
    const url = location.origin + (game === 'home' ? '/' : location.pathname)
    let referrer = ''
    try { referrer = new URL(document.referrer).origin } catch {}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
    gtag('js',new Date())
    gtag('config',id,{
      page_location:url,page_referrer:referrer,send_page_view:true,
      allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_domain:'yougaoren.com',cookie_flags:'SameSite=Lax;Secure'
    })
    const tag = document.createElement('script')
    tag.async = true
    tag.referrerPolicy = 'strict-origin'
    tag.src = 'https://www.googletagmanager.com/gtag/js?id='+id
    document.head.append(tag)
  }
  function disable() {
    allowed = false
    active = false
    window['ga-disable-'+id] = true
    if (loaded) gtag('consent','update',{analytics_storage:'denied'})
    try {
      for (const name of ['_ga','_ga_'+id.slice(2)]) {
        for (const domain of ['','; Domain=yougaoren.com']) {
          document.cookie = name+'=; Max-Age=0; Path=/; Secure'+domain
        }
      }
    } catch {}
  }
  function emit(action, detail={}) {
    if (allowed) gtag('event', game+'_'+action, {game_name:game,...detail})
  }
  window.ygrStats = {
    start() {
      if (!allowed) return
      if (active) emit('restart')
      active = true
      last = 0
      const played = key+'.played.'+game
      emit('start')
      if (get(played)==='1') emit('replay')
      put(played,'1')
    },
    step(n) {
      if (!allowed || !active || !Number.isInteger(n) || n<=last) return
      for (const mark of stages[game]||[]) {
        if (last<mark && n>=mark) emit('stage_'+mark,{level:mark})
      }
      last = n
    },
    finish(n,ending) {
      if (!allowed || !Number.isInteger(n)) return
      if (!active) return
      active=false
      emit('complete',{score:n})
      if (game==='phd' && Number.isInteger(ending) && ending>=0 && ending<18) {
        emit('ending_'+String(ending+1).padStart(2,'0'),{ending_id:ending+1})
      }
    },
    resume(n) {
      if (!allowed || game!=='phd') return
      active=true
      last=n
      emit('resume',{level:n})
    },
    share(method) {
      if (method==='native'||method==='copy') emit('share_'+method)
    },
    board() { emit('score_submit') },
    report() { emit('report_download') }
  }
  const host = document.createElement('div')
  host.id = 'ygr-consent'
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<style>
    :host{display:block;line-height:1.5;font:13px/1.55 system-ui,"Microsoft YaHei",sans-serif}
    *{box-sizing:border-box}
    section{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 16px;color:#172441;background:#fff5d9;padding:10px 14px;border-bottom:1px solid #e2d9be}
    [hidden]{display:none!important}
    p{margin:0;max-width:640px}
    a{color:#2b5085}
    button{font:inherit;color:inherit;cursor:pointer;border:1px solid #172441;border-radius:10px;background:white;font-weight:650;padding:7px 15px}
    button:focus-visible{outline:3px solid #fc883e;outline-offset:2px}
    div{display:flex;gap:10px}
    #settings{display:block;margin:0 auto;border:0;padding:9px 14px;text-decoration:underline;background:none;color:inherit;font-size:12px}
  </style>
  <section aria-label="访问统计偏好" hidden>
    <p>允许使用 Google Analytics 统计访问和游戏进度吗？同意后会使用 Cookie。统计不包含玩家昵称或报告内容。拒绝不影响游戏。<a href="https://policies.google.com/technologies/partner-sites?hl=zh-CN" target="_blank" rel="noopener noreferrer">了解详情</a></p>
    <div><button id="no">拒绝</button><button id="yes">同意统计</button></div>
  </section>
  <button id="settings" hidden>统计设置</button>`
  const box = root.querySelector('section'), settings = root.getElementById('settings')
  function show(open) {
    box.hidden=!open
    settings.hidden=open
    if (open) document.body.prepend(host)
    else document.body.append(host)
    if (game==='ridge') window.dispatchEvent(new Event('resize'))
  }
  function apply(value) {
    if (value==='yes') enable()
    else disable()
    show(!['yes','no'].includes(value))
  }
  settings.onclick=()=>{show(true);root.getElementById('no').focus()}
  for(const value of ['yes','no']) {
    root.getElementById(value).onclick=()=>{
      put(key,value)
      apply(value)
      if(value==='no') for(const name of Object.keys(stages)) {
        try { localStorage.removeItem(key+'.played.'+name) } catch {}
      }
    }
  }
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(get(key))})
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(get(key))})
  if(game==='home') {
    document.querySelector('nav')?.addEventListener('click',e=>{
      const dest=games[e.target.closest('a')?.pathname]
      if(dest && dest!=='home') emit('open_'+dest)
    })
  }
  apply(get(key))
  if (game==='phd' && allowed) {
    window.dispatchEvent(new Event('ygr:ready'))
  }
})()

