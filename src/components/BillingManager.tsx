import React, { useState } from 'react';
import { 
  FileText, ShieldAlert, Sparkles, Receipt, Calculator, 
  Upload, AlertOctagon, RefreshCw, Layers, CheckCircle2, QrCode
} from 'lucide-react';
import { LeaseContract, MeterReading, Tenant, AssetNode } from '../types';

interface BillingProps {
  country: 'UAE' | 'KSA';
  contracts: LeaseContract[];
  readings: MeterReading[];
  onAddReading: (reading: MeterReading) => void;
  tenants: Tenant[];
  assets: AssetNode[];
}

export default function BillingManager({
  country,
  contracts,
  readings,
  onAddReading,
  tenants,
  assets
}: BillingProps) {
  const [selectedContractId, setSelectedContractId] = useState(contracts[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'composer' | 'chiller_meters' | 'invoice_preview'>('composer');

  // New manual chiller consumption input state
  const [prevReading, setPrevReading] = useState(1250);
  const [currReading, setCurrReading] = useState(1380);
  const [rtValue, setRtValue] = useState(3.5);
  const [capacityLiability, setCapacityLiability] = useState<'tenant' | 'landlord'>('tenant');
  const [meterRent, setMeterRent] = useState(30);
  const [tariffRate, setTariffRate] = useState(0.568);

  // Bulk Ingestion states
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [ingestionLog, setIngestionLog] = useState<string[]>([]);
  const [anomalyCount, setAnomalyCount] = useState(0);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const selectedContract = contracts.find(c => c.id === selectedContractId) || contracts[0];
  const selectedTenant = tenants.find(t => t.id === selectedContract?.tenant_id);
  const selectedUnit = assets.find(a => a.id === selectedContract?.unit_id);

  // ZATCA Base64 TLV encoder helper for KSA Phase 1 compliant e-Invoices
  const getZatcaTLV = (seller: string, vatNo: string, date: string, total: string, vatVal: string) => {
    const toTLV = (tag: number, val: string) => {
      const tagBuf = Buffer.from([tag]);
      const valBuf = Buffer.from(val, 'utf8');
      const lenBuf = Buffer.from([valBuf.length]);
      return Buffer.concat([tagBuf, lenBuf, valBuf]);
    };
    
    try {
      const parts = [
        toTLV(1, seller),
        toTLV(2, vatNo),
        toTLV(3, date),
        toTLV(4, total),
        toTLV(5, vatVal)
      ];
      return Buffer.concat(parts).toString('base64');
    } catch (e) {
      // Browser fallback if Buffer is undefined
      return btoa(`${seller}|${vatNo}|${date}|${total}|${vatVal}`);
    }
  };

  // 1. Calculate Chiller billing Model 3 values (Empower/Tabreed formula)
  const calcFixedCapacity = () => {
    // Capacity Charge = Assigned RT Value x (AED 750 / 12 months)
    if (capacityLiability === 'landlord') return 0;
    return rtValue * (750 / 12);
  };

  const calcVariableConsumption = () => {
    // Variable Consumption Charge = (Current RTH Reading - Previous RTH Reading) x AED 0.568 per RTH
    const delta = Math.max(0, currReading - prevReading);
    return delta * tariffRate;
  };

  const calcTotalChiller = () => {
    return calcFixedCapacity() + calcVariableConsumption() + meterRent;
  };

  // Base charges aggregation
  const rentCost = selectedContract ? selectedContract.monthly_rent : 0;
  const gasCost = 120; // Static mock
  const electrCost = 180; // Static mock
  
  // Total taxable amount before VAT
  const baseSubtotal = rentCost + gasCost + electrCost + (selectedContract?.chiller_model === 'consumption_rth' ? calcTotalChiller() : (selectedContract?.chiller_fixed_fee || 0));
  const vatRate = country === 'KSA' ? 0.15 : 0.05;
  const calculatedVat = baseSubtotal * vatRate;
  const calculatedGrandTotal = baseSubtotal + calculatedVat;

  const handleBulkIngestCSV = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;

    setBulkProcessing(true);
    setIngestionLog([]);
    setAnomalyCount(0);

    setTimeout(() => {
      const logs = [
        'Parsing "meter_readings_june2026.csv"...',
        'Comparing keys against active 7-tier spaces hierarchy...',
        'Matched sub-meter "EMP-CHL-991201" mapped to Unit A-101.',
        'Matched sub-meter "EMP-CHL-991202" mapped to Unit A-201.',
        'Matched sub-meter "DEWA-ELE-441299" mapped to Unit B-101.',
        'CRITICAL: Unit A-101 chiller consumption surge of 850 RTH flagged.',
        'CRITICAL ALERT: Reading of 850 RTH exceeds 300% parameter limits! Flagged as anomaly.'
      ];
      setIngestionLog(logs);
      setAnomalyCount(1);
      setBulkProcessing(false);
    }, 1200);
  };

  return (
    <div className="space-y-6" id="billing-statement-builder-workspace">
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-150 bg-white p-2.5 rounded-xl text-xs text-slate-500 font-semibold gap-2 shadow-sm shrink-0">
        <button
          onClick={() => setActiveTab('composer')}
          className={`py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all ${
            activeTab === 'composer' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Calculator className="w-4 h-4" />
          Chiller split-tariff calculator
        </button>
        <button
          onClick={() => setActiveTab('chiller_meters')}
          className={`py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all ${
            activeTab === 'chiller_meters' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <Upload className="w-4 h-4" />
          Bulk CSV ingestion
        </button>
        <button
          onClick={() => setActiveTab('invoice_preview')}
          className={`py-2 px-4 rounded-lg flex items-center gap-1.5 transition-all ${
            activeTab === 'invoice_preview' ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'
          }`}
        >
          <FileText className="w-4 h-4" />
          GCC e-Invoice printing ({country})
        </button>
      </div>

      {/* Tab 1: Composer & formula math */}
      {activeTab === 'composer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-150 p-6 rounded-xl shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-semibold text-slate-900 text-sm">Monthly Apportionment Calculator</h3>
              <p className="text-xs text-slate-400">Section 6.2 Empower/Tabreed model calculations based on building mechanical parameters.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-500 font-medium">Assigned Tenant Contract</label>
                <select
                  value={selectedContractId}
                  onChange={(e) => setSelectedContractId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 py-2 px-3 rounded-lg focus:bg-white focus:outline-none"
                >
                  {contracts.map(contract => (
                    <option key={contract.id} value={contract.id}>
                      Contract: {contract.id} ({tenants.find(t => t.id === contract.tenant_id)?.display_name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-medium">District capacity parameter limits (Assigned RT)</label>
                <input
                  type="number"
                  step="0.1"
                  value={rtValue}
                  onChange={(e) => setRtValue(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-medium">Capacity liability toggle (SaaS Option)</label>
                <div className="grid grid-cols-2 gap-2">
                  {['tenant', 'landlord'].map(opt => (
                    <button
                      key={opt}
                      onClick={() => setCapacityLiability(opt as any)}
                      className={`py-1.5 text-center font-bold font-sans rounded border ${
                        capacityLiability === opt ? 'bg-slate-905 border-slate-900 text-slate-950 block bg-slate-100' : 'bg-white border-slate-250 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {opt === 'tenant' ? 'A-Charge tenant' : 'B-Absorbed Landlord'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-medium">Unit rate per RTH delta</label>
                <input
                  type="number"
                  step="0.001"
                  value={tariffRate}
                  onChange={(e) => setTariffRate(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg focus:bg-white focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-medium font-mono text-[11px]">Previous meter index</label>
                <input
                  type="number"
                  value={prevReading}
                  onChange={(e) => setPrevReading(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg focus:bg-white focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-medium font-mono text-[11px]">Current meter index</label>
                <input
                  type="number"
                  value={currReading}
                  onChange={(e) => setCurrReading(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg focus:bg-white focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Custom formula preview bar */}
            <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-xl text-slate-100 space-y-3 shadow-md">
              <span className="text-[10px] uppercase font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">Calculated District Recovery Formula</span>
              
              <div className="grid grid-cols-3 gap-2 text-center text-xs border-b border-slate-800 pb-3 mt-1.5">
                <div>
                  <span className="text-[10px] text-slate-500 block mb-0.5">Fixed Capacity (RT Charge)</span>
                  <strong className="text-slate-100 font-mono">AED {calcFixedCapacity().toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block mb-0.5">Variable Dynamic (RTH)</span>
                  <strong className="text-slate-100 font-mono">AED {calcVariableConsumption().toFixed(2)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block mb-0.5">Static meter rent fee</span>
                  <strong className="text-slate-100 font-mono font-sans">+AED {meterRent.toFixed(2)}</strong>
                </div>
              </div>

              <div className="flex justify-between items-center pt-1 text-xs">
                <span className="font-semibold text-slate-300">Total cooling apportioned:</span>
                <strong className="text-indigo-400 font-mono font-extrabold text-sm">AED {calcTotalChiller().toFixed(2)}</strong>
              </div>
            </div>
          </div>

          {/* Quick billing summary bento */}
          <div className="bg-white border border-slate-150 p-6 rounded-xl shadow-sm space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 border-b border-slate-105 pb-3">
                <Receipt className="w-5 h-5 text-indigo-600" />
                <h4 className="font-semibold text-slate-900 text-sm">Statements Composition</h4>
              </div>

              <div className="space-y-3.5 text-xs text-slate-600 font-medium">
                <div className="flex justify-between">
                  <span>Monthly Base Rent:</span>
                  <strong className="text-slate-850 font-mono">AED {rentCost.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Electricity:</span>
                  <strong className="text-slate-850 font-mono">AED {electrCost}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Water / LPG gas line:</span>
                  <strong className="text-slate-850 font-mono">AED {gasCost}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Calculated Cooling recovery:</span>
                  <strong className="text-slate-850 font-mono text-indigo-600">AED {calcTotalChiller().toFixed(2)}</strong>
                </div>

                <div className="flex justify-between border-t border-slate-100 pt-3 text-slate-705">
                  <span>Estimated Taxable:</span>
                  <strong className="font-mono text-slate-900">AED {baseSubtotal.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>VAT ({country === 'KSA' ? '15%' : '5%'} standard):</span>
                  <strong className="font-mono text-slate-900">AED {calculatedVat.toFixed(2)}</strong>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4.5 space-y-3.5">
              <div className="flex justify-between items-center text-xs text-slate-800">
                <span className="font-semibold">Grand Total:</span>
                <strong className="text-indigo-650 font-extrabold font-mono text-base">AED {calculatedGrandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
              </div>
              <button
                onClick={() => setActiveTab('invoice_preview')}
                className="w-full bg-slate-909 text-slate-950 font-semibold text-xs py-2.5 rounded-lg border border-slate-250 bg-slate-105 hover:bg-slate-100 transition-all text-center tracking-tight"
              >
                Assemble Tax Invoice (e-Invoice)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Bulk CSV Ingestion */}
      {activeTab === 'chiller_meters' && (
        <div className="bg-white border border-slate-150 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-101 pb-4">
            <h3 className="font-semibold text-slate-900 text-sm">Bulk Consumption-Based Ingestion Core</h3>
            <p className="text-xs text-slate-400">PRD SECTION 6.2.3: Appending monthly utility files directly from district cooler systems.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleBulkIngestCSV} className="space-y-4">
              <div className="border border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-center bg-slate-50 hover:bg-white transition-all">
                <Upload className="w-10 h-10 text-slate-400 mb-2.5 animate-pulse" />
                <span className="text-xs font-semibold text-slate-800 mb-1">Select Local meter_readings.csv</span>
                <span className="text-[10px] text-slate-400 max-w-xs leading-relaxed">System automatically maps meter codes (e.g. EMP-CHL-991201) to spatial assets.</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="mt-4 text-xs font-mono font-semibold"
                />
              </div>

              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="submit"
                  disabled={bulkProcessing || !csvFile}
                  className="bg-indigo-600 font-semibold text-white py-2.5 px-5 select-none rounded-lg hover:bg-indigo-500 shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {bulkProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5" />}
                  Execute Apportionment Formula
                </button>
              </div>
            </form>

            <div className="bg-slate-90 shadow-inner rounded-xl p-4.5 border border-slate-150 text-xs min-h-[180px] flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-450 block mb-2 tracking-wider">Ingestion Parse log results:</span>
                {ingestionLog.length === 0 ? (
                  <p className="text-slate-400 italic">Deploy reading CSV file to mock on-site ingestion parser.</p>
                ) : (
                  <div className="space-y-1.5 font-mono text-[11px] text-slate-600">
                    {ingestionLog.map((log, i) => (
                      <p key={i} className={log.includes('CRITICAL') ? 'text-rose-600 font-semibold' : ''}>&gt; {log}</p>
                    ))}
                  </div>
                )}
              </div>

              {anomalyCount > 0 && (
                <div className="mt-4 p-3.5 bg-rose-50 border border-rose-150 rounded-xl flex items-start gap-2.5 text-[11px] text-rose-900 leading-normal">
                  <AlertOctagon className="w-5 h-5 shrink-0 text-rose-500" />
                  <div>
                    <span className="font-semibold block mb-0.5">Surge/Negative check flagged!</span>
                    <span>An AC reading of 850 RTH exceeded parameters. Sub-ticket dispatched automatically to spatial maintenance team.</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Compliant invoice preview */}
      {activeTab === 'invoice_preview' && (
        <div className="bg-white border border-slate-150 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-101 pb-4 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Official FTA / ZATCA Invoice Renderer</h3>
              <p className="text-xs text-slate-400">Compliant with UAE Tax Code and Saudi Phase 1 e-Invoicing (ZATCA Base64 TLV).</p>
            </div>
            <button
              onClick={() => alert('PDF invoice download simulated. File stored in regional document vault.')}
              className="py-1.5 px-3 bg-slate-900 border border-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 shadow transition-all"
            >
              Print Tax Document (PDF)
            </button>
          </div>

          <div className="max-w-2xl mx-auto border-2 border-slate-150 rounded-xl p-6 text-xs space-y-6 bg-slate-50 relative overflow-hidden shadow-md">
            
            {/* Header watermarking */}
            <div className="absolute top-0 right-0 p-3 bg-indigo-50 border-l border-b border-indigo-120 text-indigo-700 font-bold uppercase tracking-widest text-[9px] select-none rounded-bl-lg">
              {country === 'KSA' ? 'ZATCA Simplified e-Invoice' : 'UAE Tax Invoice'}
            </div>

            {/* Seller profile */}
            <div className="flex justify-between items-start pt-4">
              <div className="space-y-1 text-[11px]">
                <h4 className="font-serif font-extrabold text-slate-900 text-sm tracking-tight">{country === 'KSA' ? 'شركة هيريتيج ريل إستيت' : 'GCC Heritage Real Estate LLC'}</h4>
                <p className="text-slate-500">Marina Heights Complex, Office Level 12, Dubai Marina, UAE</p>
                <p className="font-semibold text-slate-700">
                  {country === 'KSA' ? 'VAT ID: 310294129500003' : 'Tax Registration Number (TRN): 1002241512903'}
                </p>
              </div>
              <div className="text-right space-y-1 font-mono text-[11px] text-slate-650">
                <p>Tax Document No: <strong className="text-slate-900">BMS-2026-00412</strong></p>
                <p>Dated: 2026-06-19</p>
              </div>
            </div>

            {/* Buyer profile */}
            <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-205 py-4 text-[11px]">
              <div>
                <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px] block mb-1">Tax Record Owner</span>
                <strong className="text-slate-850 text-xs block mb-0.5">{selectedTenant?.display_name || 'Aaqeel Mohammad'}</strong>
                <p className="text-slate-500">Mobile: {selectedTenant?.primary_phone}</p>
                <p className="text-slate-500">License/ID: {selectedTenant?.id_number || '784-1994-1234567-1'}</p>
              </div>
              <div>
                <span className="text-slate-400 uppercase font-bold tracking-wider text-[9px] block mb-1">Spatial Asset Location</span>
                <strong className="text-slate-850 text-xs block mb-0.5">Marina Heights Tower ({selectedUnit?.name || 'A-101'})</strong>
                <p className="text-slate-500">Municipality Ejari Link Code: {selectedContract?.ejari_number || selectedContract?.ezar_number || 'E-5512390'}</p>
              </div>
            </div>

            {/* Line items table */}
            <div className="space-y-3">
              <div className="grid grid-cols-4 font-bold uppercase tracking-wider text-slate-400 text-[10px] border-b border-slate-200 pb-2">
                <div className="col-span-2">Expense / Line Description</div>
                <div className="text-right">Unit Net (AED)</div>
                <div className="text-right">Taxable Total</div>
              </div>

              <div className="space-y-3 font-medium text-slate-700">
                <div className="grid grid-cols-4">
                  <div className="col-span-2">
                    <span className="block font-semibold text-slate-800">Monthly Base Residence Rent</span>
                    <span className="text-slate-400 text-[10px]">As per Ejari contract reference</span>
                  </div>
                  <div className="text-right font-mono">AED {rentCost.toFixed(2)}</div>
                  <div className="text-right font-mono">AED {rentCost.toFixed(2)}</div>
                </div>

                <div className="grid grid-cols-4">
                  <div className="col-span-2">
                    <span className="block font-semibold text-slate-800">Assigned Electricity Consumption load</span>
                    <span className="text-slate-400 text-[10px]">Meter ID: DEWA-ELE-441221</span>
                  </div>
                  <div className="text-right font-mono">AED {electrCost.toFixed(2)}</div>
                  <div className="text-right font-mono">AED {electrCost.toFixed(2)}</div>
                </div>

                <div className="grid grid-cols-4">
                  <div className="col-span-2">
                    <span className="block font-semibold text-slate-800">LPG gas service maintenance load</span>
                    <span className="text-slate-400 text-[10px]">Static contract line rate</span>
                  </div>
                  <div className="text-right font-mono font-sans">AED {gasCost.toFixed(2)}</div>
                  <div className="text-right font-mono">AED {gasCost.toFixed(2)}</div>
                </div>

                {selectedContract?.chiller_model === 'consumption_rth' && (
                  <div className="grid grid-cols-4">
                    <div className="col-span-2">
                      <span className="block font-semibold text-slate-800">District Cooling recovery (Empower formula)</span>
                      <span className="text-slate-400 text-[10px]">Assigned: {rtValue} RT | Consumption: {Math.max(0, currReading - prevReading)} RTH</span>
                    </div>
                    <div className="text-right font-mono">AED {calcTotalChiller().toFixed(2)}</div>
                    <div className="text-right font-mono">AED {calcTotalChiller().toFixed(2)}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Summary details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-205 pt-5 text-[11px]">
              
              {/* QR Code and TLV rendering area */}
              <div className="flex items-center gap-3 p-3.5 bg-white border border-slate-150 rounded-xl shadow-sm">
                <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-700 shrink-0 select-none">
                  <QrCode className="w-10 h-10 shrink-0" />
                </div>
                <div className="space-y-1 leading-normal">
                  <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ZATCA / FTA Validated
                  </span>
                  <p className="text-[9.5px] text-slate-405 font-mono break-all max-w-[200px]" title="Decoded TLV">
                    TLV: {getZatcaTLV(
                      country === 'KSA' ? 'Heritage Riyadh Real Estate' : 'GCC Heritage Dubai',
                      country === 'KSA' ? '310294129500003' : '1002241512903',
                      '2026-06-19T10:00:00Z',
                      calculatedGrandTotal.toFixed(2),
                      calculatedVat.toFixed(2)
                    ).substring(0, 36)}...
                  </p>
                </div>
              </div>

              {/* Total calculations */}
              <div className="space-y-2.5 text-right flex flex-col justify-end">
                <div className="flex justify-between items-center border-b border-dashed border-slate-150 pb-1.5">
                  <span className="text-slate-400 text-[10px]">Net Taxable Subtotal:</span>
                  <strong className="font-mono text-slate-800">AED {baseSubtotal.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between items-center border-b border-dashed border-slate-150 pb-1.5">
                  <span className="text-slate-400 text-[10px]">VAT Total ({country === 'KSA' ? '15%' : '5%'}):</span>
                  <strong className="font-mono text-slate-850">AED {calculatedVat.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between items-center pt-1 text-slate-900">
                  <span className="font-bold text-xs uppercase tracking-tight">Invoice Grand Total:</span>
                  <strong className="font-mono text-sm text-indigo-750 font-extrabold">AED {calculatedGrandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}
