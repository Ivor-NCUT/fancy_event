import React, { useState } from 'react';
import { Event } from '../types/event';
import { MapPin, Clock, Building2, ExternalLink, Heart, ChevronDown, ChevronUp } from 'lucide-react';

interface EventCardProps {
  event: Event;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, isBookmarked = false, onToggleBookmark }) => {
  const [tagsExpanded, setTagsExpanded] = useState(false);
  
  // Get all non-empty tags
  const allTags = event.type.split(',').map(t => t.trim()).filter(t => t);
  const maxVisibleTags = 1;
  const visibleTags = tagsExpanded ? allTags : allTags.slice(0, maxVisibleTags);
  const hiddenCount = allTags.length - maxVisibleTags;
  const hasMoreTags = hiddenCount > 0;
  
  return (
    <div className="group bg-[#fcfcfc] dark:bg-[#12121a] rounded-[32px] border border-black/10 dark:border-white/10 overflow-hidden shadow-[4px_4px_20px_0px_rgba(0,0,0,0.10)] dark:shadow-[4px_4px_20px_0px_rgba(0,0,0,0.3)] hover:shadow-[4px_4px_40px_0px_rgba(0,0,0,0.12)] dark:hover:shadow-[4px_4px_40px_0px_rgba(0,0,0,0.4)] transition-all duration-300 flex flex-col h-full relative">
      <button 
        onClick={(e) => {
          e.preventDefault();
          onToggleBookmark?.();
        }}
        className={`absolute top-4 left-4 z-10 p-2 rounded-full backdrop-blur-md transition-colors ${
          isBookmarked ? 'bg-red-50 dark:bg-red-500/20 text-red-500' : 'bg-white/80 dark:bg-white/10 text-[#71717a] dark:text-gray-400 hover:text-red-500'
        }`}
      >
        <Heart className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
      </button>

      <div className="relative h-48 overflow-hidden bg-[#F7F8FE] dark:bg-[#1a1a24] p-4 flex items-center justify-center">
        <img 
          src={event.image} 
          alt={event.title} 
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 rounded-[20px]"
        />
        <div className="absolute top-4 right-4 flex flex-col gap-1 items-end max-w-[60%]">
          {visibleTags.map((tag, index) => (
            <div key={index} className="bg-white/90 dark:bg-white/10 backdrop-blur-sm px-3 py-1 rounded-lg text-xs font-medium text-[#09090b] dark:text-white shadow-sm border border-black/5 dark:border-white/10 whitespace-nowrap">
              {tag}
            </div>
          ))}
          {hasMoreTags && !tagsExpanded && (
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setTagsExpanded(true);
              }}
              className="bg-white/90 dark:bg-white/10 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-medium text-[#71717a] dark:text-gray-400 shadow-sm border border-black/5 dark:border-white/10 hover:text-[#2072F3] hover:border-[#2072F3]/30 transition-colors flex items-center gap-0.5"
            >
              +{hiddenCount}
              <ChevronDown className="w-3 h-3" />
            </button>
          )}
          {tagsExpanded && hasMoreTags && (
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setTagsExpanded(false);
              }}
              className="bg-white/90 dark:bg-white/10 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-medium text-[#71717a] dark:text-gray-400 shadow-sm border border-black/5 dark:border-white/10 hover:text-[#2072F3] hover:border-[#2072F3]/30 transition-colors flex items-center gap-0.5"
            >
              收起
              <ChevronUp className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
      
      <div className="p-6 flex-1 flex flex-col">
        <a 
          href={event.link || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-xl font-bold leading-7 text-[#09090b] dark:text-white mb-3 line-clamp-2 group-hover:text-[#2072F3] transition-colors hover:underline block"
          onClick={(e) => e.stopPropagation()}
        >
          {event.title}
        </a>
        
        <div className="space-y-2 mb-6 flex-1">
          <div className="flex items-center text-sm text-[#71717a] dark:text-gray-400">
            <MapPin className="w-4 h-4 mr-2 text-[#71717a]/70 dark:text-gray-500" />
            <span className="truncate">{event.location}</span>
          </div>
          <div className="flex items-center text-sm text-[#71717a] dark:text-gray-400">
            <Clock className="w-4 h-4 mr-2 text-[#71717a]/70 dark:text-gray-500" />
            <span>{event.time.split(' ')[0]}</span>
          </div>
          {event.organizer && (
            <div className="flex items-center text-sm text-[#71717a] dark:text-gray-400">
              <Building2 className="w-4 h-4 mr-2 text-[#71717a]/70 dark:text-gray-500" />
              <span className="truncate">{event.organizer}</span>
            </div>
          )}
        </div>
        
        <a 
          href={event.link || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-auto w-full flex items-center justify-center px-4 py-3 bg-[#F7F8FE] dark:bg-white/5 hover:bg-[#2072F3] text-[#2072F3] hover:text-white rounded-xl text-sm font-medium transition-all hover:shadow-md"
        >
          联系报名
          <ExternalLink className="w-3 h-3 ml-1.5" />
        </a>
      </div>
    </div>
  );
};
