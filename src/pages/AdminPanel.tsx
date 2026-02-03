import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Upload,
  Download,
  Edit2,
  Trash2,
  Search,
  Save,
  X,
  FileText,
  Grid3x3,
  RefreshCw,
  FilePlus,
} from "lucide-react";
import { roles, processes } from "../data/roles";
import { Role, Prompt } from "../types";
import { RoleIcon } from "../components/RoleIcon";

export function AdminPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"roles" | "prompts">("roles");
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddRoleModal, setShowAddRoleModal] = useState(false);
  const [showAddPromptModal, setShowAddPromptModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importMode, setImportMode] = useState<"replace" | "add">("add");
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<
    (Prompt & { roleId: string; roleName: string }) | null
  >(null);

  const allRoles = [...roles, ...processes];

  // Flatten prompts for the prompts tab
  const allPrompts = allRoles.flatMap((role) =>
    role.prompts.map((prompt) => ({
      ...prompt,
      roleId: role.id,
      roleName: role.name,
    }))
  );

  const filteredRoles = allRoles.filter(
    (role) =>
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPrompts = allPrompts.filter(
    (prompt) =>
      prompt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prompt.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prompt.roleName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportRolesCSV = () => {
    const headers = ["ID", "Name", "Description", "Icon", "Color", "Type"];
    const rows = allRoles.map((role) => [
      role.id,
      role.name,
      role.description,
      role.icon,
      role.color,
      role.type,
    ]);

    const csv = [headers.join("\t"), ...rows.map((row) => row.join("\t"))].join(
      "\n"
    );

    downloadCSV(csv, "roles_export.csv");
  };

  const handleExportPromptsCSV = () => {
    const headers = [
      "Role ID",
      "Role Name",
      "Prompt ID",
      "Title",
      "Text",
      "Category",
      "Role",
    ];
    const rows = allPrompts.map((prompt) => [
      prompt.roleId,
      prompt.roleName,
      prompt.id,
      prompt.title,
      prompt.text,
      prompt.category,
      prompt.role,
    ]);

    const csv = [headers.join("\t"), ...rows.map((row) => row.join("\t"))].join(
      "\n"
    );

    downloadCSV(csv, "prompts_export.csv");
  };

  const handleExportTemplateCSV = () => {
    const headers = [
      "Role ID",
      "Role Name",
      "Prompt ID",
      "Title",
      "Text",
      "Category",
      "Role",
    ];
    const exampleRows = [
      [
        "accounts-payable-clerk",
        "Accounts Payable Clerk",
        "fin-example-1",
        "Example Prompt Title",
        "Example prompt text asking about vendor invoices in company USMF.",
        "Accounts Payable",
        "Accounts Payable Clerk",
      ],
      [
        "accounts-receivable-analyst",
        "Accounts Receivable Analyst",
        "fin-example-2",
        "Another Example",
        "Show customer balance for account 1001 in company USMF.",
        "Accounts Receivable",
        "Accounts Receivable Analyst",
      ],
    ];

    const csv = [
      headers.join("\t"),
      ...exampleRows.map((row) => row.join("\t")),
    ].join("\n");

    downloadCSV(csv, "prompts_template.csv");
  };

  const handleImportCSV = (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "roles" | "prompts",
    mode: "replace" | "add"
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter((line) => line.trim());

      if (lines.length < 2) {
        alert("CSV file is empty or invalid");
        return;
      }

      const headers = lines[0].split("\t");
      const data = lines.slice(1).map((line) => {
        const values = line.split("\t");
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header.trim()] = values[index]?.trim() || "";
        });
        return obj;
      });

      const modeText = mode === "replace" ? "Replaced all" : "Added";
      console.log(`${modeText} ${type} (${mode} mode):`, data);
      alert(
        `Successfully ${
          mode === "replace" ? "replaced all data with" : "added"
        } ${data.length} ${type}.\n\nMode: ${
          mode === "replace"
            ? "Replace All (overwrites existing)"
            : "Add/Merge (keeps existing)"
        }\n\n(This is a demo - data not persisted)`
      );
    };

    reader.readAsText(file);
    // Reset file input
    event.target.value = "";
  };

  const openImportModal = (mode: "replace" | "add") => {
    setImportMode(mode);
    setShowImportModal(true);
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <button className="back-button" onClick={() => navigate("/")}>
          <ArrowLeft size={20} />
        </button>
        <h1>Admin Panel</h1>
        <div className="admin-header-actions">
          <button
            className="btn btn-secondary"
            onClick={handleExportTemplateCSV}
          >
            <Download size={16} />
            Download Template
          </button>
        </div>
      </header>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === "roles" ? "active" : ""}`}
          onClick={() => setActiveTab("roles")}
        >
          <Grid3x3 size={18} />
          Manage Roles & Tiles
        </button>
        <button
          className={`admin-tab ${activeTab === "prompts" ? "active" : ""}`}
          onClick={() => setActiveTab("prompts")}
        >
          <FileText size={18} />
          Manage Prompts
        </button>
      </div>

      <div className="admin-content">
        <div className="admin-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="toolbar-actions">
            {activeTab === "roles" && (
              <>
                <button
                  className="btn btn-secondary"
                  onClick={() => openImportModal("replace")}
                  title="Replace all existing roles with CSV data"
                >
                  <RefreshCw size={16} />
                  Replace All with CSV
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => openImportModal("add")}
                  title="Add new roles from CSV without removing existing ones"
                >
                  <FilePlus size={16} />
                  Add from CSV
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={handleExportRolesCSV}
                >
                  <Download size={16} />
                  Export Roles CSV
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowAddRoleModal(true)}
                >
                  <Plus size={16} />
                  Add Role
                </button>
              </>
            )}
            {activeTab === "prompts" && (
              <>
                <button
                  className="btn btn-secondary"
                  onClick={() => openImportModal("replace")}
                  title="Replace all existing prompts with CSV data"
                >
                  <RefreshCw size={16} />
                  Replace All with CSV
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => openImportModal("add")}
                  title="Add new prompts from CSV without removing existing ones"
                >
                  <FilePlus size={16} />
                  Add from CSV
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={handleExportPromptsCSV}
                >
                  <Download size={16} />
                  Export Prompts CSV
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowAddPromptModal(true)}
                >
                  <Plus size={16} />
                  Add Prompt
                </button>
              </>
            )}
          </div>
        </div>

        {activeTab === "roles" ? (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Icon</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Color</th>
                  <th>Prompts</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRoles.map((role) => (
                  <tr key={role.id}>
                    <td>
                      <div
                        className="role-icon-cell"
                        style={{ backgroundColor: role.color }}
                      >
                        <RoleIcon icon={role.icon} size={20} color="white" />
                      </div>
                    </td>
                    <td className="cell-title">{role.name}</td>
                    <td className="cell-description">{role.description}</td>
                    <td>
                      <span className={`type-badge ${role.type}`}>
                        {role.type}
                      </span>
                    </td>
                    <td>
                      <div
                        className="color-preview"
                        style={{ backgroundColor: role.color }}
                      >
                        {role.color}
                      </div>
                    </td>
                    <td>{role.prompts.length}</td>
                    <td className="cell-actions">
                      <button
                        className="action-btn edit"
                        onClick={() => setEditingRole(role)}
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => confirm(`Delete role "${role.name}"?`)}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Role</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Prompt Text</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrompts.map((prompt) => (
                  <tr key={`${prompt.roleId}-${prompt.id}`}>
                    <td className="cell-id">{prompt.id}</td>
                    <td>
                      <span className="role-badge">{prompt.roleName}</span>
                    </td>
                    <td className="cell-title">{prompt.title}</td>
                    <td>{prompt.category}</td>
                    <td className="cell-text">
                      <span className="truncate-text">{prompt.text}</span>
                    </td>
                    <td className="cell-actions">
                      <button
                        className="action-btn edit"
                        onClick={() => setEditingPrompt(prompt)}
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() =>
                          confirm(`Delete prompt "${prompt.title}"?`)
                        }
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Role Modal */}
      {(showAddRoleModal || editingRole) && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowAddRoleModal(false);
            setEditingRole(null);
          }}
        >
          <div
            className="modal modal-large"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>{editingRole ? "Edit Role" : "Add New Role"}</h2>
              <button
                className="modal-close"
                onClick={() => {
                  setShowAddRoleModal(false);
                  setEditingRole(null);
                }}
              >
                <X size={20} />
              </button>
            </div>
            <form className="admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Role ID *</label>
                  <input
                    type="text"
                    placeholder="e.g., accounts-payable-clerk"
                    defaultValue={editingRole?.id || ""}
                  />
                </div>
                <div className="form-group">
                  <label>Type *</label>
                  <select defaultValue={editingRole?.type || "role"}>
                    <option value="role">Role</option>
                    <option value="process">Process</option>
                    <option value="demo">Demo</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Accounts Payable Clerk"
                  defaultValue={editingRole?.name || ""}
                />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  placeholder="Brief description of the role..."
                  rows={2}
                  defaultValue={editingRole?.description || ""}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Icon *</label>
                  <input
                    type="text"
                    placeholder="e.g., Receipt, CreditCard"
                    defaultValue={editingRole?.icon || ""}
                  />
                  <small>
                    Available icons: Receipt, CreditCard, FileText, BarChart2,
                    BookOpen, Building, etc.
                  </small>
                </div>
                <div className="form-group">
                  <label>Color *</label>
                  <input
                    type="color"
                    defaultValue={editingRole?.color || "#0078D4"}
                  />
                </div>
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowAddRoleModal(false);
                    setEditingRole(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Save size={16} />
                  {editingRole ? "Save Changes" : "Create Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Prompt Modal */}
      {(showAddPromptModal || editingPrompt) && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowAddPromptModal(false);
            setEditingPrompt(null);
          }}
        >
          <div
            className="modal modal-large"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>{editingPrompt ? "Edit Prompt" : "Add New Prompt"}</h2>
              <button
                className="modal-close"
                onClick={() => {
                  setShowAddPromptModal(false);
                  setEditingPrompt(null);
                }}
              >
                <X size={20} />
              </button>
            </div>
            <form className="admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Prompt ID *</label>
                  <input
                    type="text"
                    placeholder="e.g., fin-101"
                    defaultValue={editingPrompt?.id || ""}
                  />
                </div>
                <div className="form-group">
                  <label>Role *</label>
                  <select defaultValue={editingPrompt?.roleId || ""}>
                    <option value="">Select a role...</option>
                    {allRoles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  placeholder="e.g., Vendor Aging Analysis"
                  defaultValue={editingPrompt?.title || ""}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <input
                    type="text"
                    placeholder="e.g., Accounts Payable"
                    defaultValue={editingPrompt?.category || ""}
                  />
                </div>
                <div className="form-group">
                  <label>Role Context</label>
                  <input
                    type="text"
                    placeholder="e.g., Accounts Payable Clerk"
                    defaultValue={editingPrompt?.role || ""}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Prompt Text *</label>
                <textarea
                  placeholder="Enter the full prompt text that will be sent to the AI assistant..."
                  rows={4}
                  defaultValue={editingPrompt?.text || ""}
                />
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowAddPromptModal(false);
                    setEditingPrompt(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Save size={16} />
                  {editingPrompt ? "Save Changes" : "Create Prompt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "500px" }}>
            <div className="modal-header">
              <h2>
                {importMode === "replace" ? (
                  <>
                    <RefreshCw size={20} />
                    Replace All {activeTab === "roles"
                      ? "Roles"
                      : "Prompts"}{" "}
                    with CSV
                  </>
                ) : (
                  <>
                    <FilePlus size={20} />
                    Add {activeTab === "roles" ? "Roles" : "Prompts"} from CSV
                  </>
                )}
              </h2>
              <button
                className="close-button"
                onClick={() => setShowImportModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              {importMode === "replace" && (
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#fff3cd",
                    border: "1px solid #ffc107",
                    borderRadius: "4px",
                    marginBottom: "20px",
                  }}
                >
                  <strong>⚠️ Warning:</strong> This will replace ALL existing{" "}
                  {activeTab} with the data from your CSV file. This action
                  cannot be undone.
                </div>
              )}

              {importMode === "add" && (
                <div
                  style={{
                    padding: "12px",
                    backgroundColor: "#d1ecf1",
                    border: "1px solid #0c5460",
                    borderRadius: "4px",
                    marginBottom: "20px",
                  }}
                >
                  <strong>ℹ️ Info:</strong> This will add new {activeTab} from
                  your CSV file while keeping all existing {activeTab} intact.
                </div>
              )}

              <p style={{ marginBottom: "16px" }}>
                Select a CSV file to import{" "}
                {importMode === "replace" ? "(replace all)" : "(add/merge)"}:
              </p>

              <label
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <Upload size={16} />
                Choose CSV File
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={(e) => {
                    handleImportCSV(e, activeTab, importMode);
                    setShowImportModal(false);
                  }}
                  style={{ display: "none" }}
                />
              </label>

              <div style={{ marginTop: "16px", textAlign: "center" }}>
                <button
                  className="btn btn-secondary"
                  onClick={handleExportTemplateCSV}
                  style={{ fontSize: "0.9em" }}
                >
                  <Download size={14} />
                  Download Template CSV
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
