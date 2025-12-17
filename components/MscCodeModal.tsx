
import React, { useState, useEffect } from 'react';
import { X, Globe, Save, Edit } from 'lucide-react';
import { MscCode, MscCodeFormData } from '../types';

interface MscCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MscCodeFormData) => void;
  initialData?: MscCode | null;
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

export const MscCodeModal: React.FC<MscCodeModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<MscCodeFormData>({
    name: '',
    address: '',
    city: '',
    mscCode: '',
    sctNumber: ''
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          name: initialData.name,
          address: initialData.address || '',
          city: initialData.city || '',
          mscCode: initialData.mscCode,
          sctNumber: initialData.sctNumber || ''
        });
      } else {
        setFormData({
          name: '',
          address: '',
          city: '',
          mscCode: '',
          sctNumber: ''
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
    
    // Validation
    if (!formData.name.trim()) {
        alert("请输入名称 (Name)");
        return;
    }
    if (!formData.mscCode.trim()) {
        alert("请输入 MSCCODE");
        return;
    }

    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Globe size={24} className="text-blue-600"/>
            {isReadOnly ? '查看 MSCCODE 详情' : (initialData ? '编辑 MSCCODE' : '新建 MSCCODE')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <form id="mscCodeForm" onSubmit={handleSubmit} className="space-y-5">
            
            {/* Name */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Name (必填) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                disabled={isReadOnly}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                placeholder="e.g. SHANGHAI PORT..."
              />
            </div>

            {/* MSCCODE */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                MSCCODE (必填) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                disabled={isReadOnly}
                value={formData.mscCode}
                onChange={(e) => setFormData({ ...formData, mscCode: e.target.value })}
                className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100 font-mono"
                placeholder="e.g. CN SHA"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address (非必填)
              </label>
              <textarea
                rows={3}
                disabled={isReadOnly}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                placeholder="详细地址..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* City */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        City (非必填)
                    </label>
                    <input
                        type="text"
                        disabled={isReadOnly}
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                        placeholder="e.g. Shanghai"
                    />
                </div>

                {/* SCT Number */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        SCT Number (非必填)
                    </label>
                    <input
                        type="text"
                        disabled={isReadOnly}
                        value={formData.sctNumber}
                        onChange={(e) => setFormData({ ...formData, sctNumber: e.target.value })}
                        className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                        placeholder="e.g. 123456"
                    />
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
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none"
              >
                取消
              </button>
              <button
                type="submit"
                form="mscCodeForm"
                className="px-4 py-2 text-sm font-medium text-white bg-primary border border-transparent rounded-md hover:bg-blue-700 focus:outline-none flex items-center gap-2"
              >
                <Save size={16} />
                {initialData ? '保存修改' : '立即创建'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
