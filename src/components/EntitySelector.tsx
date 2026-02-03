/**
 * Entity Selector Component
 * Dropdown for selecting F&O legal entities
 * Uses MCP or demo data based on settings
 */

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, AlertCircle, Loader2 } from "lucide-react";
import { useLegalEntities } from "../hooks/useLegalEntities";
import { LegalEntity } from "../types/settings";

interface EntitySelectorProps {
  onEntityChange?: (entity: LegalEntity) => void;
}

export function EntitySelector({ onEntityChange }: EntitySelectorProps) {
  const {
    entities,
    loading,
    error,
    isUsingDemo,
    selectedEntity,
    setSelectedEntity,
  } = useLegalEntities();

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const filteredEntities = entities.filter(
    (entity) =>
      entity.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entity.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (entity: LegalEntity) => {
    setSelectedEntity(entity);
    setIsOpen(false);
    setSearchTerm("");
    onEntityChange?.(entity);
  };

  // Loading state
  if (loading) {
    return (
      <div className="entity-selector">
        <button className="entity-selector-button" disabled>
          <div className="entity-selector-content">
            <Loader2 size={14} className="entity-loading-spinner" />
            <span className="entity-name">Loading entities...</span>
          </div>
        </button>
      </div>
    );
  }

  // Error state with no entities
  if (error && entities.length === 0) {
    return (
      <div className="entity-selector">
        <button className="entity-selector-button entity-selector-error" disabled>
          <div className="entity-selector-content">
            <AlertCircle size={14} className="entity-error-icon" />
            <span className="entity-name">Failed to load entities</span>
          </div>
        </button>
      </div>
    );
  }

  // No selected entity yet
  if (!selectedEntity) {
    return (
      <div className="entity-selector">
        <button className="entity-selector-button" disabled>
          <div className="entity-selector-content">
            <span className="entity-name">No entity selected</span>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="entity-selector" ref={dropdownRef}>
      <button
        className="entity-selector-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <div className="entity-selector-content">
          <span className="entity-code">{selectedEntity.code}</span>
          <span className="entity-name">{selectedEntity.name}</span>
          {isUsingDemo && (
            <span className="entity-demo-badge" title="Using demo data">
              Demo
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`entity-selector-chevron ${isOpen ? "rotated" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="entity-dropdown">
          <div className="entity-search-container">
            <Search size={14} className="entity-search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="entity-search-input"
              placeholder="Search entity..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isUsingDemo && (
            <div className="entity-demo-notice">
              <AlertCircle size={12} />
              <span>Using demo data. Configure MCP in Settings for live data.</span>
            </div>
          )}

          <ul className="entity-list" role="listbox">
            {filteredEntities.map((entity) => (
              <li
                key={entity.code}
                className={`entity-option ${
                  selectedEntity?.code === entity.code ? "selected" : ""
                }`}
                onClick={() => handleSelect(entity)}
                role="option"
                aria-selected={selectedEntity?.code === entity.code}
              >
                <span className="entity-option-code">{entity.code}</span>
                <span className="entity-option-name">{entity.name}</span>
                {entity.source === 'mcp' && (
                  <span className="entity-source-badge">Live</span>
                )}
              </li>
            ))}
            {filteredEntities.length === 0 && (
              <li className="entity-no-results">No entities found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
