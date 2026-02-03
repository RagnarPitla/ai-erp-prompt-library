import React from 'react';
import { Role } from '../types';
import { ArrowLeft, RotateCcw } from 'lucide-react';

interface HeaderProps {
  selectedRole: Role | null;
  onBack: () => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ selectedRole, onBack, onReset }) => {
  return (
    <header className="header">
      <div className="header-left">
        {selectedRole && (
          <button className="back-button" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
        )}
        <div className="logo">
          <span className="logo-icon">🤖</span>
          <span className="logo-text">Agent AI Builder</span>
        </div>
      </div>
      <div className="header-center">
        {selectedRole && (
          <div className="current-role">
            <span className="current-role-icon">{selectedRole.icon}</span>
            <span className="current-role-name">{selectedRole.name}</span>
          </div>
        )}
      </div>
      <div className="header-right">
        <button className="reset-button" onClick={onReset} title="Start new chat">
          <RotateCcw size={18} />
          <span>New Chat</span>
        </button>
      </div>
    </header>
  );
};
