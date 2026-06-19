import React, { useState } from 'react';
import { WorkOrder, AssetRegistryItem, Employee } from '../types';
import { 
  Wrench, ShieldAlert, Sparkles, AlertOctagon, CheckCircle2, UserPlus, 
  MapPin, HelpCircle, Layers, Calendar, ClipboardCheck, ArrowUpRight, Play, CheckCircle
} from 'lucide-react';

interface CAFMProps {
  tickets: WorkOrder[];
  assets: AssetRegistryItem[];
  employees: Employee[];
  onUpdateTicketStatus: (ticketId: string, newStatus: any, technicianId?: string) => void;
  onGeneratePPMTicket: (assetId: string) => void;
}

export default function CAFMBoard({
  tickets,
  assets,
  employees,
  onUpdateTicketStatus,
  onGeneratePPMTicket
}: CAFMProps) {
  const [viewType, setViewType] = useState<'board' | 'ppm'>('board');
  const [selectedTechs, setSelectedTechs] = useState<Record<string, string>>({});

  const COLUMNS = [
    { id: 'open', title: 'Open Tickets', border: 'border-slate-205' },
    { id: 'pending_tenant_approval', title: 'Pending Approval', border: 'border-amber-205 bg-amber-50/10' },
    { id: 'tenant_approved', title: 'Dispatched', border: 'border-indigo-150' },
    { id: 'in_progress', title: 'On-Site Fixes', border: 'border-indigo-200' },
    { id: 'completed', title: 'Review completed', border: 'border-emerald-150' },
    { id: 'closed', title: 'Archived Ledger', border: 'border-slate-200' }
  ];

  // Technician Suggestion Algorithms
  const proposeOptimalTechnician = (category: string) => {
    // Matches category skill tags
    const matchesCategory = employees.filter(e => 
      e.status === 'active' && 
      !e.biometric_gate_blocked &&
      e.skill_tags.some(skill => skill.toLowerCase() === category.toLowerCase() || (skill === 'Fire' && category === 'fire'))
    );
    
    // Pick the one with lowest open ticket count (for load balancing)
    return matchesCategory[0] || employees.find(e => e.staff_category === 'maintenance');
  };

  const handleDispatch = (ticketId: string, techId: string) => {
    onUpdateTicketStatus(ticketId, 'in_progress', techId);
  };

  return (
    <div className="space-y-6" id="cafm-board-system font-sans">
      
      {/* Upper Mode selectors */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-150 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewType('board')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold border tracking-tight transition-all ${
              viewType === 'board' ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-605'
            }`}
          >
            Spatial Kanban Board
          </button>
          <button
            onClick={() => setViewType('ppm')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold border tracking-tight transition-all ${
              viewType === 'ppm' ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-650'
            }`}
          >
            Civil defense PPM Milestones
          </button>
        </div>

        <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">
          Unified dispatch pool active: {employees.filter(e => e.staff_category === 'maintenance').length} Engineers
        </span>
      </div>

      {/* View 1: Kanban Board */}
      {viewType === 'board' && (
        <div className="overflow-x-auto pb-4 custom-scrollbar">
          <div className="flex gap-4 min-w-[1200px]">
            {COLUMNS.map(col => {
              const colTickets = tickets.filter(t => t.status === col.id);
              
              return (
                <div key={col.id} className="flex-1 min-w-[220px] bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col h-[520px]">
                  
                  {/* Column Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
                    <span className="font-bold text-slate-800 text-xs tracking-tight">{col.title}</span>
                    <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-mono font-bold">
                      {colTickets.length}
                    </span>
                  </div>

                  {/* Body list of tickets card */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1.5 custom-scrollbar">
                    {colTickets.length === 0 ? (
                      <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-200 rounded-lg p-4 text-center text-slate-400 italic text-[11px]">
                        Empty queue
                      </div>
                    ) : (
                      colTickets.map(ticket => {
                        const proposedTech = proposeOptimalTechnician(ticket.category);
                        const assignedTech = employees.find(e => e.id === ticket.assigned_technician_id);
                        const overThreshold = ticket.estimated_cost > ticket.cost_threshold_at_creation;

                        return (
                          <div key={ticket.id} className="bg-white border border-slate-150 p-3.5 rounded-lg space-y-3.5 shadow-sm hover:shadow transition-all text-xs">
                            
                            {/* Card badge indicators */}
                            <div className="flex items-center justify-between">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold text-white ${
                                ticket.priority === 'p0' ? 'bg-rose-600' :
                                ticket.priority === 'p1' ? 'bg-amber-55' : 'bg-slate-400'
                              }`}>
                                {ticket.priority === 'p0' ? 'P0 CRITICAL EMERGENCY' : ticket.priority.toUpperCase()}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">#{ticket.id}</span>
                            </div>

                            {/* Ticket Description */}
                            <p className="text-slate-700 font-bold leading-normal">{ticket.description}</p>

                            {/* Cost threshold checks if reactive */}
                            {ticket.track === 'reactive' && (
                              <div className="p-2 border border-slate-100 rounded bg-slate-50 text-[10px] space-y-1">
                                <div className="flex justify-between font-mono text-slate-500">
                                  <span>Repairs Estimate:</span>
                                  <strong className="text-slate-800">AED {ticket.estimated_cost}</strong>
                                </div>
                                <div className="flex justify-between font-mono text-slate-500">
                                  <span>Contract pre-app threshold:</span>
                                  <strong className="text-slate-850">AED {ticket.cost_threshold_at_creation}</strong>
                                </div>
                                
                                {overThreshold && ticket.status === 'pending_tenant_approval' && (
                                  <button
                                    onClick={() => onUpdateTicketStatus(ticket.id, 'tenant_approved')}
                                    className="w-full mt-1 bg-amber-500 hover:bg-amber-400 text-white font-bold py-1 px-1.5 rounded text-[10px] flex items-center justify-center gap-0.5 uppercase tracking-tight shadow-sm transition-all"
                                  >
                                    <ClipboardCheck className="w-3 h-3" /> Tenant Pre-Approval Signoff
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Technicians routing */}
                            <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
                              {assignedTech ? (
                                <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium font-sans">
                                  <span>Crew: <strong className="text-slate-800">{assignedTech.full_name}</strong></span>
                                  {ticket.status === 'in_progress' && (
                                    <button
                                      onClick={() => onUpdateTicketStatus(ticket.id, 'completed', assignedTech.id)}
                                      className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-150 rounded text-[9.5px] font-bold"
                                    >
                                      Finish Job
                                    </button>
                                  )}
                                </div>
                              ) : (
                                proposedTech && (
                                  <div className="space-y-1.5 p-1 bg-indigo-50/40 border border-indigo-100 rounded">
                                    <div className="text-[9.5px] text-indigo-905 font-semibold flex items-center gap-1">
                                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                                      Dispatcher Suggestion: {proposedTech.full_name}
                                    </div>
                                    <button
                                      onClick={() => handleDispatch(ticket.id, proposedTech.id)}
                                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-1 rounded text-[10px] font-bold shadow-sm transition-all text-center block"
                                    >
                                      Dispatch Suggestion
                                    </button>
                                  </div>
                                )
                              )}
                            </div>

                          </div>
                        );
                      })
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View 2: PPM Scheduling Matrix */}
      {viewType === 'ppm' && (
        <div className="bg-white border border-slate-150 rounded-xl p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-semibold text-slate-900 text-sm">SaaS Planned Preventive Maintenance (PPM) Scheduler</h3>
            <p className="text-xs text-slate-400">PRD SECTION 7.3: Auto-generated preventive milestone workorders tied to regional civil defense safety regulations.</p>
          </div>

          <div className="overflow-x-auto text-xs text-slate-600 font-medium">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-150 uppercase text-[9px] font-bold text-slate-400">
                  <th className="pb-2">Asset description</th>
                  <th className="pb-2">Local Category</th>
                  <th className="pb-2">Schedule Loop</th>
                  <th className="pb-2">Compliance Vendor</th>
                  <th className="pb-2">Civil Expiration</th>
                  <th className="pb-2 text-right">Auto Milestone Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assets.map(asset => (
                  <tr key={asset.id} className="hover:bg-slate-50/50">
                    <td className="py-3 font-semibold text-slate-850">
                      {asset.name} <br />
                      <span className="text-[10px] font-mono text-slate-400">Model: {asset.model_number} | Ser: {asset.serial_number}</span>
                    </td>
                    <td className="py-3 uppercase text-[10px] font-mono text-indigo-700">{asset.category}</td>
                    <td className="py-3 capitalize">{asset.frequency} check</td>
                    <td className="py-3">{asset.service_provider}</td>
                    <td className="py-3 font-mono font-bold text-rose-600">{asset.warranty_expiry_date}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          onGeneratePPMTicket(asset.id);
                          alert(`Milestone triggered! Background daemon created a high priority PPM reactive ticket to ensure compliance.`);
                        }}
                        className="py-1 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-bold flex items-center gap-1 ml-auto shadow-sm"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" /> Trigger PPM Check
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
