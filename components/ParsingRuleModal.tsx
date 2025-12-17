
import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CheckSquare, Square, Play, RefreshCw, Key, Hash, ShieldCheck, User, ChevronDown, ChevronUp, FileJson, Plus, Trash2, List, Edit } from 'lucide-react';
import { Client, ParsingRule, ParsingRuleFormData, DelegateMethod, FIELD_GROUPS, ParsingDefaultValue } from '../types';
import { ContainerInfoInput } from './ContainerInfoInput';

interface ParsingRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ParsingRuleFormData) => void;
  initialData?: ParsingRule | null;
  isCopyMode?: boolean;
  clients: Client[];
  isReadOnly?: boolean;
  onSwitchToEdit?: () => void;
}

export const ParsingRuleModal: React.FC<ParsingRuleModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData, 
  isCopyMode = false,
  clients,
  isReadOnly = false,
  onSwitchToEdit
}) => {
  const [formData, setFormData] = useState<ParsingRuleFormData>({
    clientId: '',
    methods: ['EMAIL'],
    hasBranches: false,
    agentEmployeeId: '',
    agentChannelId: '',
    agentToken: '',
    textPrompt: '',
    imagePrompt: '',
    parsingDefaults: [],
    pythonCode: ''
  });

  // Debugging State
  const [debugText, setDebugText] = useState('');
  const [isDebugLoading, setIsDebugLoading] = useState(false);
  const [debugResult, setDebugResult] = useState<string | null>(null);

  // UI State
  const [isPythonOpen, setIsPythonOpen] = useState(false);
  const [addingDefaultToGroup, setAddingDefaultToGroup] = useState<string | null>(null);
  const [newDefaultField, setNewDefaultField] = useState<{name: string, value: string}>({name: '', value: ''});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          clientId: isCopyMode ? '' : initialData.clientId,
          methods: initialData.methods,
          hasBranches: initialData.hasBranches,
          agentEmployeeId: initialData.agentEmployeeId || '',
          agentChannelId: initialData.agentChannelId || '',
          agentToken: initialData.agentToken || '',
          textPrompt: initialData.textPrompt,
          imagePrompt: initialData.imagePrompt,
          parsingDefaults: initialData.parsingDefaults || [],
          pythonCode: initialData.pythonCode
        });
        setIsPythonOpen(false); 
      } else {
        setFormData({
          clientId: '',
          methods: ['EMAIL', 'FILE'],
          hasBranches: false,
          agentEmployeeId: '',
          agentChannelId: '',
          agentToken: '',
          textPrompt: '',
          imagePrompt: '',
          parsingDefaults: [],
          pythonCode: ''
        });
        setIsPythonOpen(false);
      }
      setDebugResult(null);
      setDebugText('');
      setAddingDefaultToGroup(null);
      setNewDefaultField({name: '', value: ''});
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
    if (formData.methods.length === 0) {
        alert("请至少选择一种委托方式");
        return;
    }
    if (formData.hasBranches) {
        if (!formData.agentEmployeeId || !formData.agentChannelId || !formData.agentToken) {
            alert("开启多情况分支时，必须完整填写 Agent 授权信息");
            return;
        }
    }
    onSubmit(formData);
  };

  const toggleMethod = (method: DelegateMethod) => {
      if (isReadOnly) return;
      setFormData(prev => {
          const newMethods = prev.methods.includes(method)
            ? prev.methods.filter(m => m !== method)
            : [...prev.methods, method];
          return { ...prev, methods: newMethods };
      });
  };

  const handleAddDefault = (groupKey: string) => {
      if (!newDefaultField.name) return;
      
      setFormData(prev => ({
          ...prev,
          parsingDefaults: [...prev.parsingDefaults, {
              group: groupKey,
              fieldName: newDefaultField.name,
              value: newDefaultField.value
          }]
      }));
      setAddingDefaultToGroup(null);
      setNewDefaultField({name: '', value: ''});
  };

  const handleRemoveDefault = (index: number) => {
      setFormData(prev => ({
          ...prev,
          parsingDefaults: prev.parsingDefaults.filter((_, i) => i !== index)
      }));
  };

  const handleUpdateDefaultValue = (index: number, val: string) => {
      setFormData(prev => ({
          ...prev,
          parsingDefaults: prev.parsingDefaults.map((item, i) => i === index ? { ...item, value: val } : item)
      }));
  };

  const handleDebug = () => {
      if (!debugText.trim()) {
          alert("请输入调试文本内容");
          return;
      }
      setIsDebugLoading(true);
      setDebugResult(null);
      
      // Simulate API call
      setTimeout(() => {
          setIsDebugLoading(false);
          setDebugResult(JSON.stringify({
              status: "success",
              parsed_data: {
                  shipper: "MOCK SHIPPER LTD",
                  consignee: "MOCK CONSIGNEE INC",
                  pol: "SHANGHAI",
                  pod: "LOS ANGELES",
                  cargo_desc: "ELECTRONICS",
                  detected_intent: formData.hasBranches ? "Branch A (General Cargo)" : "Standard Parsing"
              },
              applied_defaults: formData.parsingDefaults.map(d => `${d.fieldName}=${d.value}`),
              processing_time: "1.2s"
          }, null, 2));
      }, 1500);
  };

  // Show image prompt if EMAIL is selected.
  const showImagePrompt = formData.methods.includes('EMAIL');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {isReadOnly ? '查看解析规则详情' : (initialData && !isCopyMode ? '编辑内容解析规则' : '新建内容解析规则')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
            
          <form id="parsingRuleForm" onSubmit={handleSubmit} className="space-y-6">
            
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

            {/* Methods & Branching */}
            <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm space-y-4">
                <div>
                    <span className="block text-sm font-medium text-gray-700 mb-2">委托方式 (Delegate Method) <span className="text-red-500">*</span></span>
                    <div className="flex gap-4">
                        <label className={`flex items-center gap-2 cursor-pointer ${isReadOnly ? 'pointer-events-none opacity-80' : ''}`}>
                            <input 
                                type="checkbox" 
                                disabled={isReadOnly}
                                checked={formData.methods.includes('EMAIL')}
                                onChange={() => toggleMethod('EMAIL')}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300 disabled:text-gray-400"
                            />
                            <span className="text-sm text-gray-700">邮件 (Email)</span>
                        </label>
                        <label className={`flex items-center gap-2 cursor-pointer ${isReadOnly ? 'pointer-events-none opacity-80' : ''}`}>
                            <input 
                                type="checkbox" 
                                disabled={isReadOnly}
                                checked={formData.methods.includes('FILE')}
                                onChange={() => toggleMethod('FILE')}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300 disabled:text-gray-400"
                            />
                            <span className="text-sm text-gray-700">文件 (File)</span>
                        </label>
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                    <label className={`flex items-center gap-2 cursor-pointer ${isReadOnly ? 'pointer-events-none' : ''}`}>
                        {/* Toggle Button: Green when active */}
                        <div 
                            className={`w-10 h-5 flex items-center bg-gray-300 rounded-full p-1 duration-300 ease-in-out ${!isReadOnly && 'cursor-pointer'} ${formData.hasBranches ? 'bg-green-600' : ''} ${isReadOnly ? 'opacity-70' : ''}`} 
                            onClick={() => !isReadOnly && setFormData({...formData, hasBranches: !formData.hasBranches})}
                        >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ease-in-out ${formData.hasBranches ? 'translate-x-5' : ''}`}></div>
                        </div>
                        <span className="text-sm font-medium text-gray-700 select-none">是否存在多情况分支 (Multi-situation Branching)</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-12">
                        {formData.hasBranches ? 
                            <span className="text-green-600 font-medium">已启用多分支模式，将使用下方配置的独立 Agent 进行解析。</span> : 
                            "未启用。将使用系统固定 Agent 读取下方提示词规则进行解析。"
                        }
                    </p>
                </div>

                {/* Conditional Agent Config */}
                {formData.hasBranches && (
                    <div className="mt-4 p-4 bg-green-50 rounded-md border border-green-200 animate-fade-in">
                        <h4 className="text-sm font-bold text-green-800 mb-3 flex items-center gap-2">
                            <ShieldCheck size={16}/> 独立 Agent 授权配置
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-green-700 mb-1 flex items-center gap-1">
                                    <User size={12}/> 数字员工 ID (Employee ID)
                                </label>
                                <input
                                    type="text"
                                    disabled={isReadOnly}
                                    required={formData.hasBranches}
                                    className="block w-full rounded-md border-green-300 border p-2 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-xs disabled:bg-gray-100 disabled:text-gray-500"
                                    placeholder="e.g. emp_12345"
                                    value={formData.agentEmployeeId}
                                    onChange={(e) => setFormData({ ...formData, agentEmployeeId: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-700 mb-1 flex items-center gap-1">
                                    <Hash size={12}/> 渠道 ID (Channel ID)
                                </label>
                                <input
                                    type="text"
                                    disabled={isReadOnly}
                                    required={formData.hasBranches}
                                    className="block w-full rounded-md border-green-300 border p-2 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-xs disabled:bg-gray-100 disabled:text-gray-500"
                                    placeholder="e.g. ch_98765"
                                    value={formData.agentChannelId}
                                    onChange={(e) => setFormData({ ...formData, agentChannelId: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-green-700 mb-1 flex items-center gap-1">
                                    <Key size={12}/> 渠道凭证 (Token)
                                </label>
                                <input
                                    type="password"
                                    disabled={isReadOnly}
                                    required={formData.hasBranches}
                                    className="block w-full rounded-md border-green-300 border p-2 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-xs disabled:bg-gray-100 disabled:text-gray-500"
                                    placeholder="e.g. sk-..."
                                    value={formData.agentToken}
                                    onChange={(e) => setFormData({ ...formData, agentToken: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Prompts & Agent Debugging */}
            <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-md font-medium text-gray-900 border-b border-gray-100 pb-2">Prompt 配置</h3>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        文本内容提示词 (Text Content Prompt)
                    </label>
                    <textarea
                        rows={4}
                        disabled={isReadOnly}
                        className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm font-mono text-sm disabled:bg-gray-100 disabled:text-gray-500"
                        placeholder="输入用于解析邮件正文或文件文本内容的提示词..."
                        value={formData.textPrompt}
                        onChange={(e) => setFormData({ ...formData, textPrompt: e.target.value })}
                    />
                </div>

                {showImagePrompt && (
                    <div className="animate-fade-in">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            邮件正文图片提示词 (Email Body Image Prompt)
                        </label>
                        <textarea
                            rows={3}
                            disabled={isReadOnly}
                            className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm font-mono text-sm disabled:bg-gray-100 disabled:text-gray-500"
                            placeholder="输入用于解析邮件内嵌图片的提示词..."
                            value={formData.imagePrompt}
                            onChange={(e) => setFormData({ ...formData, imagePrompt: e.target.value })}
                        />
                    </div>
                )}

                {/* Agent Debugging (Moved Here) */}
                <div className="mt-4 border-t border-gray-100 pt-4">
                    <div className="bg-slate-50 p-4 rounded-md border border-slate-200 shadow-inner">
                        <h3 className="text-md font-bold text-slate-700 mb-3 flex items-center gap-2">
                            <Play size={18} className="text-blue-500"/> Agent 调试 (Agent Debugging)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">输入测试文本</label>
                                    <textarea
                                        rows={5}
                                        className="block w-full rounded-md border-slate-300 border p-2 text-xs font-mono focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="在此输入需要测试解析的邮件正文内容..."
                                        value={debugText}
                                        onChange={(e) => setDebugText(e.target.value)}
                                    />
                                </div>
                                {showImagePrompt && (
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">上传测试图片 (可选)</label>
                                        <input type="file" className="block w-full text-xs text-slate-500
                                        file:mr-2 file:py-1 file:px-2
                                        file:rounded-md file:border-0
                                        file:text-xs file:font-semibold
                                        file:bg-blue-50 file:text-blue-700
                                        hover:file:bg-blue-100
                                        "/>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={handleDebug}
                                    disabled={isDebugLoading}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isDebugLoading ? <RefreshCw className="animate-spin" size={16}/> : <Play size={16}/>}
                                    {isDebugLoading ? '解析中...' : '开始调试 (Run Debug)'}
                                </button>
                            </div>
                            <div className="relative">
                                <label className="block text-xs font-medium text-slate-500 mb-1">解析结果预览</label>
                                <div className="h-full min-h-[160px] bg-slate-900 rounded-md p-3 overflow-auto border border-slate-700">
                                    {debugResult ? (
                                        <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">{debugResult}</pre>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
                                            暂无结果，请运行调试...
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

             {/* System Default Values (Renamed from Parsing Failure Defaults) */}
             <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <h3 className="text-md font-medium text-gray-900">系统默认赋值 (System Default Values)</h3>
                    <span className="text-xs text-gray-500">配置字段的系统固定值。当智能解析结果为空时，将自动填充此值。</span>
                </div>
                
                <div className="space-y-4">
                    {FIELD_GROUPS.map((group) => {
                        const defaultsInGroup = formData.parsingDefaults.filter(d => d.group === group.key);
                        // Map index in original array to manage updates
                        const defaultsWithIndex = formData.parsingDefaults
                            .map((d, i) => ({ ...d, originalIndex: i }))
                            .filter(d => d.group === group.key);

                        return (
                            <div key={group.key} className="bg-gray-50 rounded-md border border-gray-200 overflow-hidden">
                                <div className="px-3 py-2 bg-gray-100 border-b border-gray-200 flex justify-between items-center">
                                    <span className="text-sm font-bold text-gray-700">{group.label}</span>
                                    {!isReadOnly && addingDefaultToGroup !== group.key && (
                                        <button 
                                            type="button" 
                                            onClick={() => setAddingDefaultToGroup(group.key)}
                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                        >
                                            <Plus size={12} /> 添加赋值
                                        </button>
                                    )}
                                </div>
                                
                                <div className="p-3 space-y-2">
                                    {defaultsWithIndex.length === 0 && addingDefaultToGroup !== group.key && (
                                        <div className="text-xs text-gray-400 italic text-center py-1">暂无系统赋值</div>
                                    )}
                                    
                                    {defaultsWithIndex.map((def) => (
                                        <div key={def.originalIndex} className={`flex items-start gap-2 ${def.fieldName === '箱型箱量 (Container Info)' ? 'flex-col bg-white p-2 border rounded border-blue-100' : ''}`}>
                                            <div className={`text-xs bg-white border border-gray-300 rounded px-2 py-1.5 text-gray-700 font-medium truncate ${def.fieldName === '箱型箱量 (Container Info)' ? 'w-full mb-1 border-none font-bold bg-transparent' : 'w-1/3'}`} title={def.fieldName}>
                                                {def.fieldName}
                                            </div>
                                            <div className="flex-1 w-full">
                                                {def.fieldName === '箱型箱量 (Container Info)' ? (
                                                     <div className={isReadOnly ? "pointer-events-none" : ""}>
                                                         <ContainerInfoInput 
                                                            value={def.value} 
                                                            onChange={(val) => handleUpdateDefaultValue(def.originalIndex, val)}
                                                         />
                                                     </div>
                                                ) : (
                                                    <input 
                                                        type="text" 
                                                        disabled={isReadOnly}
                                                        className="w-full text-xs border-gray-300 rounded px-2 py-1.5 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                                        placeholder="输入系统固定值..."
                                                        value={def.value}
                                                        onChange={(e) => handleUpdateDefaultValue(def.originalIndex, e.target.value)}
                                                    />
                                                )}
                                            </div>
                                            {!isReadOnly && (
                                                <button 
                                                    type="button"
                                                    onClick={() => handleRemoveDefault(def.originalIndex)}
                                                    className="text-gray-400 hover:text-red-500 p-1"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}

                                    {/* Add New Row */}
                                    {!isReadOnly && addingDefaultToGroup === group.key && (
                                        <div className="flex items-center gap-2 animate-fade-in bg-blue-50 p-2 rounded border border-blue-100">
                                            <div className="w-1/3 relative">
                                                <input 
                                                    type="text" 
                                                    autoFocus
                                                    list={`list-${group.key}`}
                                                    className="w-full text-xs border-blue-300 rounded px-2 py-1.5 focus:ring-blue-500 focus:border-blue-500"
                                                    placeholder="字段名..."
                                                    value={newDefaultField.name}
                                                    onChange={(e) => setNewDefaultField({...newDefaultField, name: e.target.value})}
                                                />
                                                <datalist id={`list-${group.key}`}>
                                                    {group.fields.map(f => <option key={f} value={f} />)}
                                                </datalist>
                                            </div>
                                            <div className="flex-1">
                                                {newDefaultField.name === '箱型箱量 (Container Info)' ? (
                                                    <div className="text-xs text-gray-500 italic px-2">
                                                        请点击确认后，在列表中配置详细参数
                                                    </div>
                                                ) : (
                                                    <input 
                                                        type="text" 
                                                        className="w-full text-xs border-blue-300 rounded px-2 py-1.5 focus:ring-blue-500 focus:border-blue-500"
                                                        placeholder="系统固定值..."
                                                        value={newDefaultField.value}
                                                        onChange={(e) => setNewDefaultField({...newDefaultField, value: e.target.value})}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                handleAddDefault(group.key);
                                                            }
                                                        }}
                                                    />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button 
                                                    type="button"
                                                    onClick={() => handleAddDefault(group.key)}
                                                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 whitespace-nowrap"
                                                >
                                                    确认
                                                </button>
                                                <button 
                                                    type="button"
                                                    onClick={() => { setAddingDefaultToGroup(null); setNewDefaultField({name: '', value: ''}); }}
                                                    className="text-xs text-gray-500 hover:text-gray-700 px-1"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Python Code - Reordered & Collapsible */}
            <div className="bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden">
                 <button
                    type="button"
                    onClick={() => setIsPythonOpen(!isPythonOpen)}
                    className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                 >
                    <div className="flex items-center gap-2">
                        <FileJson size={18} className="text-purple-600" />
                        <span className="text-sm font-medium text-gray-700">个性化处理规则 (Python Code)</span>
                    </div>
                    {isPythonOpen ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
                 </button>
                 
                 {isPythonOpen && (
                     <div className="p-4 border-t border-gray-200 animate-fade-in bg-white">
                        <p className="text-xs text-gray-500 mb-2">使用 Python 代码对解析后的指定字段进行二次加工。</p>
                        <textarea
                            rows={6}
                            disabled={isReadOnly}
                            className="block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-primary focus:ring-primary sm:text-sm font-mono text-xs bg-slate-50 text-slate-800 disabled:opacity-70"
                            placeholder="def process(data):&#10;    # Your code here&#10;    return data"
                            value={formData.pythonCode}
                            onChange={(e) => setFormData({ ...formData, pythonCode: e.target.value })}
                        />
                     </div>
                 )}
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
                form="parsingRuleForm"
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
