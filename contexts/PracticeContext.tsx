import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BusinessClient, IndividualClient, Task, TeamMember, PracticeService, PracticeDetails, ClientStatus } from '../types.ts';
import { clientStorage } from '../services/clientStorage.ts';
import { auditService } from '../services/auditService.ts';

interface PracticeContextType {
  businessClients: BusinessClient[];
  individualClients: IndividualClient[];
  tasks: Task[];
  team: TeamMember[];
  services: PracticeService[];
  practiceDetails: PracticeDetails | null;
  isLoading: boolean;
  refreshAll: () => Promise<void>;
  upsertBusinessClient: (client: BusinessClient) => Promise<void>;
  deleteBusinessClient: (id: string) => Promise<void>;
  upsertIndividualClient: (client: IndividualClient) => Promise<void>;
  deleteIndividualClient: (id: string) => Promise<void>;
  upsertTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updatePracticeDetails: (details: PracticeDetails) => Promise<void>;
}

const PracticeContext = createContext<PracticeContextType | undefined>(undefined);

export const PracticeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [businessClients, setBusinessClients] = useState<BusinessClient[]>([]);
  const [individualClients, setIndividualClients] = useState<IndividualClient[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [services, setServices] = useState<PracticeService[]>([]);
  const [practiceDetails, setPracticeDetails] = useState<PracticeDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [biz, ind, tsk, svc, tm, det] = await Promise.all([
        clientStorage.getBusinessClients(),
        clientStorage.getIndividualClients(),
        clientStorage.getTasks(),
        clientStorage.getServices(),
        clientStorage.getTeam(),
        clientStorage.getPracticeDetails()
      ]);
      setBusinessClients(biz);
      setIndividualClients(ind);
      setTasks(tsk);
      setServices(svc);
      setTeam(tm);
      setPracticeDetails(det);
    } catch (error) {
      console.error("Critical system refresh failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  /**
   * AUTOMATED WORKFLOW ENGINE: ONBOARDING
   * Generates standard UK statutory onboarding tasks for new clients.
   */
  const initiateOnboardingWorkflow = async (clientId: string, clientName: string) => {
    const onboardingTasks: Partial<Task>[] = [
      { title: `KYC & AML Verification: ${clientName}`, priority: 'high', description: 'Perform Identity and Anti-Money Laundering checks.' },
      { title: `Engagement Letter: ${clientName}`, priority: 'medium', description: 'Draft and issue professional engagement letter.' },
      { title: `Professional Clearance: ${clientName}`, priority: 'medium', description: 'Request clearance from previous accountant.' },
      { title: `HMRC Agent Authorisation: ${clientName}`, priority: 'high', description: 'Submit 64-8 via Government Gateway.' }
    ];

    for (const t of onboardingTasks) {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: t.title!,
        description: t.description,
        status: 'pending',
        priority: t.priority as any,
        assignedToId: '1', // Default to Admin
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
        clientId: clientId,
        createdAt: new Date().toISOString()
      };
      await clientStorage.saveTask(newTask);
      setTasks(prev => [newTask, ...prev]);
    }
    auditService.log(`Workflow Initiated: Onboarding for ${clientName}`, 'System');
  };

  const upsertBusinessClient = async (client: BusinessClient) => {
    const isNew = !businessClients.find(c => c.id === client.id);
    await clientStorage.addBusinessClient(client);
    setBusinessClients(prev => {
      const exists = prev.find(c => c.id === client.id);
      return exists ? prev.map(c => c.id === client.id ? client : c) : [client, ...prev];
    });
    if (isNew) await initiateOnboardingWorkflow(client.id, client.company_name);
  };

  const deleteBusinessClient = async (id: string) => {
    await clientStorage.deleteBusinessClient(id);
    setBusinessClients(prev => prev.filter(c => c.id !== id));
    // Optional: Clean up orphaned tasks
  };

  const upsertIndividualClient = async (client: IndividualClient) => {
    const isNew = !individualClients.find(c => c.id === client.id);
    await clientStorage.addIndividualClient(client);
    setIndividualClients(prev => {
      const exists = prev.find(c => c.id === client.id);
      return exists ? prev.map(c => c.id === client.id ? client : c) : [client, ...prev];
    });
    if (isNew) await initiateOnboardingWorkflow(client.id, `${client.first_name} ${client.last_name}`);
  };

  const deleteIndividualClient = async (id: string) => {
    await clientStorage.deleteIndividualClient(id);
    setIndividualClients(prev => prev.filter(c => c.id !== id));
  };

  const upsertTask = async (task: Task) => {
    await clientStorage.saveTask(task);
    setTasks(prev => {
      const exists = prev.find(t => t.id === task.id);
      return exists ? prev.map(t => t.id === task.id ? task : t) : [task, ...prev];
    });
  };

  const deleteTask = async (id: string) => {
    await clientStorage.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const updatePracticeDetails = async (details: PracticeDetails) => {
    await clientStorage.savePracticeDetails(details);
    setPracticeDetails(details);
  };

  return (
    <PracticeContext.Provider value={{
      businessClients, individualClients, tasks, team, services, practiceDetails, isLoading,
      refreshAll, upsertBusinessClient, deleteBusinessClient, upsertIndividualClient,
      deleteIndividualClient, upsertTask, deleteTask, updatePracticeDetails
    }}>
      {children}
    </PracticeContext.Provider>
  );
};

export const usePractice = () => {
  const context = useContext(PracticeContext);
  if (context === undefined) throw new Error('usePractice must be used within a PracticeProvider');
  return context;
};