
import React, { useState, useEffect } from 'react';
import { X, UserCheck, Plus, Trash2, AlertTriangle, Edit } from 'lucide-react';
import { Client, AuditRule, AuditRuleFormData, FIELD_GROUPS } from '../types';

interface User {
    id: string;
    name: string;
}

interface AuditRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AuditRuleFormData) => void;
  initialData?: AuditRule | null;
  isCopyMode?: boolean;
  clients: Client[];
  users: User[];
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

export const AuditRuleModal: React.FC<AuditRuleModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isCopyMode = false,
  clients,
  users,
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<AuditRuleFormData>({
    soleFollowUpPersonId: '',
    collaboratorIds: [],
    clientId: '',
    hasExtraRules: false, // Default: Sole Responsibility = Yes (so hasExtra = false)
    ruleGroups: []
  });

  const availableFields = FIELD_GROUPS.flatMap(g => g.fields);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          soleFollowUpPersonId: initialData.soleFollowUpPersonId || '',
          collaboratorIds: initialData.collaboratorIds || [],
          clientId: isCopyMode ? '' : (initialData.clientId || ''),
          hasExtraRules: initialData.hasExtraRules,
          ruleGroups: initialData.ruleGroups ? initialData.ruleGroups.map(g => ({...g, conditions: [...g.conditions]})) : []
        });
      } else {
        setFormData({
            soleFollowUpPersonId: '',
            collaboratorIds: [],
            clientId: '',
            hasExtraRules: false,
            ruleGroups: []
        });
      }
    }
  }, [isOpen, initialData, isCopyMode]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
        onClose();
        return;
    }

    // 1. Validate Personnel
    if (!formData.soleFollowUpPersonId) {
        alert("请选择指定跟进人 (必填)");
        return;
    }

    // 2. Validate Type specific logic
    if (!formData.clientId) {
        alert("请选择委托客户");
        return;
    }
    if (formData.hasExtraRules) {
        if (formData.ruleGroups.length === 0) {
            alert("非独立负责模式下，请至少配置一组匹配规则");
            return;
        }
        for (const group of formData.ruleGroups) {
            if (group.conditions.length === 0) {
                alert("匹配规则组必须包含至少一个条件");
                return;
            }
        }
    }
    
    onSubmit(formData);
  };

  // Logic Helpers
  const isUniversalScope = () => {
      return formData.clientId === 'ALL';
  };

  const handleClientChange = (val: string) => {
      setFormData(prev => ({
          ...prev,
          clientId: val,
          // If Universal Client: Clear Collaborators, Force Sole Responsibility (hasExtra = false)
          collaboratorIds: val === 'ALL' ? [] : prev.collaboratorIds,
          hasExtraRules: val === 'ALL' ? false : prev.hasExtraRules,
          ruleGroups: val === 'ALL' ? [] : prev.ruleGroups
      }));
  };

  // Helper Functions (Rule Groups)
  const addRuleGroup = () => {
      setFormData(prev => ({
          ...prev,
          ruleGroups: [...prev.ruleGroups, {
              id: Date.now().toString(),
              conditions: [{ field: availableFields[0], value: '' }]
          }]
      }));
  };

  const removeRuleGroup = (groupId: string) => {
      setFormData(prev => ({
          ...prev,
          ruleGroups: prev.ruleGroups.filter(g => g.id !== groupId)
      }));
  };

  const addCondition = (groupId: string) => {
      setFormData(prev => ({
          ...prev,
          ruleGroups: prev.ruleGroups.map(g => g.id === groupId ? {
              ...g,
              conditions: [...g.conditions, { field: availableFields[0], value: '' }]
          } : g)
      }));
  };

  const removeCondition = (groupId: string, condIndex: number) => {
      setFormData(prev => ({
          ...prev,
          ruleGroups: prev.ruleGroups.map(g => g.id === groupId ? {
              ...g,
              conditions: g.conditions.filter((_, idx) => idx !== condIndex)
          } : g)
      }));
  };

  const updateCondition = (groupId: string, condIndex: number, field: keyof typeof formData.ruleGroups[0]['conditions'][0], value: string) => {
      setFormData(prev => ({
          ...prev,
          ruleGroups: prev.ruleGroups.map(g => g.id === groupId ? {
              ...g,
              conditions: g.conditions.map((c, idx) => idx === condIndex ? { ...c, [field]: value } : c)
          } : g)
      }));
  };

  const addCollaborator = (userId: string) => {
      if (!userId) return;
      setFormData(prev => ({
          ...prev,
          collaboratorIds: prev.collaboratorIds.includes(userId) ? prev.collaboratorIds : [...prev.collaboratorIds, userId]
      }));
  };

  const removeCollaborator = (userId: string) => {
      setFormData(prev => ({
          ...prev,
          collaboratorIds: prev.collaboratorIds.filter(id => id !== userId)
      }));
  };

  const availableCollaborators = users.filter(u => !formData.collaboratorIds.includes(u.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <UserCheck size={24} className="text-blue-600"/>
            {isReadOnly ? '查看审核分配规则' : (initialData && !isCopyMode ? '编辑审核分配规则' : '新建审核分配规则')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col gap-6">
          <form id="auditRuleForm" onSubmit={handleSubmit} className="contents">
            
            {/* 1. Personnel Configuration (First Step) */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-2">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">1</div>
                    <label className="text-sm font-bold text-gray-800">
                        审核人配置 (Personnel)
                    </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Default Follow-up Person */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            选择跟进人 (Follow-up) <span className="text-red-500">*</span>
                        </label>
                        <select
                            required
                            disabled={isReadOnly}
                            value={formData.soleFollowUpPersonId}
                            onChange={(e) => setFormData({...formData, soleFollowUpPersonId: e.target.value})}
                            className="block w-full rounded-md border-blue-300 border p-2.5 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                        >
                            <option value="">-- 请选择 --</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                            ))}
                        </select>
                        <p className="mt-1 text-xs text-gray-500">
                            分配规则的唯一负责人。
                        </p>
                    </div>

                    {/* Collaborators */}
                    <div>
                        <label className={`block text-sm font-medium text-gray-700 mb-2 ${isUniversalScope() ? 'text-gray-400' : ''}`}>
                            选择协作人 (Collaborators) <span className="text-gray-400 font-normal ml-2">选填，可多选</span>
                        </label>
                        
                        {isUniversalScope() ? (
                             <div className="flex items-center justify-center p-2 bg-gray-100 rounded border border-dashed border-gray-300 text-xs text-gray-400 h-[80px]">
                                <AlertTriangle size={12} className="mr-1"/> 范围为“通用”时，协作人清空且不可选
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="flex flex-wrap gap-2 min-h-[38px] p-1 border border-gray-200 rounded-md bg-gray-50">
                                    {formData.collaboratorIds.map(id => {
                                        const user = users.find(u => u.id === id);
                                        return (
                                            <span key={id} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-white text-gray-700 border border-gray-300 shadow-sm">
                                                {user?.name}
                                                {!isReadOnly && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeCollaborator(id)}
                                                        className="ml-1.5 text-gray-400 hover:text-red-500 focus:outline-none"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                )}
                                            </span>
                                        );
                                    })}
                                    {formData.collaboratorIds.length === 0 && <span className="text-xs text-gray-400 italic p-1">暂无协作人</span>}
                                </div>
                                {!isReadOnly && (
                                    <div className="w-full">
                                        <select
                                            className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm text-gray-600 bg-white"
                                            onChange={(e) => { addCollaborator(e.target.value); e.target.value = ""; }}
                                            value=""
                                        >
                                            <option value="" disabled>+ 添加协作人...</option>
                                            {availableCollaborators.map(user => (
                                                <option key={user.id} value={user.id}>{user.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. Scope Configuration (Second Step) */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-2">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">2</div>
                        <label className="text-sm font-bold text-gray-800">
                            分配范围 (Scope)
                        </label>
                    </div>
                </div>
                
                {/* CLIENT TYPE FORM */}
                <div className="space-y-4 animate-fade-in">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            选择委托客户 (Client) <span className="text-red-500">*</span>
                        </label>
                        <select
                            required
                            disabled={isReadOnly}
                            value={formData.clientId}
                            onChange={(e) => handleClientChange(e.target.value)}
                            className="block w-full rounded-md border-gray-300 border p-2.5 shadow-sm focus:border-purple-500 focus:ring-purple-500 sm:text-sm disabled:bg-gray-100"
                        >
                            <option value="">-- 请选择 --</option>
                            <option value="ALL" className="font-bold text-blue-600">通用 (适用于不选具体客户时)</option>
                            <optgroup label="具体客户">
                                {clients.map(client => (
                                <option key={client.id} value={client.id}>
                                    {client.name} (ID: {client.id})
                                </option>
                                ))}
                            </optgroup>
                        </select>
                    </div>

                    {/* Sole Responsibility Logic - Only for Specific Client */}
                    {formData.clientId && formData.clientId !== 'ALL' && (
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-3">
                                <label className="text-sm font-medium text-gray-800">
                                    是否独立负责该委托客户？
                                </label>
                                <div className="flex items-center bg-white rounded-lg p-1 border border-gray-200">
                                    <button
                                        type="button"
                                        disabled={isReadOnly}
                                        onClick={() => setFormData({...formData, hasExtraRules: false})}
                                        className={`px-3 py-1 text-xs font-medium rounded transition-all 
                                            ${!formData.hasExtraRules ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        是 (默认)
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isReadOnly}
                                        onClick={() => setFormData({...formData, hasExtraRules: true})}
                                        className={`px-3 py-1 text-xs font-medium rounded transition-all 
                                            ${formData.hasExtraRules ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        否 (额外的)
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mb-2">
                                {formData.hasExtraRules 
                                    ? "选择“否”时，需配置额外的匹配条件。只有满足条件的订单才分配给该负责人。"
                                    : "选择“是”时，该客户的所有订单均分配给该负责人。"}
                            </p>

                            {/* Extra Rules Area */}
                            {formData.hasExtraRules && (
                                <div className="space-y-3 mt-4 border-t border-gray-200 pt-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-gray-700">匹配规则配置</span>
                                        {!isReadOnly && (
                                            <button
                                                type="button"
                                                onClick={addRuleGroup}
                                                className="inline-flex items-center px-2 py-1 text-xs font-medium rounded text-blue-600 hover:bg-blue-50"
                                            >
                                                <Plus size={12} className="mr-1" /> 添加规则
                                            </button>
                                        )}
                                    </div>

                                    {formData.ruleGroups.length === 0 && (
                                        <div className="text-center py-4 border border-dashed border-gray-300 rounded bg-white text-gray-400 text-xs">
                                            请添加匹配规则
                                        </div>
                                    )}

                                    {formData.ruleGroups.map((group, gIndex) => (
                                        <div key={group.id} className="bg-white border border-gray-200 rounded p-3 relative">
                                            {!isReadOnly && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeRuleGroup(group.id)}
                                                    className="absolute top-2 right-2 text-gray-400 hover:text-red-600"
                                                >
                                                    <Trash2 size={12}/>
                                                </button>
                                            )}
                                            <div className="space-y-2">
                                                {group.conditions.map((cond, cIndex) => (
                                                    <div key={cIndex} className="flex gap-2 items-center">
                                                        <select
                                                            disabled={isReadOnly}
                                                            className="w-1/3 text-xs border-gray-300 rounded focus:ring-purple-500 focus:border-purple-500 bg-gray-50"
                                                            value={cond.field}
                                                            onChange={(e) => updateCondition(group.id, cIndex, 'field', e.target.value)}
                                                        >
                                                            {availableFields.map(f => <option key={f} value={f}>{f}</option>)}
                                                        </select>
                                                        <span className="text-gray-400 text-xs">=</span>
                                                        <input
                                                            type="text"
                                                            disabled={isReadOnly}
                                                            className="flex-1 text-xs border-gray-300 rounded focus:ring-purple-500 focus:border-purple-500"
                                                            placeholder="对应值..."
                                                            value={cond.value}
                                                            onChange={(e) => updateCondition(group.id, cIndex, 'value', e.target.value)}
                                                        />
                                                        {!isReadOnly && group.conditions.length > 1 && (
                                                            <button type="button" onClick={() => removeCondition(group.id, cIndex)} className="text-gray-400 hover:text-red-500">
                                                                <X size={12}/>
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                                {!isReadOnly && (
                                                    <button type="button" onClick={() => addCondition(group.id)} className="text-xs text-blue-500 hover:underline mt-1 block">
                                                        + 添加字段
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    
                    {formData.clientId === 'ALL' && (
                            <div className="flex items-center justify-center p-2 bg-gray-100 rounded border border-dashed border-gray-300 text-xs text-gray-400">
                            <AlertTriangle size={12} className="mr-1"/> 客户为“通用”时，强制独立负责
                        </div>
                    )}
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
                form="auditRuleForm"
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
