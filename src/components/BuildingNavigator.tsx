import React, { useState } from 'react';
import { AssetNode, AssetNodeType } from '../types';
import { 
  Building2, MapPin, Layers, Briefcase, Plus, Home, ChevronRight, ChevronDown, CheckCircle2,
  AlertOctagon, Wrench, RefreshCw, FileSpreadsheet, Search, Sparkles
} from 'lucide-react';

interface BuildingNavigatorProps {
  assets: AssetNode[];
  onSelectUnit: (unitId: string) => void;
  onOpenQuickTicket: (unitId: string) => void;
  onOpenQuickLease: (unitId: string) => void;
}

export default function BuildingNavigator({
  assets,
  onSelectUnit,
  onOpenQuickTicket,
  onOpenQuickLease
}: BuildingNavigatorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'ws-01': true,
    'co-uae': true,
    'co-ksa': true,
    'ci-dxb': true,
    'ci-ruh': true,
    'com-marina': true,
    'com-rfront': true,
    'bld-marina-heights': true,
    'bld-oasis': true,
    'blk-a': true,
    'blk-b': false
  });

  const toggleExpand = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  const getChildren = (parentId: string | null) => {
    return assets.filter(a => a.parent_id === parentId);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'occupied':
        return <span className="bg-emerald-50 text-emerald-700 text-[10px] px-1.5 py-0.5 rounded font-medium border border-emerald-100 flex items-center gap-0.5"><CheckCircle2 className="w-2.5 h-2.5" /> Occupied</span>;
      case 'vacant':
        return <span className="bg-slate-50 text-slate-600 text-[10px] px-1.5 py-0.5 rounded font-medium border border-slate-200">Vacant</span>;
      case 'maintenance':
        return <span className="bg-amber-50 text-amber-700 text-[10px] px-1.5 py-0.5 rounded font-medium border border-amber-100 flex items-center gap-0.5"><Wrench className="w-2.5 h-2.5" /> Repairing</span>;
      case 'notice_period':
        return <span className="bg-indigo-50 text-indigo-700 text-[10px] px-1.5 py-0.5 rounded font-medium border border-indigo-100">Notice</span>;
      default:
        return null;
    }
  };

  const getNodeIcon = (type: AssetNodeType) => {
    switch (type) {
      case 'workspace':
        return <Briefcase className="w-4 h-4 text-slate-800" />;
      case 'country':
        return <span className="text-xs font-bold font-mono text-indigo-600 border border-indigo-200 px-1 py-0.2 px-1 rounded bg-indigo-50 leading-none">C</span>;
      case 'city':
        return <MapPin className="w-3.5 h-3.5 text-slate-500" />;
      case 'community':
        return <MapPin className="w-3.5 h-3.5 text-slate-400" />;
      case 'building':
        return <Building2 className="w-3.5 h-3.5 text-indigo-500" />;
      case 'block':
        return <Layers className="w-3.5 h-3.5 text-teal-600" />;
      case 'floor':
        return <Layers className="w-3.5 h-3.5 text-amber-600" />;
      case 'unit':
        return <Home className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  // Basic search matching unit name or code
  const filteredAssets = assets.filter(item => 
    searchTerm === '' || 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderTree = (parentId: string | null, depth = 0) => {
    const nodes = getChildren(parentId);
    
    return nodes.map(node => {
      // If there is search criteria, check if this node or any child matches
      if (searchTerm && !assets.some(a => 
        (a.id === node.id || a.parent_id === node.id || a.parent_id === node.parent_id) && 
        (a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.code.toLowerCase().includes(searchTerm.toLowerCase()))
      )) {
        return null;
      }

      const hasChildren = assets.some(a => a.parent_id === node.id);
      const isExpanded = !!expandedNodes[node.id];

      return (
        <div key={node.id} className="select-none text-xs">
          <div 
            onClick={() => node.node_type === 'unit' && onSelectUnit(node.id)}
            style={{ paddingLeft: `${depth * 10}px` }}
            className={`group flex items-center justify-between py-1.5 px-2.5 rounded-lg hover:bg-slate-50 cursor-pointer text-slate-700 transition-all ${
              node.node_type === 'unit' ? 'border-l-2 border-transparent hover:border-indigo-600' : ''
            }`}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              {hasChildren ? (
                <button 
                  onClick={(e) => toggleExpand(node.id, e)}
                  className="p-0.5 hover:bg-slate-200 rounded text-slate-400"
                >
                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              ) : (
                <span className="w-4.5"></span>
              )}
              <span className="shrink-0">{getNodeIcon(node.node_type)}</span>
              <span className={`truncate ${node.node_type === 'workspace' ? 'font-semibold text-slate-950' : node.node_type === 'building' ? 'font-medium text-slate-900 border-b border-indigo-100 border-dashed' : ''}`}>
                {node.name}
              </span>
              {node.code && <span className="text-[10px] font-mono text-slate-400">[{node.code}]</span>}
            </div>

            <div className="flex items-center gap-1.5 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all ml-2 shrink-0">
              {node.node_type === 'unit' && (
                <>
                  {getStatusBadge(node.unit_status)}
                  {node.unit_status === 'vacant' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onOpenQuickLease(node.id); }}
                      className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-medium border border-indigo-200 rounded hover:bg-indigo-100 transition-all flex items-center gap-0.5"
                    >
                      <Plus className="w-2.5 h-2.5" /> Lease
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); onOpenQuickTicket(node.id); }}
                    className="p-1 hover:bg-slate-100 text-slate-400 hover:text-red-500 rounded"
                    title="Raise Issue"
                  >
                    <Plus className="w-2.5 h-2.5" />
                  </button>
                </>
              )}
              {node.node_type === 'building' && (
                <span className="text-[10px] bg-indigo-50 border border-indigo-150 text-indigo-700 rounded-sm px-1 py-0.2 select-none">
                  {node.chiller_typology === 'district_cooling' ? 'District' : 'Building'} AC
                </span>
              )}
            </div>
          </div>

          {/* Children block */}
          {hasChildren && isExpanded && (
            <div className="mt-0.5 space-y-0.5 border-l border-slate-150 ml-3.5">
              {renderTree(node.id, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="bg-white border border-slate-150 shadow-sm rounded-xl p-4 flex flex-col h-full h-[650px]" id="building-hierarchy-sidebar">
      {/* Search Bar */}
      <div className="relative mb-3.5">
        <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 cursor-pointer">
          <Search className="w-3.5 h-3.5 text-slate-400" />
        </span>
        <input
          type="text"
          placeholder="Filter spaces, units, blocks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-xs pl-8.5 pr-2.5 py-2 border border-slate-200 bg-slate-50 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-400"
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')} 
            className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-slate-600 text-xs"
          >
            Clear
          </button>
        )}
      </div>

      {/* Asset Hierarchy Header */}
      <div className="flex items-center justify-between border-b border-slate-105 pb-2 mb-3.5">
        <h3 className="font-semibold text-slate-900 text-xs tracking-tight uppercase flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-indigo-600" />
          SaaS Spatial Hierarchy
        </h3>
        <span className="text-[10px] text-slate-400 font-mono">7-Tiers active</span>
      </div>

      {/* Main Tree List */}
      <div className="flex-1 overflow-y-auto pr-0.5 space-y-0.5 custom-scrollbar">
        {renderTree(null)}
      </div>

      {/* Context Bottom Help Card */}
      <div className="bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100 rounded-lg p-3 mt-4 text-xs space-y-1.5 shrink-0">
        <p className="font-medium text-indigo-900 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          Did you know?
        </p>
        <p className="text-slate-600 leading-normal">
          Clicking on any unit row pulls its <strong className="text-slate-700">360° Profile</strong>, displaying active tenancy documents, monthly cash flow ledger, and open reactive repair work orders.
        </p>
      </div>
    </div>
  );
}
