import React from 'react';
import { Event } from '../types/event';
import { ExternalLink, Heart, MapPin } from 'lucide-react';

interface EventTableProps {
  events: Event[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (id: string) => void;
}

export const EventTable: React.FC<EventTableProps> = ({ events, bookmarkedIds, onToggleBookmark }) => {
  return (
    <div className="overflow-x-auto bg-white dark:bg-[#12121a] rounded-xl border border-gray-100 dark:border-white/10 shadow-sm transition-colors">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10 text-xs uppercase text-gray-500 dark:text-gray-400 font-medium">
            <th className="px-4 py-8 w-24">地点</th>
            <th className="px-4 py-8">活动</th>
            <th className="px-4 py-8 w-32">时间</th>
            <th className="px-4 py-8 w-48">主办方</th>
            <th className="px-4 py-8 w-24 text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 dark:divide-white/5">
          {events.map(event => (
            <tr key={event.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors group">
              <td className="px-4 py-8 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span className="truncate max-w-[100px] font-medium">{event.location.split('·')[0]}</span>
                </div>
              </td>
              <td className="px-4 py-8">
                <div className="flex items-center gap-4">
                  <div className="h-24 w-36 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-[#1a1a24] border border-gray-100 dark:border-white/10 shadow-sm">
                    <img 
                      src={event.image} 
                      alt={event.title} 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <a 
                      href={event.link || '#'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors whitespace-nowrap overflow-hidden text-ellipsis block hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {event.title}
                    </a>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <a 
                        href={event.link || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-500/30 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        联系报名
                      </a>
                      {event.type.split(',').map((type, index) => (
                        type.trim() && (
                          <div key={index} className="text-sm text-gray-500 dark:text-gray-400 inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 dark:bg-white/5 font-medium">
                            {type.trim()}
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-8 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono">
                {event.time.split(' ')[0]}
              </td>
              <td className="px-4 py-8 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {event.organizer ? (
                  <span className="truncate max-w-[150px] block font-medium" title={event.organizer}>{event.organizer}</span>
                ) : '-'}
              </td>
              <td className="px-4 py-8 text-right whitespace-nowrap">
                <div className="flex items-center justify-end gap-2">
                  <button 
                    onClick={() => onToggleBookmark(event.id)}
                    className={`p-2 rounded-full transition-colors ${
                      bookmarkedIds.has(event.id) 
                        ? 'text-red-500 bg-red-50 dark:bg-red-500/20' 
                        : 'text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${bookmarkedIds.has(event.id) ? 'fill-current' : ''}`} />
                  </button>

                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
