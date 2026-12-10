/* ============================================================
 * modules/waifu：Waifu 模式（全屏层，视觉移植 Hiweny/ai-chat）
 *  - 不改官网 DOM 结构：全屏层只做「展示 + 输入桥」，对话仍由官网驱动
 *  - 模式按会话绑定（waifuBySid），新对话用 waifuDefault（默认关）
 *  - AI 回复按 ||| 拆成多条逐条播放；生成中显示打字指示
 *  - 生成中发送 = 打断（点官网停止）后重发
 * ============================================================ */
var Waifu = {
  built: false, open: false, sid: '', lastSig: '', parts: [], typingEl: null, playTimer: null,

  cfg: function () { return DSE.config.get() || {}; },
  bubbleStyle: function () { return this.cfg().waifuBubble || 'modern'; },
  modeOf: function (sid) {
    var map = this.cfg().waifuBySid || {};
    var key = sid || '__new__';
    if (typeof map[key] === 'boolean') return map[key];
    return !!this.cfg().waifuDefault;
  },
  setMode: function (sid, on) {
    var c = this.cfg();
    if (!c.waifuBySid) c.waifuBySid = {};
    c.waifuBySid[sid || '__new__'] = !!on;
    DSE.config.save();
    this.apply(true);
  },

  /* ---------------- DOM ---------------- */
  mount: function () {
    if (this.built) return;
    var el = document.createElement('div');
    el.id = 'dse-waifu';
    el.setAttribute('data-bubble', this.bubbleStyle());
    el.innerHTML =
      '<div class="dw-bg"></div>' +
      '<header class="dw-top">' +
        '<button class="dw-icon-btn" data-dw="back" title="回到 AI 模式">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>' +
        '</button>' +
        '<div class="dw-ava" data-dw="ava">深</div>' +
        '<div style="flex:1;min-width:0">' +
          '<div class="dw-title" data-dw="title">新对话</div>' +
          '<div class="dw-sub" data-dw="sub">Waifu 模式</div>' +
        '</div>' +
        '<button class="dw-mode on" data-dw="mode">Waifu</button>' +
      '</header>' +
      '<div class="dw-msgs" data-dw="msgs"></div>' +
      '<div class="dw-input"><div class="dw-input-box">' +
        '<textarea class="dw-ta" data-dw="ta" rows="1" placeholder="说点什么…"></textarea>' +
        '<div class="dw-tools" data-dw="tools"></div>' +
        '<button class="dw-send" data-dw="send" title="发送">' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' +
        '</button>' +
      '</div></div>';
    document.body.appendChild(el);
    this.el = el;
    this.applyBg();
    this.msgs = el.querySelector('[data-dw="msgs"]');
    this.ta = el.querySelector('[data-dw="ta"]');
    this.built = true;

    var self = this;
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-dw]');
      if (!t) return;
      var act = t.getAttribute('data-dw');
      if (act === 'back') self.setMode(self.sid, false);
      else if (act === 'mode') self.setMode(self.sid, false);
      else if (act === 'send') self.send();
    });
    this.ta.addEventListener('input', function () { self.autosize(); self.syncSend(); });
    this.ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); self.send(); }
    });
    el.querySelector('[data-dw="title"]').textContent = '新对话';
    this.buildTools();
  },

  hasAvatar: function () {
    var c = this.cfg();
    return !!(String(c.avatarAi || '').trim());
  },
  applyBg: function () {
    if (!this.el) return;
    var bgEl = this.el.querySelector('.dw-bg');
    if (!bgEl) return;
    var bg = this.cfg().bg || {};
    var url = bg.upload || bg.url || '';
    if (bg.enabled !== false && url) {
      bgEl.style.backgroundImage = 'url("' + url.replace(/"/g, '\\"') + '")';
      bgEl.style.backgroundSize = 'cover';
      bgEl.style.backgroundPosition = 'center';
      bgEl.style.filter = 'blur(' + (Number(bg.blur) || 0) + 'px) brightness(' + (Number(bg.brightness) || 100) + '%)';
      bgEl.style.transform = (Number(bg.blur) || 0) > 0 ? 'scale(1.06)' : 'none';
    } else {
      bgEl.style.backgroundImage = 'none';
      bgEl.style.filter = 'none';
      bgEl.style.transform = 'none';
    }
  },
  buildTools: function () {
    var box = this.el.querySelector('[data-dw="tools"]');
    if (!box) return;
    var self = this;
    var defs = [
      { k: 'think', label: '深', title: '深度思考（同步官网）' },
      { k: 'search', label: '网', title: '联网搜索（同步官网）' },
      { k: 'file', label: '＋', title: '添加附件（走官网选择器）' }
    ];
    box.innerHTML = '';
    defs.forEach(function (d) {
      var b = document.createElement('button');
      b.className = 'dw-tool';
      b.setAttribute('data-tool', d.k);
      b.title = d.title;
      b.textContent = d.label;
      b.addEventListener('click', function () { self.useTool(d.k); });
      box.appendChild(b);
    });
  },
  findOnSite: function (words) {
    var nodes = document.querySelectorAll('div[role="button"], button, [class*="toggle"]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.closest && n.closest('#dse-waifu')) continue;
      var t = (n.innerText || '').trim();
      if (!t || t.length > 12) continue;
      for (var j = 0; j < words.length; j++) if (t.indexOf(words[j]) >= 0) return n;
    }
    return null;
  },
  useTool: function (k) {
    if (k === 'file') {
      var f = document.querySelector('input[type=file]');
      if (f) f.click();
      return;
    }
    var el = this.findOnSite(k === 'think' ? ['深度思考', '思考'] : ['智能搜索', '联网', '搜索']);
    if (el) el.click();
  },
  autosize: function () {
    if (!this.ta) return;
    this.ta.style.height = 'auto';
    this.ta.style.height = Math.min(132, this.ta.scrollHeight) + 'px';
  },
  syncSend: function () {
    var btn = this.el && this.el.querySelector('[data-dw="send"]');
    if (!btn) return;
    var generating = this.isGenerating();
    btn.classList.toggle('stop', generating);
    btn.title = generating ? '停止生成' : '发送';
    btn.innerHTML = generating
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  },

  /* ---------------- 官网桥 ---------------- */
  isGenerating: function () {
    var list = document.querySelectorAll('[aria-label*="停止"], [title*="停止"]');
    for (var i = 0; i < list.length; i++) {
      if (list[i].closest('#dse-waifu')) continue;
      if (list[i].getBoundingClientRect().width > 0) return true;
    }
    return false;
  },
  findSend: function () {
    var ta = document.querySelector('textarea');
    if (!ta) return null;
    var p = ta;
    for (var i = 0; i < 8 && p; i++) {
      p = p.parentElement;
      if (!p || p.id === 'dse-waifu') return null;
      var btns = Array.prototype.slice.call(p.querySelectorAll('button, div[role="button"]')).filter(function (b) {
        if (b.closest && b.closest('#dse-waifu')) return false;
        var r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      if (btns.length) {
        var byLabel = btns.filter(function (b) {
          var s = (b.getAttribute('aria-label') || '') + (b.getAttribute('title') || '');
          return /发送|Send/.test(s);
        });
        return byLabel.length ? byLabel[byLabel.length - 1] : btns[btns.length - 1];
      }
    }
    return null;
  },
  stopGen: function () {
    var b = document.querySelector('[aria-label*="停止"], [title*="停止"]');
    if (b) { b.click(); return true; }
    return false;
  },
  writeNative: function (text) {
    var ta = document.querySelector('textarea');
    if (!ta) return false;
    var setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, text);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.focus();
    return true;
  },
  send: function () {
    var self = this;
    var text = (this.ta.value || '').trim();
    if (this.isGenerating()) {
      // 打断：先把输入清掉，避免发送按钮语义是「停止」
      if (!text) { this.stopGen(); return; }
      this.stopGen();
      setTimeout(function () { self.doPush(text); }, 260);
      return;
    }
    if (!text) return;
    this.doPush(text);
  },
  doPush: function (text) {
    var self = this;
    this.addBubble('user', text);
    this.ta.value = '';
    this.autosize();
    this.writeNative(text);
    setTimeout(function () {
      var b = self.findSend();
      if (b) b.click();
      self.startTyping();
    }, 80);
  },

  /* ---------------- 渲染 ---------------- */
  addBubble: function (role, content, isHtml) {
    var row = document.createElement('div');
    row.className = 'dw-row ' + role + ' pop';
    var ava = this.hasAvatar()
      ? '<div class="dw-ava-s">' + (role === 'user' ? '我' : '深') + '</div>'
      : '';
    var prev = this.msgs.lastElementChild;
    if (prev && prev.classList.contains(role)) row.classList.add('dw-follow');
    row.innerHTML = ava + '<div class="dw-col"><div class="dw-bubble"></div></div>';
    var b = row.querySelector('.dw-bubble');
    if (isHtml) b.innerHTML = content;
    else b.textContent = content;
    this.msgs.appendChild(row);
    this.scrollBottom();
    return row;
  },
  scrollBottom: function () {
    if (!this.msgs) return;
    try { this.msgs.scrollTop = this.msgs.scrollHeight; } catch (e) {}
  },
  startTyping: function () {
    if (this.typingEl) return;
    var row = document.createElement('div');
    row.className = 'dw-row assistant pop';
    row.innerHTML = (this.hasAvatar() ? '<div class="dw-ava-s">深</div>' : '') +
      '<div class="dw-col"><div class="dw-bubble"><span class="dw-typing"><i></i><i></i><i></i></span></div></div>';
    this.msgs.appendChild(row);
    this.typingEl = row;
    this.scrollBottom();
  },
  stopTyping: function () {
    if (this.typingEl && this.typingEl.parentNode) this.typingEl.parentNode.removeChild(this.typingEl);
    this.typingEl = null;
  },
  splitParts: function (text) {
    var t = String(text || '').trim();
    var parts = t.split(/\s*\|{2,}\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length <= 1) {
      var seg = t.split(/\n{2,}/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (seg.length > 1 && seg.length <= 5) parts = seg;
    }
    if (parts.length > 6) parts = parts.slice(0, 5).concat([parts.slice(5).join(' ')]);
    return parts.length ? parts : [t];
  },
  playParts: function (parts) {
    var self = this;
    if (this.playTimer) { clearTimeout(this.playTimer); this.playTimer = null; }
    var i = 0;
    var next = function () {
      if (i >= parts.length) return;
      var txt = parts[i++];
      self.addBubble('assistant', txt);
      self.playTimer = setTimeout(next, 620 + Math.min(700, txt.length * 4));
    };
    next();
  },

  /* ---------------- 同步官网对话 ---------------- */
  collect: function () {
    var root = document.querySelector('.ds-virtual-list-visible-items') || document.querySelector('.ds-virtual-list');
    if (!root) return null;
    var out = [];
    var nodes = root.querySelectorAll('.ds-message');
    for (var i = 0; i < nodes.length; i++) {
      var m = nodes[i];
      var ub = m.querySelector('.fbb737a4');
      if (ub) { out.push({ role: 'user', text: (ub.innerText || '').trim() }); continue; }
      var md = m.querySelector('.ds-markdown');
      if (md) out.push({ role: 'assistant', text: (md.innerText || '').trim() });
    }
    return out;
  },
  renderAll: function (list) {
    var self = this;
    this.msgs.innerHTML = '';
    this.typingEl = null;
    if (!list || !list.length) {
      this.msgs.innerHTML = '<div class="dw-empty"><div class="dw-ava">深</div><h2>说点什么吧</h2><p>Waifu 模式会像真人一样，一条一条地回你</p></div>';
      return;
    }
    list.forEach(function (m) {
      if (m.role === 'user') self.addBubble('user', m.text);
      else {
        var parts = self.splitParts(m.text);
        if (parts.length > 1) parts.forEach(function (p) { self.addBubble('assistant', p); });
        else self.addBubble('assistant', m.text);
      }
    });
    this.scrollBottom();
  },
  sync: function () {
    if (!this.open) return;
    this.syncSend();
    var list = this.collect() || [];
    if (!list.length) { if (!this.msgs.querySelector('.dw-empty')) this.renderAll([]); return; }
    var sig = list.map(function (m) { return m.role + ':' + m.text.length; }).join('|');
    if (sig === this.lastSig) return;
    var prevCount = (this.lastSig.match(/\|/g) || []).length;
    this.lastSig = sig;

    var generating = this.isGenerating();
    var last = list[list.length - 1] || null;

    if (this._needFull) {
      this._needFull = false;
      this.renderAll(list);
      if (generating) this.startTyping();
      return;
    }

    // 首屏 / 结构变化较大：整体重绘
    if (this.msgs.querySelector('.dw-empty') || Math.abs(list.length - (prevCount + 1)) > 2) {
      this.renderAll(list);
      if (generating) this.startTyping();
      return;
    }
    // 增量：新增用户消息直接上屏
    if (last && last.role === 'user') {
      this.addBubble('user', last.text);
      this.startTyping();
      return;
    }
    if (last && last.role === 'assistant') {
      if (generating) { this.startTyping(); return; }
      if (this.playedSig === sig) return;   // 同一条回复只播放一次
      this.playedSig = sig;
      var parts = this.splitParts(last.text);
      this.stopTyping();
      this.playParts(parts);
    }
  },

  /* ---------------- 开关 ---------------- */
  apply: function (animate) {
    this.mount();
    this.sid = (DSE.utils && DSE.utils.currentSid) ? DSE.utils.currentSid() : '';
    var on = this.modeOf(this.sid);
    this.el.setAttribute('data-bubble', this.bubbleStyle());
    this.el.classList.toggle('dw-no-ava', !this.hasAvatar());
    this.applyBg();
    if (on) {
      var wasOpen = this.open;
      this.open = true;
      this.el.classList.add('dse-dw-open');
      if (animate && !wasOpen) { this.el.classList.remove('dse-dw-anim'); void this.el.offsetWidth; this.el.classList.add('dse-dw-anim'); }
      this.updateTitle();
      this.lastSig = '';
      this.playedSig = '';
      this._needFull = true;
      this.sync();
    } else {
      this.open = false;
      this.el.classList.remove('dse-dw-open');
    }
  },
  updateTitle: function () {
    var t = document.querySelector('[data-dw="title"]');
    if (!t) return;
    var side = document.querySelector('._765a5cd [class*="title"], .afa34042');
    var txt = (side && side.innerText || '').trim() || '新对话';
    t.textContent = txt.slice(0, 24);
  },

  init: function () {
    var self = this;
    Utils.onReady(function () {
      self.mount();
      self.apply(false);
      setInterval(function () { self.refreshRoute(); }, 900);
      setInterval(function () { self.sync(); }, 900);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && self.open) { e.stopPropagation(); self.setMode(self.sid, false); }
      }, true);
    });
  },
  refreshRoute: function () {
    var sid = (DSE.utils && DSE.utils.currentSid) ? DSE.utils.currentSid() : '';
    if (sid !== this.sid) {
      // 新对话里选了 waifu → 首条消息落地后把模式继承给这个新会话
      var map = this.cfg().waifuBySid || {};
      if (sid && !(sid in map) && typeof map.__new__ === 'boolean') {
        map[sid] = map.__new__;
        DSE.config.save();
      }
      this.sid = sid;
      this.apply(false);
    } else {
      // 会话内（waifu 开着）持续守护：官网可能重渲染 body
      var on = this.modeOf(sid);
      if (on && !this.open) this.apply(false);
      if (!on && this.open) { this.open = false; this.el.classList.remove('dse-dw-open'); }
    }
  }
};
DSE.modules.waifu = Waifu;
