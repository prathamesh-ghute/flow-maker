export const NODE_COLOR_PRESETS = [
  { name: 'Blue', value: '#2563EB', lightBg: '#EFF6FF', border: '#BFDBFE' },
  { name: 'Slate', value: '#475569', lightBg: '#F8FAFC', border: '#CBD5E1' },
  { name: 'Indigo', value: '#4F46E5', lightBg: '#EEF2FF', border: '#C7D2FE' },
  { name: 'Emerald', value: '#059669', lightBg: '#ECFDF5', border: '#A7F3D0' },
  { name: 'Amber', value: '#D97706', lightBg: '#FFFBEB', border: '#FDE68A' },
  { name: 'Rose', value: '#E11D48', lightBg: '#FFF1F2', border: '#FECDD3' },
  { name: 'Violet', value: '#7C3AED', lightBg: '#F5F3FF', border: '#DDD6FE' },
  { name: 'Cyan', value: '#0891B2', lightBg: '#ECFEFF', border: '#A5F3FC' },
];

export const EDGE_COLOR_PRESETS = [
  { name: 'Default Slate', value: '#64748B' },
  { name: 'Primary Blue', value: '#2563EB' },
  { name: 'Success Green', value: '#059669' },
  { name: 'Warning Amber', value: '#D97706' },
  { name: 'Danger Rose', value: '#E11D48' },
  { name: 'Violet', value: '#7C3AED' },
];

export const getColorPreset = (hex) => {
  return (
    NODE_COLOR_PRESETS.find(
      (c) => c.value.toLowerCase() === (hex || '').toLowerCase()
    ) || NODE_COLOR_PRESETS[0]
  );
};
