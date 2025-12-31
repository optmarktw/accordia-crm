
export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  status: 'success' | 'warning' | 'error';
  ipAddress: string;
}

class AuditService {
  private logs: AuditLog[] = [];

  constructor() {
    const saved = localStorage.getItem('practice_audit_logs');
    if (saved) this.logs = JSON.parse(saved);
  }

  log(action: string, resource: string, status: 'success' | 'warning' | 'error' = 'success') {
    const entry: AuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      user: 'Abubakar Hussein', // In a real app, this would be the session user
      action,
      resource,
      status,
      ipAddress: '82.14.XXX.XX'
    };

    this.logs = [entry, ...this.logs].slice(0, 100); // Keep last 100 logs
    localStorage.setItem('practice_audit_logs', JSON.stringify(this.logs));
    console.debug(`[AUDIT] ${action} on ${resource}`);
  }

  getLogs(): AuditLog[] {
    return this.logs;
  }

  clearLogs() {
    this.logs = [];
    localStorage.removeItem('practice_audit_logs');
    this.log('Audit Trail Purged', 'System Settings', 'warning');
  }
}

export const auditService = new AuditService();