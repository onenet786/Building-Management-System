import { AssetNode, Tenant, LeaseContract, PDC, MeterReading, WorkOrder, AssetRegistryItem, Employee, ComplianceDocument, SelfHostedSettings } from '../types';

export const initialAssets: AssetNode[] = [
  // Level 1: Workspace
  { id: 'ws-01', node_type: 'workspace', parent_id: null, name: 'GCC Heritage Real Estate', code: 'HERITAGE' },
  
  // Level 2: Country
  { id: 'co-uae', node_type: 'country', parent_id: 'ws-01', name: 'United Arab Emirates', code: 'UAE' },
  { id: 'co-ksa', node_type: 'country', parent_id: 'ws-01', name: 'Kingdom of Saudi Arabia', code: 'KSA' },

  // Level 3: City
  { id: 'ci-dxb', node_type: 'city', parent_id: 'co-uae', name: 'Dubai', code: 'DXB' },
  { id: 'ci-ruh', node_type: 'city', parent_id: 'co-ksa', name: 'Riyadh', code: 'RUH' },

  // Level 4: Community
  { id: 'com-marina', node_type: 'community', parent_id: 'ci-dxb', name: 'Dubai Marina', code: 'MARINA' },
  { id: 'com-rfront', node_type: 'community', parent_id: 'ci-ruh', name: 'Riyadh Front', code: 'RFRONT' },

  // Level 5: Buildings
  { 
    id: 'bld-marina-heights', 
    node_type: 'building', 
    parent_id: 'com-marina', 
    name: 'Marina Heights Tower', 
    code: 'MHT',
    chiller_typology: 'district_cooling',
    chiller_provider: 'Empower',
    baseline_rth_rate: 0.568,
    ejari_number: 'E-5512390'
  },
  { 
    id: 'bld-oasis', 
    node_type: 'building', 
    parent_id: 'com-rfront', 
    name: 'Riyadh Oasis Tower', 
    code: 'ROT',
    chiller_typology: 'building_owned',
    ezar_number: 'EZ-8812004'
  },

  // Level 6: Blocks
  { id: 'blk-a', node_type: 'block', parent_id: 'bld-marina-heights', name: 'Block A (Marina facing)', code: 'BLK-A' },
  { id: 'blk-b', node_type: 'block', parent_id: 'bld-marina-heights', name: 'Block B (Street facing)', code: 'BLK-B' },

  // Level 7: Floors
  { id: 'fl-mh-01', node_type: 'floor', parent_id: 'blk-a', name: 'Floor 1', code: 'MH-FL01' },
  { id: 'fl-mh-02', node_type: 'floor', parent_id: 'blk-a', name: 'Floor 2', code: 'MH-FL02' },
  { id: 'fl-mh-b-01', node_type: 'floor', parent_id: 'blk-b', name: 'Floor 1', code: 'MHB-FL01' },
  { id: 'fl-rot-01', node_type: 'floor', parent_id: 'bld-oasis', name: 'Floor 1', code: 'ROT-FL01' },

  // Level 8: Units
  { 
    id: 'un-101', 
    node_type: 'unit', 
    parent_id: 'fl-mh-01', 
    name: 'A-101', 
    code: 'MH-101',
    unit_type: '1br',
    unit_status: 'occupied',
    area_sqft: 850,
    market_rent_benchmark: 75000,
    meter_id_electricity: 'DEWA-ELE-441221',
    meter_id_water: 'DEWA-WTR-441222',
    meter_id_chiller: 'EMP-CHL-991201'
  },
  { 
    id: 'un-102', 
    node_type: 'unit', 
    parent_id: 'fl-mh-01', 
    name: 'A-102', 
    code: 'MH-102',
    unit_type: '2br',
    unit_status: 'vacant',
    area_sqft: 1250,
    market_rent_benchmark: 110000,
    meter_id_electricity: 'DEWA-ELE-441223',
    meter_id_water: 'DEWA-WTR-441224'
  },
  { 
    id: 'un-201', 
    node_type: 'unit', 
    parent_id: 'fl-mh-02', 
    name: 'A-201', 
    code: 'MH-201',
    unit_type: '3br',
    unit_status: 'occupied',
    area_sqft: 1650,
    market_rent_benchmark: 145000,
    meter_id_electricity: 'DEWA-ELE-441225',
    meter_id_water: 'DEWA-WTR-441226',
    meter_id_chiller: 'EMP-CHL-991202'
  },
  { 
    id: 'un-b101', 
    node_type: 'unit', 
    parent_id: 'fl-mh-b-01', 
    name: 'B-101 (Executive)', 
    code: 'MH-B101',
    unit_type: 'commercial',
    unit_status: 'occupied',
    area_sqft: 2200,
    market_rent_benchmark: 180000,
    meter_id_electricity: 'DEWA-ELE-441299',
    meter_id_water: 'DEWA-WTR-441298'
  },
  { 
    id: 'un-b102', 
    node_type: 'unit', 
    parent_id: 'fl-mh-b-01', 
    name: 'B-102', 
    code: 'MH-b102',
    unit_type: 'studio',
    unit_status: 'maintenance',
    area_sqft: 550,
    market_rent_benchmark: 50000,
    meter_id_electricity: 'DEWA-ELE-441300',
    meter_id_water: 'DEWA-WTR-441301'
  },
  { 
    id: 'un-rot101', 
    node_type: 'unit', 
    parent_id: 'fl-rot-01', 
    name: 'ROT-101', 
    code: 'ROT-101',
    unit_type: '2br',
    unit_status: 'occupied',
    area_sqft: 1300,
    market_rent_benchmark: 90000,
    meter_id_electricity: 'SEC-ELE-88123',
    meter_id_water: 'SEC-WTR-88124'
  }
];

export const initialTenants: Tenant[] = [
  {
    id: 't-aaqeel',
    tenant_type: 'individual',
    display_name: 'Aaqeel Mohammad',
    passport_number: 'P1234567A',
    id_number: '784-1994-1234567-1', // Emirates ID
    primary_phone: '+971 50 123 4567',
    billing_email: 'aaqeelphotos@gmail.com',
    operational_email: 'aaqeelphotos@gmail.com',
    kyc_status: 'verified',
    kyc_documents: {
      passport: { url: '/docs/aaqeel_passport.pdf', expiry: '2030-05-15', verified: true },
      eid: { url: '/docs/aaqeel_eid.pdf', expiry: '2028-09-22', verified: true }
    }
  },
  {
    id: 't-sotech',
    tenant_type: 'corporate',
    display_name: 'Saudi Tech Horizons Ltd.',
    trade_license_number: 'TL-882941-C',
    authorized_signatory_name: 'Faisal Al-Otaibi',
    establishment_card_number: 'EC-MHR-4411',
    id_number: '1029412951', // Saud Iqama
    primary_phone: '+966 11 405 8899',
    billing_email: 'finance@sauditechhorizons.com',
    operational_email: 'facilities@sauditechhorizons.com',
    kyc_status: 'verified',
    kyc_documents: {
      trade_license: { url: '/docs/sotech_trade_lic.pdf', expiry: '2027-02-14', verified: true },
      establishment_card: { url: '/docs/sotech_est_card.pdf', expiry: '2026-12-10', verified: true },
      signatory_id: { url: '/docs/faisal_iqama.pdf', expiry: '2028-11-05', verified: true }
    }
  },
  {
    id: 't-fatima',
    tenant_type: 'individual',
    display_name: 'Fatima Saeed',
    passport_number: 'P9928122B',
    id_number: '784-1991-9988221-5', // Emirates ID
    primary_phone: '+971 55 987 6543',
    billing_email: 'fatima.saeed@outlook.com',
    operational_email: 'fatima.saeed@outlook.com',
    kyc_status: 'verified',
    kyc_documents: {
      passport: { url: '/docs/fatima_passport.pdf', expiry: '2032-11-20', verified: true },
      eid: { url: '/docs/fatima_eid.pdf', expiry: '2027-04-18', verified: true }
    }
  }
];

export const initialContracts: LeaseContract[] = [
  {
    id: 'c-aaqeel-01',
    tenant_id: 't-aaqeel',
    unit_id: 'un-101',
    contract_type: 'individual',
    ejari_number: 'EJ-2026-8941',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    monthly_rent: 7500, // Year total: 90,000 AED
    payment_frequency: 'quarterly',
    num_cheques: 4,
    security_deposit_amount: 5000,
    chiller_model: 'consumption_rth',
    chiller_rt_value: 3.5,
    capacity_charge_liability: 'tenant',
    maintenance_threshold: 250,
    late_payment_grace_days: 5,
    late_payment_fine_amount: 300,
    status: 'active',
    lease_agreement_file_url: '/docs/lease_mh_101.pdf'
  },
  {
    id: 'c-sotech-master',
    tenant_id: 't-sotech',
    unit_id: 'un-b101',
    contract_type: 'corporate_master',
    ejari_number: 'EJ-2026-5541',
    start_date: '2026-03-01',
    end_date: '2027-02-28',
    monthly_rent: 15000, // Year total: 180,000 AED
    payment_frequency: 'semi_annual',
    num_cheques: 2,
    security_deposit_amount: 15000,
    chiller_model: 'fixed_fee',
    chiller_fixed_fee: 500,
    capacity_charge_liability: 'landlord',
    maintenance_threshold: 500,
    late_payment_grace_days: 7,
    late_payment_fine_amount: 1000,
    status: 'active',
    lease_agreement_file_url: '/docs/sotech_master_lease.pdf'
  },
  {
    id: 'c-sotech-sub1',
    tenant_id: 't-sotech',
    unit_id: 'un-rot101',
    contract_type: 'corporate_sub',
    parent_contract_id: 'c-sotech-master',
    ezar_number: 'EZ-2026-9021',
    start_date: '2026-04-01',
    end_date: '2027-03-31',
    monthly_rent: 8000, // Year total: 96,000 SAR
    payment_frequency: 'quarterly',
    num_cheques: 4,
    security_deposit_amount: 8000,
    chiller_model: 'free',
    capacity_charge_liability: 'landlord',
    maintenance_threshold: 300,
    late_payment_grace_days: 10,
    late_payment_fine_amount: 500,
    status: 'active',
    lease_agreement_file_url: '/docs/sotech_rot101_lease.pdf'
  },
  {
    id: 'c-fatima-01',
    tenant_id: 't-fatima',
    unit_id: 'un-201',
    contract_type: 'individual',
    ejari_number: 'EJ-2026-2244',
    start_date: '2026-02-01',
    end_date: '2027-01-31',
    monthly_rent: 12000, // Year total: 144,000 AED
    payment_frequency: 'quarterly',
    num_cheques: 4,
    security_deposit_amount: 6000,
    chiller_model: 'free',
    capacity_charge_liability: 'landlord',
    maintenance_threshold: 200,
    late_payment_grace_days: 5,
    late_payment_fine_amount: 400,
    status: 'active',
    lease_agreement_file_url: '/docs/lease_mh_201.pdf'
  }
];

export const initialPDCs: PDC[] = [
  // Aaqeel's PDCs
  {
    id: 'pdc-aq-01',
    lease_id: 'c-aaqeel-01',
    tenant_id: 't-aaqeel',
    cheque_number: 'AQ-10041',
    bank_name: 'Emirates NBD',
    payer_name: 'Aaqeel Mohammad',
    amount: 22500,
    maturity_date: '2026-01-01',
    status: 'cleared',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    cleared_at: '2026-01-03',
    bank_txn_reference: 'FT-ENBD-918451'
  },
  {
    id: 'pdc-aq-02',
    lease_id: 'c-aaqeel-01',
    tenant_id: 't-aaqeel',
    cheque_number: 'AQ-10042',
    bank_name: 'Emirates NBD',
    payer_name: 'Aaqeel Mohammad',
    amount: 22500,
    maturity_date: '2026-04-01',
    status: 'cleared',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    cleared_at: '2026-04-03',
    bank_txn_reference: 'FT-ENBD-294511'
  },
  {
    id: 'pdc-aq-03',
    lease_id: 'c-aaqeel-01',
    tenant_id: 't-aaqeel',
    cheque_number: 'AQ-10043',
    bank_name: 'Emirates NBD',
    payer_name: 'Aaqeel Mohammad',
    amount: 22500,
    maturity_date: '2026-07-01',
    status: 'pending_deposit',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'pdc-aq-04',
    lease_id: 'c-aaqeel-01',
    tenant_id: 't-aaqeel',
    cheque_number: 'AQ-10044',
    bank_name: 'Emirates NBD',
    payer_name: 'Aaqeel Mohammad',
    amount: 22500,
    maturity_date: '2026-10-01',
    status: 'collected_in_vault',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400'
  },
  // Fatima's PDCs
  {
    id: 'pdc-fa-01',
    lease_id: 'c-fatima-01',
    tenant_id: 't-fatima',
    cheque_number: 'FA-55091',
    bank_name: 'Abu Dhabi Commercial Bank (ADCB)',
    payer_name: 'Fatima Saeed',
    amount: 36000,
    maturity_date: '2026-02-01',
    status: 'cleared',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    cleared_at: '2026-02-04',
    bank_txn_reference: 'FT-ADCB-291845'
  },
  {
    id: 'pdc-fa-02',
    lease_id: 'c-fatima-01',
    tenant_id: 't-fatima',
    cheque_number: 'FA-55092',
    bank_name: 'Abu Dhabi Commercial Bank (ADCB)',
    payer_name: 'Fatima Saeed',
    amount: 36000,
    maturity_date: '2026-05-01',
    status: 'bounced',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    bounced_at: '2026-05-03',
    bounce_reason: 'NSF - Insufficient Funds',
    bounce_fee_applied: 500,
    amenity_restriction_timer_end: '2026-06-25T14:00:00Z',
    legal_case_file_url: '/docs/legal/legal_case_fatima.zip'
  },
  {
    id: 'pdc-fa-03',
    lease_id: 'c-fatima-01',
    tenant_id: 't-fatima',
    cheque_number: 'FA-55093',
    bank_name: 'Abu Dhabi Commercial Bank (ADCB)',
    payer_name: 'Fatima Saeed',
    amount: 36000,
    maturity_date: '2026-08-01',
    status: 'collected_in_vault',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'pdc-fa-04',
    lease_id: 'c-fatima-01',
    tenant_id: 't-fatima',
    cheque_number: 'FA-55094',
    bank_name: 'Abu Dhabi Commercial Bank (ADCB)',
    payer_name: 'Fatima Saeed',
    amount: 36000,
    maturity_date: '2026-11-01',
    status: 'collected_in_vault',
    cheque_image_url: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400'
  }
];

export const initialReadings: MeterReading[] = [
  // Sub-meters for Aaqeel (Unit A-101)
  {
    id: 'mr-aq-01',
    unit_id: 'un-101',
    tenant_id: 't-aaqeel',
    reading_month: 4,
    reading_year: 2026,
    meter_type: 'chiller_rth',
    previous_reading: 1045,
    current_reading: 1250,
    consumption_delta: 205,
    unit_rate: 0.568,
    amount_calculated: 116.44,
    anomaly_flag: false,
    entered_by: 'Ali Hamad (Engineer)',
    created_at: '2026-04-30T10:00:00Z'
  },
  {
    id: 'mr-aq-02',
    unit_id: 'un-101',
    tenant_id: 't-aaqeel',
    reading_month: 5,
    reading_year: 2026,
    meter_type: 'chiller_rth',
    previous_reading: 1250,
    current_reading: 2100, // Enormous jump trigger anomaly flag 
    consumption_delta: 850,
    unit_rate: 0.568,
    amount_calculated: 482.80,
    anomaly_flag: true,
    anomaly_reason: 'Surge exceeds 300% of historical average (Expected < 250 RTH)',
    entered_by: 'Ali Hamad (Engineer)',
    created_at: '2026-05-31T09:12:00Z'
  },
  {
    id: 'mr-aq-03',
    unit_id: 'un-101',
    tenant_id: 't-aaqeel',
    reading_month: 5,
    reading_year: 2026,
    meter_type: 'electricity',
    previous_reading: 5520,
    current_reading: 5890,
    consumption_delta: 370,
    unit_rate: 0.28,
    amount_calculated: 103.60,
    anomaly_flag: false,
    entered_by: 'Ali Hamad (Engineer)',
    created_at: '2026-05-31T09:15:00Z'
  }
];

export const initialWorkOrders: WorkOrder[] = [
  {
    id: 'wo-01',
    tenant_id: 't-aaqeel',
    unit_id: 'un-101',
    track: 'reactive',
    category: 'ac',
    priority: 'p1',
    status: 'in_progress',
    description: 'Compressor on AC unit is vibrating and room temperature is not dropping below 24 degrees.',
    photos_urls: ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=300'],
    estimated_cost: 180,
    cost_threshold_at_creation: 250,
    assigned_technician_id: 'emp-tech-01',
    cost_center: 'landlord',
    created_at: '2026-06-18T08:30:00Z'
  },
  {
    id: 'wo-02',
    tenant_id: 't-fatima',
    unit_id: 'un-201',
    track: 'reactive',
    category: 'plumbing',
    priority: 'p0', // P0 Emergency 
    status: 'open',
    description: 'High-pressure backup leak flooding utility cabinet in master bathroom.',
    photos_urls: ['https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&q=80&w=300'],
    estimated_cost: 450,
    cost_threshold_at_creation: 200, // Above AED 200 threshold -> requires tenant digital sign-off
    assigned_technician_id: null,
    cost_center: 'tenant',
    created_at: '2026-06-19T02:15:00Z'
  },
  // PPM Workorder
  {
    id: 'wo-ppm-01',
    tenant_id: null,
    unit_id: 'un-101', // Assigned contextually
    track: 'ppm',
    category: 'fire',
    priority: 'p3',
    status: 'completed',
    description: 'Annual Civil Defense compliance check of primary localized water hydrant trigger controls & ceiling smoke heads.',
    photos_urls: [],
    estimated_cost: 0,
    cost_threshold_at_creation: 0,
    assigned_technician_id: 'emp-tech-02',
    ppm_asset_id: 'ast-firepump',
    cost_center: 'landlord',
    completed_at: '2026-06-15T11:00:00Z',
    created_at: '2026-06-15T08:00:00Z'
  }
];

export const initialAssetsRegistry: AssetRegistryItem[] = [
  {
    id: 'ast-chiller',
    name: 'District Chiller Switchengine B01',
    category: 'hvac',
    building_id: 'bld-marina-heights',
    block_id: 'blk-a',
    installation_date: '2021-04-12',
    warranty_expiry_date: '2026-04-11', // Just expired!
    model_number: 'EMP-COOL-V5',
    serial_number: 'SN-998822451-B',
    service_provider: 'Empower Engineering Services',
    frequency: 'quarterly'
  },
  {
    id: 'ast-firepump',
    name: 'Master Pressure Hydrant Pump A',
    category: 'fire_safety',
    building_id: 'bld-marina-heights',
    installation_date: '2023-01-15',
    warranty_expiry_date: '2028-01-14',
    model_number: 'HYDR-PT-450',
    serial_number: 'SN-HP51294',
    service_provider: 'SFFECO Global UAE',
    frequency: 'monthly'
  }
];

export const initialEmployees: Employee[] = [
  {
    id: 'emp-tech-01',
    full_name: 'Sayed Al-Hussain',
    staff_category: 'maintenance',
    skill_tags: ['HVAC', 'Electrical'],
    assigned_building_id: 'bld-marina-heights',
    assigned_block_id: 'blk-a',
    iban: 'AE8202300000109284712',
    labor_card_number: 'LC-912841-UAE',
    basic_salary: 4500,
    accommodation_allowance: 1200,
    transport_allowance: 500,
    joining_date: '2022-04-10',
    status: 'active',
    biometric_gate_blocked: false,
    payroll_hold: false
  },
  {
    id: 'emp-tech-02',
    full_name: 'Rajinder Prasad',
    staff_category: 'maintenance',
    skill_tags: ['Plumbing', 'Fire'],
    assigned_building_id: 'bld-marina-heights',
    iban: 'AE8202300000219385712',
    labor_card_number: 'LC-401229-UAE',
    basic_salary: 4000,
    accommodation_allowance: 1000,
    transport_allowance: 500,
    joining_date: '2023-08-15',
    status: 'active',
    biometric_gate_blocked: false,
    payroll_hold: false
  },
  {
    id: 'emp-sec-01',
    full_name: 'Ahmad bin Ghafoor',
    staff_category: 'security',
    skill_tags: ['CCTV', 'Patrol'],
    assigned_building_id: 'bld-marina-heights',
    assigned_block_id: 'blk-b',
    iban: 'AE8202300000309185741',
    labor_card_number: 'LC-551221-UAE',
    basic_salary: 3500,
    accommodation_allowance: 1000,
    transport_allowance: 500,
    joining_date: '2021-12-01',
    status: 'active',
    biometric_gate_blocked: true, // Visas Expired! Biometric block active!
    payroll_hold: true // High risk locks applied
  }
];

export const initialComplianceDocs: ComplianceDocument[] = [
  // Sayed's Documents
  {
    id: 'cd-sayed-01',
    employee_id: 'emp-tech-01',
    doc_type: 'visa',
    expiry_date: '2027-10-15',
    registration_number: 'VI-919241551',
    state: 'active',
    last_state_changed_at: '2025-10-14T08:00:00Z',
    last_changed_by: 'Super Admin'
  },
  {
    id: 'cd-sayed-02',
    employee_id: 'emp-tech-01',
    doc_type: 'labor_card',
    expiry_date: '2026-08-10', // Expiry within 60 days! Renewal triggered!
    registration_number: 'LC-912841-UAE',
    state: 'renewal_triggered',
    last_state_changed_at: '2026-05-12T09:00:00Z',
    last_changed_by: 'System Worker'
  },
  // Rajinder's Documents
  {
    id: 'cd-raj-01',
    employee_id: 'emp-tech-02',
    doc_type: 'visa',
    expiry_date: '2026-07-28', // Renewing with document receipt uploaded
    registration_number: 'VI-8812940',
    state: 'under_processing',
    renewal_application_number: 'APP-MOHRE-3145129',
    renewal_receipt_url: '/receipts/mohre_app_receipt.pdf',
    last_state_changed_at: '2026-06-01T10:00:00Z',
    last_changed_by: 'HR Admin'
  },
  // Ahmad's Documents
  {
    id: 'cd-ahmad-01',
    employee_id: 'emp-sec-01',
    doc_type: 'visa',
    expiry_date: '2026-05-30', // Just expired! Under 30 days! Critical Breach!
    registration_number: 'VI-1120491',
    state: 'critical_breach',
    last_state_changed_at: '2026-05-31T00:00:01Z',
    last_changed_by: 'System Worker'
  }
];

export const defaultSelfHostedSettings: SelfHostedSettings = {
  dbType: 'internal_sqlite',
  host: 'localhost',
  port: 5432,
  database: 'private_bmdb_prod',
  username: 'postgres',
  password: '••••••••',
  ssl: true,
  connectionStatus: 'connected',
  lastBackupTime: '2026-06-18 20:00:00 (Daily Cron)',
  autoBackupInterval: 'daily'
};
