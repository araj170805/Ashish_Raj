/* ═══════════════════════════════════════════════════════
   chatbot.js  —  AI assistant widget (Gemini via /api/chat)
   The Gemini API key stays on the server — this file only
   talks to POST /api/chat. Requires server.js to be running
   (npm start).
   ═══════════════════════════════════════════════════════ */

class PortfolioChatbot {
  constructor() {
    this.isOpen   = false;
    this.messages = [];          // conversation memory: { role: 'user'|'bot', text }
    this.thinking = false;
    this._inject();
    this._bind();
    this._showWelcome();
  }

  // ── DOM ──────────────────────────────────────────────
  _inject() {
    const el = document.createElement('div');
    el.id = 'chatWidget';
    el.innerHTML = `
      <div class="cw-panel" id="cwPanel" aria-hidden="true">
        <div class="cw-header">
          <div class="cw-header-info">
            <div class="cw-avatar">AR</div>
            <div>
              <div class="cw-name">Ashish's AI</div>
              <div class="cw-status"><span class="cw-dot"></span>Online</div>
            </div>
          </div>
          <button class="cw-close" id="cwClose" aria-label="Close chat">✕</button>
        </div>
        <div class="cw-messages" id="cwMessages"></div>
        <div class="cw-suggestions" id="cwSuggestions"></div>
        <div class="cw-input-wrap">
          <input class="cw-input" id="cwInput" type="text"
            placeholder="Ask anything about Ashish…" maxlength="1000" autocomplete="off" />
          <button class="cw-send" id="cwSend" aria-label="Send">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>
      <button class="cw-bubble" id="cwBubble" aria-label="Chat with AI">
        <svg class="cw-icon-chat" width="24" height="24" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <svg class="cw-icon-close" width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>`;
    document.body.appendChild(el);

    this.panel       = document.getElementById('cwPanel');
    this.msgArea     = document.getElementById('cwMessages');
    this.input       = document.getElementById('cwInput');
    this.sendBtn     = document.getElementById('cwSend');
    this.bubble      = document.getElementById('cwBubble');
    this.closeBtn    = document.getElementById('cwClose');
    this.suggestBox  = document.getElementById('cwSuggestions');
  }

  _bind() {
    this.bubble.addEventListener('click', () => this.toggle());
    this.closeBtn.addEventListener('click', () => this.close());
    this.sendBtn.addEventListener('click', () => this._handleSend());
    this.input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this._handleSend(); }
    });
  }

  // ── OPEN / CLOSE ─────────────────────────────────────
  toggle() { this.isOpen ? this.close() : this.open(); }

  open() {
    this.isOpen = true;
    this.panel.classList.add('cw-panel--open');
    this.panel.setAttribute('aria-hidden', 'false');
    document.getElementById('chatWidget').classList.add('cw-open');
    setTimeout(() => this.input.focus(), 350);
  }

  close() {
    this.isOpen = false;
    this.panel.classList.remove('cw-panel--open');
    this.panel.setAttribute('aria-hidden', 'true');
    document.getElementById('chatWidget').classList.remove('cw-open');
  }

  // ── SUGGESTED QUESTIONS ──────────────────────────────
  _showSuggestions() {
    const questions = [
      'Who is Ashish?',
      'What are his technical skills?',
      'Tell me about MediLocker',
      'What is the WardWise AQI Platform?',
      'What is he currently working on?',
      'How can I contact him?',
    ];
    this.suggestBox.innerHTML = '';
    questions.forEach(q => {
      const chip = document.createElement('button');
      chip.className = 'cw-chip';
      chip.textContent = q;
      chip.addEventListener('click', () => {
        this.suggestBox.innerHTML = '';
        this._handleSend(q);
      });
      this.suggestBox.appendChild(chip);
    });
  }

  // ── MESSAGES UI ──────────────────────────────────────
  _showWelcome() {
    this._appendMsg('bot',
      "Hi! 👋 I'm Ashish's AI assistant.\n\nAsk me anything about his projects, skills, experience, startup journey, or technical interests!");
    this._showSuggestions();
  }

  _appendMsg(role, text) {
    const el = document.createElement('div');
    el.className = `cw-msg cw-msg--${role}`;
    el.innerHTML = `<div class="cw-bubble-msg">${this._sanitize(text)}</div>`;
    this.msgArea.appendChild(el);
    this.msgArea.scrollTop = this.msgArea.scrollHeight;
    return el;
  }

  _appendTyping() {
    const el = document.createElement('div');
    el.className = 'cw-msg cw-msg--bot cw-msg--typing';
    el.innerHTML = `<div class="cw-bubble-msg"><span class="cw-dot-anim"></span><span class="cw-dot-anim"></span><span class="cw-dot-anim"></span></div>`;
    this.msgArea.appendChild(el);
    this.msgArea.scrollTop = this.msgArea.scrollHeight;
    return el;
  }

  _sanitize(text) {
    return text
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  }

  // ── API CALL ─────────────────────────────────────────
  async _askApi(message) {
    // send only the last 10 messages as context
    const conversationHistory = this.messages.slice(-10);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 38000);
    let res;
    try {
      res = await fetch(window.portfolioApiUrl('/api/chat'), {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ message, conversationHistory }),
        signal : controller.signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error('The assistant took too long to respond. Please try again.');
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }

    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'The assistant is unavailable right now.');
    }
    return json.answer;
  }

  // ── SEND ─────────────────────────────────────────────
  async _handleSend(presetText) {
    const text = (presetText ?? this.input.value).toString().trim();
    if (!text || this.thinking) return;          // cooldown while generating

    this.input.value = '';
    this.thinking = true;
    this.sendBtn.disabled = true;

    this._appendMsg('user', text);
    this.messages.push({ role: 'user', text });
    const typingEl = this._appendTyping();

    try {
      const reply = await this._askApi(text);
      typingEl.remove();
      this._appendMsg('bot', reply);
      this.messages.push({ role: 'bot', text: reply });
    } catch (e) {
      typingEl.remove();
      this._appendMsg('bot',
        '⚠ ' + (e?.message || 'Something went wrong. Please try again.'));
      console.error('[Chatbot]', e);
    } finally {
      this.thinking = false;
      this.sendBtn.disabled = false;
      this.input.focus();
    }
  }
}

// ── AUTO-INIT ─────────────────────────────────────────
function initChatbot() {
  window._chatbot = new PortfolioChatbot();
}
