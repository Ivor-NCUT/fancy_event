import React from 'react';

interface EventLocationSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const LOCATIONS = [
  '杭州',
  '上海',
  '北京',
  '深圳',
  '广州',
  '线上',
  '全国',
  '其它'
];

export const EventLocationSelect: React.FC<EventLocationSelectProps> = ({ value, onChange }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {LOCATIONS.map(loc => (
        <button
          key={loc}
          type="button"
          onClick={() => onChange(loc)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
            value === loc
              ? 'bg-blue-50 text-blue-600 border-blue-200'
              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          {loc}
        </button>
      ))}
    </div>
  );
};
