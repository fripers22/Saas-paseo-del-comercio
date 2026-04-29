export const getSelectStyles = (isDark, hasError = false) => ({
  control: (base, state) => ({
    ...base,
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderColor: hasError ? '#ef4444' : state.isFocused ? '#3b82f6' : (isDark ? '#374151' : '#e5e7eb'),
    borderWidth: '2px',
    borderRadius: '10px',
    padding: '4px 8px',
    boxShadow: state.isFocused
      ? '0 0 0 3px rgba(59, 130, 246, 0.1)'
      : hasError
        ? '0 0 0 3px rgba(239, 68, 68, 0.15)'
        : 'none',
    '&:hover': {
      borderColor: hasError ? '#ef4444' : '#3b82f6'
    },
    minHeight: '48px',
    cursor: 'pointer'
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: isDark ? '#1f2937' : '#ffffff',
    borderRadius: '10px',
    border: `2px solid ${isDark ? '#374151' : '#e5e7eb'}`,
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    overflow: 'hidden',
    zIndex: 9999
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 10050
  }),
  menuList: (base) => ({
    ...base,
    padding: '8px',
    maxHeight: '240px'
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? (isDark ? '#374151' : '#f3f4f6') : 'transparent',
    color: state.isSelected ? '#ffffff' : (isDark ? '#f9fafb' : '#1f2937'),
    padding: '12px 16px',
    cursor: 'pointer',
    borderRadius: '6px',
    fontWeight: state.isSelected ? '600' : '500',
    transition: 'all 0.2s ease',
    '&:active': {
      backgroundColor: '#3b82f6'
    }
  }),
  singleValue: (base) => ({
    ...base,
    color: isDark ? '#f9fafb' : '#1f2937',
    fontWeight: '500'
  }),
  placeholder: (base) => ({
    ...base,
    color: isDark ? '#9ca3af' : '#6b7280'
  }),
  input: (base) => ({
    ...base,
    color: isDark ? '#f9fafb' : '#1f2937'
  }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: isDark ? '#9ca3af' : '#6b7280',
    transition: 'transform 0.2s ease',
    transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
    '&:hover': {
      color: '#3b82f6'
    }
  }),
  indicatorSeparator: () => ({
    display: 'none'
  })
});
