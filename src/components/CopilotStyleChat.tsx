/**
 * Copilot Style Chat Component
 * Modern chat interface inspired by Copilot Studio design
 */

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Mic,
  FileText,
  ChevronDown,
  ChevronUp,
  Sparkles,
  MessageSquare,
  Lightbulb,
  TrendingUp,
  FileCheck,
  AlertCircle,
  Copy,
  Check,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Prompt, Message } from "../types";
import { RoleIcon } from "./RoleIcon";

interface PromptCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  prompts: Prompt[];
}

interface CopilotStyleChatProps {
  roleName: string;
  roleIcon: string;
  roleColor: string;
  prompts: Prompt[];
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (content: string) => void;
  onPromptClick: (prompt: Prompt) => void;
  isConfigured?: boolean;
}

// Categorize prompts by their type/category
function categorizePrompts(prompts: Prompt[]): PromptCategory[] {
  const categories: Record<string, Prompt[]> = {};

  prompts.forEach((prompt) => {
    const category = prompt.category || "General";
    if (!categories[category]) {
      categories[category] = [];
    }
    categories[category].push(prompt);
  });

  const iconMap: Record<string, React.ReactNode> = {
    "Analysis": <TrendingUp size={18} />,
    "Reports": <FileCheck size={18} />,
    "Insights": <Lightbulb size={18} />,
    "Communication": <MessageSquare size={18} />,
    "General": <Sparkles size={18} />,
    "Process": <FileText size={18} />,
  };

  return Object.entries(categories).map(([name, categoryPrompts]) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    icon: iconMap[name] || <Sparkles size={18} />,
    prompts: categoryPrompts,
  }));
}

export function CopilotStyleChat({
  roleName,
  roleIcon,
  roleColor,
  prompts,
  messages,
  isLoading,
  onSendMessage,
  onPromptClick,
  isConfigured = true,
}: CopilotStyleChatProps) {
  const [inputValue, setInputValue] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = categorizePrompts(prompts);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSendMessage(inputValue);
      setInputValue("");
    }
  };

  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handlePromptSelect = (prompt: Prompt) => {
    onPromptClick(prompt);
    setInputValue(prompt.text);
    inputRef.current?.focus();
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Show welcome screen when no messages
  if (messages.length === 0) {
    return (
      <div className="copilot-chat">
        <div className="copilot-welcome">
          {/* Hero Section */}
          <div className="copilot-hero">
            <div className="copilot-hero-icon" style={{ backgroundColor: roleColor }}>
              <RoleIcon icon={roleIcon} size={48} color="#ffffff" />
            </div>
            <h1 className="copilot-hero-title">{roleName}</h1>
            <p className="copilot-hero-subtitle">
              I can help you with analysis, insights, and recommendations. Try asking me something!
            </p>
          </div>

          {/* Search Input */}
          <form className="copilot-search-form" onSubmit={handleSubmit}>
            <div className="copilot-search-container">
              <Sparkles className="copilot-search-icon" size={20} />
              <input
                ref={inputRef}
                type="text"
                className="copilot-search-input"
                placeholder={`Ask ${roleName}...`}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <div className="copilot-search-actions">
                <button type="button" className="copilot-action-btn" title="Voice input">
                  <Mic size={20} />
                </button>
                <button type="button" className="copilot-action-btn" title="Attach file">
                  <FileText size={20} />
                </button>
                <button
                  type="submit"
                  className="copilot-send-btn"
                  disabled={!inputValue.trim() || isLoading}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </form>

          {/* Prompt Categories */}
          <div className="copilot-categories">
            {categories.map((category) => (
              <div key={category.id} className="copilot-category">
                <button
                  className="copilot-category-header"
                  onClick={() => toggleCategory(category.id)}
                >
                  <span className="copilot-category-icon">{category.icon}</span>
                  <span className="copilot-category-name">{category.name}</span>
                  <span className="copilot-category-count">
                    {category.prompts.length}
                  </span>
                  {expandedCategories.has(category.id) ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {/* Always show first 2 prompts, expand to show all */}
                <div className="copilot-prompt-grid">
                  {(expandedCategories.has(category.id)
                    ? category.prompts
                    : category.prompts.slice(0, 2)
                  ).map((prompt) => (
                    <button
                      key={prompt.id}
                      className="copilot-prompt-card"
                      onClick={() => handlePromptSelect(prompt)}
                    >
                      <div className="copilot-prompt-icon">
                        <Sparkles size={16} />
                      </div>
                      <div className="copilot-prompt-content">
                        <span className="copilot-prompt-title">{prompt.title}</span>
                        <span className="copilot-prompt-text">{prompt.text}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {category.prompts.length > 2 && !expandedCategories.has(category.id) && (
                  <button
                    className="copilot-see-more"
                    onClick={() => toggleCategory(category.id)}
                  >
                    See {category.prompts.length - 2} more
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Configuration Warning */}
          {!isConfigured && (
            <div className="copilot-warning">
              <AlertCircle size={18} />
              <span>
                Copilot Studio not configured. Responses will be simulated.
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Chat conversation view
  return (
    <div className="copilot-chat">
      <div className="copilot-conversation">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`copilot-message ${message.role === "user" ? "user" : "assistant"}`}
          >
            {message.role === "assistant" && (
              <div className="copilot-message-avatar" style={{ backgroundColor: roleColor }}>
                <RoleIcon icon={roleIcon} size={20} color="#ffffff" />
              </div>
            )}
            <div className="copilot-message-bubble">
              <div className="copilot-message-content">{message.content}</div>
              {message.role === "assistant" && (
                <div className="copilot-message-actions">
                  <button
                    className="copilot-msg-action"
                    onClick={() => copyToClipboard(message.content, message.id)}
                    title="Copy"
                  >
                    {copiedId === message.id ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                  <button className="copilot-msg-action" title="Regenerate">
                    <RotateCcw size={14} />
                  </button>
                  <button className="copilot-msg-action" title="Good response">
                    <ThumbsUp size={14} />
                  </button>
                  <button className="copilot-msg-action" title="Bad response">
                    <ThumbsDown size={14} />
                  </button>
                </div>
              )}
            </div>
            {message.role === "user" && (
              <div className="copilot-message-avatar user">
                <span>You</span>
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="copilot-message assistant">
            <div className="copilot-message-avatar" style={{ backgroundColor: roleColor }}>
              <RoleIcon icon={roleIcon} size={20} color="#ffffff" />
            </div>
            <div className="copilot-message-bubble">
              <div className="copilot-typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="copilot-quick-prompts">
        {prompts.slice(0, 3).map((prompt) => (
          <button
            key={prompt.id}
            className="copilot-quick-chip"
            onClick={() => handlePromptSelect(prompt)}
          >
            {prompt.title}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <form className="copilot-input-form" onSubmit={handleSubmit}>
        <div className="copilot-input-container">
          <input
            ref={inputRef}
            type="text"
            className="copilot-input"
            placeholder={`Ask ${roleName}...`}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
          />
          <div className="copilot-input-actions">
            <button type="button" className="copilot-action-btn" title="Voice input">
              <Mic size={20} />
            </button>
            <button
              type="submit"
              className="copilot-send-btn"
              disabled={!inputValue.trim() || isLoading}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
