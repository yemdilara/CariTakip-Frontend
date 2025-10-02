import React, { forwardRef } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  error,
  hint,
  options,
  placeholder = 'Seçiniz...',
  fullWidth = true,
  className = '',
  id,
  ...props
}, ref) => {
  const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;
  
  const selectClasses = `
    block w-full px-3 py-2 border rounded-md shadow-sm text-sm
    bg-white focus:outline-none focus:ring-2 focus:ring-offset-0 transition-colors
    disabled:bg-[#f9fafb] disabled:text-[#6b7280]
    ${error 
      ? 'border-[#fca5a5] text-[#991b1b] focus:ring-[#ef4444] focus:border-[#ef4444]' 
      : 'border-[#d1d5db] focus:ring-[#0ea5e9] focus:border-[#0ea5e9]'
    }
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-[#374151] mb-1">
          {label}
        </label>
      )}
      
      <select
        ref={ref}
        id={selectId}
        className={selectClasses}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      
      {error && (
        <p className="mt-1 text-sm text-[#dc2626]">{error}</p>
      )}
      
      {hint && !error && (
        <p className="mt-1 text-sm text-[#6b7280]">{hint}</p>
      )}
    </div>
  );
});

Select.displayName = 'Select';