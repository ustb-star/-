
import React, { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronRight, Filter, Download, Plus, Trash2, GripHorizontal, Edit } from 'lucide-react';
import { Client, HistoryRule, HistoryRuleFormData, FIELD_GROUPS, FieldGroupType, HistorySourceType } from '../types';
import { ContainerInfoInput } from './ContainerInfoInput';

// Mock pool of extra fields that can be added via dropdown
const MOCK_EXTRA_FIELDS: Record<string, string[]> = {
  'PARTIES': ['Forwarder', 'Notify Party 2', 'Real Consignee', 'Beneficiary', 'Endorser'],
  'PORTS': ['Via Port', 'Unloading Port', 'Place of Delivery', 'Place of Receipt'],
  'VESSEL': ['IMO Number', 'Call Sign', 'Flag', 'Vessel Age', 'Owner'],
  'DOCS': ['Original BL Count', 'Copy BL Count', 'Issue Date', 'Issue Place'],
  'CARGO': ['Gross Weight', 'Measurement', 'Container No', 'Seal No', 'Package Unit'],
  'INTERNAL': ['Salesman', 'Operator', 'Branch', 'Profit Center']
};

const DEFAULT_SOURCE_PRIORITY: HistorySourceType[] = ['BC', '托书', '邮件'];

const SOURCE_COLORS: Record<HistorySourceType, string> = {
    'BC': 'bg-orange-100 text-orange-800 border-orange-200',
    '托书': 'bg-blue-100 text-blue-800 border-blue-200',
    '邮件': 'bg-green-100 text-green-800 border-green-200'
};

interface HistoryRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: HistoryRuleFormData) => void;
  initialData?: HistoryRule | null;
  isCopyMode?: boolean;
  clients: Client[];
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

export const HistoryRuleModal: React.FC<HistoryRuleModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isCopyMode = false,
  clients,
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<HistoryRuleFormData>({
    clientId: '',
    queryFields: [],
    includedFields: []
  });

  // Track expanded state for both sections
  const [expandedQueryGroups, setExpandedQueryGroups] = useState<Record<string, boolean>>({
    'PARTIES': true,
    'PORTS': true
  });
  const [expandedRefGroups, setExpandedRefGroups] = useState<Record<string, boolean>>({
    'PARTIES': true,
    'DOCS': true
  });

  // Track dynamically added fields per group (shared key for simplicity, or could be separate)
  // Maps groupKey -> list of added field names
  const [addedFields, setAddedFields] = useState<Record<string, string[]>>({});

  // Track which group is currently showing the "Add Field" dropdown
  const [addingFieldTo, setAddingFieldTo] = useState<{ section: 'QUERY' | 'REF', groupKey: string } | null>(null);

  // Drag State for Sources
  const [draggedSource, setDraggedSource] = useState<{ fieldName: string, sourceIndex: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          clientId: isCopyMode ? '' : initialData.clientId,
          // Deep copy queryFields to ensure we can mutate source arrays
          queryFields: initialData.queryFields.map(q => ({ 
              fieldName: q.fieldName, 
              priority: [...q.priority],
              defaultValue: q.defaultValue || '' 
          })) || [],
          includedFields: initialData.includedFields || []
        });
        
        // Detect if initialData has fields that are not in default FIELD_GROUPS and add them to addedFields
        const newAddedFields: Record<string, string[]> = {};
        
        // Helper to check and add
        const checkAndAdd = (fields: string[]) => {
            fields.forEach(field => {
                // Find which group this field might belong to (checking both defaults and extras)
                let foundGroup = FIELD_GROUPS.find(g => g.fields.includes(field))?.key;
                if (!foundGroup) {
                    // Try to find in mock extras
                    foundGroup = Object.keys(MOCK_EXTRA_FIELDS).find(k => MOCK_EXTRA_FIELDS[k].includes(field)) as FieldGroupType | undefined;
                }
                
                // If found and not in default list, add to addedFields to ensure it renders
                if (foundGroup) {
                    const defaultFields = FIELD_GROUPS.find(g => g.key === foundGroup)?.fields || [];
                    if (!defaultFields.includes(field)) {
                         if (!newAddedFields[foundGroup]) newAddedFields[foundGroup] = [];
                         if (!newAddedFields[foundGroup].includes(field)) {
                             newAddedFields[foundGroup].push(field);
                         }
                    }
                }
            });
        };

        checkAndAdd(initialData.queryFields.map(q => q.fieldName) || []);
        checkAndAdd(initialData.includedFields || []);
        setAddedFields(newAddedFields);

      } else {
        setFormData({
          clientId: '',
          queryFields: [],
          includedFields: []
        });
        setAddedFields({});
      }
      setAddingFieldTo(null);
    }
  }, [isOpen, initialData, isCopyMode]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
      onClose();
      return;
    }
    if (!formData.clientId) {
        alert("请选择委托客户");
        return;
    }
    if (formData.queryFields.length === 0) {
        alert("请至少选择一个查询匹配字段 (Match Keys) 以便定位历史订单");
        return;
    }
    if (formData.includedFields.length === 0) {
        alert("请至少选择一个引用取值字段 (Ref Scope)");
        return;
    }
    onSubmit(formData);
  };

  // --- Helper Functions ---

  const toggleQueryField = (field: string) => {
      if (isReadOnly) return;
      setFormData(prev => {
          const existsIndex = prev.queryFields.findIndex(f => f.fieldName === field);
          if (existsIndex > -1) {
              return {
                  ...prev,
                  queryFields: prev.queryFields.filter(f => f.fieldName !== field)
              };
          } else {
              return {
                  ...prev,
                  queryFields: [...prev.queryFields, { fieldName: field, priority: [...DEFAULT_SOURCE_PRIORITY], defaultValue: '' }]
              };
          }
      });
  };

  const updateQueryFieldDefaultValue = (fieldName: string, value: string) => {
      setFormData(prev => ({
          ...prev,
          queryFields: prev.queryFields.map(q => 
            q.fieldName === fieldName ? { ...q, defaultValue: value } : q
          )
      }));
  };

  const removeSourceFromPriority = (fieldName: string, sourceToRemove: HistorySourceType) => {
      setFormData(prev => ({
          ...prev,
          queryFields: prev.queryFields.map(q => 
              q.fieldName === fieldName 
              ? { ...q, priority: q.priority.filter(p => p !== sourceToRemove) } 
              : q
          )
      }));
  };

  const addSourceToPriority = (fieldName: string, sourceToAdd: HistorySourceType) => {
      setFormData(prev => ({
          ...prev,
          queryFields: prev.queryFields.map(q => 
              q.fieldName === fieldName 
              ? { ...q, priority: [...q.priority, sourceToAdd] } 
              : q
          )
      }));
  };

  const toggleReferenceField = (field: string) => {
    if (isReadOnly) return;
    setFormData(prev => {
        const exists = prev.includedFields.includes(field);
        return {
            ...prev,
            includedFields: exists ? prev.includedFields.filter(f => f !== field) : [...prev.includedFields, field]
        };
    });
  };

  const toggleReferenceGroupSelectAll = (groupKey: string, visibleFields: string[]) => {
      if (isReadOnly) return;
      const allSelected = visibleFields.every(f => formData.includedFields.includes(f));

      setFormData(prev => {
          let newIncluded = [...prev.includedFields];
          if (allSelected) {
              // Deselect all visible fields in group
              newIncluded = newIncluded.filter(f => !visibleFields.includes(f));
          } else {
              // Select all visible fields in group
              const toAdd = visibleFields.filter(f => !newIncluded.includes(f));
              newIncluded = [...newIncluded, ...toAdd];
          }
          return { ...prev, includedFields: newIncluded };
      });
  };

  const toggleGroupExpand = (section: 'QUERY' | 'REF', key: string) => {
      if (section === 'QUERY') {
          setExpandedQueryGroups(prev => ({...prev, [key]: !prev[key]}));
      } else {
          setExpandedRefGroups(prev => ({...prev, [key]: !prev[key]}));
      }
  };

  const handleAddField = (groupKey: string, fieldName: string) => {
      if (!fieldName) return;
      
      setAddedFields(prev => {
          const current = prev[groupKey] || [];
          if (current.includes(fieldName)) return prev;
          return { ...prev, [groupKey]: [...current, fieldName] };
      });
      
      // Auto-close the adding state
      setAddingFieldTo(null);
  };

  const removeCustomField = (groupKey: string, fieldName: string) => {
      if (window.confirm(`确定要移除自定义字段 "${fieldName}" 吗？`)) {
          setAddedFields(prev => ({
              ...prev,
              [groupKey]: (prev[groupKey] || []).filter(f => f !== fieldName)
          }));
          // Also uncheck if selected
          setFormData(prev => ({
              ...prev,
              queryFields: prev.queryFields.filter(f => f.fieldName !== fieldName),
              includedFields: prev.includedFields.filter(f => f !== fieldName)
          }));
      }
  };

  // --- Drag and Drop Logic for Source Priorities ---
  const handleSourceDragStart = (e: React.DragEvent, fieldName: string, index: number) => {
      setDraggedSource({ fieldName, sourceIndex: index });
      e.dataTransfer.effectAllowed = "move";
  };

  const handleSourceDragOver = (e: React.DragEvent) => {
      e.preventDefault();
  };

  const handleSourceDrop = (e: React.DragEvent, targetFieldName: string, targetIndex: number) => {
      e.preventDefault();
      if (!draggedSource) return;
      if (draggedSource.fieldName !== targetFieldName) return; // Only allow reordering within same field
      if (draggedSource.sourceIndex === targetIndex) return;

      setFormData(prev => {
          const fieldIndex = prev.queryFields.findIndex(f => f.fieldName === targetFieldName);
          if (fieldIndex === -1) return prev;

          const newQueryFields = [...prev.queryFields];
          const fieldConfig = { ...newQueryFields[fieldIndex], priority: [...newQueryFields[fieldIndex].priority] };
          
          const [movedSource] = fieldConfig.priority.splice(draggedSource.sourceIndex, 1);
          fieldConfig.priority.splice(targetIndex, 0, movedSource);
          
          newQueryFields[fieldIndex] = fieldConfig;
          return { ...prev, queryFields: newQueryFields };
      });

      setDraggedSource(null);
  };

  // --- RENDERERS ---

  const renderSourcePriority = (fieldName: string, priorities: HistorySourceType[]) => {
      const allSources: HistorySourceType[] = DEFAULT_SOURCE_PRIORITY;
      const availableSources = allSources.filter(s => !priorities.includes(s));

      return (
          <div className="flex items-center gap-2 mt-2 ml-6">
              <span className="text-[10px] text-gray-400 shrink-0">来源优先级:</span>
              <div className="flex gap-2 flex-wrap items-center">
                  {priorities.map((source, idx) => (
                      <div
                          key={source}
                          draggable={!isReadOnly}
                          onDragStart={(e) => handleSourceDragStart(e, fieldName, idx)}
                          onDragOver={handleSourceDragOver}
                          onDrop={(e) => handleSourceDrop(e, fieldName, idx)}
                          className={`
                            group/tag relative flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border select-none
                            ${SOURCE_COLORS[source]}
                            ${draggedSource?.fieldName === fieldName && draggedSource?.sourceIndex === idx ? 'opacity-50 ring-2 ring-primary' : ''}
                            ${!isReadOnly ? 'cursor-move hover:shadow-sm' : ''} pr-1
                          `}
                          title={isReadOnly ? undefined : "拖动调整优先级"}
                      >
                          {!isReadOnly && <GripHorizontal size={10} className="opacity-50"/>}
                          <span className="mr-1">{idx + 1}.</span>
                          {source}
                          {!isReadOnly && (
                            <button
                                type="button"
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeSourceFromPriority(fieldName, source); }}
                                className="ml-1 text-gray-500 hover:text-red-600 opacity-0 group-hover/tag:opacity-100 transition-opacity"
                            >
                                <X size={10} />
                            </button>
                          )}
                      </div>
                  ))}
                  
                  {!isReadOnly && availableSources.length > 0 && (
                      <div className="relative">
                          <select
                              className="text-[10px] border-gray-300 rounded-md py-0 pl-1 pr-6 h-6 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 text-gray-600"
                              onChange={(e) => addSourceToPriority(fieldName, e.target.value as HistorySourceType)}
                              value=""
                          >
                              <option value="" disabled>+ 添加</option>
                              {availableSources.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                      </div>
                  )}

                  {priorities.length === 0 && (
                      <span className="text-[10px] text-gray-400 italic bg-gray-50 px-2 py-0.5 rounded border border-dashed border-gray-200">
                          无来源 (仅使用默认值)
                      </span>
                  )}
              </div>
          </div>
      );
  };

  const renderGroup = (section: 'QUERY' | 'REF', group: typeof FIELD_GROUPS[0]) => {
      const isQuery = section === 'QUERY';
      const expandedState = isQuery ? expandedQueryGroups : expandedRefGroups;
      const isExpanded = expandedState[group.key];
      
      const defaultFields = group.fields;
      const customFields = addedFields[group.key] || [];
      const allVisibleFields = [...defaultFields, ...customFields];

      const selectedListCount = isQuery 
        ? formData.queryFields.filter(q => allVisibleFields.includes(q.fieldName)).length
        : formData.includedFields.filter(f => allVisibleFields.includes(f)).length;
      
      const totalCount = allVisibleFields.length;
      const isAllSelected = selectedListCount === totalCount && totalCount > 0;
      const isPartialSelected = selectedListCount > 0 && !isAllSelected;

      const availableToAdd = (MOCK_EXTRA_FIELDS[group.key] || []).filter(f => !allVisibleFields.includes(f));
      
      const isAdding = addingFieldTo?.section === section && addingFieldTo?.groupKey === group.key;

      return (
          <div key={group.key} className="border border-gray-200 rounded-md overflow-hidden bg-white shadow-sm mb-3 last:mb-0">
              {/* Group Header */}
              <div className="bg-gray-50 px-3 py-2 flex items-center justify-between select-none">
                  <div className="flex items-center gap-2 cursor-pointer flex-1" onClick={() => toggleGroupExpand(section, group.key)}>
                      {isExpanded ? <ChevronDown size={16} className="text-gray-500"/> : <ChevronRight size={16} className="text-gray-500"/>}
                      <span className="text-sm font-medium text-gray-800">{group.label}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 font-mono">{selectedListCount}/{totalCount}</span>
                      
                      {/* Add Field Button */}
                      {!isReadOnly && !isAdding && availableToAdd.length > 0 && (
                          <button 
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setAddingFieldTo({ section, groupKey: group.key }); }}
                            className="text-blue-500 hover:text-blue-700 p-1 hover:bg-blue-100 rounded transition-colors"
                            title="新增字段"
                          >
                              <Plus size={14} />
                          </button>
                      )}

                      {/* Select All Checkbox (Only for Reference Scope mostly, but useful for Query too if needed) */}
                      {!isQuery && (
                          <label className={`flex items-center cursor-pointer ${isReadOnly ? 'pointer-events-none opacity-60' : ''}`} title="全选/取消全选">
                              <input 
                                  type="checkbox"
                                  disabled={isReadOnly}
                                  checked={isAllSelected}
                                  ref={input => { if (input) input.indeterminate = isPartialSelected; }}
                                  onChange={() => toggleReferenceGroupSelectAll(group.key, allVisibleFields)}
                                  className="rounded text-green-600 focus:ring-green-500 border-gray-300 w-4 h-4 disabled:bg-gray-100"
                              />
                          </label>
                      )}
                  </div>
              </div>

              {/* Add Field Dropdown Row */}
              {isAdding && (
                  <div className="px-3 py-2 bg-blue-50 border-t border-blue-100 flex items-center gap-2 animate-fade-in">
                      <span className="text-xs font-medium text-blue-700 whitespace-nowrap">选择字段:</span>
                      <select 
                          autoFocus
                          className="flex-1 text-xs border-blue-300 rounded focus:ring-blue-500 focus:border-blue-500 py-1"
                          onChange={(e) => handleAddField(group.key, e.target.value)}
                          onBlur={() => setAddingFieldTo(null)}
                          defaultValue=""
                      >
                          <option value="" disabled>-- 请选择 --</option>
                          {availableToAdd.map(f => (
                              <option key={f} value={f}>{f}</option>
                          ))}
                      </select>
                      <button 
                        type="button" 
                        onClick={() => setAddingFieldTo(null)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                          <X size={14} />
                      </button>
                  </div>
              )}

              {/* Fields List */}
              {isExpanded && (
                  <div className={`p-3 ${isQuery ? 'flex flex-col gap-3' : 'grid grid-cols-2 gap-2'} bg-white border-t border-gray-100`}>
                      {allVisibleFields.map(field => {
                          const isCustom = customFields.includes(field);
                          const isContainerInfo = field === '箱型箱量 (Container Info)';
                          
                          if (isQuery) {
                              // Render for Query (Checkbox + Priority List + Default Value)
                              const queryConfig = formData.queryFields.find(q => q.fieldName === field);
                              const isChecked = !!queryConfig;
                              
                              return (
                                  <div key={`QUERY-${field}`} className={`group flex flex-col p-2 rounded border transition-all ${isChecked ? 'bg-purple-50 border-purple-100' : 'bg-white border-transparent hover:bg-gray-50'}`}>
                                      <div className="flex items-center justify-between">
                                          <label className={`flex items-center gap-2 cursor-pointer flex-1 min-w-0 ${isReadOnly ? 'pointer-events-none' : ''}`}>
                                              <input 
                                                  type="checkbox"
                                                  disabled={isReadOnly}
                                                  checked={isChecked}
                                                  onChange={() => toggleQueryField(field)}
                                                  className="rounded border-gray-300 w-3.5 h-3.5 text-purple-600 focus:ring-purple-500 disabled:bg-gray-100"
                                              />
                                              <span className={`text-xs truncate ${isChecked ? 'text-purple-900 font-medium' : 'text-gray-600'}`}>
                                                  {field}
                                              </span>
                                              {isCustom && <span className="text-[10px] text-blue-400 bg-blue-50 px-1 rounded border border-blue-100 scale-90">自定义</span>}
                                          </label>
                                          {!isReadOnly && isCustom && (
                                              <button 
                                                type="button"
                                                onClick={() => removeCustomField(group.key, field)}
                                                className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                title="移除字段"
                                              >
                                                  <Trash2 size={12} />
                                              </button>
                                          )}
                                      </div>
                                      {/* Source Priority - Only show if checked */}
                                      {isChecked && queryConfig && (
                                          <div className="space-y-2 mb-1">
                                            {renderSourcePriority(field, queryConfig.priority)}
                                            {/* System Default Value Input */}
                                            <div className={`flex gap-2 ml-6 ${isContainerInfo ? 'flex-col items-start' : 'items-center'}`}>
                                                <span className="text-[10px] text-gray-400 shrink-0 mt-1">兜底默认值:</span>
                                                {isContainerInfo ? (
                                                    <div className={`w-full ${isReadOnly ? "pointer-events-none" : ""}`}>
                                                        <ContainerInfoInput
                                                            value={queryConfig.defaultValue || ''}
                                                            onChange={(val) => updateQueryFieldDefaultValue(field, val)}
                                                        />
                                                    </div>
                                                ) : (
                                                    <input
                                                        type="text"
                                                        disabled={isReadOnly}
                                                        value={queryConfig.defaultValue || ''}
                                                        onChange={(e) => updateQueryFieldDefaultValue(field, e.target.value)}
                                                        className="flex-1 min-w-0 text-[10px] border-gray-300 rounded px-1.5 py-0.5 focus:ring-purple-500 focus:border-purple-500 bg-white placeholder-gray-300 w-full disabled:bg-gray-100"
                                                        placeholder="若以上来源均为空，使用此值..."
                                                    />
                                                )}
                                            </div>
                                          </div>
                                      )}
                                  </div>
                              );
                          } else {
                              // Render for Ref (Simple Checkbox)
                              const isChecked = formData.includedFields.includes(field);
                              return (
                                  <div key={`REF-${field}`} className={`group flex items-center justify-between p-1.5 rounded transition-colors ${isChecked ? 'bg-green-50' : 'hover:bg-gray-50'}`}>
                                      <label className={`flex items-center gap-2 cursor-pointer flex-1 min-w-0 ${isReadOnly ? 'pointer-events-none' : ''}`}>
                                          <input 
                                              type="checkbox"
                                              disabled={isReadOnly}
                                              checked={isChecked}
                                              onChange={() => toggleReferenceField(field)}
                                              className="rounded border-gray-300 w-3.5 h-3.5 text-green-600 focus:ring-green-500 disabled:bg-gray-100"
                                          />
                                          <span className={`text-xs truncate ${isChecked ? 'text-green-900 font-medium' : 'text-gray-600'}`}>
                                              {field}
                                          </span>
                                          {isCustom && <span className="text-[10px] text-blue-400 bg-blue-50 px-1 rounded border border-blue-100 scale-90">自定义</span>}
                                      </label>
                                      {!isReadOnly && isCustom && (
                                          <button 
                                            type="button"
                                            onClick={() => removeCustomField(group.key, field)}
                                            className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="移除字段"
                                          >
                                              <Trash2 size={12} />
                                          </button>
                                      )}
                                  </div>
                              );
                          }
                      })}
                      {allVisibleFields.length === 0 && (
                          <div className="col-span-full text-center py-2 text-xs text-gray-400 italic">暂无字段</div>
                      )}
                  </div>
              )}
          </div>
      );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {isReadOnly ? '查看历史单引用规则详情' : (initialData && !isCopyMode ? '编辑历史单引用规则' : '新建历史单引用规则')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col gap-6">
          
          <form id="historyRuleForm" onSubmit={handleSubmit} className="contents">
            
            {/* Top Row: Client */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                    1. 委托客户 (Client) <span className="text-red-500">*</span>
                </label>
                <select
                    required
                    disabled={isReadOnly}
                    value={formData.clientId}
                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                    className="block w-full rounded-md border-gray-300 border p-2.5 shadow-sm focus:border-primary focus:ring-primary sm:text-sm disabled:bg-gray-100 disabled:text-gray-500"
                >
                    <option value="">请选择客户...</option>
                    {clients.map(client => (
                    <option key={client.id} value={client.id}>
                        {client.name} (ID: {client.id})
                    </option>
                    ))}
                </select>
                <div className="mt-4 bg-blue-50 p-3 rounded text-xs text-blue-800 border border-blue-100">
                    <p className="font-semibold mb-1">规则说明:</p>
                    <p>配置该规则后，系统将自动引用该客户历史订单数据辅助解析。引用时间范围由系统统一配置，此处无需设置。</p>
                </div>
            </div>

            {/* Bottom Row: Query & Reference */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[400px]">
                
                {/* Left: Query Match Fields */}
                <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex flex-col">
                    <div className="mb-4 border-b border-gray-100 pb-2">
                        <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
                            <Filter size={18} className="text-purple-500"/> 
                            2. 查询匹配字段 (Match Keys)
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                            选择用于定位历史订单的“关键字段”。拖动标签可调整数据来源优先级。
                        </p>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto pr-2">
                        {FIELD_GROUPS.map(group => renderGroup('QUERY', group))}
                    </div>
                </div>

                {/* Right: Reference Scope */}
                <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex flex-col">
                    <div className="mb-4 border-b border-gray-100 pb-2">
                        <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
                            <Download size={18} className="text-green-500"/> 
                            3. 引用取值范围 (Reference Scope)
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                            定位到历史订单后，需要复制哪些字段的值到当前订单？
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2">
                        {FIELD_GROUPS.map(group => renderGroup('REF', group))}
                    </div>
                </div>

            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-white rounded-b-lg">
          {isReadOnly ? (
            <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none"
                >
                  关闭
                </button>
                {onSwitchToEdit && (
                    <button
                        type="button"
                        onClick={onSwitchToEdit}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none flex items-center gap-2"
                    >
                        <Edit size={16} /> 编辑
                    </button>
                )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                取消
              </button>
              <button
                type="submit"
                form="historyRuleForm"
                className="px-4 py-2 text-sm font-medium text-white bg-primary border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {isCopyMode ? '创建规则' : (initialData ? '保存修改' : '创建规则')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
