/**
 * React Hook for Agent Orchestration
 *
 * Provides easy integration with Copilot Studio agents via Direct Line
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AgentOrchestrationService,
  AgentConversationManager,
  DataverseService,
  DirectLineActivity,
  ConversationStatus,
  ConversationContext,
  TargetAgent,
  AgentConversation
} from '../services/agentOrchestration';

// ============================================
// Types
// ============================================

export interface AgentMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: Date;
  attachments?: unknown[];
}

export interface UseAgentOrchestrationOptions {
  directLineEndpoint: string;
  projectId?: string;
  autoConnect?: boolean;
}

export interface UseAgentOrchestrationReturn {
  // Connection state
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: string | null;

  // Messages
  messages: AgentMessage[];

  // Actions
  connect: () => Promise<boolean>;
  disconnect: () => void;
  sendMessage: (text: string, value?: Record<string, unknown>) => Promise<boolean>;
  clearMessages: () => void;

  // Conversation management
  createConversation: (
    name: string,
    context: ConversationContext,
    targetAgent?: TargetAgent
  ) => Promise<AgentConversation | null>;
  pollConversation: (
    conversationId: string,
    onStatusChange?: (status: ConversationStatus) => void
  ) => Promise<ConversationStatus>;
  getRecentConversations: (limit?: number) => Promise<AgentConversation[]>;

  // Project context
  setProjectId: (projectId: string) => void;
}

// ============================================
// Hook Implementation
// ============================================

export function useAgentOrchestration(
  options: UseAgentOrchestrationOptions
): UseAgentOrchestrationReturn {
  const { directLineEndpoint, projectId: initialProjectId, autoConnect = false } = options;

  // State
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [projectId, setProjectId] = useState(initialProjectId);

  // Refs for services
  const agentRef = useRef<AgentOrchestrationService | null>(null);
  const dataverseRef = useRef<DataverseService | null>(null);
  const conversationsRef = useRef<AgentConversationManager | null>(null);
  const messageIdRef = useRef(0);

  // Initialize services
  useEffect(() => {
    agentRef.current = new AgentOrchestrationService({
      name: 'Implementation Agent',
      directLineEndpoint,
      projectId
    });

    // Setup message handler
    agentRef.current.onMessage((activity: DirectLineActivity) => {
      if (activity.text) {
        setMessages(prev => [...prev, {
          id: `msg-${++messageIdRef.current}`,
          role: 'bot',
          text: activity.text || '',
          timestamp: new Date(),
          attachments: activity.attachments
        }]);
      }
    });

    // Setup connection status handler
    agentRef.current.onConnectionStatus((status) => {
      setIsConnecting(status === 'connecting');
      setIsConnected(status === 'connected');
      setConnectionError(status === 'error' ? 'Connection failed' : null);
    });

    // Initialize Dataverse service
    dataverseRef.current = new DataverseService(
      window.location.origin,
      async () => {
        // @ts-expect-error Power Pages shell API
        return window.shell?.getAccessToken?.() || '';
      }
    );

    conversationsRef.current = new AgentConversationManager(dataverseRef.current);

    // Auto-connect if enabled
    if (autoConnect) {
      agentRef.current.connect();
    }

    return () => {
      agentRef.current?.disconnect();
    };
  }, [directLineEndpoint, autoConnect]);

  // Update project ID when it changes
  useEffect(() => {
    if (agentRef.current && projectId) {
      agentRef.current.reconnect(projectId);
    }
  }, [projectId]);

  // ----------------------------------------
  // Actions
  // ----------------------------------------

  const connect = useCallback(async (): Promise<boolean> => {
    if (!agentRef.current) return false;
    return agentRef.current.connect();
  }, []);

  const disconnect = useCallback((): void => {
    agentRef.current?.disconnect();
  }, []);

  const sendMessage = useCallback(async (
    text: string,
    value?: Record<string, unknown>
  ): Promise<boolean> => {
    if (!agentRef.current) return false;

    // Add user message to list
    setMessages(prev => [...prev, {
      id: `msg-${++messageIdRef.current}`,
      role: 'user',
      text,
      timestamp: new Date()
    }]);

    return agentRef.current.sendMessage(text, value);
  }, []);

  const clearMessages = useCallback((): void => {
    setMessages([]);
    messageIdRef.current = 0;
  }, []);

  // ----------------------------------------
  // Conversation Management
  // ----------------------------------------

  const createConversation = useCallback(async (
    name: string,
    context: ConversationContext,
    targetAgent: TargetAgent = TargetAgent.ORCHESTRATOR
  ): Promise<AgentConversation | null> => {
    if (!conversationsRef.current || !projectId) return null;

    try {
      return await conversationsRef.current.createConversation(
        name,
        projectId,
        context,
        targetAgent
      );
    } catch (error) {
      console.error('Failed to create conversation:', error);
      return null;
    }
  }, [projectId]);

  const pollConversation = useCallback(async (
    conversationId: string,
    onStatusChange?: (status: ConversationStatus) => void
  ): Promise<ConversationStatus> => {
    if (!conversationsRef.current) {
      throw new Error('Conversations manager not initialized');
    }
    return conversationsRef.current.pollUntilComplete(conversationId, onStatusChange);
  }, []);

  const getRecentConversations = useCallback(async (
    limit = 10
  ): Promise<AgentConversation[]> => {
    if (!conversationsRef.current || !projectId) return [];
    return conversationsRef.current.getRecentConversations(projectId, limit);
  }, [projectId]);

  // ----------------------------------------
  // Return
  // ----------------------------------------

  return {
    isConnected,
    isConnecting,
    connectionError,
    messages,
    connect,
    disconnect,
    sendMessage,
    clearMessages,
    createConversation,
    pollConversation,
    getRecentConversations,
    setProjectId
  };
}

// ============================================
// Helper Hook: Process Deliverables
// ============================================

export interface UseProcessDeliverablesReturn {
  processDeliverables: (
    deliverables: Array<{ id: string; name: string }>
  ) => Promise<AgentConversation | null>;
  isProcessing: boolean;
  processingStatus: ConversationStatus | null;
}

export function useProcessDeliverables(
  agent: UseAgentOrchestrationReturn
): UseProcessDeliverablesReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<ConversationStatus | null>(null);

  const processDeliverables = useCallback(async (
    deliverables: Array<{ id: string; name: string }>
  ): Promise<AgentConversation | null> => {
    if (deliverables.length === 0) return null;

    setIsProcessing(true);
    setProcessingStatus(ConversationStatus.NEW);

    try {
      // Create conversation for batch processing
      const conversationName = deliverables.length === 1
        ? `Process: ${deliverables[0].name}`
        : `Process ${deliverables.length} Deliverables`;

      const context: ConversationContext = {
        type: 'Deliverable',
        id: deliverables.map(d => d.id).join(','),
        name: conversationName,
        metadata: { deliverables }
      };

      const conversation = await agent.createConversation(
        conversationName,
        context,
        TargetAgent.ORCHESTRATOR
      );

      if (!conversation) {
        throw new Error('Failed to create conversation');
      }

      // Send processing request to agent
      await agent.sendMessage(
        `Process deliverables: ${deliverables.map(d => d.name).join(', ')}`,
        {
          action: 'processDeliverables',
          deliverableIds: deliverables.map(d => d.id)
        }
      );

      // Poll until complete
      const finalStatus = await agent.pollConversation(
        conversation.id,
        setProcessingStatus
      );

      setProcessingStatus(finalStatus);
      return { ...conversation, status: finalStatus };

    } catch (error) {
      console.error('Error processing deliverables:', error);
      return null;
    } finally {
      setIsProcessing(false);
    }
  }, [agent]);

  return {
    processDeliverables,
    isProcessing,
    processingStatus
  };
}

// ============================================
// Helper Hook: Submit Tasks
// ============================================

export interface UseSubmitTasksReturn {
  submitTasks: (taskIds: string[]) => Promise<boolean>;
  isSubmitting: boolean;
}

export function useSubmitTasks(
  agent: UseAgentOrchestrationReturn
): UseSubmitTasksReturn {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitTasks = useCallback(async (taskIds: string[]): Promise<boolean> => {
    if (taskIds.length === 0) return false;

    setIsSubmitting(true);

    try {
      const conversationName = `Submit ${taskIds.length} Tasks`;

      const context: ConversationContext = {
        type: 'Task',
        id: taskIds.join(','),
        name: conversationName,
        metadata: { taskIds }
      };

      const conversation = await agent.createConversation(
        conversationName,
        context,
        TargetAgent.PLANNING
      );

      if (!conversation) {
        throw new Error('Failed to create conversation');
      }

      // Send task submission to agent
      await agent.sendMessage(
        `Submit tasks for scheduling`,
        {
          action: 'submitTasks',
          taskIds
        }
      );

      // Poll until complete
      await agent.pollConversation(conversation.id);

      return true;

    } catch (error) {
      console.error('Error submitting tasks:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [agent]);

  return { submitTasks, isSubmitting };
}

export default useAgentOrchestration;
