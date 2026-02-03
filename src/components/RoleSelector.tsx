import React from 'react';
import { Role } from '../types';

interface RoleSelectorProps {
  roles: Role[];
  selectedRole: Role | null;
  onSelectRole: (role: Role) => void;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  roles,
  selectedRole,
  onSelectRole,
}) => {
  return (
    <div className="role-selector">
      <h3 className="role-selector-title">Choose Your Role</h3>
      <p className="role-selector-subtitle">
        Select a role to get personalized prompts and assistance
      </p>
      <div className="role-grid">
        {roles.map((role) => (
          <button
            key={role.id}
            className={`role-card ${selectedRole?.id === role.id ? 'selected' : ''}`}
            onClick={() => onSelectRole(role)}
          >
            <span className="role-icon">{role.icon}</span>
            <span className="role-name">{role.name}</span>
            <span className="role-description">{role.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
