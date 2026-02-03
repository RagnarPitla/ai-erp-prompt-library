/**
 * Agent Chat Widget Component
 *
 * A React implementation of the Implementation Agent chat widget
 * from the D365 Implementation Agent solution.
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAgentOrchestration, AgentMessage } from '../hooks/useAgentOrchestration';

// ============================================
// Types
// ============================================

interface AgentChatWidgetProps {
  directLineEndpoint: string;
  projectId?: string;
  projectName?: string;
  className?: string;
  onConversationCreated?: (conversationId: string) => void; // Reserved for future use
}

interface RecentConversation {
  id: string;
  name: string;
  status: string;
  targetAgent: string;
  modifiedOn: Date;
}

// ============================================
// Status Badge Component
// ============================================

const StatusBadge: React.FC<{
  status: 'connecting' | 'connected' | 'error' | 'offline';
}> = ({ status }) => {
  const statusConfig = {
    connecting: { label: 'Connecting...', className: 'status-connecting' },
    connected: { label: 'Connected', className: 'status-connected' },
    error: { label: 'Disconnected', className: 'status-error' },
    offline: { label: 'Offline', className: 'status-offline' }
  };

  const config = statusConfig[status];

  return (
    <span className={`chat-status-badge ${config.className}`}>
      {config.label}
    </span>
  );
};

// ============================================
// Message Bubble Component
// ============================================

const MessageBubble: React.FC<{ message: AgentMessage }> = ({ message }) => {
  return (
    <div className={`chat-message ${message.role}`}>
      <div className="chat-bubble">
        {message.text.split('\n').map((line, i) => (
          <React.Fragment key={i}>
            {line}
            {i < message.text.split('\n').length - 1 && <br />}
          </React.Fragment>
        ))}
      </div>
      <span className="chat-timestamp">
        {message.timestamp.toLocaleTimeString()}
      </span>
    </div>
  );
};

// ============================================
// Typing Indicator Component
// ============================================

const TypingIndicator: React.FC = () => (
  <div className="chat-message bot">
    <div className="chat-bubble">
      <div className="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>
);

// ============================================
// Welcome Message Component
// ============================================

const WelcomeMessage: React.FC<{
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}> = ({ isConnected, isConnecting, error }) => (
  <div className="chat-welcome">
    <div className="welcome-icon">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
    </div>
    <p>Hi! I'm your Implementation Agent assistant.</p>
    <p className="welcome-sub">I can help you with project implementation tasks.</p>
    <div className={`building-notice ${isConnected ? 'connected' : ''} ${error ? 'error' : ''}`}>
      {isConnecting && (
        <>
          <span className="icon-sync">⟳</span>
          <span>Connecting to Implementation Agent...</span>
        </>
      )}
      {isConnected && (
        <>
          <span className="icon-connected">⚡</span>
          <span>Connected! You can now send messages to the agent.</span>
        </>
      )}
      {error && (
        <>
          <span className="icon-error">⚠</span>
          <span>{error}</span>
        </>
      )}
    </div>
  </div>
);

// ============================================
// Recent Conversations Panel
// ============================================

const RecentConversationsPanel: React.FC<{
  conversations: RecentConversation[];
  onSelect: (id: string) => void;
  onRefresh: () => void;
}> = ({ conversations, onSelect, onRefresh }) => (
  <div className="conversations-section">
    <div className="conversations-header">
      <span className="conversations-title">Recent Conversations</span>
      <button className="refresh-btn" onClick={onRefresh} title="Refresh">
        ⟳
      </button>
    </div>
    <div className="conversations-list">
      {conversations.length === 0 ? (
        <div className="conversations-empty">No conversations yet</div>
      ) : (
        conversations.map(conv => (
          <div
            key={conv.id}
            className="conversation-item"
            onClick={() => onSelect(conv.id)}
          >
            <div className="conversation-info">
              <div className="conversation-name">{conv.name}</div>
              <div className="conversation-meta">
                <span className="conversation-agent-badge">{conv.targetAgent}</span>
                <span className={`status-badge status-${conv.status.toLowerCase()}`}>
                  {conv.status}
                </span>
              </div>
              <div className="conversation-date">
                {conv.modifiedOn.toLocaleString()}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

// ============================================
// Main Chat Widget Component
// ============================================

export const AgentChatWidget: React.FC<AgentChatWidgetProps> = ({
  directLineEndpoint,
  projectId,
  projectName,
  className,
  onConversationCreated: _onConversationCreated
}) => {
  // State
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isWaiting, setIsWaiting] = useState(false);
  const [recentConversations, setRecentConversations] = useState<RecentConversation[]>([]);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Agent orchestration hook
  const agent = useAgentOrchestration({
    directLineEndpoint,
    projectId,
    autoConnect: false
  });

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agent.messages]);

  // Load recent conversations when opened
  useEffect(() => {
    if (isOpen && projectId) {
      loadRecentConversations();
    }
  }, [isOpen, projectId]);

  // ----------------------------------------
  // Handlers
  // ----------------------------------------

  const handleToggle = async () => {
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);

    if (newIsOpen && !agent.isConnected && !agent.isConnecting) {
      await agent.connect();
    }
  };

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text) return;

    setInputValue('');
    setIsWaiting(true);

    if (!agent.isConnected) {
      await agent.connect();
    }

    await agent.sendMessage(text);

    // Wait briefly for response indicator
    setTimeout(() => setIsWaiting(false), 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    agent.clearMessages();
    agent.disconnect();
    agent.connect();
  };

  const loadRecentConversations = async () => {
    const conversations = await agent.getRecentConversations(10);
    setRecentConversations(conversations.map(c => ({
      id: c.id,
      name: c.name,
      status: getStatusLabel(c.status),
      targetAgent: getAgentLabel(c.targetAgent),
      modifiedOn: c.modifiedOn
    })));
  };

  const getStatusLabel = (status: number): string => {
    const labels: Record<number, string> = {
      100000100: 'New',
      100000200: 'In Progress',
      100000300: 'Wait For Review',
      100000400: 'Hand Over',
      100000500: 'Pending',
      100000600: 'Closed'
    };
    return labels[status] || 'Unknown';
  };

  const getAgentLabel = (agent: number): string => {
    const labels: Record<number, string> = {
      100000100: 'Orchestrator',
      100000200: 'Configuration',
      100000300: 'Planning'
    };
    return labels[agent] || 'Unknown';
  };

  // ----------------------------------------
  // Render
  // ----------------------------------------

  const connectionStatus = agent.isConnecting
    ? 'connecting'
    : agent.isConnected
      ? 'connected'
      : agent.connectionError
        ? 'error'
        : 'offline';

  return (
    <div className={`chat-widget ${className || ''}`}>
      {/* Toggle Button */}
      <button className="chat-toggle-btn" onClick={handleToggle}>
        <span className="chat-icon">💬</span>
        <span className="chat-label">Instructions To Agent</span>
        <StatusBadge status={connectionStatus} />
      </button>

      {/* Chat Panel */}
      <div className={`chat-panel ${isOpen ? 'open' : ''}`}>
        <div className="chat-panel-layout">
          {/* Recent Conversations Sidebar */}
          <RecentConversationsPanel
            conversations={recentConversations}
            onSelect={(id) => console.log('Selected conversation:', id)}
            onRefresh={loadRecentConversations}
          />

          {/* Main Chat Area */}
          <div className="chat-main">
            {/* Header */}
            <div className="chat-header">
              <span className="chat-title">Implementation Agent</span>
              {projectName && (
                <span className="chat-project">{projectName}</span>
              )}
              <button
                className="chat-header-btn"
                onClick={handleClear}
                title="Clear and start new conversation"
              >
                🗑
              </button>
              <button
                className="chat-close-btn"
                onClick={handleToggle}
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              {agent.messages.length === 0 ? (
                <WelcomeMessage
                  isConnected={agent.isConnected}
                  isConnecting={agent.isConnecting}
                  error={agent.connectionError}
                />
              ) : (
                <>
                  {agent.messages.map(msg => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))}
                  {isWaiting && <TypingIndicator />}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="chat-input-area">
              <input
                type="text"
                className="chat-input"
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={!agent.isConnected && !agent.isConnecting}
              />
              <button
                className="chat-send-btn"
                onClick={handleSend}
                disabled={!inputValue.trim() || (!agent.isConnected && !agent.isConnecting)}
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// Styles (CSS-in-JS for component isolation)
// ============================================

export const AgentChatWidgetStyles = `
.chat-widget {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
  font-family: 'Segoe UI', sans-serif;
}

.chat-toggle-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #0078d4;
  color: white;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.2s;
}

.chat-toggle-btn:hover {
  background: #106ebe;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.chat-status-badge {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

.status-connecting { background: #fff3cd; color: #856404; }
.status-connected { background: #d4edda; color: #155724; }
.status-error { background: #f8d7da; color: #721c24; }
.status-offline { background: #e9ecef; color: #6c757d; }

.chat-panel {
  position: absolute;
  bottom: 60px;
  right: 0;
  width: 600px;
  height: 500px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  display: none;
  flex-direction: column;
  overflow: hidden;
}

.chat-panel.open {
  display: flex;
}

.chat-panel-layout {
  display: flex;
  height: 100%;
}

.conversations-section {
  width: 200px;
  border-right: 1px solid #e1e1e1;
  background: #f9f9f9;
  display: flex;
  flex-direction: column;
}

.conversations-header {
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e1e1e1;
}

.conversations-title {
  font-weight: 600;
  font-size: 13px;
}

.refresh-btn {
  background: none;
  border: none;
  cursor: pointer;
  opacity: 0.6;
}

.refresh-btn:hover {
  opacity: 1;
}

.conversations-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.conversation-item {
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 4px;
}

.conversation-item:hover {
  background: #e8e8e8;
}

.conversation-name {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conversation-meta {
  display: flex;
  gap: 4px;
  margin-top: 4px;
}

.conversation-agent-badge {
  font-size: 10px;
  padding: 2px 6px;
  background: #e0e0e0;
  border-radius: 4px;
}

.conversation-date {
  font-size: 10px;
  color: #666;
  margin-top: 4px;
}

.conversations-empty {
  text-align: center;
  color: #999;
  font-size: 12px;
  padding: 20px;
}

.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chat-header {
  padding: 12px 16px;
  background: #0078d4;
  color: white;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-title {
  font-weight: 600;
  flex: 1;
}

.chat-project {
  font-size: 12px;
  opacity: 0.8;
}

.chat-header-btn,
.chat-close-btn {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  opacity: 0.8;
  padding: 4px;
}

.chat-header-btn:hover,
.chat-close-btn:hover {
  opacity: 1;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f5f5f5;
}

.chat-welcome {
  text-align: center;
  padding: 40px 20px;
}

.welcome-icon {
  color: #0078d4;
  margin-bottom: 16px;
}

.welcome-sub {
  color: #666;
  font-size: 14px;
}

.building-notice {
  margin-top: 16px;
  padding: 12px;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.building-notice.connected {
  background: #d4edda;
  border-color: #28a745;
  color: #155724;
}

.building-notice.error {
  background: #f8d7da;
  border-color: #dc3545;
  color: #721c24;
}

.chat-message {
  margin-bottom: 12px;
}

.chat-message.user {
  text-align: right;
}

.chat-bubble {
  display: inline-block;
  padding: 10px 14px;
  border-radius: 16px;
  max-width: 70%;
  word-wrap: break-word;
}

.chat-message.user .chat-bubble {
  background: #0078d4;
  color: white;
  border-bottom-right-radius: 4px;
}

.chat-message.bot .chat-bubble {
  background: white;
  border: 1px solid #e1e1e1;
  border-bottom-left-radius: 4px;
}

.chat-timestamp {
  display: block;
  font-size: 10px;
  color: #999;
  margin-top: 4px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  background: #999;
  border-radius: 50%;
  animation: typing 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}

.chat-input-area {
  padding: 12px;
  border-top: 1px solid #e1e1e1;
  display: flex;
  gap: 8px;
}

.chat-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #e1e1e1;
  border-radius: 20px;
  outline: none;
  font-size: 14px;
}

.chat-input:focus {
  border-color: #0078d4;
}

.chat-send-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: #0078d4;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chat-send-btn:hover:not(:disabled) {
  background: #106ebe;
}

.chat-send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .chat-panel {
    background: #1e1e1e;
    color: #e0e0e0;
  }

  .conversations-section {
    background: #252525;
    border-color: #333;
  }

  .conversations-header {
    border-color: #333;
  }

  .conversation-item:hover {
    background: #333;
  }

  .chat-messages {
    background: #1a1a1a;
  }

  .chat-message.bot .chat-bubble {
    background: #2d2d2d;
    border-color: #444;
    color: #e0e0e0;
  }

  .chat-input {
    background: #2d2d2d;
    border-color: #444;
    color: #e0e0e0;
  }

  .chat-input-area {
    border-color: #333;
  }
}
`;

export default AgentChatWidget;
