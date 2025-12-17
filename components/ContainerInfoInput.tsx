
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertCircle, X } from 'lucide-react';

interface ContainerRow {
    id: string;
    type: string;
    qty: string;
    soc: string;
    socNumbers: string;
}

interface ContainerInfoInputProps {
    value: string; // JSON string of ContainerRow[]
    onChange: (value: string) => void;
}

const CONTAINER_TYPES = [
    '20GP', 
    '40GP', 
    '40HQ', 
    '45HQ', 
    '20RF', 
    '40RF', 
    '20OT', 
    '40OT', 
    '20FR', 
    '40FR'
];

// --- Sub-component for Tag Input ---
interface SocTagInputProps {
    value: string;
    onChange: (val: string) => void;
    disabled: boolean;
    hasError: boolean;
    placeholder?: string;
}

const SocTagInput: React.FC<SocTagInputProps> = ({ value, onChange, disabled, hasError, placeholder }) => {
    const [inputValue, setInputValue] = useState("");
    
    const tags = value ? value.split(/[,，\s]+/).filter(s => s.trim()) : [];

    const triggerChange = (newTags: string[]) => {
        onChange(newTags.join(', '));
    };

    const addTag = () => {
        const trimmed = inputValue.trim();
        if (!trimmed) return;
        
        const newTags = [...tags, trimmed];
        triggerChange(newTags);
        setInputValue("");
    };

    const removeTag = (index: number) => {
        const newTags = tags.filter((_, i) => i !== index);
        triggerChange(newTags);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag();
        } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
            e.preventDefault();
            removeTag(tags.length - 1);
        }
    };

    return (
        <div 
            className={`
                flex flex-wrap items-center gap-1 w-full text-xs rounded px-1.5 py-1 min-h-[28px] border bg-white transition-colors
                ${disabled ? 'bg-gray-100 border-gray-300 cursor-not-allowed' : ''}
                ${hasError ? 'border-red-300 bg-red-50 ring-1 ring-red-200 focus-within:ring-red-300' : 'border-gray-300 focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500'}
            `}
            onClick={() => {
                // Optional: Focus the input when clicking the container area could be handled here if ref was used
            }}
        >
            {tags.map((tag, idx) => (
                <span key={idx} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-blue-100 text-blue-800 border border-blue-200 select-none animate-in fade-in zoom-in duration-200">
                    {tag}
                    {!disabled && (
                        <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeTag(idx); }}
                            className="ml-1 text-blue-500 hover:text-blue-700 focus:outline-none flex items-center justify-center"
                            tabIndex={-1}
                        >
                            <X size={10} strokeWidth={3} />
                        </button>
                    )}
                </span>
            ))}
            <input
                type="text"
                className={`flex-1 min-w-[40px] bg-transparent outline-none text-xs ${disabled ? 'cursor-not-allowed' : ''}`}
                placeholder={tags.length === 0 ? placeholder : ''}
                disabled={disabled}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={addTag}
            />
        </div>
    );
};

export const ContainerInfoInput: React.FC<ContainerInfoInputProps> = ({ value, onChange }) => {
    const [rows, setRows] = useState<ContainerRow[]>([]);

    useEffect(() => {
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed) && parsed.length > 0) {
                setRows(parsed.map((item: any, idx: number) => ({
                    id: Date.now().toString() + idx,
                    type: item.type || '40HQ',
                    qty: item.qty?.toString() || '',
                    soc: item.soc?.toString() || '',
                    socNumbers: item.socNumbers || ''
                })));
            } else {
                setRows([]);
            }
        } catch (e) {
            setRows([]);
        }
    }, [value]);

    const updateParent = (newRows: ContainerRow[]) => {
        // Serialize back to JSON string, keeping only necessary data
        const cleanData = newRows.map(r => ({
            type: r.type,
            qty: parseInt(r.qty) || 0,
            soc: parseInt(r.soc) || 0,
            socNumbers: r.socNumbers
        }));
        onChange(JSON.stringify(cleanData));
    };

    const addRow = () => {
        const newRow: ContainerRow = {
            id: Date.now().toString(),
            type: '40HQ',
            qty: '',
            soc: '',
            socNumbers: ''
        };
        const newRows = [...rows, newRow];
        setRows(newRows);
        updateParent(newRows);
    };

    const removeRow = (id: string) => {
        const newRows = rows.filter(r => r.id !== id);
        setRows(newRows);
        updateParent(newRows);
    };

    const updateRow = (id: string, field: keyof ContainerRow, val: string) => {
        setRows(prev => {
            const newRows = prev.map(row => {
                if (row.id !== id) return row;

                let updatedRow = { ...row, [field]: val };

                // Validation Logic
                if (field === 'qty') {
                    // Only positive integers
                    const intVal = parseInt(val);
                    if (val && (isNaN(intVal) || intVal < 1)) updatedRow.qty = '';
                    else if (val) updatedRow.qty = intVal.toString();
                    
                    // If QTY changes, re-validate SOC
                    const qtyNum = parseInt(updatedRow.qty) || 0;
                    const socNum = parseInt(updatedRow.soc) || 0;
                    if (socNum > qtyNum) updatedRow.soc = '';
                }

                if (field === 'soc') {
                    // Only positive integers
                    const intVal = parseInt(val);
                    if (val && (isNaN(intVal) || intVal < 1)) updatedRow.soc = '';
                    else if (val) updatedRow.soc = intVal.toString();

                    // Check <= QTY
                    const qtyNum = parseInt(updatedRow.qty) || 0;
                    const socNum = parseInt(updatedRow.soc) || 0;
                    if (socNum > qtyNum) updatedRow.soc = qtyNum.toString(); 

                    // If SOC cleared, clear SOC numbers
                    if (!updatedRow.soc) updatedRow.socNumbers = '';
                }
                
                return updatedRow;
            });
            
            updateParent(newRows);
            return newRows;
        });
    };

    // Helper to validate unique numbers and count
    const validateSocNumbers = (row: ContainerRow) => {
        if (!row.soc) return { isValid: true, msg: '' };
        
        const socCount = parseInt(row.soc) || 0;
        const numbers = row.socNumbers ? row.socNumbers.split(/[,，\s]+/).filter(s => s.trim()) : [];
        const uniqueNumbers = new Set(numbers);

        if (numbers.length !== socCount) {
            return { isValid: false, msg: `需填 ${socCount} 个号` };
        }
        if (uniqueNumbers.size !== numbers.length) {
            return { isValid: false, msg: '重复' };
        }
        return { isValid: true, msg: '' };
    };

    if (rows.length === 0) {
        return (
             <button 
                type="button" 
                onClick={addRow}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 border border-dashed border-blue-300 rounded px-2 py-1 bg-blue-50"
            >
                <Plus size={12} /> 添加箱型箱量
            </button>
        );
    }

    return (
        <div className="space-y-2 w-full">
            {rows.map((row) => {
                const socValidation = validateSocNumbers(row);
                const isSocDisabled = !row.qty;
                const isSocNumberDisabled = !row.soc;

                return (
                    <div key={row.id} className="flex items-start gap-2 bg-gray-50 p-2 rounded border border-gray-200 animate-in fade-in slide-in-from-top-1 duration-200">
                        {/* Container Checkbox visual (implied by existence) */}
                        <div className="mt-2 text-gray-400">
                           <div className="w-3 h-3 rounded border border-gray-400 bg-blue-500 border-transparent relative">
                               <div className="absolute inset-0 flex items-center justify-center text-white text-[8px]">✓</div>
                           </div>
                        </div>

                        <div className="grid grid-cols-12 gap-2 flex-1">
                            {/* Type */}
                            <div className="col-span-2">
                                <label className="block text-[10px] text-gray-500 mb-0.5">Type <span className="text-red-500">*</span></label>
                                <select 
                                    className="w-full text-xs border-gray-300 rounded px-1.5 py-1 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                    value={row.type}
                                    onChange={(e) => updateRow(row.id, 'type', e.target.value)}
                                >
                                    {CONTAINER_TYPES.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>

                            {/* QTY */}
                            <div className="col-span-2">
                                <label className="block text-[10px] text-gray-500 mb-0.5">QTY <span className="text-red-500">*</span></label>
                                <input 
                                    type="number" 
                                    className="w-full text-xs border-gray-300 rounded px-1.5 py-1 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                    placeholder="1"
                                    min="1"
                                    value={row.qty}
                                    onChange={(e) => updateRow(row.id, 'qty', e.target.value)}
                                />
                            </div>

                            {/* SOC QTY */}
                            <div className="col-span-2">
                                <label className="block text-[10px] text-gray-500 mb-0.5">SOC</label>
                                <input 
                                    type="number" 
                                    className={`w-full text-xs border-gray-300 rounded px-1.5 py-1 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none ${isSocDisabled ? 'bg-gray-100' : ''}`}
                                    placeholder={isSocDisabled ? '-' : '0'}
                                    min="1"
                                    disabled={isSocDisabled}
                                    value={row.soc}
                                    onChange={(e) => updateRow(row.id, 'soc', e.target.value)}
                                    title={isSocDisabled ? "请先填写箱量 (QTY)" : "必须 ≤ QTY"}
                                />
                            </div>

                            {/* SOC Numbers (Tags Input) */}
                            <div className="col-span-6">
                                <label className="block text-[10px] text-gray-500 mb-0.5 flex justify-between">
                                    <span>SOC Number</span>
                                    {!socValidation.isValid && <span className="text-red-500 scale-90">({socValidation.msg})</span>}
                                </label>
                                <SocTagInput 
                                    value={row.socNumbers}
                                    onChange={(val) => updateRow(row.id, 'socNumbers', val)}
                                    disabled={isSocNumberDisabled}
                                    hasError={!socValidation.isValid && !!row.socNumbers} // Only show red border if invalid AND not empty
                                    placeholder={isSocNumberDisabled ? '无 SOC' : '输入后回车'}
                                />
                            </div>
                        </div>

                        <button 
                            type="button" 
                            onClick={() => removeRow(row.id)}
                            className="mt-6 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            })}
             <button 
                type="button" 
                onClick={addRow}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1 transition-colors"
            >
                <Plus size={12} /> 添加更多箱型
            </button>
        </div>
    );
};
