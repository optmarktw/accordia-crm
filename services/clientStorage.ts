import { 
  BusinessClient, 
  IndividualClient, 
  PracticeService, 
  TeamMember, 
  PracticeDetails, 
  Task 
} from '../types.ts';

/**
 * ACCORDIA LOCAL STORAGE ENGINE
 * Replaces Firestore for zero-latency, offline-capable practice management.
 */
class ClientStorageService {
  private getLocal<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error(`Storage Retrieval Error [${key}]:`, e);
      return [];
    }
  }

  private saveLocal(key: string, data: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Storage Write Error [${key}]:`, e);
    }
  }

  // No-op for local-first mode
  async hydrateSystem(): Promise<void> {
    console.log("Accordia CRM: Local Data Engine Synchronized.");
  }

  async getBusinessClients(): Promise<BusinessClient[]> {
    return this.getLocal('biz_clients');
  }

  async addBusinessClient(client: BusinessClient): Promise<void> {
    const local = await this.getBusinessClients();
    const index = local.findIndex(c => c.id === client.id);
    const updated = index !== -1 
      ? local.map(c => c.id === client.id ? client : c)
      : [client, ...local];
    this.saveLocal('biz_clients', updated);
  }

  async deleteBusinessClient(id: string): Promise<void> {
    const local = await this.getBusinessClients();
    this.saveLocal('biz_clients', local.filter(c => c.id !== id));
  }

  async getIndividualClients(): Promise<IndividualClient[]> {
    return this.getLocal('ind_clients');
  }

  async addIndividualClient(client: IndividualClient): Promise<void> {
    const local = await this.getIndividualClients();
    const index = local.findIndex(c => c.id === client.id);
    const updated = index !== -1 
      ? local.map(c => c.id === client.id ? client : c)
      : [client, ...local];
    this.saveLocal('ind_clients', updated);
  }

  async deleteIndividualClient(id: string): Promise<void> {
    const local = await this.getIndividualClients();
    this.saveLocal('ind_clients', local.filter(c => c.id !== id));
  }

  async getTasks(): Promise<Task[]> {
    return this.getLocal('tasks');
  }

  async saveTask(task: Task): Promise<void> {
    const local = await this.getTasks();
    const index = local.findIndex(t => t.id === task.id);
    const updated = index !== -1 
      ? local.map(t => t.id === task.id ? task : t)
      : [task, ...local];
    this.saveLocal('tasks', updated);
  }

  async deleteTask(id: string): Promise<void> {
    const local = await this.getTasks();
    this.saveLocal('tasks', local.filter(t => t.id !== id));
  }

  async getTeam(): Promise<TeamMember[]> {
    const team = this.getLocal<TeamMember>('team');
    if (team.length === 0) {
      const defaultTeam: TeamMember[] = [
        { 
          id: '1', 
          name: 'Abubakar Hussein', 
          email: 'admin@accordia.uk', 
          phone: '020 7946 0000', 
          role: 'Global Admin', 
          permission_group: 'Full Control', 
          status: 'Active',
          capacity_hours_weekly: 40,
          current_load_score: 20,
          historical_velocity: 15
        }
      ];
      this.saveLocal('team', defaultTeam);
      return defaultTeam;
    }
    return team;
  }

  async saveTeam(team: TeamMember[]): Promise<void> {
    this.saveLocal('team', team);
  }

  async getServices(): Promise<PracticeService[]> {
    const services = this.getLocal<PracticeService>('services');
    if (services.length === 0) {
      const defaults: PracticeService[] = [
        { id: '1', name: 'VAT Return', client_type: 'Business', frequency: 'Quarterly', fixed_fee: '£150', status: 'Active' },
        { id: '2', name: 'Corporation Tax', client_type: 'Business', frequency: 'Annually', fixed_fee: '£450', status: 'Active' },
        { id: '3', name: 'Self Assessment', client_type: 'Individual', frequency: 'Annually', fixed_fee: '£250', status: 'Active' },
        { id: '4', name: 'Payroll (Director)', client_type: 'Both', frequency: 'Monthly', fixed_fee: '£25', status: 'Active' },
      ];
      this.saveLocal('services', defaults);
      return defaults;
    }
    return services;
  }

  async saveServices(services: PracticeService[]): Promise<void> {
    this.saveLocal('services', services);
  }

  async getPracticeDetails(): Promise<PracticeDetails> {
    const local = localStorage.getItem('practice_details');
    return local ? JSON.parse(local) : { name: 'Accordia CRM', email: '', phone: '', address: '', vat_number: '', company_number: '' };
  }

  async savePracticeDetails(details: PracticeDetails): Promise<void> {
    this.saveLocal('practice_details', details);
  }

  async uploadImage(bucket: string, path: string, file: File): Promise<string | null> {
    // Return a data URL as fallback for images in local mode
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  }

  subscribe(colName: string, callback: () => void) {
    // In local mode, we don't have real-time subscriptions,
    // so we return a no-op cleanup function.
    return () => {};
  }
}

export const clientStorage = new ClientStorageService();