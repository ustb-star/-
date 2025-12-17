
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Settings, 
  FileText, 
  History, 
  CheckSquare, 
  List, 
  Shield, 
  Globe, 
  Clock, 
  User, 
  Eye, 
  Edit, 
  Trash2, 
  Menu,
  Upload,
  Mail,
  AlignLeft,
  Target,
  Brain,
  GitBranch,
  FileInput,
  UserCheck,
  LayoutGrid,
  Scan,
  Briefcase,
  Database,
  Copy,
  ChevronRight
} from 'lucide-react';

// Components
import { RuleModal } from './components/RuleModal';
import { IntentRuleModal } from './components/IntentRuleModal';
import { ParsingRuleModal } from './components/ParsingRuleModal';
import { HistoryRuleModal } from './components/HistoryRuleModal';
import { FieldDefinitionModal } from './components/FieldDefinitionModal';
import { AuditRuleModal } from './components/AuditRuleModal';
import { MscCodeModal } from './components/MscCodeModal';
import { ValuePriorityView } from './components/ValuePriorityView';
import { ConfirmModal } from './components/ConfirmModal';
import { BatchImportModal } from './components/BatchImportModal';

// Types
import { 
  Client, 
  Rule, 
  IntentRule, 
  ParsingRule, 
  HistoryRule, 
  FieldDefinitionRule, 
  AuditRule, 
  MscCode,
  RuleFormData,
  IntentRuleFormData,
  ParsingRuleFormData,
  HistoryRuleFormData,
  FieldDefinitionFormData,
  AuditRuleFormData,
  MscCodeFormData
} from './types';

// --- Mock Data ---

const MOCK_CLIENTS: Client[] = [
  { id: 'C1001', name: 'Acme Corp' },
  { id: 'C1002', name: 'Globex Inc' },
  { id: 'C1003', name: 'Soylent Corp' },
  { id: 'C1004', name: 'Initech' },
  { id: 'C1005', name: 'Umbrella Corp' },
];

const MOCK_USERS = [
    { id: 'u1', name: 'Alice (Sales)' },
    { id: 'u2', name: 'Bob (Ops)' },
    { id: 'u3', name: 'Charlie (Doc)' },
    { id: 'u4', name: 'David (Manager)' },
    { id: 'u5', name: 'Eve (CS)' },
];

// Initial Data for Identification Rules
const INITIAL_IDENTIFICATION_RULES: Rule[] = [
  {
    id: 'R001',
    clientId: 'C1001',
    clientName: 'Acme Corp',
    senderKeywords: ['@acme.com', 'billing@acme-partners.com'],
    subjectKeywords: ['Invoice', 'PO#'],
    bodyKeywords: [],
    creator: 'Admin',
    createTime: '2023-10-15 09:30:00',
    updater: 'Admin',
    updateTime: '2023-10-15 09:30:00',
  },
  {
    id: 'R002',
    clientId: 'C1003',
    clientName: 'Soylent Corp',
    senderKeywords: ['hr@soylent.com'],
    subjectKeywords: ['Resume', 'Application'],
    bodyKeywords: ['Confidential'],
    creator: 'John Doe',
    createTime: '2023-10-20 14:15:00',
    updater: 'Jane Smith',
    updateTime: '2023-10-22 10:00:00',
  }
];

// Initial Data for Intent Rules
const INITIAL_INTENT_RULES: IntentRule[] = [
  {
    id: 'IR001',
    clientId: 'ALL',
    clientName: '通用 (Universal)',
    groups: [
        {
            id: 'g1',
            senderKeywords: [],
            subjectRegex: '^Booking Request.*',
            bodyRegex: ''
        }
    ],
    creator: 'System',
    createTime: '2023-10-01 00:00:00',
    updater: 'Admin',
    updateTime: '2023-10-15 10:00:00'
  }
];

// Initial Data for Parsing Rules
const INITIAL_PARSING_RULES: ParsingRule[] = [
    {
        id: 'PR001',
        clientId: 'ALL',
        clientName: '通用 (Universal)',
        methods: ['EMAIL', 'FILE'],
        hasBranches: false,
        agentEmployeeId: '',
        agentChannelId: '',
        agentToken: '',
        textPrompt: 'Extract key shipping details.',
        imagePrompt: '',
        parsingDefaults: [],
        pythonCode: '',
        creator: 'System',
        createTime: '2023-11-01 09:00:00',
        updater: 'Admin',
        updateTime: '2023-11-01 09:00:00'
    }
];

// Initial Data for History Rules
const INITIAL_HISTORY_RULES: HistoryRule[] = [
    {
        id: 'HR001',
        clientId: 'C1002',
        clientName: 'Globex Inc',
        queryFields: [
            { fieldName: '发货人 (Shipper)', priority: ['BC', '托书', '邮件'], defaultValue: 'DEFAULT SHIPPER' }
        ],
        includedFields: ['通知人 (Notify Party)', 'Marks'],
        creator: 'Admin',
        createTime: '2023-12-01 10:00:00',
        updater: 'Admin',
        updateTime: '2023-12-01 10:00:00'
    }
];

// Initial Data for Field Def Rules
const INITIAL_FIELD_DEF_RULES: FieldDefinitionRule[] = [
    {
        id: 'FD001',
        clientId: 'C1001',
        clientName: 'Acme Corp',
        configs: [
            { fieldName: '发货人 (Shipper)', requirement: 'REQUIRED', defaultValue: '' }
        ],
        creator: 'Admin',
        createTime: '2024-02-01 09:00:00',
        updater: 'Admin',
        updateTime: '2024-02-01 09:00:00'
    }
];

// Initial Data for Audit Rules
const INITIAL_AUDIT_RULES: AuditRule[] = [
    {
        id: 'AUR001',
        clientId: 'C1004',
        clientName: 'Initech',
        soleFollowUpPersonId: 'u5',
        soleFollowUpPersonName: 'Eve (CS)',
        collaboratorIds: [],
        collaboratorNames: [],
        hasExtraRules: false,
        creator: 'Admin',
        createTime: '2024-03-05 14:00:00',
        updater: 'Admin',
        updateTime: '2024-03-05 14:00:00'
    }
];

// Initial Data for MSCCODE
const INITIAL_MSC_CODES: MscCode[] = [
    {
        id: 'MSC001',
        name: 'SHANGHAI PORT',
        address: 'No. 123, Zhongshan Road, Shanghai',
        city: 'Shanghai',
        mscCode: 'CN SHA',
        sctNumber: 'SCT001',
        creator: 'Admin',
        createTime: '2024-03-10 09:00:00',
        updater: 'Admin',
        updateTime: '2024-03-10 09:00:00'
    },
    {
        id: 'MSC002',
        name: 'NINGBO PORT',
        address: 'Ningbo Port Area',
        city: 'Ningbo',
        mscCode: 'CN NGB',
        sctNumber: '',
        creator: 'Admin',
        createTime: '2024-03-11 14:00:00',
        updater: 'Admin',
        updateTime: '2024-03-11 14:00:00'
    }
];

type ViewType = 'identification' | 'intent' | 'parsing' | 'history' | 'priority' | 'field_definition' | 'audit' | 'msccode';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('identification');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // -- Identification State --
  const [idRules, setIdRules] = useState<Rule[]>(INITIAL_IDENTIFICATION_RULES);
  const [idModalOpen, setIdModalOpen] = useState(false);
  const [editingIdRule, setEditingIdRule] = useState<Rule | null>(null);
  const [isIdReadOnly, setIsIdReadOnly] = useState(false);

  // -- Intent State --
  const [intentRules, setIntentRules] = useState<IntentRule[]>(INITIAL_INTENT_RULES);
  const [intentModalOpen, setIntentModalOpen] = useState(false);
  const [editingIntentRule, setEditingIntentRule] = useState<IntentRule | null>(null);
  const [isIntentCopyMode, setIsIntentCopyMode] = useState(false);
  const [isIntentReadOnly, setIsIntentReadOnly] = useState(false);

  // -- Parsing State --
  const [parsingRules, setParsingRules] = useState<ParsingRule[]>(INITIAL_PARSING_RULES);
  const [parsingModalOpen, setParsingModalOpen] = useState(false);
  const [editingParsingRule, setEditingParsingRule] = useState<ParsingRule | null>(null);
  const [isParsingCopyMode, setIsParsingCopyMode] = useState(false);
  const [isParsingReadOnly, setIsParsingReadOnly] = useState(false);

  // -- History State --
  const [historyRules, setHistoryRules] = useState<HistoryRule[]>(INITIAL_HISTORY_RULES);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [editingHistoryRule, setEditingHistoryRule] = useState<HistoryRule | null>(null);
  const [isHistoryCopyMode, setIsHistoryCopyMode] = useState(false);
  const [isHistoryReadOnly, setIsHistoryReadOnly] = useState(false);

  // -- Field Def State --
  const [fieldDefRules, setFieldDefRules] = useState<FieldDefinitionRule[]>(INITIAL_FIELD_DEF_RULES);
  const [fieldDefModalOpen, setFieldDefModalOpen] = useState(false);
  const [editingFieldDefRule, setEditingFieldDefRule] = useState<FieldDefinitionRule | null>(null);
  const [isFieldDefCopyMode, setIsFieldDefCopyMode] = useState(false);
  const [isFieldDefReadOnly, setIsFieldDefReadOnly] = useState(false);

  // -- Audit State --
  const [auditRules, setAuditRules] = useState<AuditRule[]>(INITIAL_AUDIT_RULES);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [editingAuditRule, setEditingAuditRule] = useState<AuditRule | null>(null);
  const [isAuditCopyMode, setIsAuditCopyMode] = useState(false);
  const [isAuditReadOnly, setIsAuditReadOnly] = useState(false);

  // -- MSCCODE State --
  const [mscCodes, setMscCodes] = useState<MscCode[]>(INITIAL_MSC_CODES);
  const [mscCodeModalOpen, setMscCodeModalOpen] = useState(false);
  const [editingMscCode, setEditingMscCode] = useState<MscCode | null>(null);
  const [isMscCodeReadOnly, setIsMscCodeReadOnly] = useState(false);
  const [batchImportModalOpen, setBatchImportModalOpen] = useState(false);

  // -- Common UI State --
  const [searchClient, setSearchClient] = useState('');
  
  // -- Specific Search State --
  const [searchSender, setSearchSender] = useState(''); // For ID rules
  const [searchMscKeyword, setSearchMscKeyword] = useState(''); // For MSC Code
  const [searchMscCode, setSearchMscCode] = useState('');
  const [searchMscSct, setSearchMscSct] = useState('');

  // -- Confirm Modal State --
  const [confirmConfig, setConfirmConfig] = useState<{
      isOpen: boolean;
      type: ViewType | '';
      id: string;
      title: string;
      message: string;
  }>({ isOpen: false, type: '', id: '', title: '', message: '' });

  // --- Handlers ---

  const requestDelete = (type: ViewType, id: string, message: string) => {
      setConfirmConfig({ isOpen: true, type, id, title: '确认删除', message });
  };

  const performDelete = () => {
      const { type, id } = confirmConfig;
      if (type === 'identification') setIdRules(prev => prev.filter(r => r.id !== id));
      else if (type === 'intent') setIntentRules(prev => prev.filter(r => r.id !== id));
      else if (type === 'parsing') setParsingRules(prev => prev.filter(r => r.id !== id));
      else if (type === 'history') setHistoryRules(prev => prev.filter(r => r.id !== id));
      else if (type === 'field_definition') setFieldDefRules(prev => prev.filter(r => r.id !== id));
      else if (type === 'audit') setAuditRules(prev => prev.filter(r => r.id !== id));
      else if (type === 'msccode') setMscCodes(prev => prev.filter(r => r.id !== id));
      
      setConfirmConfig(prev => ({ ...prev, isOpen: false }));
  };

  // Identification Logic
  const filteredIdRules = useMemo(() => {
    return idRules.filter(rule => {
      const matchClient = rule.clientName.toLowerCase().includes(searchClient.toLowerCase()) || 
                          rule.clientId.toLowerCase().includes(searchClient.toLowerCase());
      const matchSender = !searchSender || rule.senderKeywords.some(k => k.toLowerCase().includes(searchSender.toLowerCase()));
      return matchClient && matchSender;
    });
  }, [idRules, searchClient, searchSender]);

  const handleIdSubmit = (data: RuleFormData) => {
    const client = MOCK_CLIENTS.find(c => c.id === data.clientId);
    const now = new Date().toISOString().split('T')[0];
    if (editingIdRule) {
        setIdRules(prev => prev.map(r => r.id === editingIdRule.id ? { ...r, ...data, clientName: client?.name || '', updateTime: now } : r));
    } else {
        setIdRules(prev => [...prev, { id: Date.now().toString(), ...data, clientName: client?.name || '', creator: 'Admin', createTime: now, updater: 'Admin', updateTime: now }]);
    }
    setIdModalOpen(false);
  };

  // Intent Logic
  const filteredIntentRules = useMemo(() => {
    return intentRules.filter(rule => rule.clientName.toLowerCase().includes(searchClient.toLowerCase()));
  }, [intentRules, searchClient]);

  const handleIntentSubmit = (data: IntentRuleFormData) => {
      const clientName = data.clientId === 'ALL' ? '通用 (Universal)' : MOCK_CLIENTS.find(c => c.id === data.clientId)?.name || '';
      const now = new Date().toISOString().split('T')[0];
      if (editingIntentRule && !isIntentCopyMode) {
          setIntentRules(prev => prev.map(r => r.id === editingIntentRule.id ? { ...r, ...data, clientName, updateTime: now } : r));
      } else {
          setIntentRules(prev => [...prev, { id: Date.now().toString(), ...data, clientName, creator: 'Admin', createTime: now, updater: 'Admin', updateTime: now }]);
      }
      setIntentModalOpen(false);
  };

  // Parsing Logic
  const filteredParsingRules = useMemo(() => {
    return parsingRules.filter(rule => rule.clientName.toLowerCase().includes(searchClient.toLowerCase()));
  }, [parsingRules, searchClient]);

  const handleParsingSubmit = (data: ParsingRuleFormData) => {
      const clientName = data.clientId === 'ALL' ? '通用 (Universal)' : MOCK_CLIENTS.find(c => c.id === data.clientId)?.name || '';
      const now = new Date().toISOString().split('T')[0];
      if (editingParsingRule && !isParsingCopyMode) {
          setParsingRules(prev => prev.map(r => r.id === editingParsingRule.id ? { ...r, ...data, clientName, updateTime: now } : r));
      } else {
          setParsingRules(prev => [...prev, { id: Date.now().toString(), ...data, clientName, creator: 'Admin', createTime: now, updater: 'Admin', updateTime: now }]);
      }
      setParsingModalOpen(false);
  };

  // History Logic
  const filteredHistoryRules = useMemo(() => {
    return historyRules.filter(rule => rule.clientName.toLowerCase().includes(searchClient.toLowerCase()));
  }, [historyRules, searchClient]);

  const handleHistorySubmit = (data: HistoryRuleFormData) => {
      const clientName = MOCK_CLIENTS.find(c => c.id === data.clientId)?.name || '';
      const now = new Date().toISOString().split('T')[0];
      if (editingHistoryRule && !isHistoryCopyMode) {
          setHistoryRules(prev => prev.map(r => r.id === editingHistoryRule.id ? { ...r, ...data, clientName, updateTime: now } : r));
      } else {
          setHistoryRules(prev => [...prev, { id: Date.now().toString(), ...data, clientName, creator: 'Admin', createTime: now, updater: 'Admin', updateTime: now }]);
      }
      setHistoryModalOpen(false);
  };

  // Field Def Logic
  const filteredFieldDefRules = useMemo(() => {
      return fieldDefRules.filter(rule => rule.clientName.toLowerCase().includes(searchClient.toLowerCase()));
  }, [fieldDefRules, searchClient]);

  const handleFieldDefSubmit = (data: FieldDefinitionFormData) => {
      const clientName = MOCK_CLIENTS.find(c => c.id === data.clientId)?.name || '';
      const now = new Date().toISOString().split('T')[0];
      if (editingFieldDefRule && !isFieldDefCopyMode) {
          setFieldDefRules(prev => prev.map(r => r.id === editingFieldDefRule.id ? { ...r, ...data, clientName, updateTime: now } : r));
      } else {
          setFieldDefRules(prev => [...prev, { id: Date.now().toString(), ...data, clientName, creator: 'Admin', createTime: now, updater: 'Admin', updateTime: now }]);
      }
      setFieldDefModalOpen(false);
  };

  // Audit Logic
  const filteredAuditRules = useMemo(() => {
      return auditRules.filter(rule => (rule.clientName || '').toLowerCase().includes(searchClient.toLowerCase()));
  }, [auditRules, searchClient]);

  const handleAuditSubmit = (data: AuditRuleFormData) => {
      const clientName = data.clientId === 'ALL' ? '通用 (Universal)' : MOCK_CLIENTS.find(c => c.id === data.clientId)?.name || '';
      const user = MOCK_USERS.find(u => u.id === data.soleFollowUpPersonId);
      const collaboratorNames = data.collaboratorIds.map(id => MOCK_USERS.find(u => u.id === id)?.name || '');
      const now = new Date().toISOString().split('T')[0];
      
      const newRuleData = {
          ...data,
          clientName,
          soleFollowUpPersonName: user?.name || '',
          collaboratorNames,
          updateTime: now
      };

      if (editingAuditRule && !isAuditCopyMode) {
          setAuditRules(prev => prev.map(r => r.id === editingAuditRule.id ? { ...r, ...newRuleData } : r));
      } else {
          setAuditRules(prev => [...prev, { id: Date.now().toString(), ...newRuleData, creator: 'Admin', createTime: now, updater: 'Admin' }]);
      }
      setAuditModalOpen(false);
  };

  // MSCCODE Logic
  const filteredMscCodes = useMemo(() => {
      return mscCodes.filter(code => 
          (code.name.toLowerCase().includes(searchMscKeyword.toLowerCase()) || (code.city || '').toLowerCase().includes(searchMscKeyword.toLowerCase())) &&
          code.mscCode.toLowerCase().includes(searchMscCode.toLowerCase()) &&
          (code.sctNumber || '').toLowerCase().includes(searchMscSct.toLowerCase())
      );
  }, [mscCodes, searchMscKeyword, searchMscCode, searchMscSct]);

  const handleMscSubmit = (data: MscCodeFormData) => {
      const now = new Date().toISOString().split('T')[0];
      if (editingMscCode) {
          setMscCodes(prev => prev.map(c => c.id === editingMscCode.id ? { ...c, ...data, updateTime: now } : c));
      } else {
          setMscCodes(prev => [...prev, { id: Date.now().toString(), ...data, creator: 'Admin', createTime: now, updater: 'Admin', updateTime: now }]);
      }
      setMscCodeModalOpen(false);
  };

  const handleBatchImport = (file: File) => {
      alert(`正在导入文件: ${file.name} (模拟)`);
      setTimeout(() => alert("导入成功！新增 5 条记录。"), 1000);
  };

  const handleDownloadTemplate = () => {
      const headers = ['Name', 'Address', 'City', 'MSCCODE', 'SCT Number'];
      const csvContent = "\uFEFF" + headers.join(",") + "\n";
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "MSCCODE_Import_Template.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // Render Helpers
  const renderTags = (tags: string[], colorClass: string) => {
    if (!tags || tags.length === 0) return <span className="text-gray-300">-</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {tags.map((tag, idx) => (
          <span key={idx} className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colorClass}`}>
            {tag}
          </span>
        ))}
      </div>
    );
  };

  const getPageTitle = () => {
      switch(currentView) {
          case 'identification': return '委托客户判断规则';
          case 'intent': return '委托意图判断规则';
          case 'parsing': return '委托内容解析规则';
          case 'history': return '历史单引用规则';
          case 'priority': return '取值优先级规则';
          case 'field_definition': return '表单字段定义';
          case 'audit': return '审核分配规则';
          case 'msccode': return 'MSCCODE 维护';
          default: return '';
      }
  };

  // Navigation Items
  const navGroups = [
      {
          label: '智能识别',
          icon: <Scan size={14} />,
          items: [
              { id: 'identification', label: '委托客户判断', icon: Search },
              { id: 'intent', label: '委托意图判断', icon: Target },
              { id: 'parsing', label: '委托内容解析', icon: Brain }
          ]
      },
      {
          label: '业务规则',
          icon: <Briefcase size={14} />,
          items: [
              { id: 'history', label: '历史单引用规则', icon: History },
              { id: 'priority', label: '取值优先级规则', icon: List },
              { id: 'field_definition', label: '表单字段定义', icon: FileInput },
              { id: 'audit', label: '审核分配规则', icon: UserCheck }
          ]
      },
      {
          label: '基础数据',
          icon: <Database size={14} />,
          items: [
              { id: 'msccode', label: 'MSCCODE 维护', icon: Globe }
          ]
      }
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans text-gray-900">
       {/* Sidebar */}
       <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 text-white flex flex-col transition-all duration-300`}>
          <div className="h-16 flex items-center justify-center border-b border-slate-800">
             <div className="flex items-center gap-2 font-bold text-xl">
                 <LayoutGrid className="text-blue-400" />
                 {sidebarOpen && <span>规则管理器</span>}
             </div>
          </div>
          <nav className="flex-1 overflow-y-auto py-6 space-y-8">
             {navGroups.map((group, gIdx) => (
                 <div key={gIdx}>
                     {sidebarOpen && (
                         <div className="px-4 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                             {group.icon} {group.label}
                         </div>
                     )}
                     <div className="space-y-1">
                         {group.items.map(item => (
                             <button
                                 key={item.id}
                                 onClick={() => setCurrentView(item.id as ViewType)}
                                 className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors ${currentView === item.id ? 'bg-blue-600 text-white border-r-4 border-blue-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                                 title={!sidebarOpen ? item.label : ''}
                             >
                                 <item.icon size={18} />
                                 {sidebarOpen && <span>{item.label}</span>}
                             </button>
                         ))}
                     </div>
                 </div>
             ))}
          </nav>
          <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
              {sidebarOpen ? 'v1.2.2' : 'v1.2'}
          </div>
       </aside>

       {/* Main Content */}
       <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
             <div className="flex items-center gap-4">
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700">
                   <Menu size={20} />
                </button>
                <h1 className="text-lg font-bold text-gray-800">
                   {getPageTitle()}
                </h1>
             </div>
             <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold border border-blue-200">
                    AD
                 </div>
             </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-6">
             
             {currentView === 'priority' ? (
                 <ValuePriorityView clients={MOCK_CLIENTS} />
             ) : (
                 <div className="space-y-6">
                    {/* Filter Bar */}
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex flex-wrap items-end gap-4">
                             {/* Common Search: Client */}
                             {currentView !== 'audit' && currentView !== 'msccode' && (
                                <div className="w-64">
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">搜索客户</label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                        <input 
                                            type="text" 
                                            placeholder="输入客户名称..." 
                                            className="pl-9 w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:ring-blue-500 focus:bg-white"
                                            value={searchClient}
                                            onChange={(e) => setSearchClient(e.target.value)}
                                        />
                                    </div>
                                </div>
                             )}

                             {/* Specific Search: Identification */}
                             {currentView === 'identification' && (
                                <div className="w-64">
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">发件人关键词</label>
                                    <div className="relative">
                                        <Filter className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                        <input 
                                            type="text" 
                                            placeholder="输入发件人..." 
                                            className="pl-9 w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:ring-blue-500 focus:bg-white"
                                            value={searchSender}
                                            onChange={(e) => setSearchSender(e.target.value)}
                                        />
                                    </div>
                                </div>
                             )}

                             {/* Specific Search: Audit */}
                             {currentView === 'audit' && (
                                <div className="w-64">
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">搜索客户</label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                        <input 
                                            type="text" 
                                            placeholder="输入客户名称..." 
                                            className="pl-9 w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:ring-blue-500 focus:bg-white"
                                            value={searchClient}
                                            onChange={(e) => setSearchClient(e.target.value)}
                                        />
                                    </div>
                                </div>
                             )}

                             {/* Specific Search: MSCCODE */}
                             {currentView === 'msccode' && (
                                <>
                                    <div className="w-56">
                                        <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Name / City</label>
                                        <input 
                                            type="text" 
                                            placeholder="搜索名称或城市..." 
                                            className="w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:ring-blue-500 focus:bg-white"
                                            value={searchMscKeyword}
                                            onChange={(e) => setSearchMscKeyword(e.target.value)}
                                        />
                                    </div>
                                    <div className="w-48">
                                        <label className="block text-xs font-medium text-gray-500 uppercase mb-1">MSCCODE</label>
                                        <input 
                                            type="text" 
                                            placeholder="搜索代码..." 
                                            className="w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:ring-blue-500 focus:bg-white"
                                            value={searchMscCode}
                                            onChange={(e) => setSearchMscCode(e.target.value)}
                                        />
                                    </div>
                                    <div className="w-48">
                                        <label className="block text-xs font-medium text-gray-500 uppercase mb-1">SCT Number</label>
                                        <input 
                                            type="text" 
                                            placeholder="搜索SCT号..." 
                                            className="w-full rounded-md border-gray-300 border bg-gray-50 p-2 text-sm focus:ring-blue-500 focus:bg-white"
                                            value={searchMscSct}
                                            onChange={(e) => setSearchMscSct(e.target.value)}
                                        />
                                    </div>
                                </>
                             )}

                             <div className="flex-1"></div>

                             {/* Action Buttons */}
                             <div className="flex gap-3">
                                {currentView === 'msccode' && (
                                    <button 
                                        onClick={() => setBatchImportModalOpen(true)}
                                        className="flex items-center px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50"
                                    >
                                        <Upload size={16} className="mr-2" /> 批量导入
                                    </button>
                                )}
                                <button 
                                    onClick={() => {
                                        if (currentView === 'identification') { setEditingIdRule(null); setIsIdReadOnly(false); setIdModalOpen(true); }
                                        else if (currentView === 'intent') { setEditingIntentRule(null); setIsIntentCopyMode(false); setIsIntentReadOnly(false); setIntentModalOpen(true); }
                                        else if (currentView === 'parsing') { setEditingParsingRule(null); setIsParsingCopyMode(false); setIsParsingReadOnly(false); setParsingModalOpen(true); }
                                        else if (currentView === 'history') { setEditingHistoryRule(null); setIsHistoryCopyMode(false); setIsHistoryReadOnly(false); setHistoryModalOpen(true); }
                                        else if (currentView === 'field_definition') { setEditingFieldDefRule(null); setIsFieldDefCopyMode(false); setIsFieldDefReadOnly(false); setFieldDefModalOpen(true); }
                                        else if (currentView === 'audit') { setEditingAuditRule(null); setIsAuditCopyMode(false); setIsAuditReadOnly(false); setAuditModalOpen(true); }
                                        else if (currentView === 'msccode') { setEditingMscCode(null); setIsMscCodeReadOnly(false); setMscCodeModalOpen(true); }
                                    }}
                                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                                >
                                    <Plus size={16} className="mr-2" /> 新建规则
                                </button>
                             </div>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            
                            {/* 1. Identification Table */}
                            {currentView === 'identification' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">委托客户</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5"><div className="flex items-center gap-1"><Mail size={14} /> 发件人 (OR)</div></th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5"><div className="flex items-center gap-1"><FileText size={14} /> 主题 (OR)</div></th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5"><div className="flex items-center gap-1"><AlignLeft size={14} /> 正文 (OR)</div></th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredIdRules.map((rule) => (
                                            <tr key={rule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{rule.clientName}</div>
                                                    <div className="text-xs text-gray-500">ID: {rule.clientId}</div>
                                                </td>
                                                <td className="px-6 py-4">{renderTags(rule.senderKeywords, 'bg-blue-50 text-blue-700 border-blue-100')}</td>
                                                <td className="px-6 py-4">{renderTags(rule.subjectKeywords, 'bg-purple-50 text-purple-700 border-purple-100')}</td>
                                                <td className="px-6 py-4">{renderTags(rule.bodyKeywords, 'bg-amber-50 text-amber-700 border-amber-100')}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{rule.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{rule.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingIdRule(rule); setIsIdReadOnly(true); setIdModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingIdRule(rule); setIsIdReadOnly(false); setIdModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('identification', rule.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* 2. Intent Table */}
                            {currentView === 'intent' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">委托客户</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">规则组数</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredIntentRules.map((rule) => (
                                            <tr key={rule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{rule.clientName}</div>
                                                    <div className="text-xs text-gray-500">ID: {rule.clientId}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{rule.groups.length} 组</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{rule.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{rule.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingIntentRule(rule); setIsIntentCopyMode(false); setIsIntentReadOnly(true); setIntentModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingIntentRule(rule); setIsIntentCopyMode(true); setIsIntentReadOnly(false); setIntentModalOpen(true); }} className="text-gray-500 hover:text-green-600 p-1"><Copy size={18} /></button>
                                                        <button onClick={() => { setEditingIntentRule(rule); setIsIntentCopyMode(false); setIsIntentReadOnly(false); setIntentModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('intent', rule.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* 3. Parsing Table */}
                            {currentView === 'parsing' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">委托客户</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">方式</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分支模式</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredParsingRules.map((rule) => (
                                            <tr key={rule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{rule.clientName}</div>
                                                    <div className="text-xs text-gray-500">ID: {rule.clientId}</div>
                                                </td>
                                                <td className="px-6 py-4">{renderTags(rule.methods, 'bg-blue-100 text-blue-800')}</td>
                                                <td className="px-6 py-4">
                                                    {rule.hasBranches ? <span className="text-green-600 text-xs font-bold flex items-center gap-1"><GitBranch size={12}/> 启用</span> : <span className="text-gray-400 text-xs">禁用</span>}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{rule.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{rule.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingParsingRule(rule); setIsParsingCopyMode(false); setIsParsingReadOnly(true); setParsingModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingParsingRule(rule); setIsParsingCopyMode(true); setIsParsingReadOnly(false); setParsingModalOpen(true); }} className="text-gray-500 hover:text-green-600 p-1"><Copy size={18} /></button>
                                                        <button onClick={() => { setEditingParsingRule(rule); setIsParsingCopyMode(false); setIsParsingReadOnly(false); setParsingModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('parsing', rule.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* 4. History Table */}
                            {currentView === 'history' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">委托客户</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">匹配条件</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">引用字段数</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredHistoryRules.map((rule) => (
                                            <tr key={rule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{rule.clientName}</div>
                                                    <div className="text-xs text-gray-500">ID: {rule.clientId}</div>
                                                </td>
                                                <td className="px-6 py-4">{renderTags(rule.queryFields.map(q => q.fieldName), 'bg-purple-50 text-purple-700')}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{rule.includedFields.length} 个</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{rule.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{rule.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingHistoryRule(rule); setIsHistoryCopyMode(false); setIsHistoryReadOnly(true); setHistoryModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingHistoryRule(rule); setIsHistoryCopyMode(true); setIsHistoryReadOnly(false); setHistoryModalOpen(true); }} className="text-gray-500 hover:text-green-600 p-1"><Copy size={18} /></button>
                                                        <button onClick={() => { setEditingHistoryRule(rule); setIsHistoryCopyMode(false); setIsHistoryReadOnly(false); setHistoryModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('history', rule.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* 5. Field Def Table */}
                            {currentView === 'field_definition' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">委托客户</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">已定义字段</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredFieldDefRules.map((rule) => (
                                            <tr key={rule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{rule.clientName}</div>
                                                    <div className="text-xs text-gray-500">ID: {rule.clientId}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{rule.configs.length} 个</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{rule.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{rule.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingFieldDefRule(rule); setIsFieldDefCopyMode(false); setIsFieldDefReadOnly(true); setFieldDefModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingFieldDefRule(rule); setIsFieldDefCopyMode(true); setIsFieldDefReadOnly(false); setFieldDefModalOpen(true); }} className="text-gray-500 hover:text-green-600 p-1"><Copy size={18} /></button>
                                                        <button onClick={() => { setEditingFieldDefRule(rule); setIsFieldDefCopyMode(false); setIsFieldDefReadOnly(false); setFieldDefModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('field_definition', rule.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* 6. Audit Table */}
                            {currentView === 'audit' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">委托客户</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">指定跟进人</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">协作人</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredAuditRules.map((rule) => (
                                            <tr key={rule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{rule.clientName}</div>
                                                    <div className="text-xs text-gray-500">ID: {rule.clientId}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm font-bold text-gray-700">{rule.soleFollowUpPersonName}</td>
                                                <td className="px-6 py-4">{renderTags(rule.collaboratorNames, 'bg-gray-100 text-gray-700')}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{rule.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{rule.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingAuditRule(rule); setIsAuditCopyMode(false); setIsAuditReadOnly(true); setAuditModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingAuditRule(rule); setIsAuditCopyMode(true); setIsAuditReadOnly(false); setAuditModalOpen(true); }} className="text-gray-500 hover:text-green-600 p-1"><Copy size={18} /></button>
                                                        <button onClick={() => { setEditingAuditRule(rule); setIsAuditCopyMode(false); setIsAuditReadOnly(false); setAuditModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('audit', rule.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {/* 7. MSCCODE Table (SPLIT COLUMNS) */}
                            {currentView === 'msccode' && (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">MSCCODE</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SCT Number</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新时间</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredMscCodes.map((code) => (
                                            <tr key={code.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">{code.name}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500 max-w-[200px] truncate" title={code.address}>{code.address || '-'}</td>
                                                <td className="px-6 py-4 text-sm text-gray-700">{code.city || '-'}</td>
                                                <td className="px-6 py-4"><span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 font-mono">{code.mscCode}</span></td>
                                                <td className="px-6 py-4 text-sm text-gray-700">{code.sctNumber || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex flex-col"><div className="flex items-center text-xs text-gray-900 gap-1"><Clock size={12} className="text-gray-400" />{code.updateTime}</div><div className="flex items-center text-xs text-gray-500 gap-1 mt-0.5"><User size={12} className="text-gray-400" />{code.updater}</div></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => { setEditingMscCode(code); setIsMscCodeReadOnly(true); setMscCodeModalOpen(true); }} className="text-gray-500 hover:text-blue-600 p-1"><Eye size={18} /></button>
                                                        <button onClick={() => { setEditingMscCode(code); setIsMscCodeReadOnly(false); setMscCodeModalOpen(true); }} className="text-blue-600 hover:text-blue-900 p-1"><Edit size={18} /></button>
                                                        <button onClick={() => requestDelete('msccode', code.id, '确认删除？')} className="text-red-600 hover:text-red-900 p-1"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                 </div>
             )}
          </div>
       </main>

       {/* Modals */}
       <RuleModal 
         isOpen={idModalOpen} 
         onClose={() => setIdModalOpen(false)} 
         onSubmit={handleIdSubmit}
         initialData={editingIdRule}
         clients={MOCK_CLIENTS}
         isReadOnly={isIdReadOnly}
         onSwitchToEdit={isIdReadOnly ? () => setIsIdReadOnly(false) : undefined}
       />
       <IntentRuleModal
         isOpen={intentModalOpen}
         onClose={() => setIntentModalOpen(false)}
         onSubmit={handleIntentSubmit}
         initialData={editingIntentRule}
         isCopyMode={isIntentCopyMode}
         clients={MOCK_CLIENTS}
         isReadOnly={isIntentReadOnly}
         onSwitchToEdit={isIntentReadOnly ? () => setIsIntentReadOnly(false) : undefined}
       />
       <ParsingRuleModal
         isOpen={parsingModalOpen}
         onClose={() => setParsingModalOpen(false)}
         onSubmit={handleParsingSubmit}
         initialData={editingParsingRule}
         isCopyMode={isParsingCopyMode}
         clients={MOCK_CLIENTS}
         isReadOnly={isParsingReadOnly}
         onSwitchToEdit={isParsingReadOnly ? () => setIsParsingReadOnly(false) : undefined}
       />
       <HistoryRuleModal
         isOpen={historyModalOpen}
         onClose={() => setHistoryModalOpen(false)}
         onSubmit={handleHistorySubmit}
         initialData={editingHistoryRule}
         isCopyMode={isHistoryCopyMode}
         clients={MOCK_CLIENTS}
         isReadOnly={isHistoryReadOnly}
         onSwitchToEdit={isHistoryReadOnly ? () => setIsHistoryReadOnly(false) : undefined}
       />
       <FieldDefinitionModal
         isOpen={fieldDefModalOpen}
         onClose={() => setFieldDefModalOpen(false)}
         onSubmit={handleFieldDefSubmit}
         initialData={editingFieldDefRule}
         isCopyMode={isFieldDefCopyMode}
         clients={MOCK_CLIENTS}
         isReadOnly={isFieldDefReadOnly}
         onSwitchToEdit={isFieldDefReadOnly ? () => setIsFieldDefReadOnly(false) : undefined}
       />
       <AuditRuleModal
         isOpen={auditModalOpen}
         onClose={() => setAuditModalOpen(false)}
         onSubmit={handleAuditSubmit}
         initialData={editingAuditRule}
         isCopyMode={isAuditCopyMode}
         clients={MOCK_CLIENTS}
         users={MOCK_USERS}
         isReadOnly={isAuditReadOnly}
         onSwitchToEdit={isAuditReadOnly ? () => setIsAuditReadOnly(false) : undefined}
       />
       <MscCodeModal
         isOpen={mscCodeModalOpen}
         onClose={() => setMscCodeModalOpen(false)}
         onSubmit={handleMscSubmit}
         initialData={editingMscCode}
         isReadOnly={isMscCodeReadOnly}
         onSwitchToEdit={isMscCodeReadOnly ? () => setIsMscCodeReadOnly(false) : undefined}
       />
       <BatchImportModal
         isOpen={batchImportModalOpen}
         onClose={() => setBatchImportModalOpen(false)}
         onDownloadTemplate={handleDownloadTemplate}
         onUpload={handleBatchImport}
       />
       <ConfirmModal
         isOpen={confirmConfig.isOpen}
         onClose={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
         onConfirm={performDelete}
         title={confirmConfig.title}
         message={confirmConfig.message}
       />
    </div>
  );
}
