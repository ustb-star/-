
import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Edit } from 'lucide-react';
import { Client, Rule, RuleFormData } from '../types';
import { TagInput } from './TagInput';

interface RuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RuleFormData) => void;
  initialData?: Rule | null;
  clients: Client[];
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

export const RuleModal: React.FC<RuleModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  clients,
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<RuleFormData>({
    clientId: '',
    senderKeywords: [],
    subjectKeywords: [],
    bodyKeywords: [],
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          clientId: initialData.clientId,
          senderKeywords: initialData.senderKeywords,
          subjectKeywords: initialData.subjectKeywords,
          bodyKeywords: initialData.bodyKeywords,
        });
      } else {
        setFormData({
          clientId: '',
          senderKeywords: [],
          subjectKeywords: [],
          bodyKeywords: [],
        });
      }
    }
  }, [isOpen, initialData]);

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
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {isReadOnly ? '查看规则详情' : (initialData ? '编辑规则' : '新建判断规则')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
            
          {/* Logic Explanation Box */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-md p-4 flex gap-3">
             <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={20} />
             <div className="text-sm text-blue-700">
                <p className="font-semibold mb-1">逻辑说明:</p>
                <ul className="list-disc pl-4 space-y-1">
                    <li>不同<strong>字段之间</strong>（发件人、主题、正文）为 <span className="font-bold bg-blue-100 px-1 rounded">且 (AND)</span> 关系。必须同时满足所有填写的字段条件。</li>
                    <li>同一<strong>字段内部</strong>的关键词为 <span className="font-bold bg-blue-100 px-1 rounded">或 (OR)</span> 关系。只要匹配其中任意一个关键词即可。</li>
                </ul>
             </div>
          </div>

          <form id="ruleForm" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Client Selection */}
            <div>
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
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.name} (ID: {client.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-gray-200 pt-6">
                <h3 className="text-md font-medium text-gray-900 mb-4">匹配条件</h3>
                
                {/* Sender Keywords */}
                <TagInput
                    label="发件人关键词 (Sender Keywords)"
                    placeholder="例如：@company.com, support@vendor.com"
                    helperText="支持邮箱后缀或完整邮箱地址。按回车键添加。"
                    tags={formData.senderKeywords}
                    onChange={(tags) => setFormData({ ...formData, senderKeywords: tags })}
                    readOnly={isReadOnly}
                />

                {/* Subject Keywords */}
                <TagInput
                    label="主题关键词 (Subject Keywords)"
                    placeholder="例如：发票, 报价单, 紧急"
                    helperText="只要邮件主题包含这些词组中的任意一个即匹配。"
                    tags={formData.subjectKeywords}
                    onChange={(tags) => setFormData({ ...formData, subjectKeywords: tags })}
                    readOnly={isReadOnly}
                />

                {/* Body Keywords */}
                <TagInput
                    label="正文关键词 (Body Keywords)"
                    placeholder="例如：'发自我的 iPhone', '诚挚问候'"
                    helperText="只要邮件正文包含这些词组中的任意一个即匹配。"
                    tags={formData.bodyKeywords}
                    onChange={(tags) => setFormData({ ...formData, bodyKeywords: tags })}
                    readOnly={isReadOnly}
                />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-gray-50 rounded-b-lg">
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
                form="ruleForm"
                className="px-4 py-2 text-sm font-medium text-white bg-primary border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {initialData ? '保存修改' : '创建规则'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
