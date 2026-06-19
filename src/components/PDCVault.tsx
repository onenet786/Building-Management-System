import React, { useState } from 'react';
import { PDC, PDCStatus } from '../types';
import { 
  FolderCheck, AlertOctagon, CheckCircle2, RefreshCw, Scale, Download, 
  Search, ShieldAlert, Ban, Clock, Layers, Filter, Plus, Calendar
} from 'lucide-react';

interface PDCProps {
  pdcs: PDC[];
  onUpdatePDCStatus: (pdcId: string, newStatus: PDCStatus, referenceCode?: string, bounceReason?: string) => void;
}

export default function PDCVault({ pdcs, onUpdatePDCStatus }: PDCProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterState, setFilterState] = useState<string>('ALL');
  const [activeBounceId, setActiveBounceId] = useState<string | null>(null);
  const [bounceReasonTxt, setBounceReasonTxt] = useState('NSF - Insufficient Funds');
  const [activeClearId, setActiveClearId] = useState<string | null>(null);
  const [clearRefTxt, setClearRefTxt] = useState('');

  // Filtering
  const filteredPDCs = pdcs.filter(p => {
    const matchSearch = p.cheque_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.payer_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.bank_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchState = filterState === 'ALL' || p.status === filterState.toLowerCase();
    return matchSearch && matchState;
  });

  const handleDepositBulk = () => {
    alert('Deposit batch selected. Generated PDF Deposit Slips registered at primary bank handler.');
  };

  const executeClear = (e: React.FormEvent, pdcId: string) => {
    e.preventDefault();
    if (!clearRefTxt.trim()) return;
    onUpdatePDCStatus(pdcId, 'cleared', clearRefTxt);
    setActiveClearId(null);
    setClearRefTxt('');
  };

  const executeBounce = (e: React.FormEvent, pdcId: string) => {
    e.preventDefault();
    onUpdatePDCStatus(pdcId, 'bounced', undefined, bounceReasonTxt);
    setActiveBounceId(null);
    setBounceReasonTxt('NSF - Insufficient Funds');
  };

  return (
    <div className="space-y-6" id="postdated-cheques-vault">
      {/* PDC Top Filter controls */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white p-4.5 rounded-xl border border-slate-150 shadow-sm shrink-0">
        
        {/* State filters */}
        <div className="flex flex-wrap gap-1.5 text-xs text-slate-500 font-semibold">
          {['ALL', 'collected_in_vault', 'pending_deposit', 'deposited', 'cleared', 'bounced'].map(state => (
            <button
              key={state}
              onClick={() => setFilterState(state)}
              className={`py-1.5 px-3 rounded-lg capitalize border tracking-tight transition-all ${
                filterState === state 
                  ? 'bg-slate-900 border-slate-900 text-white font-bold' 
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              {state.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {/* Action button */}
        <button
          onClick={handleDepositBulk}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-md transition-all shrink-0 font-sans"
        >
          <Calendar className="w-3.5 h-3.5" />
          Deposit Bulk Cheques (This week)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cheque inventory table list */}
        <div className="lg:col-span-2 bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div className="flex items-center gap-1.5">
              <FolderCheck className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-900 text-sm">Decentralized PDC Ledger</h3>
            </div>
            
            {/* Ledger search */}
            <div className="relative max-w-xs text-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute inset-y-0 left-2.5 my-auto" />
              <input
                type="text"
                placeholder="Search matching cheques..."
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
                  <th className="pb-2">Cheque No</th>
                  <th className="pb-2">Payer / Issuing Bank</th>
                  <th className="pb-2 text-right">Amount</th>
                  <th className="pb-2 text-center">Due window</th>
                  <th className="pb-2">State</th>
                  <th className="pb-2 text-right">Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredPDCs.map(pdc => (
                  <tr key={pdc.id} className="hover:bg-slate-50/50">
                    <td className="py-3 font-semibold text-slate-905">{pdc.cheque_number}</td>
                    <td className="py-3">
                      <span className="font-bold text-slate-805 block">{pdc.payer_name}</span>
                      <span className="text-[10px] text-slate-400">{pdc.bank_name}</span>
                    </td>
                    <td className="py-3 text-right font-mono text-slate-900 font-semibold">AED {pdc.amount.toLocaleString()}</td>
                    <td className="py-3 text-center">{pdc.maturity_date}</td>
                    <td className="py-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                        pdc.status === 'cleared' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        pdc.status === 'bounced' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-slate-50 text-slate-600 border border-slate-150'
                      }`}>
                        {pdc.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 text-right text-xs">
                      {pdc.status !== 'cleared' && pdc.status !== 'bounced' && (
                        <div className="flex gap-1.5 justify-end">
                          <button
                            onClick={() => { setActiveClearId(pdc.id); setActiveBounceId(null); }}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold py-1 px-2.5 rounded-sm border border-emerald-150 transition-all"
                          >
                            Clear
                          </button>
                          <button
                            onClick={() => { setActiveBounceId(pdc.id); setActiveClearId(null); }}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-800 text-[10px] uppercase font-bold py-1 px-2.5 rounded-sm border border-rose-150 transition-all"
                          >
                            Bounce
                          </button>
                        </div>
                      )}
                      
                      {pdc.status === 'cleared' && (
                        <span className="text-emerald-600 font-semibold font-mono text-[10px]">Reference: [Cleared]</span>
                      )}
                      
                      {pdc.status === 'bounced' && (
                        <span className="text-rose-600 font-semibold font-mono text-[10px]">Escalated</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Panel and bounce packaging details */}
        <div className="space-y-6">
          
          {/* Action trigger Form: CLEAR */}
          {activeClearId && (
            <div className="bg-white border border-emerald-150 bg-emerald-50/20 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-1.5 pb-2 border-b border-emerald-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h4 className="font-bold text-slate-900 text-xs">Authorize Bank Settlement Clearance</h4>
              </div>
              <form onSubmit={(e) => executeClear(e, activeClearId)} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-500">Bank Settlement Reference Code / Txn ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FT-ENBD-44212"
                    value={clearRefTxt}
                    onChange={(e) => setClearRefTxt(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setActiveClearId(null)} type="button" className="text-slate-500 font-medium">Cancel</button>
                  <button type="submit" className="bg-emerald-600 font-bold text-white py-1.5 px-3 rounded-lg">Confirm clear</button>
                </div>
              </form>
            </div>
          )}

          {/* Action trigger Form: BOUNCE */}
          {activeBounceId && (
            <div className="bg-white border border-rose-150 bg-rose-50/20 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-1.5 pb-2 border-b border-rose-100">
                <AlertOctagon className="w-5 h-5 text-rose-600 animate-pulse" />
                <h4 className="font-bold text-slate-900 text-xs">Register Bounced Cheque Event</h4>
              </div>
              <form onSubmit={(e) => executeBounce(e, activeBounceId)} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-500">Official Bounce Return Reason</label>
                  <select
                    value={bounceReasonTxt}
                    onChange={(e) => setBounceReasonTxt(e.target.value)}
                    className="w-full bg-white border border-slate-200 py-1.5 px-3 rounded-lg focus:outline-none"
                  >
                    <option>NSF - Insufficient Funds</option>
                    <option>Mismatch Signatures / Draw-mismatch</option>
                    <option>Account Closed/Frozen judicial status</option>
                    <option>Notice of Dispute in court</option>
                  </select>
                </div>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => setActiveBounceId(null)} type="button" className="text-slate-500 font-medium">Cancel</button>
                  <button type="submit" className="bg-rose-600 font-bold text-white py-1.5 px-3 rounded-lg">Confirm escalation</button>
                </div>
              </form>
            </div>
          )}

          {/* Bounced Cheque Escalation Summary Alert Box */}
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5">
              <Scale className="w-5 h-5 text-indigo-600 animate-bounce" />
              <h4 className="font-semibold text-slate-900 text-xs">Dis dispute Auto-Court Packet</h4>
            </div>

            <p className="text-slate-505 text-xs leading-relaxed">
              Upon a registered bounce event, the system packages signed lease PDFs, bank transaction receipts, and digital SMS notification records into a zip file ready for municipal legal submission.
            </p>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-[10px] text-rose-850 justify-between items-center flex">
              <div>
                <span className="font-bold block text-rose-900">Fatima Saeed Bounced Chq</span>
                <span className="text-slate-400">Escalation active: Days left before tribunal</span>
              </div>
              
              {/* Simulate packaging download */}
              <button
                onClick={() => alert(`Municipal legal zip ready. Download packaging: legal_dispute_fatima_saeed.zip`)}
                className="px-2.5 py-1.5 bg-indigo-600 font-bold font-sans text-white hover:bg-indigo-500 rounded flex items-center gap-1 shadow-md transition-all text-[11px]"
              >
                <Download className="w-3.5 h-3.5" /> Pack ZIP
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
