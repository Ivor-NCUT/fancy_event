import React, { useState } from 'react';
import { Event } from '../types/event';
import { ChevronLeft, ChevronRight, MapPin, Clock, User } from 'lucide-react';

interface CalendarViewProps {
  events: Event[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday
    
    const days = [];
    // Previous month padding
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getEventsForDate = (date: Date) => {
    if (!date) return [];
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    const dateStrShort = `${month}-${day}`;
    const dateStrFull = `${year}-${month}-${day}`;
    
    return events.filter(e => e.time.startsWith(dateStrFull) || e.time.startsWith(dateStrShort));
  };

  return (
    <div className="bg-white dark:bg-[#12121a] rounded-3xl border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] overflow-hidden transition-colors">
      <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#12121a]">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-[#09090b] dark:text-white tracking-tight">
            {currentDate.getFullYear()}年 <span className="text-[#2072F3]">{currentDate.getMonth() + 1}月</span>
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={prevMonth} 
            className="p-2.5 hover:bg-[#F7F8FE] dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 hover:text-[#2072F3] rounded-xl transition-all border border-transparent hover:border-[#2072F3]/10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setCurrentDate(new Date())}
            className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-[#2072F3] hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors"
          >
            今天
          </button>
          <button 
            onClick={nextMonth} 
            className="p-2.5 hover:bg-[#F7F8FE] dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 hover:text-[#2072F3] rounded-xl transition-all border border-transparent hover:border-[#2072F3]/10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 bg-gray-50/50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
        {weekDays.map(day => (
          <div key={day} className="py-4 text-center text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-[minmax(200px,auto)] divide-x divide-y divide-gray-100 dark:divide-white/10 border-l border-gray-100 dark:border-white/10">
        {days.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} className="bg-gray-50/20 dark:bg-white/[0.02]" />;
          
          const dayEvents = getEventsForDate(date);
          const isToday = new Date().toDateString() === date.toDateString();
          
          return (
            <div key={date.toISOString()} className={`p-3 transition-all hover:bg-gray-50/50 dark:hover:bg-white/5 group ${isToday ? 'bg-blue-50/20 dark:bg-blue-500/5' : ''}`}>
              <div className="flex justify-between items-start mb-3">
                <span className={`text-sm font-bold w-8 h-8 flex items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${
                  isToday ? 'bg-[#2072F3] text-white shadow-lg shadow-blue-200 dark:shadow-blue-500/20' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white'
                }`}>
                  {date.getDate()}
                </span>
              </div>
              
              <div className="space-y-3">
                {dayEvents.map(event => (
                  <div 
                    key={event.id} 
                    className="group/card relative bg-white dark:bg-[#1a1a24] rounded-xl border border-black/5 dark:border-white/10 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden"
                  >
                    {event.image && (
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <img 
                          src={event.image} 
                          alt={event.title} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-110"
                        />
                      </div>
                    )}
                    <div className="p-2.5">
                      <a 
                        href={event.link || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-gray-900 dark:text-white line-clamp-2 mb-1.5 leading-tight group-hover/card:text-[#2072F3] transition-colors hover:underline block"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {event.title}
                      </a>
                      
                      <div className="space-y-1">
                        {event.organizer && (
                          <div className="flex items-center gap-1.5 text-[9px] text-gray-500 dark:text-gray-400">
                            <User className="w-2.5 h-2.5 text-[#2072F3]/60" />
                            <span className="truncate">{event.organizer}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-500 dark:text-gray-400">
                          <Clock className="w-2.5 h-2.5 text-[#2072F3]/60" />
                          <span>{event.time.split(' ')[1] || '全天'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-500 dark:text-gray-400">
                          <MapPin className="w-2.5 h-2.5 text-[#2072F3]/60" />
                          <span className="truncate">{event.location}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Hover indicator */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#2072F3] opacity-0 group-hover/card:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
