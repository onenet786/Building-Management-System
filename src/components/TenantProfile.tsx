import React, { useState } from 'react';
import { Tenant, LeaseContract, PDC } from '../types';
import { 
  Building2, Users, FileText, FileCheck, CheckCircle, XCircle, AlertOctagon, 
  MapPin, Phone, Mail, DollarSign, Calendar, Upload, Link, AlertTriangle
} from 'lucide-react';

interface TenantProfileProps {
  tenant: Tenant;
  contracts: LeaseContract[];
  pdcs: PDC[];
  onUploadKYCDoc: (tenantId: string, docType: string, fileUrl: string) => void;
}

export default function TenantProfile({
  tenant,
  contracts,
  pdcs,
  onUploadKYCDoc
}: TenantProfileProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'leases' | 'ledger' | 'docs'>('profile');
  const tenantContracts = contracts.filter(c => c.tenant_id === tenant.id);
  const tenantPDCs = pdcs.filter(p => p.tenant_id === tenant.id);

  // Simulated transaction logs
  const getSubLeases = (masterContractId: string) => {
    return contracts.filter(c => c.parent_contract_id === masterContractId);
  };

  const getKYCStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'pending': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'expired': return 'text-rose-700 bg-rose-50 border-rose-200 bg-rose-50';
      default: return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="bg-white border border-slate-150 rounded-xl shadow-sm overflow-hidden" id="tenant-profile-360">
      {/* Upper header */}
      <div className="p-6 bg-slate-900 border-b border-slate-800 text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
              tenant.tenant_type === 'corporate' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
            }`}>
              {tenant.tenant_type} Tenant
            </span>
            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${getKYCStatusColor(tenant.kyc_status)}`}>
              • KYC {tenant.kyc_status}
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">{tenant.display_name}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
            <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-500" /> {tenant.primary_phone}</span>
            <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-500" /> {tenant.billing_email}</span>
          </div>
        </div>

        {/* Corporate contact roles quick overview */}
        {tenant.tenant_type === 'corporate' && (
          <div className="bg-slate-800/80 border border-slate-700 rounded-lg p-3 text-[11px] grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-slate-300 max-w-sm shrink-0">
            <div>AP Link: <span className="text-indigo-300">finance@...</span></div>
            <div>Facility PRO: <span className="text-teal-300">facilities@...</span></div>
            <div className="col-span-2 border-t border-slate-700 mt-1 pt-1 text-[9px] text-slate-400">
              Authorized Signatory: <strong>{tenant.authorized_signatory_name}</strong>
            </div>
          </div>
        )}
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex border-b border-slate-100 bg-slate-50 text-xs text-slate-500 font-medium px-4">
        {[
          { id: 'profile', label: 'Company/Personal File', icon: Users },
          { id: 'leases', label: `Contracts & Mappings (${tenantContracts.length})`, icon: Building2 },
          { id: 'ledger', label: 'Finance & PDCs Timeline', icon: FileText },
          { id: 'docs', label: 'Compliance KYC Vault', icon: FileCheck }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 py-3.5 px-4 font-semibold border-b-2 hover:text-slate-800 transition-all ${
              activeTab === tab.id ? 'border-indigo-600 text-indigo-700 bg-white' : 'border-transparent'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="p-6">
        
        {/* Tab 1: Profile Details */}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">Primary KYC Registration Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
              {tenant.tenant_type === 'corporate' ? (
                <>
                  <div className="space-y-1">
                    <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px]">Trade License Code</span>
                    <p className="text-slate-800 font-semibold font-mono bg-slate-50 py-1.5 px-2.5 rounded border border-slate-100">{tenant.trade_license_number}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px]">Authorized Signatory</span>
                    <p className="text-slate-800 font-semibold py-1.5 px-2.5 rounded border border-slate-100 bg-slate-50">{tenant.authorized_signatory_name}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px]">Establishment Card Code</span>
                    <p className="text-slate-800 font-mono font-semibold py-1.5 px-2.5 rounded border border-slate-100 bg-slate-50">{tenant.establishment_card_number}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <span className="text-slate-200 uppercase font-bold tracking-wider text-[9px]">Passport Number</span>
                    <p className="text-slate-800 font-semibold font-mono bg-slate-50 py-1.5 px-2.5 rounded">{tenant.passport_number}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-450 uppercase font-bold tracking-wider text-[9px]">Resident Emirates ID / Iqama</span>
                    <p className="text-slate-800 font-semibold font-mono bg-slate-50 py-1.5 px-2.5 rounded">{tenant.id_number}</p>
                  </div>
                </>
              )}
              
              <div className="space-y-1">
                <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px]">Primary Mobile</span>
                <p className="text-slate-800 font-semibold py-1.5 px-2.5 rounded bg-slate-50 border border-slate-100">{tenant.primary_phone}</p>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px]">Accounts Link Email</span>
                <p className="text-slate-800 font-semibold py-1.5 px-2.5 rounded bg-slate-50 border border-slate-100">{tenant.billing_email}</p>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px]">Operations Dispatch Email</span>
                <p className="text-slate-800 font-semibold py-1.5 px-2.5 rounded bg-slate-50 border border-slate-100">{tenant.operational_email}</p>
              </div>
            </div>

            {/* Corporate Master Route Alerts */}
            {tenant.tenant_type === 'corporate' && (
              <div className="p-4 bg-slate-900 text-slate-100 border border-slate-850 rounded-xl text-xs flex gap-3 leading-normal max-w-3xl">
                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
                <div className="space-y-1">
                  <span className="font-semibold text-slate-100">Corporate Master Communications Engine</span>
                  <p className="text-slate-400">
                    SaaS statement routing is contextually split path according to PRD Section 5.4: Accounts Payable invoices send automatically to the Billing contact, whilst maintenance disruption alerts go directly to occupants.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Leases Tab */}
        {activeTab === 'leases' && (
          <div className="space-y-6 animate-fade-in text-xs">
            {tenantContracts.map(contract => {
              const subLeases = getSubLeases(contract.id);
              
              return (
                <div key={contract.id} className="p-5 border border-slate-150 rounded-xl bg-slate-50/50 space-y-4">
                  <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-100 pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">Contract ID: {contract.id}</h4>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          contract.status === 'active' ? 'bg-emerald-50 text-emerald-800 border-emerald-150' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {contract.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {contract.ejari_number ? `RERA Ejari: ${contract.ejari_number}` : `Riyadh Municipality Ezar: ${contract.ezar_number}`}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block pb-0.5">Value</span>
                      <strong className="text-indigo-650 text-sm font-semibold">AED {contract.monthly_rent.toLocaleString()} /month</strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px]">
                    <div>
                      <span className="text-slate-400 font-semibold block mb-0.5">Duration Windows</span>
                      <span className="text-slate-800 font-medium">
                        {contract.start_date} to {contract.end_date}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold block mb-0.5 font-sans">Installments Model</span>
                      <span className="text-slate-800 uppercase font-mono font-semibold">
                        {contract.payment_frequency} ({contract.num_cheques} cheques)
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold block mb-0.5">District AC Model</span>
                      <span className="text-slate-800 uppercase font-semibold">
                        {contract.chiller_model.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold block mb-0.5">Authorized repair limit</span>
                      <span className="text-slate-800 font-mono">
                        AED {contract.maintenance_threshold}
                      </span>
                    </div>
                  </div>

                  {/* Corporate Master specific list of sub-leases */}
                  {contract.contract_type === 'corporate_master' && subLeases.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                      <h5 className="font-bold text-slate-900 border-b border-slate-100 pb-1 text-xs">Mapped Apartment Sub-units ({subLeases.length})</h5>
                      <div className="space-y-2">
                        {subLeases.map(sl => (
                          <div key={sl.id} className="bg-white border border-slate-100 p-3 rounded-lg flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-800 font-mono leading-none">Sub-unit lease: {sl.id}</span>
                            <span className="text-slate-400 font-serif">Ejari Registry: {sl.ezar_number || 'N/A'}</span>
                            <span className="font-medium text-slate-700">AED {sl.monthly_rent.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Financial timeline ledger */}
        {activeTab === 'ledger' && (
          <div className="space-y-6 animate-fade-in text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900 text-sm">Escrow Post-Dated Cheques Timeline</h3>
              <p className="text-slate-400 text-[10px]">Active payment ledger.</p>
            </div>

            {/* List of Cheques in 5 state blocks */}
            <div className="space-y-4">
              {tenantPDCs.length === 0 ? (
                <div className="text-center py-6 text-slate-400">No Post-Dated Cheques logged.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tenantPDCs.map(pdc => (
                    <div 
                      key={pdc.id} 
                      className={`p-4 border rounded-xl space-y-3 transition-all relative ${
                        pdc.status === 'cleared' ? 'bg-emerald-50/40 border-emerald-100' :
                        pdc.status === 'bounced' ? 'bg-rose-50/50 border-rose-150 text-rose-900' : 'bg-slate-50/50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-xs">Chq #{pdc.cheque_number}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            pdc.status === 'cleared' ? 'bg-emerald-100 text-emerald-800' :
                            pdc.status === 'bounced' ? 'bg-rose-100 text-rose-800' : 'bg-indigo-50 text-indigo-700'
                          }`}>
                            {pdc.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <strong className="text-slate-900 font-mono text-sm leading-none">AED {pdc.amount.toLocaleString()}</strong>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-medium">
                        <div>Bank: <span className="text-slate-700">{pdc.bank_name}</span></div>
                        <div>Maturity: <span className="text-slate-700">{pdc.maturity_date}</span></div>
                      </div>

                      {pdc.cleared_at && (
                        <div className="text-[10px] bg-white border border-emerald-100 text-emerald-800 p-2 rounded flex items-center justify-between font-mono">
                          <span>Cleared: {pdc.cleared_at}</span>
                          <span>Txn Ref: {pdc.bank_txn_reference}</span>
                        </div>
                      )}

                      {pdc.status === 'bounced' && (
                        <div className="bg-white border border-rose-200 p-2.5 rounded-lg text-[10px] space-y-1.5 text-rose-900">
                          <p className="font-bold flex items-center gap-1">
                            <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0" />
                            Bounce Penalty Charged: AED {pdc.bounce_fee_applied || 500}
                          </p>
                          <p className="leading-snug text-rose-800">
                            <strong>Reason:</strong> {pdc.bounce_reason || 'Insufficient funds (NSF)'}
                          </p>
                          <div className="flex justify-between items-center pt-1.5 border-t border-rose-100 font-mono">
                            <span>Amenity Lock active!</span>
                            <a href={pdc.legal_case_file_url} className="text-indigo-600 font-bold underline flex items-center gap-0.5">
                              <Link className="w-3 h-3" /> Get Legal ZIP
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Compliance documents Upload matrices */}
        {activeTab === 'docs' && (
          <div className="space-y-6 animate-fade-in text-xs">
            <div className="pb-2 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900 text-sm">Corporate/Individual Compliance Vault</h3>
              <p className="text-slate-400 text-[11px]">Mandatory official files, trade registrations, and authorization deeds.</p>
            </div>

            <div className="space-y-4">
              {Object.entries(tenant.kyc_documents).map(([docType, details]) => (
                <div key={docType} className="p-4 border border-slate-150 rounded-xl bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 uppercase tracking-wide text-xs">{docType.replace(/_/g, ' ')}</span>
                      {details.verified ? (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 rounded flex items-center gap-0.5"><CheckCircle className="w-3 h-3 text-emerald-500" /> VERIFIED</span>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-1.5 rounded flex items-center gap-0.5"><AlertOctagon className="w-3 h-3 text-amber-500" /> PENDING</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Expiration Threshold: <strong className="font-mono text-slate-700">{details.expiry}</strong>
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0 w-full md:w-auto">
                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); alert(`Viewing ${docType} file: ${details.url}`); }}
                      className="px-3.5 py-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-[11px] font-bold text-slate-600 transition-all text-center flex-1 md:flex-initial"
                    >
                      View Documents
                    </a>
                    <button
                      onClick={() => onUploadKYCDoc(tenant.id, docType, `/uploaded/${docType}_bms.pdf`)}
                      className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-[11px] font-bold text-indigo-700 transition-all flex items-center justify-center gap-1 flex-1 md:flex-initial"
                    >
                      <Upload className="w-3.5 h-3.5" /> Renew File
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
