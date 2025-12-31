

export enum ClientStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  LEFT = 'left'
}

export type ServiceFrequency = 'Weekly' | 'Fortnightly' | 'Monthly' | 'Quarterly' | 'Annually' | 'One-off';

export interface Officer {
  name: string;
  role: string;
  address: string;
  appointed_on: string;
  nationality: string;
  date_of_birth?: string;
  country_of_residence?: string;
}

export interface PracticeService {
  id: string;
  name: string;
  client_type: 'Individual' | 'Business' | 'Both';
  frequency: ServiceFrequency;
  fixed_fee: string;
  hourly_rate?: string;
  status: 'Active' | 'Inactive';
}

export interface ClientServiceSelection {
  serviceId: string;
  name: string;
  frequency: ServiceFrequency;
  customFee: string;
}

export type PermissionGroup = 'Full Control' | 'Compliance & KYC' | 'Processing & Filing' | 'View Only';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  permission_group: PermissionGroup;
  status: 'Active' | 'Inactive';
  capacity_hours_weekly: number;
  current_load_score: number; // 0-100
  historical_velocity: number; // tasks per week
}

export interface PracticeDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  vat_number: string;
  company_number: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'review' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  assignedToId: string;
  dueDate: string;
  clientId?: string;
  createdAt: string;
  estimatedHours?: number;
  dependsOn?: string[];
  reminder?: 'none' | '1d' | '3d' | '1w';
}

export interface DocumentRecord {
  id: string;
  name: string;
  url: string;
  category: 'VAT' | 'Payroll' | 'HMRC' | 'Bank' | 'Other';
  clientId: string;
  clientName: string;
  uploadedAt: string;
  size: string;
  status: 'pending_review' | 'processed' | 'archived';
  extractionStatus?: 'none' | 'processing' | 'completed' | 'failed';
}

export interface BankTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'In' | 'Out';
  category: string;
  confidence: number;
}

export type FilingType = 'VAT' | 'CT600' | 'PAYE' | 'CS01' | 'SA100';
export type FilingStatus = 'not_started' | 'gathering' | 'draft' | 'review' | 'filed' | 'rejected';

export interface FilingRecord {
  id: string;
  clientId: string;
  clientName: string;
  type: FilingType;
  periodEnd: string;
  deadline: string;
  status: FilingStatus;
  assignedTo: string;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface IndividualClient {
  id: string;
  title: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  email: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string;
  town_city?: string;
  county?: string;
  postcode: string;
  ni_number: string;
  has_utr: boolean;
  utr_number?: string;
  selected_services: ClientServiceSelection[];
  client_status: ClientStatus;
  created_at: string;
  id_type?: string;
  id_number?: string;
  id_expiry_date?: string;
  proof_of_address_type?: string;
  gdpr_consent: boolean;
  gdpr_consent_date: string;
}

export interface BusinessClient {
  id: string;
  company_name: string;
  company_number: string;
  company_status: string;
  registered_office_address: string;
  incorporation_date: string;
  officers: Officer[];
  client_status: ClientStatus;
  selected_services: ClientServiceSelection[];
  utr_number?: string;
  vat_number?: string;
  created_at: string;
  company_type: string;
  accounts_next_made_up_to?: string;
  accounts_due_by?: string;
  accounts_last_made_up_to?: string;
  conf_statement_next_date?: string;
  conf_statement_due_by?: string;
  conf_statement_last_dated?: string;
  has_verified_proof_of_address?: boolean;
  gdpr_consent: boolean;
  gdpr_consent_date: string;
}