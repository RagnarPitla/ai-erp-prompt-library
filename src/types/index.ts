export interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

export interface Prompt {
  id: string;
  role: string;
  title: string;
  text: string;
  category: string;
}

export interface Role {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  prompts: Prompt[];
  type: "role" | "process" | "demo";
}

export interface ChatState {
  messages: Message[];
  selectedRole: Role | null;
  isLoading: boolean;
}

export interface PromptTableEntry {
  id: string;
  roleId: string;
  title: string;
  text: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}
