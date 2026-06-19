import React, { useState } from 'react';
import { Employee, ComplianceDocument } from '../types';
import { 
  Users, AlertOctagon, CheckCircle2, ShieldAlert, Sparkles, Download, 
  Search, ShieldX, Wrench, Lock, Unlock, Mail, FileSpreadsheet, RefreshCw
} from 'lucide-react';

interface EmployeeProps {
  employees: Employee[];
  complianceDocs: ComplianceDocument[];
  onUpdateImmigration: (docId: string, newState: any, receiptUrl?: string) => void;
  onOverrideBiometric: (employeeId: string, blockStatus: boolean) => void;
}

export default function EmployeeRegistry({
  employees,
  complianceDocs,
  onUpdateImmigration,
  onOverrideBiometric
}: EmployeeProps) {
  const [activeTab, setActiveTab] = useState<'roster' | 'payroll' | 'visa_state'>('roster');
  const [searchTerm, setSearchTerm] = useState('');
  const [processingDocId, setProcessingDocId] = useState<string | null>(null);
  const [appReceiptToken, setAppReceiptToken] = useState('');

  // Roster filters
  const filteredEmployees = employees.filter(e => 
    e.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.staff_category.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.labor_card_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculates wages
  const calcGrossSalary = (employee: Employee) => {
    // Basic + Accomm + Transp
    return employee.basic_salary + employee.accommodation_allowance + employee.transport_allowance;
  };

  // Pre-WPS compliance checklist
  const evaluateWPSCompliance = (employee: Employee, doc?: ComplianceDocument) => {
    const issues: string[] = [];
    if (!employee.iban || !employee.iban.startsWith('AE') && !employee.iban.startsWith('SA')) {
      issues.push('Invalid GCC format IBAN');
    }
    if (!employee.labor_card_number) {
      issues.push('Missing MoHRE Labor Card / KSA Iqama ID');
    }
    if (doc && doc.state === 'critical_breach') {
      issues.push('Expired Residency Visa (Biometric clock blocked)');
    }
    // allowance basic ration checks
    if (employee.basic_salary < (calcGrossSalary(employee) * 0.4)) {
      issues.push('Basic wage below 40% local package ratio guidelines');
    }
    return issues;
  };

  const handleExportWpsCsv = () => {
    const hasBreaches = employees.some(e => {
      const doc = complianceDocs.find(d => d.employee_id === e.id && d.doc_type === 'visa');
      return evaluateWPSCompliance(e, doc).length > 0;
    });

    if (hasBreaches) {
      const lockConfirm = window.confirm('WPS Validator: Several validation warnings are flagged on compile roster. Proceed with exporting draft wages spreadsheet?');
      if (!lockConfirm) return;
    }

    // Compose CSV string representing Section 8.4.3 Structure
    let csvStr = "Employee_ID,Labor_Card_No,IBAN,Fixed_Basic,Accommodation_Allowance,Transportation_Allowance,Overtime,Net_Pay,Payment_Currency\n";
    employees.forEach(e => {
      const gross = calcGrossSalary(e);
      csvStr += `${e.id},${e.labor_card_number},${e.iban},${e.basic_salary},${e.accommodation_allowance},${e.transport_allowance},0,${gross},AED\n`;
    });

    // File download download trigger
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'BMS_WPS_Wages_Readiness_June2026.csv');
    a.click();
  };

  const submitImmigrationRenewal = (docId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!appReceiptToken.trim()) return;
    onUpdateImmigration(docId, 'under_processing', `/receipts/${appReceiptToken}_mohre_receipt.pdf`);
    setProcessingDocId(null);
    setAppReceiptToken('');
  };

  const clearCriticalBreachRenewed = (docId: string, employeeId: string) => {
    onUpdateImmigration(docId, 'renewed');
    onOverrideBiometric(employeeId, false);
    alert('Residency documentation refreshed successfully. Gates automatically unblocked.');
  };

  return (
    <div className="space-y-6" id="hr-immigration-system">
      
      {/* Tab selectors */}
      <div className="flex border-b border-slate-150 bg-white p-2.5 rounded-xl text-xs text-slate-500 font-semibold gap-2 shadow-sm shrink-0">
        <button
          onClick={() => setActiveTab('roster')}
          className={`py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all ${
            activeTab === 'roster' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" />
          Roster Files
        </button>
        <button
          onClick={() => setActiveTab('payroll')}
          className={`py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all ${
            activeTab === 'payroll' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          Pre-WPS compliance payroll
        </button>
        <button
          onClick={() => setActiveTab('visa_state')}
          className={`py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all ${
            activeTab === 'visa_state' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Lock className="w-4 h-4" />
          Immigration renewing states
        </button>
      </div>

      {/* Tab 1: Crew Roster */}
      {activeTab === 'roster' && (
        <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-semibold text-slate-900 text-sm">Active Crew Portfolio Roster</h3>
            <div className="relative text-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute inset-y-0 left-2.5 my-auto" />
              <input
                type="text"
                placeholder="Search matching staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 py-1.5 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto text-[11px] text-slate-550">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 uppercase text-[9px] font-bold text-slate-400">
                  <th className="pb-2">Full Staff Name</th>
                  <th className="pb-2">Local Category</th>
                  <th className="pb-2">MoHRE labor card</th>
                  <th className="pb-2">Hired Date</th>
                  <th className="pb-2">GCC IBAN</th>
                  <th className="pb-2">Biometric gates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredEmployees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50/50">
                    <td className="py-3">
                      <span className="font-bold text-slate-850 block">{emp.full_name}</span>
                      <span className="text-[10px] text-indigo-600 font-mono font-semibold uppercase">{emp.id}</span>
                    </td>
                    <td className="py-3 capitalize">{emp.staff_category} {emp.skill_tags.length > 0 ? `(${emp.skill_tags.join(', ')})` : ''}</td>
                    <td className="py-3 font-mono">{emp.labor_card_number}</td>
                    <td className="py-3 text-slate-450">{emp.joining_date}</td>
                    <td className="py-3 font-mono text-slate-600">{emp.iban || '[Missing bank connection]'}</td>
                    <td className="py-3">
                      {emp.biometric_gate_blocked ? (
                        <span className="bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-0.5 w-fit"><Lock className="w-3 h-3 text-rose-500" /> BLOCKED Clocks</span>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-205 text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-0.5 w-fit"><Unlock className="w-3 h-3 text-emerald-500" /> Active Clocks</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Pre-WPS compliance checks & Payroll calculations */}
      {activeTab === 'payroll' && (
        <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Wages Protection Scheme (WPS) Readiness Roster</h3>
              <p className="text-slate-400 text-[10px]">Real-time regulatory validation compliance checker.</p>
            </div>
            
            <button
              onClick={handleExportWpsCsv}
              className="bg-slate-909 text-slate-950 border border-slate-250 bg-slate-105 hover:bg-slate-100 py-2 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Download WPS Salary File (.csv)
            </button>
          </div>

          <div className="overflow-x-auto text-[11px] text-slate-550">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 uppercase text-[9px] font-bold text-slate-400">
                  <th className="pb-2">Employee Target</th>
                  <th className="pb-2">Basic wage (AED)</th>
                  <th className="pb-2">Accommodation</th>
                  <th className="pb-2">Transportation</th>
                  <th className="pb-2">Calculated Gross</th>
                  <th className="pb-2">WPS Compliance check warnings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {employees.map(emp => {
                  const doc = complianceDocs.find(d => d.employee_id === emp.id && d.doc_type === 'visa');
                  const warnings = evaluateWPSCompliance(emp, doc);
                  
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-semibold text-slate-805">{emp.full_name}</td>
                      <td className="py-3 font-mono">AED {emp.basic_salary.toLocaleString()}</td>
                      <td className="py-3 font-mono">AED {emp.accommodation_allowance.toLocaleString()}</td>
                      <td className="py-3 font-mono">AED {emp.transport_allowance.toLocaleString()}</td>
                      <td className="py-3 font-mono font-bold text-slate-900">AED {calcGrossSalary(emp).toLocaleString()}</td>
                      <td className="py-3 text-xs font-bold font-sans">
                        {warnings.length === 0 ? (
                          <span className="text-emerald-700 flex items-center gap-0.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Compliant</span>
                        ) : (
                          <div className="space-y-0.5">
                            {warnings.map((w, i) => (
                              <span key={i} className="text-rose-600 bg-rose-50 border border-rose-100 rounded text-[10px] px-1.5 py-0.5 block w-fit">⚠ {w}</span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Renewals lifecycle visual */}
      {activeTab === 'visa_state' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-slate-900 text-sm">Visa Immigration State Renewals Tool</h3>
              <p className="text-xs text-slate-400">PRD SECTION 8.5: The 5-stage compliance renew pipeline preventing illegal worker penalties.</p>
            </div>

            <div className="space-y-4 text-xs font-medium text-slate-600">
              {complianceDocs.map(doc => {
                const emp = employees.find(e => e.id === doc.employee_id);
                
                return (
                  <div 
                    key={doc.id} 
                    className={`p-4 border rounded-xl space-y-3.5 transition-all ${
                      doc.state === 'critical_breach' ? 'bg-rose-50 border-rose-150' :
                      doc.state === 'under_processing' ? 'bg-amber-50/40 border-amber-150' : 'bg-slate-50/50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-slate-900 text-xs">Staff Target: {emp?.full_name}</h4>
                        <p className="text-[10px] text-slate-400">Official registry document type: <span className="uppercase text-indigo-650 font-bold font-mono">{doc.doc_type}</span></p>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        doc.state === 'critical_breach' ? 'bg-rose-600 text-white' :
                        doc.state === 'under_processing' ? 'bg-amber-100 text-amber-900' : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        {doc.state.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-slate-500">
                      Compliance Threshold Ends: <strong className="text-slate-800">{doc.expiry_date}</strong>
                    </div>

                    {/* Step Controls widgets */}
                    <div className="pt-2 border-t border-slate-150 flex flex-wrap justify-between items-center gap-2 text-xs">
                      {doc.state === 'renewal_triggered' && (
                        <>
                          <span className="text-amber-700">90-day alert crossed. Submit receipts:</span>
                          <button
                            onClick={() => setProcessingDocId(doc.id)}
                            className="bg-indigo-600 font-bold text-white py-1.5 px-3 rounded text-[11px]"
                          >
                            Upload Application Receipt
                          </button>
                        </>
                      )}

                      {doc.state === 'under_processing' && (
                        <div className="flex justify-between w-full items-center">
                          <span className="text-amber-700">Receipt submitted: [MOHRE-3145129]. Awaiting approval...</span>
                          <button
                            onClick={() => clearCriticalBreachRenewed(doc.id, emp?.id || '')}
                            className="bg-indigo-660 text-slate-950 font-bold bg-slate-100 hover:bg-slate-205 py-1.5 px-3 rounded text-[10px] border border-slate-250"
                          >
                            Simulate Ministry Approval
                          </button>
                        </div>
                      )}

                      {doc.state === 'critical_breach' && (
                        <div className="flex flex-col md:flex-row justify-between w-full gap-2 items-start md:items-center">
                          <span className="text-rose-700 font-bold text-[10px]">CRITICAL EMERGENCY LOCKS ACTIVE! gate clock-ins disabled.</span>
                          <button
                            onClick={() => clearCriticalBreachRenewed(doc.id, emp?.id || '')}
                            className="bg-rose-620 hover:bg-rose-500 text-rose-900 font-extrabold py-1.5 px-3 rounded border border-rose-300 transition-all text-[11px]"
                          >
                            Simulate Renewed Document Upload
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Receipt input prompt panel */}
                    {processingDocId === doc.id && (
                      <form onSubmit={(e) => submitImmigrationRenewal(doc.id, e)} className="bg-white border border-slate-200 p-3 rounded-lg space-y-2 mt-2">
                        <span className="font-bold text-slate-705 text-[10px] block uppercase">Enter official renewal application receipts transaction reference</span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="e.g. MOHRE-APP-8841"
                            value={appReceiptToken}
                            onChange={(e) => setAppReceiptToken(e.target.value)}
                            className="flex-1 py-1 px-2 border.border-slate-200 text-[10px] focus:outline-none rounded"
                          />
                          <button type="submit" className="bg-slate-900 text-white rounded text-[10px] px-3">Assign receipt</button>
                        </div>
                      </form>
                    )}

                  </div>
                );
              })}
            </div>
          </div>

          {/* Biometric lock simulation panel */}
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <ShieldAlert className="w-5 h-5 text-rose-600 animate-pulse" />
              <h4 className="font-semibold text-slate-900 text-xs">Biometric Gate Clocks Override Control</h4>
            </div>

            <p className="text-slate-500 text-xs leading-relaxed">
              Section 8.5 mandates that employees in a Critical Immigration Breach state are automatically blacklisted from security clock-ins. Use this override toggle to manually test gate lockdown overrides contextually.
            </p>

            <div className="space-y-3 pt-2">
              {employees.map(emp => (
                <div key={emp.id} className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold blocker text-slate-800">{emp.full_name}</span>
                    <span className="text-[10px] text-slate-400 block">{emp.staff_category}</span>
                  </div>
                  
                  <button
                    onClick={() => onOverrideBiometric(emp.id, !emp.biometric_gate_blocked)}
                    className={`font-semibold py-1 px-2.5 rounded-md text-[10px] uppercase transition-all tracking-tight ${
                      emp.biometric_gate_blocked 
                        ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-150'
                    }`}
                  >
                    {emp.biometric_gate_blocked ? 'Lock On-site Clocks' : 'Access Approved'}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
