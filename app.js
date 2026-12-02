/* QQ农场助手 · 节点入口 前端逻辑
 * 无任何外部依赖；数据来源仅 portal.config.js 与同目录 stats.json
 */
(function () {
  'use strict'

  // 兼容两种配置：新格式 QQFARM_PORTAL / 旧格式 QQFARM_PORTAL_CONFIG（定时任务会写回旧格式）
  var CFG = window.QQFARM_PORTAL || window.QQFARM_PORTAL_CONFIG || {}
  var REFRESH_MS = Number(CFG.refreshIntervalMs) > 0 ? Number(CFG.refreshIntervalMs) : 30000

  function normalizeNode(n, i) {
    if (!n || typeof n !== 'object') return null
    var url = String(n.url || '').trim()
    if (!url) return null
    return {
      id: String(n.id || ('n' + (i + 1))),
      name: n.name || ('线路' + (i + 1)),
      url: url,
      maxUsers: Number(n.maxUsers) || 0,
      // 旧配置用 online:true/false + usersCount；新配置用 online 数字
      online: n.online === true || Number(n.online) > 0 || n.ok === true,
      usersCount: Number(n.usersCount != null ? n.usersCount : (Number(n.online) || 0)),
      accounts: Number(n.accounts) || 0,
    }
  }

  var NODES = (Array.isArray(CFG.nodes) ? CFG.nodes : [])
    .map(normalizeNode).filter(Boolean)

  var el = {
    title: document.getElementById('brandTitle'),
    sub: document.getElementById('brandSub'),
    heroTitle: document.getElementById('heroTitle'),
    heroText: document.getElementById('heroText'),
    live: document.getElementById('liveBadge'),
    form: document.getElementById('accessForm'),
    input: document.getElementById('identifier'),
    submit: document.getElementById('submitBtn'),
    status: document.getElementById('status'),
    nodes: document.getElementById('nodes'),
    updated: document.getElementById('updatedAt'),
    refresh: document.getElementById('refreshBtn'),
    year: document.getElementById('year'),
  }

  function setStatus(text, kind) {
    el.status.textContent = text || ''
    el.status.className = 'status' + (kind ? ' ' + kind : '')
  }

  function setLive(state, text) {
    el.live.className = 'live ' + (state || '')
    el.live.lastElementChild.textContent = text
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function normalizeUrl(u) {
    var s = String(u || '').trim()
    if (!s) return ''
    return /^https?:\/\//i.test(s) ? s : 'http://' + s
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { reject(new Error('timeout')) }, ms)
      promise.then(function (v) { clearTimeout(t); resolve(v) },
                   function (e) { clearTimeout(t); reject(e) })
    })
  }

  /* ---------- 节点渲染 ---------- */

  function loadOf(node) {
    var max = Number(node.maxUsers) || 0
    // 注意：online 是布尔状态，真实在线数在 usersCount
    var cur = Number(node.usersCount) || 0
    if (!max) return 0
    return Math.min(100, Math.round(cur / max * 100))
  }

  function renderNodes() {
    if (!NODES.length) {
      el.nodes.innerHTML = '<div class="node"><div class="node-name">未配置节点</div>' +
        '<p class="hint">请在 portal.config.js 的 nodes 中添加线路</p></div>'
      el.nodes.setAttribute('aria-busy', 'false')
      return
    }

    var best = pickBest()
    var ICONS = ['🌾', '🐔', '🚜', '🌻', '🌽', '🥕']
    el.nodes.innerHTML = NODES.map(function (n, idx) {
      var online = n.online === true || Number(n.online) > 0 || n.ok === true
      var pct = loadOf(n)
      var barCls = pct >= 90 ? 'full' : pct >= 70 ? 'warn' : ''
      var isBest = best && best.id === n.id
      var accounts = Number(n.accounts || 0)
      var onlineNum = Number(n.usersCount) || 0
      var max = Number(n.maxUsers) || 0
      return '' +
        '<article class="node' + (online ? '' : ' offline') + '">' +
          '<div class="node-top">' +
            '<div class="node-name"><span class="node-icon">' + ICONS[idx % ICONS.length] + '</span>' +
              '<i class="node-dot ' + (online ? 'on' : 'off') + '"></i>' + esc(n.name || '未命名线路') + '</div>' +
            (isBest ? '<span class="node-badge best">🌾 推荐</span>'
                    : '<span class="node-badge">' + (online ? '在线' : '离线') + '</span>') +
          '</div>' +
          '<div class="node-stats">' +
            '<div class="stat"><b>' + (online ? onlineNum : '—') + '</b><span>当前在线</span></div>' +
            '<div class="stat"><b>' + (online ? accounts : '—') + '</b><span>已托管账号</span></div>' +
            '<div class="stat"><b>' + (max ? max : '—') + '</b><span>容量</span></div>' +
          '</div>' +
          '<div class="bar"><i class="' + barCls + '" style="width:' + (online ? pct : 0) + '%"></i></div>' +
          '<div class="node-foot">' +
            '<span class="node-url">' + esc((n.url || '').replace(/^https?:\/\//, '')) + '</span>' +
            '<a class="node-go" href="' + esc(normalizeUrl(n.url)) + '" rel="noopener">直接进入 →</a>' +
          '</div>' +
        '</article>'
    }).join('')

    el.nodes.setAttribute('aria-busy', 'false')
  }

  /* ---------- 选节点 ---------- */

  function isOnline(n) {
    return n.ok === true || n.online === true || Number(n.online) > 0
  }

  function pickBest() {
    var list = NODES.filter(function (n) {
      return normalizeUrl(n.url) && isOnline(n) && n.canAddAccount !== false
    })
    if (!list.length) {
      list = NODES.filter(function (n) { return normalizeUrl(n.url) })
    }
    if (!list.length) return null
    list.sort(function (a, b) {
      var la = loadOf(a), lb = loadOf(b)
      if (la !== lb) return la - lb
      return (Number(b.maxUsers) || 0) - (Number(a.maxUsers) || 0)
    })
    return list[0]
  }

  /* ---------- 数据刷新 ---------- */

  async function loadStats() {
    if (CFG.statsUrl === false) {
      setLive('ok', '静态配置')
      renderNodes()
      el.updated.textContent = '来自配置文件'
      return
    }
    var url = String(CFG.statsUrl || './stats.json')
    url += (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now()

    try {
      var res = await withTimeout(fetch(url, { cache: 'no-store' }), 8000)
      if (!res.ok) throw new Error('HTTP ' + res.status)
      var data = await res.json()
      merge(data)
      var on = NODES.filter(isOnline).length
      setLive(on ? 'ok' : 'bad', on ? on + ' 个节点在线' : '全部离线')
      var ts = data.updatedAt ? new Date(data.updatedAt) : new Date()
      el.updated.textContent = '更新于 ' + ts.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      renderNodes()
    } catch (e) {
      // 拿不到实时数据时退回配置值，页面依然可用
      var on2 = NODES.filter(isOnline).length
      setLive(on2 ? 'ok' : '', on2 ? '使用缓存数据' : '数据不可用')
      el.updated.textContent = '实时数据获取失败'
      renderNodes()
    }
  }

  function merge(data) {
    if (!data || typeof data !== 'object') return
    // stats.json 形如 { n1: { ok, online, accounts, nodeName }, n2: {...} }
    Object.keys(data).forEach(function (key) {
      if (key === 'updatedAt') return
      var row = data[key]
      if (!row || typeof row !== 'object') return
      var target = NODES.filter(function (n) { return n.id === key })[0]
      if (!target) return
      var cur = Number(row.online)
      if (row.ok === true && !isNaN(cur)) {
        target.online = true
        target.usersCount = cur
      } else if (row.ok === false) {
        target.online = false
      }
      if (row.accounts != null && !isNaN(Number(row.accounts))) target.accounts = Number(row.accounts)
      if (row.maxUsers) target.maxUsers = Number(row.maxUsers)
    })
  }

  /* ---------- 表单提交 ---------- */

  function go(url) {
    var full = normalizeUrl(url)
    if (!full) return false
    window.location.href = full
    return true
  }

  el.form.addEventListener('submit', function (ev) {
    ev.preventDefault()
    var value = (el.input.value || '').trim()
    if (!value) {
      setStatus('请先输入用户名或卡密', 'err')
      el.input.focus()
      return
    }

    var node = pickBest()
    if (!node) {
      setStatus('当前没有可用节点，请稍后重试', 'err')
      return
    }

    el.submit.disabled = true
    setStatus('正在匹配最佳节点…')

    // 卡片密钥形如 ABCD-1234 → 视为卡密；纯数字或含 @ → 视为账号标识
    var isCard = /^[A-Za-z0-9]{4,}-[A-Za-z0-9]{4,}$/.test(value)
    var target = normalizeUrl(node.url)

    setTimeout(function () {
      setStatus('已匹配「' + (node.name || '节点') + '」，正在跳转…', 'ok')
      if (!go(target)) {
        setStatus('节点地址无效，请联系管理员', 'err')
        el.submit.disabled = false
        return
      }
      // 跳转失败兜底：允许重试
      setTimeout(function () { el.submit.disabled = false }, 4000)
    }, 260)
  })

  el.refresh.addEventListener('click', function () {
    loadStats()
  })

  /* ---------- 初始化 ---------- */

  function init() {
    if (CFG.title && el.title) el.title.textContent = CFG.title
    if (CFG.subtitle && el.sub) el.sub.textContent = CFG.subtitle
    if (CFG.heroTitle && el.heroTitle) el.heroTitle.textContent = CFG.heroTitle
    if (CFG.heroText && el.heroText) el.heroText.textContent = CFG.heroText
    if (el.year) el.year.textContent = new Date().getFullYear()
    document.title = (CFG.title || 'QQ农场助手') + ' · ' + (CFG.subtitle || '节点入口')

    loadStats()
    setInterval(function () {
      if (!document.hidden) loadStats()
    }, REFRESH_MS)
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
