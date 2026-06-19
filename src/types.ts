/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// 7-Tier Asset Hierarchy Nodes
export type AssetNodeType = 
  | 'workspace' 
  | 'country' 
  | 'city' 
  | 'community' 
  | 'building' 
  | 'block' 
  | 'floor' 
  | 'unit';

export interface AssetNode {
  id: string;
  node_type: AssetNodeType;
  parent_id: string | null;
  name: string;
  code: string;
  
  // Building-level attributes
  chiller_typology?: 'building_owned' | 'district_cooling';
  chiller_provider?: string;
  baseline_rth_rate?: number;
  ejari_number?: string;
  ezar_number?: string;
  
  // Unit-level attributes
  unit_type?: 'studio' | '1br' | '2br' | '3br' | 'commercial';
  unit_status?: 'occupied' | 'vacant' | 'maintenance' | 'reserved' | 'notice_period';
  area_sqft?: number;
  market_rent_benchmark?: number;
  meter_id_electricity?: string;
  meter_id_water?: string;
  meter_id_chiller?: string;
}

// Tenant Definitions
export interface Tenant {
  id: string;
  tenant_type: 'individual' | 'corporate';
  display_name: string;
  
  // Corporate-specific
  trade_license_number?: string;
  authorized_signatory_name?: string;
  establishment_card_number?: string;
  
  // Individual & Signatory Details
  passport_number?: string;
  id_number?: string; // Emirates ID (UAE) or National ID/Iqama (KSA)
  primary_phone: string;
  billing_email: string;
  operational_email: string;
  
  kyc_status: 'pending' | 'verified' | 'expired';
  kyc_documents: {
    [docType: string]: {
      url: string;
      expiry: string;
      verified: boolean;
    }
  };
}

// Lease Contract Fields
export interface LeaseContract {
  id: string;
  tenant_id: string;
  unit_id: string;
  contract_type: 'individual' | 'corporate_master' | 'corporate_sub';
  parent_contract_id?: string | null; // For corporate sub-leases
  
  ejari_number?: string;
  ezar_number?: string;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  payment_frequency: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
  num_cheques: number;
  security_deposit_amount: number;
  
  chiller_model: 'free' | 'fixed_fee' | 'consumption_rth';
  chiller_fixed_fee?: number;
  chiller_rt_value?: number;
  capacity_charge_liability: 'tenant' | 'landlord';
  
  maintenance_threshold: number; // e.g. AED 200
  late_payment_grace_days: number;
  late_payment_fine_amount: number;
  
  status: 'active' | 'expired' | 'terminated' | 'notice_period';
  lease_agreement_file_url: string;
}

// Post-Dated Cheques (5 States)
export type PDCStatus = 
  | 'collected_in_vault' 
  | 'pending_deposit' 
  | 'deposited' 
  | 'cleared' 
  | 'bounced';

export interface PDC {
  id: string;
  lease_id: string;
  tenant_id: string;
  cheque_number: string;
  bank_name: string;
  payer_name: string;
  amount: number;
  maturity_date: string;
  status: PDCStatus;
  cheque_image_url: string;
  
  deposit_slip_url?: string;
  deposited_at?: string;
  bank_txn_reference?: string;
  cleared_at?: string;
  bounced_at?: string;
  bounce_reason?: string;
  bounce_fee_applied?: number;
  legal_case_file_url?: string;
  amenity_restriction_timer_end?: string;
}

// Meter Readings and Chiller recovery
export interface MeterReading {
  id: string;
  unit_id: string;
  tenant_id: string;
  reading_month: number;
  reading_year: number;
  meter_type: 'electricity' | 'water' | 'gas' | 'chiller_rth';
  previous_reading: number;
  current_reading: number;
  consumption_delta: number;
  unit_rate: number;
  amount_calculated: number;
  anomaly_flag: boolean;
  anomaly_reason?: string;
  entered_by: string;
  created_at: string;
}

// CAFM Maintenance (Reactive and PPM)
export interface WorkOrder {
  id: string;
  tenant_id: string | null;
  unit_id: string;
  track: 'reactive' | 'ppm';
  category: 'ac' | 'plumbing' | 'electrical' | 'lift' | 'general' | 'fire' | 'elevator';
  priority: 'p0' | 'p1' | 'p2' | 'p3'; // P0 is critical emergency
  status: 'open' | 'pending_tenant_approval' | 'tenant_approved' | 'in_progress' | 'completed' | 'closed' | 'cancelled' | 'paused';
  description: string;
  photos_urls: string[];
  estimated_cost: number;
  cost_threshold_at_creation: number;
  approval_quotation_url?: string;
  tenant_approved_at?: string;
  assigned_technician_id: string | null;
  ppm_asset_id?: string | null;
  ppm_schedule_id?: string | null;
  cost_center: 'tenant' | 'landlord';
  completed_at?: string;
  created_at: string;
}

// PPM Specific Asset
export interface AssetRegistryItem {
  id: string;
  name: string;
  category: 'hvac' | 'elevator' | 'fire_safety' | 'electrical' | 'plumbing' | 'civil';
  building_id: string;
  block_id?: string;
  installation_date: string;
  warranty_expiry_date: string;
  model_number: string;
  serial_number: string;
  service_provider: string;
  frequency: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
}

// Employees
export interface Employee {
  id: string;
  full_name: string;
  staff_category: 'security' | 'cleaner' | 'maintenance' | 'admin';
  skill_tags: string[];
  assigned_building_id: string;
  assigned_block_id?: string;
  iban: string;
  labor_card_number: string; // Labor card in UAE / Iqama in KSA
  basic_salary: number;
  accommodation_allowance: number;
  transport_allowance: number;
  joining_date: string;
  status: 'active' | 'terminated' | 'on_leave';
  biometric_gate_blocked: boolean;
  payroll_hold: boolean;
}

// Compliance Documents (Passport, Visa, Labor Card/Iqama, Insurance)
export interface ComplianceDocument {
  id: string;
  employee_id: string;
  doc_type: 'passport' | 'visa' | 'labor_card' | 'iqama' | 'medical_insurance';
  expiry_date: string;
  registration_number: string;
  state: 'active' | 'renewal_triggered' | 'under_processing' | 'critical_breach' | 'renewed';
  renewal_receipt_url?: string;
  renewal_application_number?: string;
  new_document_url?: string;
  new_expiry_date?: string;
  last_state_changed_at: string;
  last_changed_by: string;
}

// Self-Hosted Database suggestions & Backups
export interface SelfHostedSettings {
  dbType: 'internal_sqlite' | 'external_postgresql';
  host?: string;
  port?: number;
  database?: string;
  username?: string;
  password?: string;
  ssl: boolean;
  connectionStatus: 'connected' | 'disconnected' | 'error';
  lastBackupTime?: string;
  lastRestoreTime?: string;
  autoBackupInterval: 'off' | 'daily' | 'weekly';
}

// Master Workspace State
export interface AppState {
  currentCountry: 'UAE' | 'KSA';
  currentRole: string; // Selected for demonstration purposes
  assets: AssetNode[];
  tenants: Tenant[];
  contracts: LeaseContract[];
  pdcs: PDC[];
  readings: MeterReading[];
  workOrders: WorkOrder[];
  assetsRegistry: AssetRegistryItem[];
  employees: Employee[];
  complianceDocs: ComplianceDocument[];
  selfHosted: SelfHostedSettings;
}
