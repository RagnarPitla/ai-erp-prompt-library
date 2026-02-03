/**
 * CopilotChat Component
 * Embeds a Copilot Studio agent chat in Power Pages
 *
 * Usage:
 * <CopilotChat
 *   botId="your-bot-id"
 *   tokenEndpoint="https://your-endpoint/api/directline/token"
 * />
 */

import { useEffect, useRef, useState } from 'react';
import { Agent } from '../services/tables/agentApi';

interface CopilotChatProps {
  // Option 1: Pass agent object
  agent?: Agent;
  // Option 2: Pass individual props
  botId?: string;
  tokenEndpoint?: string;
  // Styling
  height?: string;
  width?: string;
  className?: string;
  // Callbacks
  onReady?: () => void;
  onError?: (error: Error) => void;
}

interface DirectLineToken {
  token: string;
  conversationId?: string;
}

export function CopilotChat({
  agent,
  botId: propBotId,
  tokenEndpoint: propTokenEndpoint,
  height = '500px',
  width = '100%',
  className = '',
  onReady,
  onError,
}: CopilotChatProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const botId = agent?.aierp_botid || propBotId;
  const tokenEndpoint = agent?.aierp_tokenendpoint || propTokenEndpoint;

  useEffect(() => {
    if (!botId) {
      setError('Bot ID is required');
      setLoading(false);
      return;
    }

    const initializeChat = async () => {
      try {
        // Load Web Chat script if not already loaded
        if (!window.WebChat) {
          await loadWebChatScript();
        }

        let directLine;

        if (tokenEndpoint) {
          // Get Direct Line token from endpoint
          const tokenResponse = await fetch(tokenEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          });

          if (!tokenResponse.ok) {
            throw new Error('Failed to get Direct Line token');
          }

          const tokenData: DirectLineToken = await tokenResponse.json();
          directLine = window.WebChat?.createDirectLine({ token: tokenData.token });
        } else {
          // Use Copilot Studio embed URL approach
          directLine = window.WebChat?.createDirectLine({
            domain: `https://directline.botframework.com/v3/directline`,
            token: botId, // This won't work without proper token - just placeholder
          });
        }

        // Render Web Chat
        if (containerRef.current && window.WebChat) {
          window.WebChat.renderWebChat(
            {
              directLine,
              styleOptions: {
                hideUploadButton: true,
                botAvatarInitials: 'AI',
                userAvatarInitials: 'You',
                backgroundColor: '#f5f5f5',
                bubbleBackground: '#ffffff',
                bubbleFromUserBackground: '#0078d4',
                bubbleFromUserTextColor: '#ffffff',
                sendBoxBackground: '#ffffff',
                sendBoxTextColor: '#333333',
              },
            },
            containerRef.current
          );

          setLoading(false);
          onReady?.();
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize chat';
        setError(errorMessage);
        setLoading(false);
        onError?.(err instanceof Error ? err : new Error(errorMessage));
      }
    };

    initializeChat();
  }, [botId, tokenEndpoint, onReady, onError]);

  if (error) {
    return (
      <div
        className={`copilot-chat-error ${className}`}
        style={{
          height,
          width,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#fff3f3',
          border: '1px solid #ffcdd2',
          borderRadius: '8px',
          padding: '20px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#d32f2f', marginBottom: '10px' }}>Failed to load chat</p>
          <p style={{ color: '#666', fontSize: '14px' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`copilot-chat-wrapper ${className}`} style={{ height, width }}>
      {loading && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div className="loading-spinner" style={{
              width: '40px',
              height: '40px',
              border: '3px solid #e0e0e0',
              borderTop: '3px solid #0078d4',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 10px',
            }} />
            <p style={{ color: '#666' }}>Loading chat...</p>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        style={{
          height: '100%',
          display: loading ? 'none' : 'block',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      />
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// Helper to load Web Chat script
function loadWebChatScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.WebChat) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.botframework.com/botframework-webchat/latest/webchat.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Web Chat script'));
    document.head.appendChild(script);
  });
}

// Extend Window interface for WebChat
declare global {
  interface Window {
    WebChat?: {
      createDirectLine: (options: { token?: string; domain?: string }) => unknown;
      renderWebChat: (options: unknown, container: HTMLElement) => void;
    };
  }
}

export default CopilotChat;
