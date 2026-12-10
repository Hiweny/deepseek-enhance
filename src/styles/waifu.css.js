/* styles/waifu：Waifu 模式全屏层（作用域 #dse-waifu） */
Bridge.addStyle(`
/* ============================================================
 * styles/waifu.css：Waifu 模式全屏层（作用域 #dse-waifu，不碰官网 DOM 样式）
 * 视觉移植自 Hiweny/ai-chat 的对话页：玻璃顶栏 / 头像 / 三套气泡 / 玻璃输入胶囊
 * ============================================================ */
#dse-waifu {
  position: fixed;
  inset: 0;
  z-index: 2147482000;
  display: none;
  flex-direction: column;
  color: #2c2c2e;
  background: #f8f7f4;
  font-family: 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --dw-accent: #2d78dc;
  --dw-accent-hover: #1a5fb4;
  --dw-text: #2c2c2e;
  --dw-text-2: #6e6e73;
  --dw-text-3: #aeaeb2;
  --dw-line: rgba(0, 0, 0, .07);
  --dw-card: rgba(255, 255, 255, .82);
  --dw-user-bg: #2d78dc;
  --dw-user-fg: #fff;
  --dw-ai-bg: #fff;
  --dw-ai-fg: #2c2c2e;
  --dw-ai-line: rgba(0, 0, 0, .05);
  --dw-glass: rgba(255, 255, 255, .56);
  --dw-glass-edge: rgba(255, 255, 255, .68);
  --dw-shadow: 0 18px 44px -16px rgba(15, 23, 42, .30), 0 4px 12px -4px rgba(15, 23, 42, .10);
  --dw-radius: 20px;
  -webkit-tap-highlight-color: transparent;
}
body.dark #dse-waifu,
html[data-dw-dark="1"] #dse-waifu {
  color: #f0f0f5;
  background: #1a1a1e;
  --dw-accent: #5b9bf0;
  --dw-accent-hover: #7db3f5;
  --dw-text: #f0f0f5;
  --dw-text-2: #a0a0a5;
  --dw-text-3: #636366;
  --dw-line: rgba(255, 255, 255, .08);
  --dw-card: rgba(44, 44, 48, .82);
  --dw-user-bg: #5b9bf0;
  --dw-ai-bg: #2c2c2e;
  --dw-ai-fg: #f0f0f5;
  --dw-ai-line: rgba(255, 255, 255, .06);
  --dw-glass: rgba(40, 40, 46, .78);
  --dw-glass-edge: rgba(255, 255, 255, .10);
  --dw-shadow: 0 18px 44px -16px rgba(0, 0, 0, .55), 0 4px 12px -4px rgba(0, 0, 0, .30);
}
#dse-waifu.dse-dw-open { display: flex; }
#dse-waifu.dse-dw-anim { animation: dwFadeIn .24s ease both; }
@keyframes dwFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

/* ---- 背景层（吃脚本既有的背景设置，只是压暗一档保证可读） ---- */
#dse-waifu .dw-bg { position: absolute; inset: 0; background: inherit; }
#dse-waifu .dw-bg::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(248, 247, 244, .58), rgba(248, 247, 244, .78));
}
body.dark #dse-waifu .dw-bg::after,
html[data-dw-dark="1"] #dse-waifu .dw-bg::after {
  background: linear-gradient(180deg, rgba(18, 18, 22, .66), rgba(18, 18, 22, .84));
}

/* ---- 顶栏 ---- */
#dse-waifu .dw-top {
  position: relative;
  z-index: 3;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 56px;
  padding: 0 12px;
  padding-top: env(safe-area-inset-top, 0px);
  background: var(--dw-glass);
  border-bottom: 1px solid var(--dw-line);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
}
#dse-waifu .dw-icon-btn {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: var(--dw-text);
  cursor: pointer;
}
#dse-waifu .dw-icon-btn:active { background: rgba(127, 127, 127, .16); }
#dse-waifu .dw-ava {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea, #764ba2);
  box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
  overflow: hidden;
}
#dse-waifu .dw-ava img { width: 100%; height: 100%; object-fit: cover; }
#dse-waifu .dw-title {
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#dse-waifu .dw-sub {
  font-size: 11px;
  font-weight: 400;
  color: var(--dw-text-3);
  margin-top: 1px;
}
#dse-waifu .dw-mode {
  flex-shrink: 0;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--dw-line);
  border-radius: 14px;
  background: var(--dw-card);
  color: var(--dw-text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
#dse-waifu .dw-mode.on {
  background: var(--dw-accent);
  color: #fff;
  border-color: transparent;
}

/* ---- 消息区 ---- */
#dse-waifu .dw-msgs {
  position: relative;
  z-index: 2;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 10px 0 16px;
}
#dse-waifu .dw-msgs::-webkit-scrollbar { width: 6px; }
#dse-waifu .dw-msgs::-webkit-scrollbar-thumb { background: rgba(127, 127, 127, .28); border-radius: 3px; }

#dse-waifu .dw-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 6px 14px;
  position: relative;
}
#dse-waifu .dw-row.user { flex-direction: row-reverse; }
#dse-waifu .dw-row.pop { animation: dwPop .22s cubic-bezier(.22, .78, .2, 1) both; }
@keyframes dwPop {
  from { opacity: 0; transform: translateY(6px) scale(.98); }
  to { opacity: 1; transform: none; }
}
#dse-waifu .dw-ava-s {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
}
#dse-waifu .dw-row.assistant .dw-ava-s { background: linear-gradient(135deg, #667eea, #764ba2); }
#dse-waifu .dw-row.user .dw-ava-s { background: linear-gradient(135deg, #f093fb, #f5576c); }
#dse-waifu .dw-col { max-width: 76%; min-width: 0; }

/* ---- 气泡：modern / ios ---- */
#dse-waifu .dw-bubble {
  padding: 10px 15px;
  font-size: 15px;
  line-height: 1.65;
  border-radius: var(--dw-radius);
  word-wrap: break-word;
  overflow-wrap: break-word;
  white-space: pre-wrap;
}
#dse-waifu .dw-bubble p { margin: 4px 0; }
#dse-waifu .dw-bubble p:first-child { margin-top: 0; }
#dse-waifu .dw-bubble p:last-child { margin-bottom: 0; }
#dse-waifu .dw-bubble img { max-width: 100%; border-radius: 10px; }
#dse-waifu .dw-bubble pre {
  margin: 8px 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(127, 127, 127, .14);
  overflow-x: auto;
  font-size: 13px;
}
#dse-waifu .dw-bubble code { font-family: 'SF Mono', Consolas, monospace; font-size: .92em; }

/* modern（默认） */
#dse-waifu[data-bubble="modern"] .dw-row.user .dw-bubble {
  background: var(--dw-user-bg);
  color: var(--dw-user-fg);
  border-bottom-right-radius: 6px;
  box-shadow: 0 2px 8px rgba(45, 120, 220, .2);
}
#dse-waifu[data-bubble="modern"] .dw-row.assistant .dw-bubble {
  background: var(--dw-ai-bg);
  color: var(--dw-ai-fg);
  border: 1px solid rgba(0, 0, 0, .09);
  border-bottom-left-radius: 6px;
  box-shadow: 0 2px 10px -4px rgba(15, 23, 42, .16), 0 1px 2px rgba(15, 23, 42, .06);
}
/* ios（厚玻璃） */
#dse-waifu[data-bubble="ios"] .dw-row.user .dw-bubble {
  background-color: var(--dw-user-bg);
  color: var(--dw-user-fg);
  border-radius: 22px;
}
#dse-waifu[data-bubble="ios"] .dw-row.assistant .dw-bubble {
  background-color: rgba(255, 255, 255, .74);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .42) 0%, rgba(255, 255, 255, .26) 22%, rgba(255, 255, 255, .12) 46%, rgba(255, 255, 255, .04) 72%, rgba(255, 255, 255, 0) 100%);
  color: var(--dw-ai-fg);
  border: 1px solid rgba(255, 255, 255, .52);
  border-radius: 22px;
  box-shadow: 0 10px 28px -16px rgba(15, 23, 42, .28), inset 0 1px 0 rgba(255, 255, 255, .9);
}
body.dark #dse-waifu[data-bubble="ios"] .dw-row.assistant .dw-bubble,
html[data-dw-dark="1"] #dse-waifu[data-bubble="ios"] .dw-row.assistant .dw-bubble {
  background-color: rgba(44, 44, 50, .58);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .08) 0%, rgba(255, 255, 255, .04) 30%, rgba(255, 255, 255, 0) 100%);
  border-color: rgba(255, 255, 255, .12);
  color: var(--dw-ai-fg);
  box-shadow: 0 16px 38px -18px rgba(0, 0, 0, .62), inset 0 1px 0 rgba(255, 255, 255, .12);
}

/* ---- 打字指示器 ---- */
#dse-waifu .dw-typing { display: inline-flex; align-items: center; gap: 4px; padding: 2px 0; }
#dse-waifu .dw-typing i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: .38;
  animation: dwDot 1.1s infinite ease-in-out;
}
#dse-waifu .dw-typing i:nth-child(2) { animation-delay: .18s; }
#dse-waifu .dw-typing i:nth-child(3) { animation-delay: .36s; }
@keyframes dwDot {
  0%, 60%, 100% { transform: translateY(0); opacity: .32; }
  30% { transform: translateY(-4px); opacity: .9; }
}

/* ---- 输入区 ---- */
#dse-waifu .dw-input {
  position: relative;
  z-index: 3;
  flex-shrink: 0;
  padding: 10px 12px calc(12px + env(safe-area-inset-bottom, 0px));
}
#dse-waifu .dw-input-box {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: var(--dw-glass);
  border: 1px solid var(--dw-glass-edge);
  border-radius: 24px;
  padding: 8px 10px 8px 14px;
  box-shadow: var(--dw-shadow), inset 0 1px 0 rgba(255, 255, 255, .9);
  -webkit-backdrop-filter: blur(30px) saturate(180%);
  backdrop-filter: blur(30px) saturate(180%);
  transition: border-color .18s ease, transform .18s ease;
}
#dse-waifu .dw-input-box:focus-within {
  border-color: rgba(45, 120, 220, .42);
  transform: translateY(-1px);
}
#dse-waifu .dw-ta {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--dw-text);
  font-size: 15px;
  line-height: 1.5;
  font-family: inherit;
  resize: none;
  max-height: 132px;
  padding: 7px 0;
}
#dse-waifu .dw-ta::placeholder { color: var(--dw-text-3); }
#dse-waifu .dw-send {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border: 0;
  border-radius: 50%;
  background: var(--dw-accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(45, 120, 220, .3);
  transition: transform .15s ease, background .15s ease;
}
#dse-waifu .dw-send:active { transform: scale(.94); }
#dse-waifu .dw-send.stop { background: #e53935; }
#dse-waifu .dw-tools {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
#dse-waifu .dw-tool {
  width: 32px;
  height: 34px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--dw-text-2);
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
#dse-waifu .dw-tool:active { background: rgba(127, 127, 127, .16); }

/* ---- 空态 ---- */
#dse-waifu .dw-empty {
  margin: 16vh auto 0;
  text-align: center;
  color: var(--dw-text-2);
}
#dse-waifu .dw-empty .dw-ava { width: 64px; height: 64px; margin: 0 auto 14px; font-size: 26px; }
#dse-waifu .dw-empty h2 { margin: 0 0 6px; font-size: 20px; color: var(--dw-text); font-weight: 600; }
#dse-waifu .dw-empty p { margin: 0; font-size: 13px; }

/* ---- 手机细节 ---- */
@media (max-width: 700px) {
  #dse-waifu .dw-col { max-width: 78%; }
  #dse-waifu .dw-row { margin: 5px 10px; }
  #dse-waifu .dw-top { height: 52px; }
}

/* 未设置头像时不显示任何头像位 */
#dse-waifu.dw-no-ava .dw-ava,
#dse-waifu.dw-no-ava .dw-ava-s { display: none !important; }
#dse-waifu.dw-no-ava .dw-col { max-width: 86%; }
#dse-waifu.dw-no-ava .dw-row, #dse-waifu.dw-no-ava .dw-row.user { gap: 0; }
/* 工具条按钮：与 ai-chat 同款小字标 */
#dse-waifu .dw-tools .dw-tool { font-size: 13px; font-weight: 600; opacity: .72; }
#dse-waifu .dw-tools .dw-tool:active { opacity: 1; }

/* 同角色连发（waifu 多条）：收紧间距，读起来像一个人连续说话 */
#dse-waifu .dw-row.dw-follow { margin-top: 2px; }
#dse-waifu .dw-row.dw-follow .dw-bubble { border-top-left-radius: 8px; }
#dse-waifu .dw-row.user.dw-follow .dw-bubble { border-top-right-radius: 8px; border-top-left-radius: var(--dw-radius); }

`);
