import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiSend, FiCpu, FiX, FiUnlock, FiRefreshCw } from 'react-icons/fi';
import { API_BASE_URL } from '../config';

const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [aiTyping, setAiTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Load chat history from session storage on mount
  useEffect(() => {
    const savedHistory = sessionStorage.getItem('ai_float_chat_history');
    if (savedHistory) {
      try {
        setChatHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to load floating chat history", e);
      }
    } else {
      // Seed welcome message
      setChatHistory([
        {
          sender: 'AI THREAT COPILOT',
          content: 'System ready. I am your AI Threat Copilot. Ask me any question about local radars, coordinates, operational statuses, or EW Countermeasures.'
        }
      ]);
    }
  }, []);

  // Save chat history whenever it changes
  useEffect(() => {
    if (chatHistory.length > 0) {
      sessionStorage.setItem('ai_float_chat_history', JSON.stringify(chatHistory));
    }
  }, [chatHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [chatHistory, isOpen, aiTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = {
      sender: localStorage.getItem('username') || 'Operator',
      content: inputMessage
    };

    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    const msgToSend = inputMessage;
    setInputMessage('');
    setAiTyping(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_BASE_URL}/api/ml/chat`, {
        message: msgToSend,
        api_key: geminiKey,
        history: newHistory
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const aiMsg = {
        sender: 'AI THREAT COPILOT',
        content: res.data.response
      };

      setChatHistory(prev => [...prev, aiMsg]);
    } catch (err) {
      const errMsg = err.response?.data?.error || "AI Copilot connection failure. Verify your Flask app is active.";
      setChatHistory(prev => [...prev, {
        sender: 'SYSTEM',
        content: `⚠️ ERROR: ${errMsg}`
      }]);
    } finally {
      setAiTyping(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '25px', right: '25px', zIndex: 10000, textAlign: 'left', fontFamily: 'var(--font-mono)' }}>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#050a08',
            border: '2px solid var(--text-primary)',
            color: 'var(--text-primary)',
            boxShadow: 'var(--accent-glow), 0 4px 15px rgba(0,0,0,0.5)',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transition: 'transform 0.2s, box-shadow 0.2s',
            outline: 'none'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.08)';
            e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 255, 102, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = 'var(--accent-glow), 0 4px 15px rgba(0,0,0,0.5)';
          }}
        >
          <FiCpu size={26} style={{ animation: 'pulse 2s infinite' }} />
          <span style={{ position: 'absolute', top: '-2px', right: '-2px', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--text-primary)', border: '2px solid #050a08', display: 'block' }}></span>
        </button>
      )}

      {/* Floating Chat Window Popup */}
      {isOpen && (
        <div
          style={{
            width: '380px',
            height: '520px',
            backgroundColor: 'rgba(5, 10, 8, 0.95)',
            border: '2px solid var(--text-primary)',
            borderRadius: '8px',
            boxShadow: 'var(--accent-glow), 0 10px 30px rgba(0,0,0,0.8)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
            animation: 'fadeIn 0.25s ease-out'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '12px 18px',
              borderBottom: '1px solid var(--border-color)',
              background: 'rgba(0, 255, 102, 0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FiCpu style={{ color: 'var(--text-primary)' }} />
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--text-primary)', letterSpacing: '1px' }}>AI THREAT COPILOT</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>SECURE INTEL CHANNEL</div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
            >
              <FiX size={20} />
            </button>
          </div>


          {/* Messages Area */}
          <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(0,0,0,0.1)' }}>
            {chatHistory.map((msg, index) => {
              const isAi = msg.sender === 'AI THREAT COPILOT';
              const isSystem = msg.sender === 'SYSTEM';
              return (
                <div
                  key={index}
                  style={{
                    alignSelf: isAi || isSystem ? 'flex-start' : 'flex-end',
                    backgroundColor: isAi ? 'rgba(0, 255, 102, 0.03)' : (isSystem ? 'rgba(255, 51, 0, 0.05)' : 'rgba(0, 255, 102, 0.15)'),
                    border: isAi ? '1px solid rgba(0, 255, 102, 0.15)' : (isSystem ? '1px solid var(--error)' : '1px solid var(--text-primary)'),
                    color: isAi ? '#d1ffd6' : (isSystem ? 'var(--error)' : 'white'),
                    padding: '8px 12px',
                    borderRadius: '6px',
                    maxWidth: '85%',
                    fontSize: '0.85rem',
                    lineHeight: '1.4',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '0.7rem', color: isAi ? 'var(--text-primary)' : 'var(--text-secondary)', marginBottom: '4px' }}>
                    {msg.sender}
                  </div>
                  <div>{msg.content}</div>
                </div>
              );
            })}

            {/* AI Typing Indicator */}
            {aiTyping && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: 'rgba(0, 255, 102, 0.02)',
                  border: '1px dashed var(--border-color)',
                  color: 'var(--text-secondary)',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FiRefreshCw style={{ animation: 'spin 1.5s linear infinite' }} />
                Analyzing signals database...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form Input */}
          <form
            onSubmit={handleSend}
            style={{
              padding: '12px 15px',
              borderTop: '1px solid var(--border-color)',
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              gap: '10px'
            }}
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask Copilot about threats..."
              disabled={aiTyping}
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'white',
                padding: '10px 14px',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || aiTyping}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '4px',
                backgroundColor: 'rgba(0, 255, 102, 0.1)',
                border: '1px solid var(--text-primary)',
                color: 'var(--text-primary)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: (inputMessage.trim() && !aiTyping) ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s',
                outline: 'none'
              }}
              onMouseEnter={(e) => {
                if (inputMessage.trim() && !aiTyping) {
                  e.currentTarget.style.backgroundColor = 'rgba(0, 255, 102, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 255, 102, 0.1)';
              }}
            >
              <FiSend size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default FloatingChatbot;
