
import React, { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronRight, AlertCircle, Plus, Trash2, Link, Edit } from 'lucide-react';
import { Client, FieldDefinitionRule, FieldDefinitionFormData, FIELD_GROUPS, FieldRequirementType, FieldDefinitionConfig } from '../types';

interface FieldDefinitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: FieldDefinitionFormData) => void;
  initialData?: FieldDefinitionRule | null;
  isCopyMode?: boolean;
  clients: Client[];
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

// Helper to flatten all available fields for dependency selection
const ALL_FIELDS = FIELD_GROUPS.flatMap(g => g.fields);

export const FieldDefinitionModal: React.FC<FieldDefinitionModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isCopyMode = false,
  clients,
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<FieldDefinitionFormData>({
    clientId: '',
    configs: []
  });

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'PARTIES': true,
    'CARGO': true
  });

  // Track extra fields added by user (not in default groups)
  const [customFields, setCustomFields] = useState<string[]>([]);
  const [newFieldName, setNewFieldName] = useState('');
  const [addingToGroup, setAddingToGroup] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          clientId: isCopyMode ? '' : initialData.clientId,
          configs: initialData.configs ? [...initialData.configs] : []
        });
        
        // Identify any custom fields in the data
        const configuredNames = initialData.configs?.map(c => c.fieldName) || [];
        const defaultNames = ALL_FIELDS;
        const customs = configuredNames.filter(n => !defaultNames.includes(n));
        setCustomFields(customs);

      } else {
        setFormData({
          clientId: '',
          configs: []
        });
        setCustomFields([]);
      }
      setAddingToGroup(null);
      setNewFieldName('');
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
    // Filter out configs that are basically empty (Optional + No Default Value) to save space?
    // For now, we keep what user explicitly touched or configured.
    onSubmit(formData);
  };

  const toggleGroupExpand = (key: string) => {
      setExpandedGroups(prev => ({...prev, [key]: !prev[key]}));
  };

  const getFieldConfig = (fieldName: string): FieldDefinitionConfig => {
      return formData.configs.find(c => c.fieldName === fieldName) || {
          fieldName,
          requirement: 'OPTIONAL',
          defaultValue: ''
      };
  };

  const updateFieldConfig = (fieldName: string, updates: Partial<FieldDefinitionConfig>) => {
      setFormData(prev => {
          const existingIndex = prev.configs.findIndex(c => c.fieldName === fieldName);
          let newConfigs = [...prev.configs];
          
          if (existingIndex > -1) {
              newConfigs[existingIndex] = { ...newConfigs[existingIndex], ...updates };
          } else {
              newConfigs.push({
                  fieldName,
                  requirement: 'OPTIONAL',
                  defaultValue: '',
                  ...updates
              });
          }
          return { ...prev, configs: newConfigs };
      });
  };

  const handleAddCustomField = (groupKey: string) => {
      if (!newFieldName.trim()) return;
      if (ALL_FIELDS.includes(newFieldName) || customFields.includes(newFieldName)) {
          alert("字段名已存在");
          return;
      }
      
      setCustomFields(prev => [...prev, newFieldName]);
      // Also initialize its config
      updateFieldConfig(newFieldName, { requirement: 'OPTIONAL' });
      setAddingToGroup(null);
      setNewFieldName('');
  };

  const renderFieldRow = (fieldName: string) => {
      const config = getFieldConfig(fieldName);
      
      return (
          <tr key={fieldName} className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
              <td className="px-4 py-3 text-sm text-gray-700 font-medium w-1/4 align-top">
                  {fieldName}
              </td>
              <td className="px-4 py-3 w-1/4 align-top">
                  <select
                      disabled={isReadOnly}
                      value={config.requirement}
                      onChange={(e) => updateFieldConfig(fieldName, { requirement: e.target.value as FieldRequirementType })}
                      className={`block w-full text-xs rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-1.5 disabled:bg-gray-100 disabled:text-gray-500
                        ${config.requirement === 'REQUIRED' ? 'bg-red-50 text-red-700 font-semibold' : ''}
                        ${config.requirement === 'CONDITIONAL_REQUIRED' ? 'bg-amber-50 text-amber-700 font-semibold' : ''}
                      `}
                  >
                      <option value="OPTIONAL">非必填 (Optional)</option>
                      <option value="REQUIRED">必填 (Required)</option>
                      <option value="CONDITIONAL_REQUIRED">关联必填 (Conditional)</option>
                  </select>
              </td>
              <td className="px-4 py-3 w-1/4 align-top">
                  {config.requirement === 'CONDITIONAL_REQUIRED' ? (
                      <div className="flex flex-col gap-2">
                          <div>
                              <div className="flex items-center text-[10px] text-gray-500 mb-1">
                                  <Link size={10} className="mr-1"/> 依赖字段 (Depend on):
                              </div>
                              <select
                                  disabled={isReadOnly}
                                  value={config.dependencyField || ''}
                                  onChange={(e) => updateFieldConfig(fieldName, { dependencyField: e.target.value })}
                                  className="block w-full text-xs rounded-md border-amber-300 focus:border-amber-500 focus:ring-amber-500 py-1 disabled:bg-gray-100"
                              >
                                  <option value="">-- 选择字段 --</option>
                                  {ALL_FIELDS.filter(f => f !== fieldName).map(f => (
                                      <option key={f} value={f}>{f}</option>
                                  ))}
                              </select>
                          </div>
                          <div>
                               <div className="flex items-center text-[10px] text-gray-500 mb-1">
                                    匹配值 (Match Value):
                               </div>
                               <input
                                  type="text"
                                  disabled={isReadOnly}
                                  value={config.dependencyValue || ''}
                                  onChange={(e) => updateFieldConfig(fieldName, { dependencyValue: e.target.value })}
                                  placeholder="留空则任意值 (e.g. true)"
                                  className="block w-full text-xs rounded-md border-amber-300 focus:border-amber-500 focus:ring-amber-500 py-1 placeholder-gray-400 disabled:bg-gray-100"
                                  title="输入特定值(如 true)时才触发必填；留空则表示只要有值即触发"
                               />
                          </div>
                      </div>
                  ) : (
                      <span className="text-gray-300 text-xs">-</span>
                  )}
              </td>
              <td className="px-4 py-3 w-1/4 align-top">
                  <input
                      type="text"
                      disabled={isReadOnly}
                      value={config.defaultValue || ''}
                      onChange={(e) => updateFieldConfig(fieldName, { defaultValue: e.target.value })}
                      placeholder="无默认值"
                      className="block w-full text-xs rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 py-1.5 disabled:bg-gray-100"
                  />
              </td>
          </tr>
      );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {isReadOnly ? '查看表单字段定义详情' : (initialData && !isCopyMode ? '编辑表单字段定义' : '新建表单字段定义')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col gap-6">
          
          <form id="fieldDefinitionForm" onSubmit={handleSubmit} className="contents">
            
            {/* Client Selection */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                    委托客户 (Client) <span className="text-red-500">*</span>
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
                <div className="mt-4 bg-blue-50 p-3 rounded text-xs text-blue-800 border border-blue-100 flex gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5"/>
                    <div>
                        <p className="font-semibold mb-1">功能说明:</p>
                        <p>定义该客户委托单的字段属性。支持配置必填项、关联必填逻辑及系统默认值。</p>
                        <p className="mt-1">例如：当 <span className="font-mono bg-blue-100 px-1 rounded">Consignee</span> 有值时，<span className="font-mono bg-blue-100 px-1 rounded">Notify Party</span> 必填。</p>
                    </div>
                </div>
            </div>

            {/* Groups */}
            <div className="space-y-4">
                {FIELD_GROUPS.map(group => {
                    const isExpanded = expandedGroups[group.key];
                    
                    return (
                        <div key={group.key} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                            <div 
                                className="bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer select-none"
                                onClick={() => toggleGroupExpand(group.key)}
                            >
                                <div className="flex items-center gap-2">
                                    {isExpanded ? <ChevronDown size={18} className="text-gray-500"/> : <ChevronRight size={18} className="text-gray-500"/>}
                                    <span className="font-bold text-gray-800">{group.label}</span>
                                </div>
                                <div className="text-xs text-gray-400">
                                    {group.fields.length} 个字段
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="border-t border-gray-200">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">字段名称</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">必填属性</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">关联逻辑 (Conditional)</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">默认值 (Default)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white">
                                            {group.fields.map(field => renderFieldRow(field))}
                                        </tbody>
                                    </table>
                                    
                                    {/* Add Field Footer */}
                                    {!isReadOnly && (
                                        <div className="bg-gray-50 px-4 py-2 border-t border-gray-100">
                                            {addingToGroup === group.key ? (
                                                <div className="flex items-center gap-2 animate-fade-in">
                                                    <input 
                                                        autoFocus
                                                        type="text" 
                                                        className="text-xs border-gray-300 rounded px-2 py-1 w-48 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder="输入新字段名称..."
                                                        value={newFieldName}
                                                        onChange={(e) => setNewFieldName(e.target.value)}
                                                    />
                                                    <button 
                                                        type="button"
                                                        onClick={() => handleAddCustomField(group.key)}
                                                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                                                    >
                                                        确认
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={() => { setAddingToGroup(null); setNewFieldName(''); }}
                                                        className="text-xs text-gray-500 hover:text-gray-700"
                                                    >
                                                        取消
                                                    </button>
                                                </div>
                                            ) : (
                                                <button 
                                                    type="button"
                                                    onClick={() => setAddingToGroup(group.key)}
                                                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
                                                >
                                                    <Plus size={14}/> 新增字段
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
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
                form="fieldDefinitionForm"
                className="px-4 py-2 text-sm font-medium text-white bg-primary border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {isCopyMode ? '创建定义' : (initialData ? '保存修改' : '创建定义')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
