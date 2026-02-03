import { useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { TopHeader } from "../components/TopHeader";
import { RoleTile } from "../components/RoleTile";
import { roles, processes } from "../data/roles";

export function HomePage() {
  const [activeTab, setActiveTab] = useState<"role" | "process">("role");
  const userName = "Ragnar";

  const displayItems = activeTab === "role" ? roles : processes;

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userName={userName}
      />
      <div className="main-area">
        <TopHeader userName={`${userName} Pitla`} />
        <main className="content-area">
          <div className="welcome-section">
            <h1 className="welcome-greeting">Hello, {userName}!</h1>
            <p className="welcome-text">
              Explore prompts tailored to your role or business process. Browse
              by your role, pick the prompts that fit your needs, and use them
              to guide interactions with existing agents or to define
              requirements for future ones.
            </p>
          </div>

          <div className="roles-grid">
            {displayItems.map((role) => (
              <RoleTile key={role.id} role={role} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
