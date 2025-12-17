
import React, { useState, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';

interface TagInputProps {
  label: string;
  placeholder?: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  helperText?: string;
  readOnly?: boolean;
}

export const TagInput: React.FC<TagInputProps> = ({ 
  label, 
  placeholder, 
  tags, 
  onChange,
  helperText,
  readOnly = false
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const addTag = () => {
    if (readOnly) return;
    const trimmed = inputValue.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    if (readOnly) return;
    onChange(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className={`min-h-[42px] p-1.5 border rounded-md flex flex-wrap gap-2 items-center ${readOnly ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-300 focus-within:ring-2 focus-within:ring-primary focus-within:border-primary'}`}>
        {tags.map((tag, index) => (
          <span 
            key={index} 
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${readOnly ? 'bg-gray-200 text-gray-700' : 'bg-blue-100 text-blue-800'}`}
          >
            {tag}
            {!readOnly && (
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-1.5 inline-flex items-center justify-center text-blue-400 hover:text-blue-600 focus:outline-none"
              >
                <X size={14} />
              </button>
            )}
          </span>
        ))}
        {!readOnly && (
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={addTag}
            className="flex-1 outline-none min-w-[120px] text-sm bg-transparent px-1 py-1"
            placeholder={tags.length === 0 ? placeholder : ''}
          />
        )}
      </div>
      {helperText && !readOnly && (
        <p className="mt-1 text-xs text-gray-500">{helperText}</p>
      )}
    </div>
  );
};
