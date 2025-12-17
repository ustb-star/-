
import React, { useState, useMemo } from 'react';
import { Save, X, RotateCcw, Edit3, Layers, ChevronDown, ChevronRight, GripHorizontal, Plus, Trash2, Search, Eye, CheckSquare, Square, CheckCircle2 } from 'lucide-react';
import { Client, ValuePriorityProfile, FieldPriorityRule, ValueSource, FieldGroupType, PriorityItem, FIELD_GROUPS, GroupConfig } from '../types';

interface ValuePriorityViewProps {
  clients: Client[];
}

const DEFAULT_SOURCES: ValueSource[] = ['SYSTEM', 'HISTORY', 'BC', 'BOOKING', 'EMAIL'];

const SOURCE_CONFIG: Record<string, { label: string, color: string, border: string }> = {
  'BOOKING': { label: '托书', color: 'bg-blue-100 text-blue-800', border: 'border-blue-200' },
  'EMAIL': { label: '邮件', color: 'bg-green-100 text-green-800', border: 'border-green-200' },
  'HISTORY': { label: '历史单', color: 'bg-purple-100 text-purple-800', border: 'border-purple-200' },
  'SYSTEM': { label: '系统赋值', color: 'bg-gray-100 text-gray-800', border: 'border-gray-200' },
  'BC': { label: 'BC件', color: 'bg-orange-100 text-orange-800', border: 'border-orange-200' }
};

const DEFAULT_CUSTOM_STYLE = { label: '自定义', color: 'bg-indigo-100 text-indigo-800', border: 'border-indigo-200' };

const getSourceStyle = (source: string) => {
    return SOURCE_CONFIG[source] || { ...DEFAULT_CUSTOM_STYLE, label: source };
};

// Extra fields pool for dropdown
const MOCK_EXTRA_FIELDS: Record<string, string[]> = {
  'PARTIES': ['Notify Party 2', 'Real Consignee', 'Beneficiary', 'Forwarder'],
  'PORTS': ['Via Port', 'Unloading Port', 'Place of Delivery', 'Place of Receipt'],
  'VESSEL': ['IMO Number', 'Call Sign', 'Flag', 'Owner'],
  'DOCS': ['Original BL Count', 'Copy BL Count', 'Issue Place'],
  'CARGO': ['Container No', 'Seal No', 'Package Unit', 'Gross Weight'],
  'INTERNAL': ['Salesman', 'Operator', 'Profit Center']
};

// Mock Initial Profiles
const MOCK_PROFILES: ValuePriorityProfile[] = [
    {
        id: 'VP-C1001',
        clientId: 'C1001',
        clientName: 'Acme Corp',
        creator: 'Admin',
        createTime: '2023-11-01 10:00:00',
        updater: 'Admin',
        updateTime: '2023-11-10 15:30:00',
        rules: FIELD_GROUPS.flatMap(g => 
            g.fields.map((f, i) => ({
                fieldId: `${g.key}_${i}`,
                fieldName: f,
                group: g.key,
                priorities: DEFAULT_SOURCES.map(s => ({ source: s, skipIfEmpty: true })),
            }))
        )
    }
];

// --- Sub-component to handle Group Rendering ---
interface PriorityGroupProps {
    group: GroupConfig;
    groupRules: FieldPriorityRule[];
    isCollapsed: boolean;
    onToggleCollapse: (key: string) => void;
    isReadOnly: boolean;
    isAdding: boolean;
    newFieldName: string;
    onNewFieldNameChange: (val: string) => void;
    onStartAddField: (key: string) => void;
    onCancelAddField: () => void;
    onConfirmAddField: () => void;
    onResetField: (fieldId: string) => void;
    onDeleteField: (fieldId: string) => void;
    onBulkSkip: (scope: 'GROUP' | 'FIELD', targetId: string) => void;
    renderPriorities: (fieldId: string, groupKey: string, priorities: PriorityItem[]) => React.ReactNode;
}

const PriorityGroup: React.FC<PriorityGroupProps> = ({
    group,
    groupRules,
    isCollapsed,
    onToggleCollapse,
    isReadOnly,
    isAdding,
    newFieldName,
    onNewFieldNameChange,
    onStartAddField,
    onCancelAddField,
    onConfirmAddField,
    onResetField,
    onDeleteField,
    onBulkSkip,
    renderPriorities
}) => {
    // Calculate available fields for the dropdown
    const existingFieldNames = groupRules.map(r => r.fieldName);
    const defaultFields = FIELD_GROUPS.find(g => g.key === group.key)?.fields || [];
    const extraFields = MOCK_EXTRA_FIELDS[group.key] || [];
    const allPossibleFields = Array.from(new Set([...defaultFields, ...extraFields]));
    const availableFields = allPossibleFields.filter(f => !existingFieldNames.includes(f));

    return (
        <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
            {/* Group Header */}
            <div 
                className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex items-center justify-between"
            >
                <div className="flex items-center gap-4">
                    <div 
                        className="flex items-center gap-2 cursor-pointer select-none"
                        onClick={() => onToggleCollapse(group.key)}
                    >
                        {isCollapsed ? <ChevronRight size={18} className="text-gray-500"/> : <ChevronDown size={18} className="text-gray-500"/>}
                        <span className="font-bold text-gray-800 text-sm">{group.label}</span>
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 text-xs font-medium">{groupRules.length}</span>
                    </div>

                    {!isReadOnly && !isCollapsed && (
                         <button 
                            type="button"
                            onClick={() => onBulkSkip('GROUP', group.key)}
                            className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary transition-colors border border-gray-300 rounded px-2 py-0.5 bg-white"
                            title="切换该分组下所有字段的“为空跳过”状态"
                        >
                            <CheckSquare size={12} /> 分组全选跳过
                        </button>
                    )}
                </div>
                
                {!isCollapsed && !isReadOnly && (
                    <button 
                        type="button"
                        onClick={() => onStartAddField(group.key)}
                        className="text-xs flex items-center gap-1 text-primary hover:text-blue-700 font-medium px-2 py-1 hover:bg-blue-50 rounded"
                    >
                        <Plus size={14}/> 添加字段
                    </button>
                )}
            </div>

            {/* Group Content */}
            {!isCollapsed && (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-white">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">字段名称</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    取值优先级 (从左至右优先级递减) & 空值跳过配置
                                </th>
                                {!isReadOnly && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-36">操作</th>}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {groupRules.map((rule) => (
                                <tr key={rule.fieldId} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 border-r border-gray-50">
                                        {rule.fieldName}
                                    </td>
                                    <td className="px-6 py-4">
                                        {renderPriorities(rule.fieldId, group.key, rule.priorities)}
                                    </td>
                                    {!isReadOnly && (
                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                            <button 
                                                type="button"
                                                onClick={() => onBulkSkip('FIELD', rule.fieldId)}
                                                className="text-gray-400 hover:text-blue-600 transition-colors p-1 hover:bg-blue-50 rounded inline-block mr-2"
                                                title="全选/取消该字段所有“为空跳过”"
                                            >
                                                <CheckCircle2 size={16} />
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={() => onResetField(rule.fieldId)}
                                                className="text-gray-400 hover:text-primary transition-colors p-1 hover:bg-gray-100 rounded inline-block mr-2"
                                                title="重置为默认优先级"
                                            >
                                                <RotateCcw size={16} />
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); onDeleteField(rule.fieldId); }}
                                                className="text-gray-400 hover:text-red-600 transition-colors p-1 hover:bg-red-50 rounded inline-block"
                                                title="删除字段"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {isAdding && !isReadOnly && (
                                <tr className="bg-blue-50">
                                    <td className="px-6 py-4 border-r border-blue-100">
                                        <select
                                            autoFocus
                                            className="block w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary p-1.5"
                                            value={newFieldName}
                                            onChange={(e) => onNewFieldNameChange(e.target.value)}
                                        >
                                            <option value="" disabled>-- 选择字段 --</option>
                                            {availableFields.map(f => (
                                                <option key={f} value={f}>{f}</option>
                                            ))}
                                            {availableFields.length === 0 && (
                                                <option disabled>无可用字段</option>
                                            )}
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500 italic">
                                        将使用默认优先级初始化...
                                    </td>
                                    <td className="px-6 py-4 text-right whitespace-nowrap">
                                        <button type="button" onClick={onConfirmAddField} disabled={!newFieldName} className="text-green-600 font-medium text-xs hover:underline mr-3 disabled:opacity-50">确认</button>
                                        <button type="button" onClick={onCancelAddField} className="text-gray-500 font-medium text-xs hover:underline">取消</button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export const ValuePriorityView: React.FC<ValuePriorityViewProps> = ({ clients }) => {
  const [viewMode, setViewMode] = useState<'LIST' | 'EDIT' | 'CREATE' | 'VIEW'>('LIST');
  const [profiles, setProfiles] = useState<ValuePriorityProfile[]>(MOCK_PROFILES);
  const [editingProfile, setEditingProfile] = useState<ValuePriorityProfile | null>(null);
  const [createClientId, setCreateClientId] = useState('');
  const [searchText, setSearchText] = useState('');

  // Editor State
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [draggedItem, setDraggedItem] = useState<{ fieldId: string, sourceIndex: number } | null>(null);
  
  // Adding new field state
  const [addingFieldGroup, setAddingFieldGroup] = useState<string | null>(null);
  const [newFieldName, setNewFieldName] = useState('');

  // --- List View Logic ---
  const filteredProfiles = useMemo(() => {
      return profiles.filter(p => 
          p.clientName.toLowerCase().includes(searchText.toLowerCase()) || 
          p.clientId.toLowerCase().includes(searchText.toLowerCase())
      );
  }, [profiles, searchText]);

  const handleEditClick = (profile: ValuePriorityProfile) => {
      setEditingProfile(JSON.parse(JSON.stringify(profile))); // Deep copy
      setViewMode('EDIT');
      setCollapsedGroups({});
  };

  const handleViewClick = (profile: ValuePriorityProfile) => {
      setEditingProfile(JSON.parse(JSON.stringify(profile)));
      setViewMode('VIEW');
      setCollapsedGroups({});
  };

  const handleViewToEdit = () => {
      if (!editingProfile) return;
      setViewMode('EDIT');
  };

  const handleDeleteProfile = (id: string) => {
      if(window.confirm('确定要删除该客户的取值优先级配置吗？')) {
          setProfiles(prev => prev.filter(p => p.id !== id));
      }
  };

  const handleCreateClick = () => {
      setCreateClientId('');
      setViewMode('CREATE');
  };

  const confirmCreate = () => {
      if (!createClientId) return;
      const client = clients.find(c => c.id === createClientId);
      if (!client) return;

      if (profiles.some(p => p.clientId === createClientId)) {
          alert('该客户已存在配置，请直接编辑。');
          return;
      }

      const newRules: FieldPriorityRule[] = [];
      FIELD_GROUPS.forEach(group => {
          group.fields.forEach((fieldName, idx) => {
              newRules.push({
                  fieldId: `${group.key}_${Date.now()}_${idx}`,
                  fieldName: fieldName,
                  group: group.key,
                  priorities: DEFAULT_SOURCES.map(s => ({ source: s, skipIfEmpty: true })),
              });
          });
      });

      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const newProfile: ValuePriorityProfile = {
          id: `VP-${createClientId}`,
          clientId: createClientId,
          clientName: client.name,
          creator: 'Current User',
          createTime: now,
          updater: 'Current User',
          updateTime: now,
          rules: newRules
      };

      setEditingProfile(newProfile);
      setViewMode('EDIT');
  };

  // --- Editor Logic ---
  const toggleGroupCollapse = (groupKey: string) => {
      setCollapsedGroups(prev => ({...prev, [groupKey]: !prev[groupKey]}));
  };

  const handleSave = () => {
      if (!editingProfile) return;
      if (viewMode === 'VIEW') return; 
      
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const updatedProfile = {
          ...editingProfile,
          updater: 'Current User',
          updateTime: now
      };

      if (profiles.some(p => p.id === updatedProfile.id)) {
          setProfiles(prev => prev.map(p => p.id === updatedProfile.id ? updatedProfile : p));
      } else {
          setProfiles(prev => [...prev, updatedProfile]);
      }
      
      setViewMode('LIST');
      setEditingProfile(null);
  };

  const handleCancel = () => {
      setViewMode('LIST');
      setEditingProfile(null);
  };

  const toggleSourceSkip = (fieldId: string, priorityIndex: number) => {
      if (!editingProfile || viewMode === 'VIEW') return;
      
      const updatedRules = editingProfile.rules.map(rule => {
          if (rule.fieldId === fieldId) {
              const newPriorities = [...rule.priorities];
              newPriorities[priorityIndex] = {
                  ...newPriorities[priorityIndex],
                  skipIfEmpty: !newPriorities[priorityIndex].skipIfEmpty
              };
              return { ...rule, priorities: newPriorities };
          }
          return rule;
      });

      setEditingProfile({ ...editingProfile, rules: updatedRules });
  };

  const bulkToggleSkip = (scope: 'ALL' | 'GROUP' | 'FIELD', targetId: string) => {
      if (!editingProfile || viewMode === 'VIEW') return;

      // Determine new value: if any item in scope is NOT skipped, set all to skipped (true).
      // If all are skipped, set all to NOT skipped (false).
      let anyUnchecked = false;
      
      editingProfile.rules.forEach(rule => {
          if (scope === 'GROUP' && rule.group !== targetId) return;
          if (scope === 'FIELD' && rule.fieldId !== targetId) return;
          
          rule.priorities.forEach(p => {
              if (!p.skipIfEmpty) anyUnchecked = true;
          });
      });

      const newValue = anyUnchecked;

      const newRules = editingProfile.rules.map(rule => {
          if (scope === 'GROUP' && rule.group !== targetId) return rule;
          if (scope === 'FIELD' && rule.fieldId !== targetId) return rule;

          const newPriorities = rule.priorities.map(p => ({
              ...p,
              skipIfEmpty: newValue
          }));
          return { ...rule, priorities: newPriorities };
      });

      setEditingProfile({ ...editingProfile, rules: newRules });
  };

  const resetField = (fieldId: string) => {
      if (!editingProfile || viewMode === 'VIEW') return;
      setEditingProfile({
        ...editingProfile,
        rules: editingProfile.rules.map(r => 
            r.fieldId === fieldId 
            ? { ...r, priorities: DEFAULT_SOURCES.map(s => ({ source: s, skipIfEmpty: true })) } 
            : r
        )
      });
  };

  const deleteField = (fieldId: string) => {
      if (!editingProfile || viewMode === 'VIEW') return;
      if (window.confirm('确定要移除该字段配置吗？')) {
          setEditingProfile(prev => {
              if (!prev) return null;
              return {
                  ...prev,
                  rules: prev.rules.filter(r => r.fieldId !== fieldId)
              };
          });
      }
  };

  const startAddField = (groupKey: string) => {
      setAddingFieldGroup(groupKey);
      setNewFieldName('');
  };

  const confirmAddField = () => {
      if (!editingProfile || !addingFieldGroup || !newFieldName.trim()) return;
      
      const newRule: FieldPriorityRule = {
          fieldId: `${addingFieldGroup}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          fieldName: newFieldName.trim(),
          group: addingFieldGroup as FieldGroupType,
          priorities: DEFAULT_SOURCES.map(s => ({ source: s, skipIfEmpty: true })),
      };

      setEditingProfile({
          ...editingProfile,
          rules: [...editingProfile.rules, newRule]
      });
      
      setAddingFieldGroup(null);
      setNewFieldName('');
  };

  // --- Drag and Drop Logic ---

  const handleDragStart = (e: React.DragEvent, fieldId: string, index: number) => {
    if (viewMode === 'VIEW') return;
    setDraggedItem({ fieldId, sourceIndex: index });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
      if (viewMode === 'VIEW') return;
      e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetFieldId: string, targetIndex: number) => {
      if (viewMode === 'VIEW') return;
      e.preventDefault();
      if (!draggedItem || !editingProfile) return;
      if (draggedItem.fieldId !== targetFieldId) return;

      const sourceIndex = draggedItem.sourceIndex;
      if (sourceIndex === targetIndex) return;

      const newRules = editingProfile.rules.map(rule => {
          if (rule.fieldId === targetFieldId) {
              const newPriorities = [...rule.priorities];
              const [removed] = newPriorities.splice(sourceIndex, 1);
              newPriorities.splice(targetIndex, 0, removed);
              return { ...rule, priorities: newPriorities };
          }
          return rule;
      });
      setEditingProfile({ ...editingProfile, rules: newRules });
      setDraggedItem(null);
  };

  const renderDraggablePriorities = (fieldId: string, groupKey: string, priorities: PriorityItem[]) => {
      const isReadOnly = viewMode === 'VIEW';
      return (
          <div className="flex items-center gap-2 flex-wrap">
              {priorities.map((item, index) => {
                  const style = getSourceStyle(item.source);
                  const isDragging = draggedItem?.fieldId === fieldId && draggedItem?.sourceIndex === index;
                  
                  return (
                      <div key={`${item.source}-${index}`} className="flex items-center">
                          <div className={`
                              mr-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                              ${index === 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400'}
                          `}>
                              {index + 1}
                          </div>

                          <div
                            draggable={!isReadOnly}
                            onDragStart={(e) => handleDragStart(e, fieldId, index)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, fieldId, index)}
                            className={`
                                relative flex items-center rounded-md border text-xs font-medium transition-all overflow-hidden
                                ${style.color} ${style.border}
                                ${!isReadOnly ? 'cursor-grab active:cursor-grabbing hover:shadow-md' : 'cursor-default'}
                                ${isDragging ? 'opacity-50 scale-95 ring-2 ring-primary ring-offset-1' : ''}
                            `}
                          >
                             {/* Badge Content */}
                             <div className="flex items-center px-2 py-1.5 border-r border-black/10">
                                {!isReadOnly && <GripHorizontal size={12} className="mr-1.5 opacity-50" />}
                                {style.label}
                             </div>
                             
                             {/* Skip Toggle */}
                             <label className={`
                                px-2 py-1.5 flex items-center gap-1 cursor-pointer select-none hover:bg-black/5 transition-colors
                                ${!item.skipIfEmpty ? 'opacity-50 grayscale' : ''}
                             `} title="当该数据源取值为空时跳过，继续查找下一优先级">
                                <input 
                                    type="checkbox" 
                                    checked={item.skipIfEmpty}
                                    onChange={() => toggleSourceSkip(fieldId, index)}
                                    disabled={isReadOnly}
                                    className="w-3 h-3 rounded text-primary border-gray-400 focus:ring-0 cursor-pointer"
                                />
                                <span className="text-[10px] transform scale-90 origin-left whitespace-nowrap">为空跳过</span>
                             </label>
                          </div>
                          
                          {index < priorities.length - 1 && (
                              <ChevronRight size={14} className="text-gray-300 mx-1" />
                          )}
                      </div>
                  );
              })}
          </div>
      );
  };

  // --- RENDER: CREATE MODE ---
  if (viewMode === 'CREATE') {
      return (
          <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 h-full">
              <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200 max-w-md w-full">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">新建取值优先级配置</h3>
                  <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">选择委托客户</label>
                      <select
                          value={createClientId}
                          onChange={(e) => setCreateClientId(e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-3 border"
                      >
                          <option value="">-- 请选择 --</option>
                          {clients.filter(c => !profiles.find(p => p.clientId === c.id)).map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                      </select>
                      <p className="mt-2 text-xs text-gray-500">仅显示尚未配置规则的客户。</p>
                  </div>
                  <div className="flex justify-end gap-3">
                      <button 
                          onClick={() => setViewMode('LIST')}
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                          取消
                      </button>
                      <button 
                          onClick={confirmCreate}
                          disabled={!createClientId}
                          className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          创建配置
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  // --- RENDER: LIST MODE ---
  if (viewMode === 'LIST') {
      return (
          <div className="flex-1 flex flex-col h-full p-8 space-y-6">
              <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex justify-between items-end">
                  <div className="w-96">
                      <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">搜索配置</label>
                      <div className="relative">
                          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                          <input 
                              type="text" 
                              placeholder="搜索客户名称或ID..." 
                              className="pl-10 block w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:border-primary focus:ring-primary focus:bg-white transition-all"
                              value={searchText}
                              onChange={(e) => setSearchText(e.target.value)}
                          />
                      </div>
                  </div>
                  <button 
                      onClick={handleCreateClick}
                      className="flex items-center px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-blue-700 shadow-sm transition-colors"
                  >
                      <Plus size={16} className="mr-2" /> 新建配置
                  </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex-1">
                  <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">委托客户</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">字段规则数</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                          </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                          {filteredProfiles.length === 0 ? (
                              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">暂无配置记录</td></tr>
                          ) : (
                              filteredProfiles.map(p => (
                                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                      <td className="px-6 py-4 whitespace-nowrap">
                                          <div>
                                              <div className="text-sm font-medium text-gray-900">{p.clientName}</div>
                                              <div className="text-xs text-gray-500">ID: {p.clientId}</div>
                                          </div>
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                          {p.rules.length} 个字段
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap">
                                          <div className="text-xs text-gray-900">{p.updateTime}</div>
                                          <div className="text-xs text-gray-500">{p.updater}</div>
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap">
                                          <div className="text-xs text-gray-900">{p.createTime}</div>
                                          <div className="text-xs text-gray-500">{p.creator}</div>
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                          <button onClick={() => handleViewClick(p)} className="text-gray-500 hover:text-blue-600 mr-3" title="查看详情">
                                              <Eye size={18}/>
                                          </button>
                                          <button onClick={() => handleEditClick(p)} className="text-primary hover:text-blue-900 mr-3" title="编辑">
                                              <Edit3 size={18}/>
                                          </button>
                                          <button onClick={() => handleDeleteProfile(p.id)} className="text-red-600 hover:text-red-900" title="删除">
                                              <Trash2 size={18}/>
                                          </button>
                                      </td>
                                  </tr>
                              ))
                          )}
                      </tbody>
                  </table>
              </div>
          </div>
      );
  }

  // --- RENDER: EDIT / VIEW MODE ---
  const isReadOnly = viewMode === 'VIEW';
  return (
    <div className="flex flex-col h-full bg-gray-50 relative">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm z-10 sticky top-0">
            <div className="flex items-center gap-4">
                <button onClick={handleCancel} className="p-1 hover:bg-gray-100 rounded-full text-gray-500">
                    <ChevronDown className="rotate-90" size={20}/>
                </button>
                <div>
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        {editingProfile?.clientName} - 取值优先级配置
                        {isReadOnly && <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded border border-gray-200">查看模式</span>}
                    </h2>
                    <div className="text-xs text-gray-500">上次更新: {editingProfile?.updateTime}</div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                {!isReadOnly && (
                    <button 
                        type="button"
                        onClick={() => bulkToggleSkip('ALL', '')}
                        className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary transition-colors border border-gray-300 rounded px-3 py-2 bg-white shadow-sm"
                        title="切换所有字段的“为空跳过”状态"
                    >
                        <CheckSquare size={16} /> 全部跳过
                    </button>
                )}
                {isReadOnly ? (
                    <>
                        <button
                            onClick={handleViewToEdit}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-blue-700 transition-colors"
                        >
                            <Edit3 size={16} className="mr-2"/> 编辑配置
                        </button>
                        <button
                            onClick={handleCancel}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                        >
                            关闭
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            onClick={handleCancel}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                        >
                            <X size={16} className="mr-2"/> 取消
                        </button>
                        <button
                            onClick={handleSave}
                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-blue-700 transition-colors"
                        >
                            <Save size={16} className="mr-2"/> 保存配置
                        </button>
                    </>
                )}
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
            
            {/* Logic Tip */}
            {!isReadOnly && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start gap-3">
                    <div className="mt-0.5 text-blue-500"><Layers size={18} /></div>
                    <div className="text-sm text-blue-800">
                        <p className="font-bold">操作提示:</p>
                        <ul className="list-disc pl-4 space-y-1">
                            <li>拖动下方的彩色标签即可调整取值优先级。排在越前面的来源优先级越高。 "1" 代表最高优先级。</li>
                            <li>每个数据源右侧的“为空跳过”勾选项，表示当该来源数据为空时，是否允许继续查找下一个优先级的来源。</li>
                            <li>使用顶部、分组标题右侧或行内的全选按钮，可批量切换“为空跳过”状态。</li>
                        </ul>
                    </div>
                </div>
            )}

            {FIELD_GROUPS.map((group) => {
                const groupRules = editingProfile?.rules.filter(r => r.group === group.key) || [];
                
                return (
                    <PriorityGroup
                        key={group.key}
                        group={group}
                        groupRules={groupRules}
                        isCollapsed={collapsedGroups[group.key]}
                        onToggleCollapse={toggleGroupCollapse}
                        isReadOnly={isReadOnly}
                        isAdding={addingFieldGroup === group.key}
                        newFieldName={newFieldName}
                        onNewFieldNameChange={setNewFieldName}
                        onStartAddField={startAddField}
                        onCancelAddField={() => setAddingFieldGroup(null)}
                        onConfirmAddField={confirmAddField}
                        onResetField={resetField}
                        onDeleteField={deleteField}
                        onBulkSkip={bulkToggleSkip}
                        renderPriorities={renderDraggablePriorities}
                    />
                );
            })}
        </div>
    </div>
  );
};
