import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, Loader2 } from 'lucide-react';
import api from '../services/api';
import './AIChatWidget.css';

const quickPrompts = [
  'Check O- compatibility',
  'Am I eligible to donate?',
  'Show current blood shortages',
  'Upcoming camps near me',
];

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am **BloodConnect AI**. I can check live MongoDB shortages, donor eligibility rules, ABO compatibility, and upcoming camps. How can I help?',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg = { role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await api.chatAI(query, messages);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, provider: res.provider },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Unable to reach backend AI right now (${err.message}). Make sure the Express server is running on port 5000.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-widget-root">
      {open && (
        <div className="ai-drawer fade-in-up" role="dialog" aria-label="BloodConnect AI Assistant">
          <div className="ai-drawer-header">
            <div className="ai-drawer-title">
              <span className="ai-avatar-badge">
                <Bot size={16} />
              </span>
              <div>
                <strong>BloodConnect AI</strong>
                <span>Live MongoDB + Clinical Assistant</span>
              </div>
            </div>
            <button className="ai-close-btn" onClick={() => setOpen(false)} aria-label="Close AI assistant">
              <X size={18} />
            </button>
          </div>

          <div className="ai-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`ai-msg ${m.role === 'user' ? 'user' : 'assistant'}`}>
                <div className="ai-msg-icon">
                  {m.role === 'user' ? <User size={13} /> : <Sparkles size={13} />}
                </div>
                <div className="ai-msg-bubble">
                  {m.text.split('\n').map((line, i) => (
                    <p key={i} dangerouslySetInnerHTML={{
                      __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                    }} />
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="ai-msg assistant">
                <div className="ai-msg-icon"><Loader2 size={13} className="spin" /></div>
                <div className="ai-msg-bubble">Analyzing live donor &amp; request data...</div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="ai-quick-chips">
            {quickPrompts.map((p) => (
              <button key={p} className="ai-chip-btn" onClick={() => sendMessage(p)}>
                {p}
              </button>
            ))}
          </div>

          <form
            className="ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              type="text"
              placeholder="Ask about shortages, eligibility, camps..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        className={`ai-fab ${open ? 'active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open AI Assistant"
      >
        <Sparkles size={18} />
        <span>AI Assistant</span>
      </button>
    </div>
  );
}
