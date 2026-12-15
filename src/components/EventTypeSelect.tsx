import React from 'react';

interface EventTypeSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const EVENT_TYPES = [
  '行业分享',
  '黑客马拉松',
  '校友聚会',
  '科技峰会',
  '社群聚会',
  '学术酒吧',
  '实战工作坊',
  '创意活动',
  '夏令营&冬令营'
];

export const EventTypeSelect: React.FC<EventTypeSelectProps> = ({ value, onChange }) => {
  const selectedTypes = value ? value.split(',').map(t => t.trim()).filter(Boolean) : [];

  const toggleType = (type: string) => {
    if (selectedTypes.includes(type)) {
      onChange(selectedTypes.filter(t => t !== type).join(','));
    } else {
      onChange([...selectedTypes, type].join(','));
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {EVENT_TYPES.map(type => (
        <button
          key={type}
          type="button"
          onClick={() => toggleType(type)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
            selectedTypes.includes(type)
              ? 'bg-blue-50 text-blue-600 border-blue-200'
              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          {type}
        </button>
      ))}
    </div>
  );
};
