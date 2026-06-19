import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, Home, CheckCircle2, AlertOctagon, Sparkles, FileText, 
  Download, Clock, CheckSquare, Calendar, ChevronRight, Mail, BellRing
} from 'lucide-react';
import { AppState } from '../types';

interface BIDashboardProps {
  state: AppState;
}

export default function BIDashboard({ state }: BIDashboardProps) {
  const [selectedRepType, setSelectedRepType] = useState('pdf');
  const [selectedReport, setSelectedReport] = useState('Occupied Apartments Report');
  const [reportSuccess, setReportSuccess] = useState(false);
  const [autoScheduler, setAutoScheduler] = useState({
    cadence: 'Weekly',
    to: 'executive-board@heritage.ae'
  });

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#dc2626', '#6366f1'];

  // Aggregated Visual Data 1: Occupancy Distribution
  const totalUnits = state.assets.filter(a => a.node_type === 'unit').length;
  const occupiedUnits = state.assets.filter(a => a.node_type === 'unit' && a.unit_status === 'occupied').length;
  const vacantUnits = state.assets.filter(a => a.node_type === 'unit' && a.unit_status === 'vacant').length;
  const maintenanceUnits = state.assets.filter(a => a.node_type === 'unit' && a.unit_status === 'maintenance').length;
  const noticeUnits = state.assets.filter(a => a.node_type === 'unit' && a.unit_status === 'notice_period').length;

  const occupancyData = [
    { name: 'Occupied', value: occupiedUnits },
    { name: 'Vacant', value: vacantUnits },
    { name: 'Maintenance', value: maintenanceUnits },
    { name: 'Notice Block', value: noticeUnits }
  ];

  // Aggregated Visual Data 2: Expected vs Received Billing (simulation based on contract base limits)
  const billingStatsData = [
    { name: 'Jan', Invoiced: 85000, Recovered: 82000, Variance: 3000 },
    { name: 'Feb', Invoiced: 94000, Recovered: 90000, Variance: 4000 },
    { name: 'Mar', Invoiced: 110000, Recovered: 104000, Variance: 6000 },
    { name: 'Apr', Invoiced: 115000, Recovered: 108000, Variance: 7000 },
    { name: 'May', Invoiced: 125000, Recovered: 89000, Variance: 36000 }, // Big unpaid/bounced cheque
    { name: 'Jun', Invoiced: 130000, Recovered: 125000, Variance: 5000 }
  ];

  // Aggregated Visual Data 3: Utility recovery vs Master consumption leakage
  const utilityData = [
    { name: 'A-101 (Empower Sub-meter)', MasterLoad: 250, TenantRecovered: 205 },
    { name: 'A-201 (Empower Sub-meter)', MasterLoad: 120, TenantRecovered: 120 },
    { name: 'B-101 (DEWA Commercial)', MasterLoad: 500, TenantRecovered: 420 },
    { name: 'unallocated leak (Main)', MasterLoad: 300, TenantRecovered: 0 }
  ];

  // Immigration stats
  const docActive = state.complianceDocs.filter(d => d.state === 'active').length;
  const docTriggered = state.complianceDocs.filter(d => d.state === 'renewal_triggered').length;
  const docProcessing = state.complianceDocs.filter(d => d.state === 'under_processing').length;
  const docBreach = state.complianceDocs.filter(d => d.state === 'critical_breach').length;

  const handleDownloadDraft = () => {
    setReportSuccess(true);
    setTimeout(() => setReportSuccess(false), 2500);
  };

  return (
    <div className="space-y-6" id="saas-bi-dashboard-container">
      {/* Visual KPI Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-150 p-4.5 rounded-xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Occupancy Rate</span>
            <Home className="w-4.5 h-4.5 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {((occupiedUnits / (totalUnits || 1)) * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-medium px-1 rounded">+{occupiedUnits}/{totalUnits} units</span>
          </div>
          <p className="text-[11px] text-slate-400">0 units lost to unapproved notice periods.</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-150 p-4.5 rounded-xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Asset Flow Income</span>
            <TrendingUp className="w-4.5 h-4.5 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              AED {(state.contracts.reduce((acc, c) => acc + c.monthly_rent, 0) * 12).toLocaleString()}
            </span>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-medium px-1 rounded">Gross/Year</span>
          </div>
          <p className="text-[11px] text-slate-400">Excluding localized municipality penalties.</p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-150 p-4.5 rounded-xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">PDC Vault Security</span>
            <Calendar className="w-4.5 h-4.5 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {state.pdcs.filter(p => p.status === 'collected_in_vault').length}
            </span>
            <span className="text-[10px] bg-amber-55/30 text-amber-900 font-semibold px-2 rounded">In Vault</span>
          </div>
          <p className="text-[11px] text-slate-400">
            {state.pdcs.filter(p => p.status === 'bounced').length} Cheque bounce alerts resolving.
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-150 p-4.5 rounded-xl shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Immigration Risks</span>
            <AlertOctagon className="w-4.5 h-4.5 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="text-2xl font-bold text-rose-600 tracking-tight">
              {docBreach}
            </span>
            <span className="text-[10px] bg-rose-50 text-rose-800 font-semibold px-1 rounded border border-rose-100">Critical Locks</span>
          </div>
          <p className="text-[11px] text-slate-400">Gate block triggered for Ahmad bin Ghafoor.</p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Widget 1: Revenue Realization Stream */}
        <div className="lg:col-span-2 bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Monthly Revenue Realization & Variance</h3>
              <p className="text-[11px] text-slate-400">Real-time mapping of billed statements vs direct cleared PDCs pipeline.</p>
            </div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 rounded-sm px-1.5 py-0.5">AED Base</span>
          </div>
          
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={billingStatsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInvoiced" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRecovered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, borderColor: '#e2e8f0' }} />
                <Area type="monotone" dataKey="Invoiced" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorInvoiced)" />
                <Area type="monotone" dataKey="Recovered" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRecovered)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center gap-6 text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span> Total Monthly Invoiced</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Collected / Cleared Ledger</span>
          </div>
        </div>

        {/* Widget 2: Spatial Distribution */}
        <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">Portfolio Space Allocations</h3>
            <p className="text-[11px] text-slate-400">Spatial distribution of real-time units status.</p>
          </div>

          <div className="h-[180px] flex justify-center items-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-xl font-extrabold text-slate-800">{occupiedUnits}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Occupants</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600">
            {occupancyData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5 p-1.5 bg-slate-50 border border-slate-100 rounded-md">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i] }}></span>
                <span className="truncate">{d.name}: <strong>{d.value}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Widget 3: Utility Leakage variance */}
        <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">Energy/District Cooling Recovery Variance</h3>
            <p className="text-[11px] text-slate-400">Sum of sub-meter tenant logs compared to master meters (RTH cooling leakage check).</p>
          </div>

          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8 }} />
                <Bar dataKey="MasterLoad" fill="#64748b" radius={[4, 4, 0, 0]} name="Master Expense" />
                <Bar dataKey="TenantRecovered" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Tenant Recovery" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-[11px] text-rose-900 leading-normal flex items-start gap-1.5">
            <AlertOctagon className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <span>
              <strong>Leakage detected!</strong> 300 RTH unallocated main volume in Building Block A cannot be mapped to any sub-meter. Schedule physical pipe insulation inspection.
            </span>
          </div>
        </div>

        {/* Widget 4: Compliance Matrix */}
        <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 text-sm">Staff Visa & Iqama Expiry Matrix</h3>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-[11px] text-slate-400">Traffic control blocks mapped to security/cleaners biometric gate logs.</p>

          <div className="space-y-2.5 pt-1">
            <div className="flex justify-between items-center text-xs p-2.5 rounded-lg border border-slate-150">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Valid & Active (&gt;90 days)
              </span>
              <span className="font-mono font-bold text-slate-900">{docActive} documents</span>
            </div>
            <div className="flex justify-between items-center text-xs p-2.5 rounded-lg border border-slate-150">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Renewal Triggered (T-90 to T-60)
              </span>
              <span className="font-mono font-bold text-slate-900">{docTriggered} staff</span>
            </div>
            <div className="flex justify-between items-center text-xs p-2.5 rounded-lg border border-slate-150">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Under Processing (T-60 to T-30)
              </span>
              <span className="font-mono font-bold text-slate-900">{docProcessing} receipted</span>
            </div>
            <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-rose-50 border border-rose-150 text-rose-900">
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse"></span> Critical Breach (&lt;30 days)
              </span>
              <span className="font-mono font-extrabold">{docBreach} employees</span>
            </div>
          </div>
        </div>

        {/* Widget 5: Financial Realization Pre-built Reports */}
        <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
            <FileText className="w-4.5 h-4.5 text-indigo-600" />
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Escrow pre-built reports</h3>
              <p className="text-[10px] text-slate-400">Download auditable lists in one-click.</p>
            </div>
          </div>
          
          <div className="space-y-3.5">
            <div className="space-y-1 text-xs">
              <label className="text-slate-500 font-medium">Select report target</label>
              <select 
                value={selectedReport} 
                onChange={(e) => setSelectedReport(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 py-2 px-3 rounded-lg focus:bg-white focus:outline-none"
              >
                <option>Occupied Apartments Report</option>
                <option>Vacant Apartments Report</option>
                <option>Monthly Income Report</option>
                <option>Outstanding Rent Report</option>
                <option>Employee Salary Report</option>
                <option>PDC Portfolio Report</option>
                <option>Chiller Recovery Analysis</option>
              </select>
            </div>

            <div className="space-y-1 text-xs">
              <label className="text-slate-500 font-medium">Format format</label>
              <div className="grid grid-cols-3 gap-1.5">
                {['xlsx', 'csv', 'pdf'].map(type => (
                  <button
                    key={type}
                    onClick={() => setSelectedRepType(type)}
                    className={`py-1.5 uppercase font-mono font-bold border rounded-md transition-all text-[11px] ${
                      selectedRepType === type ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleDownloadDraft}
              className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg text-xs tracking-tight transition-all"
            >
              <Download className="w-4 h-4" /> Export: {selectedReport.replace(' Report', '')}
            </button>

            {reportSuccess && (
              <p className="text-emerald-600 text-[11px] text-center font-semibold">
                ✓ Successful download triggered into S3 compliance log!
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Report delivery Scheduler */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-lg" id="scheduler-bms-bi">
        <div className="flex gap-3 items-center">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Mail className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-200 text-sm">Automated Escrow Report Scheduler</h4>
            <p className="text-xs text-slate-400">Schedule automatic dispatches of the Outstanding Rent report directly into regional board emails.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <select 
            value={autoScheduler.cadence}
            onChange={(e) => setAutoScheduler({ ...autoScheduler, cadence: e.target.value })}
            className="bg-slate-800 border border-slate-700 py-1.5 px-3 rounded-lg text-xs focus:outline-none"
          >
            <option>Daily 08:00 AM</option>
            <option>Weekly (Sundays 08:00 AM)</option>
            <option>Monthly (1st at 08:00 AM)</option>
          </select>
          <input
            type="email"
            value={autoScheduler.to}
            onChange={(e) => setAutoScheduler({ ...autoScheduler, to: e.target.value })}
            className="py-1.5 px-3 bg-slate-800 border border-slate-700 text-xs rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 min-w-[200px]"
          />
          <button 
            type="button" 
            onClick={() => alert(`Schedules updated: Sending report summaries ${autoScheduler.cadence} to ${autoScheduler.to}`)}
            className="bg-indigo-600 text-white rounded-lg px-4 py-1.5 text-xs font-semibold hover:bg-indigo-500 shadow-md transition-all flex items-center gap-1"
          >
            <BellRing className="w-3.5 h-3.5" /> Save Dispatch
          </button>
        </div>
      </div>
    </div>
  );
}
