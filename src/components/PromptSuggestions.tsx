import React from 'react';

interface PromptSuggestionsProps {
  prompts: string[];
  onSelectPrompt: (prompt: string) => void;
}

export const PromptSuggestions: React.FC<PromptSuggestionsProps> = ({
  prompts,
  onSelectPrompt,
}) => {
  return (
    <div className="prompt-suggestions">
      <h4 className="suggestions-title">Suggested Prompts</h4>
      <div className="suggestions-grid">
        {prompts.map((prompt, index) => (
          <button
            key={index}
            className="prompt-card"
            onClick={() => onSelectPrompt(prompt)}
          >
            <span className="prompt-text">{prompt}</span>
            <span className="prompt-arrow">→</span>
          </button>
        ))}
      </div>
    </div>
  );
};
