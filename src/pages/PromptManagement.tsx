import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  Download,
  Upload,
} from "lucide-react";
import { roles, processes } from "../data/roles";
import { Prompt } from "../types";

interface PromptEntry extends Prompt {
  roleName: string;
  roleId: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export function PromptManagement() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptEntry | null>(null);

  // Flatten all prompts from roles and processes
  const allRoles = [...roles, ...processes];
  const allPrompts: PromptEntry[] = allRoles.flatMap((role) =>
    role.prompts.map((prompt) => ({
      ...prompt,
      roleName: role.name,
      roleId: role.id,
      createdAt: "2024-12-01",
      updatedAt: "2024-12-09",
      createdBy: "Admin",
    }))
  );

  const filteredPrompts = allPrompts.filter((prompt) => {
    const matchesSearch =
      prompt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prompt.text.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole =
      selectedRole === "all" || prompt.roleId === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="prompt-management-page">
      <header className="pm-header">
        <button className="back-button" onClick={() => navigate("/")}>
          <ArrowLeft size={20} />
        </button>
        <h1>Prompt Management</h1>
        <div className="pm-header-actions">
          <button className="btn btn-secondary">
            <Upload size={16} />
            Import
          </button>
          <button className="btn btn-secondary">
            <Download size={16} />
            Export
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Plus size={16} />
            Add Prompt
          </button>
        </div>
      </header>

      <div className="pm-filters">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search prompts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <Filter size={18} />
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="all">All Roles</option>
            {allRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="pm-table-container">
        <table className="pm-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Role</th>
              <th>Category</th>
              <th>Prompt Text</th>
              <th>Created</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPrompts.map((prompt) => (
              <tr key={prompt.id}>
                <td className="cell-title">{prompt.title}</td>
                <td>
                  <span className="role-badge">{prompt.roleName}</span>
                </td>
                <td>{prompt.category}</td>
                <td className="cell-text">
                  <span className="truncate-text">{prompt.text}</span>
                </td>
                <td>{prompt.createdAt}</td>
                <td>{prompt.updatedAt}</td>
                <td className="cell-actions">
                  <button
                    className="action-btn edit"
                    onClick={() => setEditingPrompt(prompt)}
                    title="Edit"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button className="action-btn delete" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pm-pagination">
        <span className="pagination-info">
          Showing {filteredPrompts.length} of {allPrompts.length} prompts
        </span>
        <div className="pagination-controls">
          <button className="btn btn-sm" disabled>
            Previous
          </button>
          <span className="page-number">1</span>
          <button className="btn btn-sm" disabled>
            Next
          </button>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingPrompt) && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowAddModal(false);
            setEditingPrompt(null);
          }}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingPrompt ? "Edit Prompt" : "Add New Prompt"}</h2>
            <form className="prompt-form">
              <div className="form-group">
                <label>Role</label>
                <select defaultValue={editingPrompt?.roleId || ""}>
                  <option value="">Select a role...</option>
                  {allRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  placeholder="Enter prompt title..."
                  defaultValue={editingPrompt?.title || ""}
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  placeholder="Enter category..."
                  defaultValue={editingPrompt?.category || ""}
                />
              </div>
              <div className="form-group">
                <label>Prompt Text</label>
                <textarea
                  placeholder="Enter the full prompt text..."
                  rows={4}
                  defaultValue={editingPrompt?.text || ""}
                />
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingPrompt(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingPrompt ? "Save Changes" : "Add Prompt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
