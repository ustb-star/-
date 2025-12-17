
import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, AlertCircle, Edit } from 'lucide-react';
import { Client, IntentRule, IntentRuleFormData, IntentRuleGroup } from '../types';
import { TagInput } from './TagInput';

interface IntentRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: IntentRuleFormData) => void;
  initialData?: IntentRule | null; // If null, it's create mode
  isCopyMode?: boolean; // If true, we are copying (pre-fill data but clear client)
  clients: Client[];
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

export const IntentRuleModal: React.FC<IntentRuleModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isCopyMode = false,
  clients,
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<IntentRuleFormData>({
    clientId: '',
    groups: [],
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          // If copy mode, clear client ID to force selection
          clientId: isCopyMode ? '' : initialData.clientId,
          // Deep copy groups to avoid reference issues
          groups: initialData.groups.map(g => ({...g, senderKeywords: [...g.senderKeywords]})),
        });
      } else {
        // Default with one empty group for convenience
        setFormData({
          clientId: '',
          groups: [{
            id: Date.now().toString(),
            senderKeywords: [],
            subjectRegex: '',
            bodyRegex: ''
          }],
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
    if (!formData.clientId) {
        alert("请选择委托客户");
        return;
    }
    if (formData.groups.length === 0) {
        alert("请至少添加一组规则");
        return;
    }
    onSubmit(formData);
  };

  const addGroup = () => {
    setFormData(prev => ({
        ...prev,
        groups: [...prev.groups, {
            id: Date.now().toString(),
            senderKeywords: [],
            subjectRegex: '',
            bodyRegex: ''
        }]
    }));
  };

  const removeGroup = (groupId: string) => {
      setFormData(prev => ({
          ...prev,
          groups: prev.groups.filter(g => g.id !== groupId)
      }));
  };

  const updateGroup = (groupId: string, field: keyof IntentRuleGroup, value: any) => {
      setFormData(prev => ({
          ...prev,
          groups: prev.groups.map(g => g.id === groupId ? { ...g, [field]: value } : g)
      }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {isReadOnly ? '查看意图规则详情' : (initialData && !isCopyMode ? '编辑委托意图规则' : '新建委托意图规则')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
            
          {/* Logic Explanation Box */}
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-md p-4 flex gap-3 text-amber-800">
             <AlertCircle className="shrink-0 mt-0.5" size={20} />
             <div className="text-sm">
                <p className="font-semibold mb-1">规则逻辑说明:</p>
                <ul className="list-disc pl-4 space-y-1">
                    <li>支持添加多组规则，<strong>组间</strong>为 <span className="font-bold bg-amber-200 px-1 rounded">或 (OR)</span> 关系。满足任意一组即判定为订舱委托。</li>
                    <li>每组规则<strong>组内</strong>为 <span className="font-bold bg-amber-200 px-1 rounded">且 (AND)</span> 关系。需同时满足该组内填写的发件人、主题及正文条件。</li>
                </ul>
             </div>
          </div>

          <form id="intentRuleForm" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Client Selection */}
            <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                委托客户 (必填) <span className="text-red-500">*</span>
              </label>
              <select
                required
                disabled={isReadOnly}
                value={formData.clientId}
                onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                className="block w-full rounded-md border-gray-300 border p-2.5 shadow-sm focus:border-primary focus:ring-primary sm:text-sm disabled:bg-gray-100 disabled:text-gray-500"
              >
                <option value="">请选择客户...</option>
                <option value="ALL" className="font-bold text-blue-600">通用 (适用于所有未单独配置的客户)</option>
                <optgroup label="指定客户">
                    {clients.map(client => (
                    <option key={client.id} value={client.id}>
                        {client.name} (ID: {client.id})
                    </option>
                    ))}
                </optgroup>
              </select>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-md font-medium text-gray-900">规则组配置</h3>
                    {!isReadOnly && (
                      <button
                          type="button"
                          onClick={addGroup}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-primary hover:bg-blue-700 focus:outline-none"
                      >
                          <Plus size={14} className="mr-1" /> 添加规则组
                      </button>
                    )}
                </div>

                {formData.groups.map((group, index) => (
                    <div key={group.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                            <span className="text-sm font-bold text-gray-700">规则组 #{index + 1}</span>
                            {!isReadOnly && formData.groups.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeGroup(group.id)}
                                    className="text-red-500 hover:text-red-700 text-xs flex items-center"
                                >
                                    <Trash2 size={14} className="mr-1" /> 删除该组
                                </button>
                            )}
                        </div>
                        <div className="p-4 space-y-4">
                            {/* Sender Keywords */}
                            <TagInput
                                label="发件人关键词 (Sender Keywords)"
                                placeholder="支持邮箱后缀或完整邮箱地址"
                                tags={group.senderKeywords}
                                onChange={(tags) => updateGroup(group.id, 'senderKeywords', tags)}
                                readOnly={isReadOnly}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Subject Regex */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        主题正则表达式 (Subject Regex)
                                    </label>
                                    <input
                                        type="text"
                                        disabled={isReadOnly}
                                        className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm font-mono text-sm disabled:bg-gray-100 disabled:text-gray-500"
                                        placeholder="例如：^Booking.*"
                                        value={group.subjectRegex}
                                        onChange={(e) => updateGroup(group.id, 'subjectRegex', e.target.value)}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">留空则不限制。支持标准正则表达式。</p>
                                </div>

                                {/* Body Regex */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        正文正则表达式 (Body Regex)
                                    </label>
                                    <input
                                        type="text"
                                        disabled={isReadOnly}
                                        className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm font-mono text-sm disabled:bg-gray-100 disabled:text-gray-500"
                                        placeholder="例如：Booking Request|Order"
                                        value={group.bodyRegex}
                                        onChange={(e) => updateGroup(group.id, 'bodyRegex', e.target.value)}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">留空则不限制。</p>
                                </div>
                            </div>
                        </div>
                        {/* Visual OR separator if not last item */}
                        {index < formData.groups.length - 1 && (
                            <div className="relative h-6 bg-gray-50">
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="bg-gray-200 text-gray-500 px-2 py-0.5 rounded text-xs font-bold uppercase">OR</span>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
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
                form="intentRuleForm"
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
