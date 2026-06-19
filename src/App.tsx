import React, { useState } from 'react';
import { 
  AssetNode, Tenant, LeaseContract, PDC, MeterReading, 
  WorkOrder, AssetRegistryItem, Employee, ComplianceDocument, SelfHostedSettings, AppState 
} from './types';
import { 
  initialAssets, initialTenants, initialContracts, initialPDCs, 
  initialReadings, initialWorkOrders, initialAssetsRegistry, initialEmployees, 
  initialComplianceDocs, defaultSelfHostedSettings 
} from './data/mockData';

import BuildingNavigator from './components/BuildingNavigator';
import BIDashboard from './components/BIDashboard';
import TenantProfile from './components/TenantProfile';
import BillingManager from './components/BillingManager';
import PDCVault from './components/PDCVault';
import CAFMBoard from './components/CAFMBoard';
import EmployeeRegistry from './components/EmployeeRegistry';
import SelfHostedServerSettings from './components/SelfHostedServerSettings';

import { 
  Building2, Users, LayoutDashboard, Receipt, Landmark, 
  Wrench, Users2, Database, ShieldCheck, Globe, UserCheck, 
  Plus, CheckSquare, Sparkles 
} from 'lucide-react';

export default function App() {
  // Master SaaS and Local state
  const [currentCountry, setCurrentCountry] = useState<'UAE' | 'KSA'>('UAE');
  const [currentRole, setCurrentRole] = useState<string>('Super Admin');
  const [assets, setAssets] = useState<AssetNode[]>(initialAssets);
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);
  const [contracts, setContracts] = useState<LeaseContract[]>(initialContracts);
  const [pdcs, setPDCs] = useState<PDC[]>(initialPDCs);
  const [readings, setReadings] = useState<MeterReading[]>(initialReadings);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(initialWorkOrders);
  const [assetsRegistry, setAssetsRegistry] = useState<AssetRegistryItem[]>(initialAssetsRegistry);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [complianceDocs, setComplianceDocs] = useState<ComplianceDocument[]>(initialComplianceDocs);
  const [selfHosted, setSelfHosted] = useState<SelfHostedSettings>(defaultSelfHostedSettings);

  // Active UI states
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'nav' | 'billing' | 'pdc' | 'cafm' | 'hr' | 'selfhosted'>('dashboard');
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>('un-101'); // Default to Unit A-101 for better starting state
  
  // Interactive Modal simulations
  const [showQuickLease, setShowQuickLease] = useState<string | null>(null);
  const [showQuickIssue, setShowQuickIssue] = useState<string | null>(null);

  // Quick state functions
  const handleSelectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setActiveMenu('nav'); // View Space Nav in 360 viewer
  };

  const handleUpdatePDCStatus = (pdcId: string, newStatus: any, referenceCode?: string, bounceReason?: string) => {
    setPDCs(prev => prev.map(p => {
      if (p.id === pdcId) {
        return {
          ...p,
          status: newStatus,
          cleared_at: newStatus === 'cleared' ? new Date().toISOString().substring(0, 10) : p.cleared_at,
          bank_txn_reference: referenceCode || p.bank_txn_reference,
          bounced_at: newStatus === 'bounced' ? new Date().toISOString().substring(0, 10) : p.bounced_at,
          bounce_reason: bounceReason || p.bounce_reason,
          bounce_fee_applied: newStatus === 'bounced' ? 500 : p.bounce_fee_applied,
          amenity_restriction_timer_end: newStatus === 'bounced' ? new Date(Date.now() + 172800000).toISOString() : p.amenity_restriction_timer_end // 48 hours alert
        };
      }
      return p;
    }));
  };

  const handleUpdateTicketStatus = (ticketId: string, newStatus: any, technicianId?: string) => {
    setWorkOrders(prev => prev.map(t => {
      if (t.id === ticketId) {
        return {
          ...t,
          status: newStatus,
          assigned_technician_id: technicianId || t.assigned_technician_id,
          completed_at: newStatus === 'completed' ? new Date().toISOString() : t.completed_at
        };
      }
      return t;
    }));
  };

  const handleGeneratePPMTicket = (assetId: string) => {
    const asset = assetsRegistry.find(a => a.id === assetId);
    if (!asset) return;
    
    const newWo: WorkOrder = {
      id: `wo-auto-ppm-${Date.now().toString().slice(-4)}`,
      tenant_id: null,
      unit_id: 'un-101',
      track: 'ppm',
      category: 'fire',
      priority: 'p3',
      status: 'open',
      description: `Preventive schedule milestone triggered for "${asset.name}". Perform regular safety certificate verification.`,
      photos_urls: [],
      estimated_cost: 0,
      cost_threshold_at_creation: 0,
      assigned_technician_id: 'emp-tech-01',
      ppm_asset_id: asset.id,
      cost_center: 'landlord',
      created_at: new Date().toISOString()
    };
    
    setWorkOrders(prev => [newWo, ...prev]);
  };

  const handleUpdateImmigration = (docId: string, newState: any, receiptUrl?: string) => {
    setComplianceDocs(prev => prev.map(d => {
      if (d.id === docId) {
        return {
          ...d,
          state: newState,
          renewal_receipt_url: receiptUrl || d.renewal_receipt_url,
          last_state_changed_at: new Date().toISOString()
        };
      }
      return d;
    }));
  };

  const handleOverrideBiometric = (employeeId: string, blockStatus: boolean) => {
    setEmployees(prev => prev.map(e => {
      if (e.id === employeeId) {
        return {
          ...e,
          biometric_gate_blocked: blockStatus,
          payroll_hold: blockStatus
        };
      }
      return e;
    }));
  };

  const handleApplyQuickLeaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showQuickLease) return;
    
    // Rent Unit
    setAssets(prev => prev.map(unit => {
      if (unit.id === showQuickLease) {
        return { ...unit, unit_status: 'occupied' };
      }
      return unit;
    }));

    // Register simple mock contract & lease mapping
    const newContract: LeaseContract = {
      id: `c-quick-${Date.now().toString().slice(-4)}`,
      tenant_id: 't-aaqeel',
      unit_id: showQuickLease,
      contract_type: 'individual',
      ejari_number: 'E-Q99411',
      start_date: new Date().toISOString().substring(0, 10),
      end_date: new Date(Date.now() + 31536000000).toISOString().substring(0, 10),
      monthly_rent: 8500,
      payment_frequency: 'quarterly',
      num_cheques: 4,
      security_deposit_amount: 5000,
      chiller_model: 'free',
      capacity_charge_liability: 'landlord',
      maintenance_threshold: 250,
      late_payment_grace_days: 5,
      late_payment_fine_amount: 300,
      status: 'active',
      lease_agreement_file_url: '/docs/quick_lease.pdf'
    };

    setContracts(prev => [...prev, newContract]);
    setShowQuickLease(null);
    alert('Space leased successfully! Unit status updated to Occupied and lease registry completed in active table logs.');
  };

  const handleApplyQuickIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showQuickIssue) return;

    const newIssue: WorkOrder = {
      id: `wo-${Date.now().toString().slice(-3)}`,
      tenant_id: 't-aaqeel',
      unit_id: showQuickIssue,
      track: 'reactive',
      category: 'electrical',
      priority: 'p1',
      status: 'open',
      description: 'Reported outlet sparks on dynamic panel triggers during load peaks in the kitchen.',
      photos_urls: [],
      estimated_cost: 150,
      cost_threshold_at_creation: 250,
      assigned_technician_id: null,
      cost_center: 'landlord',
      created_at: new Date().toISOString()
    };

    setWorkOrders(prev => [newIssue, ...prev]);
    setShowQuickIssue(null);
    alert('Reactive issue submitted to unified CAFM dispatcher pool. Monitor Dispatch columns.');
  };

  // Backups export / serialization dump
  const handleExportBackup = () => {
    const backupState: AppState = {
      currentCountry,
      currentRole,
      assets,
      tenants,
      contracts,
      pdcs,
      readings,
      workOrders,
      assetsRegistry,
      employees,
      complianceDocs,
      selfHosted: {
        ...selfHosted,
        lastBackupTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      }
    };

    const serialized = JSON.stringify(backupState, null, 2);
    const blob = new Blob([serialized], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BMS_Heritage_Workspace_Dump_${new Date().toISOString().substring(0, 10)}.json`;
    link.click();
    
    setSelfHosted(prev => ({
      ...prev,
      lastBackupTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }));
  };

  // Backups restore / import data loading
  const handleImportBackup = (fileContent: string): boolean => {
    try {
      const parsed = JSON.parse(fileContent);
      // Validate structure basic nodes
      if (parsed.assets && parsed.tenants && parsed.contracts && parsed.pdcs && parsed.employees) {
        setAssets(parsed.assets);
        setTenants(parsed.tenants);
        setContracts(parsed.contracts);
        setPDCs(parsed.pdcs);
        if (parsed.readings) setReadings(parsed.readings);
        if (parsed.workOrders) setWorkOrders(parsed.workOrders);
        if (parsed.assetsRegistry) setAssetsRegistry(parsed.assetsRegistry);
        if (parsed.employees) setEmployees(parsed.employees);
        if (parsed.complianceDocs) setComplianceDocs(parsed.complianceDocs);
        if (parsed.currentCountry) setCurrentCountry(parsed.currentCountry);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Active Tenant calculations
  const activeUnit = assets.find(u => u.id === selectedUnitId);
  const activeLease = contracts.find(c => c.unit_id === selectedUnitId && c.status === 'active');
  const activeTenant = activeLease ? tenants.find(t => t.id === activeLease.tenant_id) : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800" id="bms-bootstrap-layer">
      
      {/* Top Professional Demonstration Bar */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white py-2 px-4 flex flex-col md:flex-row justify-between items-center text-xs gap-2 border-b border-indigo-900/55 shrink-0">
        <div className="flex items-center gap-2">
          <span className="p-1 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30 font-bold text-[10px]">DEMO SUITE</span>
          <p className="text-slate-300 font-medium">Toggle compliance contexts or switch logged user roles to view exact permission limits:</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Country context toggle */}
          <div className="flex bg-slate-800 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setCurrentCountry('UAE')}
              className={`py-1 px-2.5 rounded font-bold tracking-tight transition-all flex items-center gap-1.5 ${
                currentCountry === 'UAE' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-205'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> UAE [5% VAT]
            </button>
            <button
              onClick={() => setCurrentCountry('KSA')}
              className={`py-1 px-2.5 rounded font-bold tracking-tight transition-all flex items-center gap-1.5 ${
                currentCountry === 'KSA' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-205'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> KSA [15% ZATCA]
            </button>
          </div>

          {/* User role simulator */}
          <div className="flex items-center gap-1.5 bg-slate-800 py-1 px-2.5 rounded-lg border border-slate-700 text-slate-200">
            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-semibold text-[11px] font-sans">SaaS Role:</span>
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              className="bg-transparent border-none text-white focus:outline-none focus:ring-0 text-xs font-bold font-sans cursor-pointer"
            >
              <option className="bg-slate-900">Super Admin</option>
              <option className="bg-slate-900">Property Manager</option>
              <option className="bg-slate-900">Finance Officer</option>
              <option className="bg-slate-900">Maintenance Coordinator</option>
              <option className="bg-slate-900">Data Entry Operator</option>
              <option className="bg-slate-900">HR / Admin Officer</option>
              <option className="bg-slate-900">Executive Viewer</option>
            </select>
          </div>
        </div>
      </div>

      {/* Primary Application Header */}
      <header className="bg-white border-b border-slate-150 py-3.5 px-6 flex justify-between items-center shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-100">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold text-slate-900 text-sm tracking-tight">GCC Building Management System</h1>
            <p className="text-[10px] text-slate-405 font-mono uppercase tracking-wider font-semibold">GCC SaaS Tenant Enterprise Platform</p>
          </div>
        </div>

        {/* Global Navigation menus */}
        <nav className="hidden lg:flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
          {[
            { id: 'dashboard', label: 'Financial BI Dashboard', icon: LayoutDashboard },
            { id: 'nav', label: 'SaaS Space Navigator', icon: Building2 },
            { id: 'billing', label: 'Metering & Invoices', icon: Receipt },
            { id: 'pdc', label: 'Escrow Cheque Vault', icon: Landmark },
            { id: 'cafm', label: 'Reactive/PPM Workorder Board', icon: Wrench },
            { id: 'hr', label: 'MoHRE pre-WPS Payroll', icon: Users2 },
            { id: 'selfhosted', label: 'Selfhosted Private Backups', icon: Database }
          ].map(menu => (
            <button
              key={menu.id}
              onClick={() => setActiveMenu(menu.id as any)}
              className={`flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg transition-all ${
                activeMenu === menu.id 
                  ? 'bg-slate-900 text-white font-bold shadow' 
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              <menu.icon className="w-4 h-4 shrink-0" />
              {menu.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Workspace Frame container */}
      <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto space-y-6">
        
        {/* Active Workspace tab layouts */}
        {activeMenu === 'dashboard' && <BIDashboard state={{ currentCountry, currentRole, assets, tenants, contracts, pdcs, readings, workOrders, assetsRegistry, employees, complianceDocs, selfHosted }} />}

        {activeMenu === 'nav' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left spatial Navigator */}
            <div className="lg:col-span-1">
              <BuildingNavigator
                assets={assets}
                onSelectUnit={handleSelectUnit}
                onOpenQuickLease={(unitId) => setShowQuickLease(unitId)}
                onOpenQuickTicket={(unitId) => setShowQuickIssue(unitId)}
              />
            </div>

            {/* Right Unit 360 viewer */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 text-slate-100 p-4 rounded-xl flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Spatial 360 Target details</span>
                  <h3 className="font-bold text-slate-200 text-sm">Active Unit Frame: {activeUnit?.name || 'A-101'}</h3>
                </div>
                <div className="text-right text-xs">
                  <span className="text-[10px] text-slate-500 block">Meter Electricity reference ID</span>
                  <span className="font-mono text-indigo-300 font-semibold">{activeUnit?.meter_id_electricity || '[N/A]'}</span>
                </div>
              </div>

              {activeTenant ? (
                <TenantProfile
                  tenant={activeTenant}
                  contracts={contracts}
                  pdcs={pdcs}
                  onUploadKYCDoc={(tenantId, docType, fileUrl) => {
                    setTenants(prev => prev.map(t => {
                      if (t.id === tenantId) {
                        return {
                          ...t,
                          kyc_documents: {
                            ...t.kyc_documents,
                            [docType]: { ...t.kyc_documents[docType], url: fileUrl, verified: true }
                          }
                        };
                      }
                      return t;
                    }));
                    alert('KYC file uploaded. Document has been set immediately to verified in active session.');
                  }}
                />
              ) : (
                <div className="p-12 text-center bg-white border border-slate-200 border-dashed rounded-xl space-y-4">
                  <span className="text-slate-400 block max-w-sm mx-auto leading-relaxed text-xs">
                    This unit ({activeUnit?.name || 'A-101'}) is currently vacant. There are no active lease agreements or financial registries linked.
                  </span>
                  
                  <div className="flex gap-2 justify-center text-xs">
                    <button
                      onClick={() => setShowQuickLease(activeUnit?.id || 'un-101')}
                      className="py-1.5 px-4 bg-indigo-600 text-white hover:bg-indigo-500 rounded font-semibold flex items-center gap-1 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" /> Lease Space
                    </button>
                    <button
                      onClick={() => setShowQuickLease(activeUnit?.id || 'un-101')}
                      className="py-1.5 px-4 bg-slate-901 border border-slate-200 hover:bg-slate-50 text-slate-650 rounded font-semibold"
                    >
                      Lock for Maintenance
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeMenu === 'billing' && (
          <BillingManager
            country={currentCountry}
            contracts={contracts}
            readings={readings}
            tenants={tenants}
            assets={assets}
            onAddReading={(item) => setReadings([item, ...readings])}
          />
        )}

        {activeMenu === 'pdc' && (
          <PDCVault
            pdcs={pdcs}
            onUpdatePDCStatus={handleUpdatePDCStatus}
          />
        )}

        {activeMenu === 'cafm' && (
          <CAFMBoard
            tickets={workOrders}
            assets={assetsRegistry}
            employees={employees}
            onUpdateTicketStatus={handleUpdateTicketStatus}
            onGeneratePPMTicket={handleGeneratePPMTicket}
          />
        )}

        {activeMenu === 'hr' && (
          <EmployeeRegistry
            employees={employees}
            complianceDocs={complianceDocs}
            onOverrideBiometric={handleOverrideBiometric}
            onUpdateImmigration={handleUpdateImmigration}
          />
        )}

        {activeMenu === 'selfhosted' && (
          <SelfHostedServerSettings
            settings={selfHosted}
            onUpdateSettings={setSelfHosted}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        )}

      </main>

      {/* QUICK LEASE MODAL SIMULATOR */}
      {showQuickLease && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 text-sm">Create New Lease Agreement</h3>
              <button onClick={() => setShowQuickLease(null)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            
            <form onSubmit={handleApplyQuickLeaseSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-slate-500 font-medium">Select Tenant profile</label>
                <select className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:bg-white focus:outline-none">
                  {tenants.map(t => (
                    <option key={t.id} value={t.id}>{t.display_name} ({t.tenant_type})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-medium">Monthly Rent (AED)</label>
                <input
                  type="number"
                  defaultValue="8500"
                  className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Cheques amount</label>
                  <select className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:outline-none">
                    <option>4 cheques</option>
                    <option>1 cheque (Annual)</option>
                    <option>2 cheques</option>
                    <option>12 cheques (Monthly)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium font-sans">District cooling Model</label>
                  <select className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:outline-none">
                    <option>Tenant consumption_rth</option>
                    <option>Absorbed Landlord free</option>
                    <option>Fixed Flat Fee</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2.5 justify-end pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowQuickLease(null)}
                  className="text-slate-550 font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-600 text-white font-bold py-1.5 px-4.5 rounded transition-all hover:bg-indigo-500 shadow"
                >
                  Confirm active tenancy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK CAFM ISSUE MODAL SIMULATOR */}
      {showQuickIssue && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 text-sm">Raise Reactive Ticket</h3>
              <button onClick={() => setShowQuickIssue(null)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>

            <form onSubmit={handleApplyQuickIssueSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-slate-500 font-medium">Issue description details</label>
                <textarea
                  required
                  defaultValue="Reported outlet sparks on dynamic panel triggers during load peaks in the kitchen."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">SLA Priority tier</label>
                  <select className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:outline-none">
                    <option>P1 Urgent resolving</option>
                    <option>P0 IMMEDIATE EMERGENCY</option>
                    <option>P2 Standard Maintenance</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Estimation (AED / SAR)</label>
                  <input
                    type="number"
                    defaultValue="150"
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2.5 rounded focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 justify-end pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowQuickIssue(null)}
                  className="text-slate-550 font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-605 text-slate-950 bg-slate-105 border border-slate-250 font-bold py-1.5 px-4.5 rounded hover:bg-slate-100 transition-all shadow-sm"
                >
                  Dispatch to Crew
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simple Professional Footer */}
      <footer className="bg-slate-900 border-t border-slate-850 py-4 px-6 text-slate-400 text-[11px] font-mono text-center shrink-0 flex flex-col md:flex-row justify-between items-center gap-2">
        <p>© 2026 GCC Building Management System - Multi-Tenant Private SaaS Platform</p>
        <div className="flex gap-4">
          <span className="flex items-center gap-1 text-indigo-400 font-semibold text-[10px] uppercase"><ShieldCheck className="w-3.5 h-3.5" /> High-Privacy row partitioning active (RLS)</span>
        </div>
      </footer>
    </div>
  );
}
