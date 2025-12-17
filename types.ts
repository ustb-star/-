
export interface Client {
  id: string;
  name: string;
}

export interface Rule {
  id: string;
  clientId: string;
  clientName: string;
  senderKeywords: string[]; // OR relationship
  subjectKeywords: string[]; // OR relationship
  bodyKeywords: string[]; // OR relationship
  
  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface RuleFormData {
  clientId: string; // Used to look up clientName
  senderKeywords: string[];
  subjectKeywords: string[];
  bodyKeywords: string[];
}

// Intent Rules
export interface IntentRuleGroup {
  id: string; // internal UI id
  senderKeywords: string[];
  subjectRegex: string;
  bodyRegex: string;
}

export interface IntentRule {
  id: string;
  clientId: string; // 'ALL' for universal
  clientName: string;
  groups: IntentRuleGroup[]; // OR relationship between groups
  
  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface IntentRuleFormData {
  clientId: string;
  groups: IntentRuleGroup[];
}

// Parsing Rules
export type DelegateMethod = 'EMAIL' | 'FILE';

export interface ParsingDefaultValue {
    group: string;
    fieldName: string;
    value: string;
}

export interface ParsingRule {
  id: string;
  clientId: string; // 'ALL' for universal
  clientName: string;
  methods: DelegateMethod[];
  hasBranches: boolean;
  
  // Agent Config (Required if hasBranches is true)
  agentEmployeeId: string;
  agentChannelId: string;
  agentToken: string;

  textPrompt: string;
  imagePrompt: string;

  parsingDefaults: ParsingDefaultValue[]; // System default values (fallback)

  pythonCode: string;

  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface ParsingRuleFormData {
  clientId: string;
  methods: DelegateMethod[];
  hasBranches: boolean;
  
  agentEmployeeId: string;
  agentChannelId: string;
  agentToken: string;

  textPrompt: string;
  imagePrompt: string;

  parsingDefaults: ParsingDefaultValue[];

  pythonCode: string;
}

// --- Shared Field Configuration for Priority & History Rules ---
export type FieldGroupType = 'PARTIES' | 'PORTS' | 'VESSEL' | 'DOCS' | 'CARGO' | 'INTERNAL';

export interface GroupConfig {
    key: FieldGroupType;
    label: string;
    fields: string[];
}

export const FIELD_GROUPS: GroupConfig[] = [
  {
    key: 'PARTIES',
    label: '相关方信息 (Related Party)',
    fields: ['发货人 (Shipper)', '收货人 (Consignee)', '通知人 (Notify Party)']
  },
  {
    key: 'PORTS',
    label: '港口信息 (Port Info)',
    fields: ['POR', 'POL', 'transit', 'POD', 'Final Dest']
  },
  {
    key: 'VESSEL',
    label: '船舶信息 (Vessel Info)',
    fields: ['Carrier', 'Booking No', 'BargeETD', 'Vessel', 'Voyage', 'ETD', 'S/C', 'NAC']
  },
  {
    key: 'DOCS',
    label: '文件信息 (Document Info)',
    fields: ['B/L Type', 'BookingRemark', 'Terms', 'SeaFreight', 'Payment', 'Pay_at']
  },
  {
    key: 'CARGO',
    label: '货物信息 (Cargo Info)',
    fields: ['箱型箱量 (Container Info)', 'CargoType', 'Marks', 'Description of Goods', 'Commodity', 'CommodityCN', 'Quantity', 'PackageType', 'Weight', 'volume', 'HSCODE']
  },
  {
    key: 'INTERNAL',
    label: '内部协作 (Internal Collaboration)',
    fields: ['Customer', 'ClientNo', 'Service', 'Remarks']
  }
];

// History Reference Rules
export type HistorySourceType = 'BC' | '托书' | '邮件';

export interface HistoryQueryFieldConfig {
    fieldName: string;
    priority: HistorySourceType[];
    defaultValue?: string; // Fallback value if all sources fail
}

export interface HistoryRule {
  id: string;
  clientId: string;
  clientName: string;
  
  // New Fields Structure
  queryFields: HistoryQueryFieldConfig[]; // Fields used as keys to find the history order (e.g. Shipper, POD)
  includedFields: string[]; // Fields to be copied/referenced from the history order

  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface HistoryRuleFormData {
  clientId: string;
  queryFields: HistoryQueryFieldConfig[];
  includedFields: string[];
}

// Common Condition Type used in Audit Rules
export interface AssignmentCondition {
    field: string;
    value: string; // Supports comma separated values
}

// Value Priority Rules
export type ValueSource = string; // Changed from union to string to allow custom sources

export interface PriorityItem {
  source: ValueSource;
  skipIfEmpty: boolean;
}

export interface FieldPriorityRule {
  fieldId: string;
  fieldName: string;
  group: FieldGroupType; 
  priorities: PriorityItem[]; 
}

export interface ValuePriorityProfile {
  id: string;
  clientId: string;
  clientName: string;
  rules: FieldPriorityRule[];
  
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

// Form Field Definition Rules
export type FieldRequirementType = 'OPTIONAL' | 'REQUIRED' | 'CONDITIONAL_REQUIRED';

export interface FieldDefinitionConfig {
  fieldName: string; // The field being configured
  requirement: FieldRequirementType;
  
  // If requirement is CONDITIONAL_REQUIRED
  dependencyField?: string; // The trigger field name
  dependencyValue?: string; // NEW: The specific value that triggers the requirement (e.g., "true", "Yes")
  
  defaultValue?: string; // System default value
}

export interface FieldDefinitionRule {
  id: string;
  clientId: string;
  clientName: string;
  configs: FieldDefinitionConfig[]; // List of fields with specific configurations. Fields not in this list are default (Optional, no default value)

  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface FieldDefinitionFormData {
  clientId: string;
  configs: FieldDefinitionConfig[];
}

// --- Audit Allocation Rules ---

// Specialized group for Audit Rules without person assignment
export interface AuditRuleGroup {
    id: string;
    conditions: AssignmentCondition[]; // AND relationship
}

export interface AuditRule {
  id: string;
  
  // 1. Personnel (Primary Dimension)
  soleFollowUpPersonId: string;
  soleFollowUpPersonName: string;
  
  collaboratorIds: string[]; 
  collaboratorNames: string[];

  // 2. Client Based Logic (Only)
  clientId?: string; // 'ALL' for universal or specific ID
  clientName?: string;

  // 3. Exception Logic
  hasExtraRules: boolean; // Replaced isSoleResponsibility logic. True = has exceptions (NOT Sole Responsibility).
  ruleGroups?: AuditRuleGroup[]; // Only present if hasExtraRules is true.

  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface AuditRuleFormData {
  // Personnel
  soleFollowUpPersonId: string;
  collaboratorIds: string[];

  // Configuration
  clientId: string;
  
  hasExtraRules: boolean; // "Not Sole Responsibility"
  ruleGroups: AuditRuleGroup[];
}

// --- MSCCODE Maintenance ---
export interface MscCode {
  id: string;
  name: string;      // Name
  address?: string;  // Address (Optional)
  city?: string;     // City (Optional)
  mscCode: string;   // MSCCODE
  sctNumber?: string;// SCT Number (Optional)

  // Metadata
  creator: string;
  createTime: string;
  updater: string;
  updateTime: string;
}

export interface MscCodeFormData {
  name: string;
  address: string;
  city: string;
  mscCode: string;
  sctNumber: string;
}
