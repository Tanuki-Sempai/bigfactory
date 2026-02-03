'use client';

import { useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

type EventDate = {
  date: string;
  eventCount: number;
};

type CalendarProps = {
  eventDates: EventDate[];
  onDateSelect: (date: string) => void;
  selectedDate: string | null;
};

export default function Calendar({ eventDates, onDateSelect, selectedDate }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  // Get first day of month and number of days
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();

  // Adjust first day to Monday (0 = Monday, 6 = Sunday)
  let startingDayOfWeek = firstDay.getDay() - 1;
  if (startingDayOfWeek === -1) startingDayOfWeek = 6;

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const hasEventsOnDate = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return eventDates.some(ed => ed.date.startsWith(dateStr));
  };

  const getEventCountOnDate = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const event = eventDates.find(ed => ed.date.startsWith(dateStr));
    return event?.eventCount || 0;
  };

  const isSelectedDate = (day: number) => {
    if (!selectedDate) return false;
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return selectedDate.startsWith(dateStr);
  };

  const handleDateClick = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (hasEventsOnDate(day)) {
      onDateSelect(dateStr);
    }
  };

  // Generate calendar grid
  const calendarDays = [];
  
  // Empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg md:text-xl font-bold">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Mois précédent"
          >
            <FaChevronLeft size={18} />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Mois suivant"
          >
            <FaChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs font-bold text-white/50 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square"></div>;
          }

          const hasEvents = hasEventsOnDate(day);
          const eventCount = getEventCountOnDate(day);
          const isSelected = isSelectedDate(day);
          const isToday = 
            day === new Date().getDate() &&
            currentDate.getMonth() === new Date().getMonth() &&
            currentDate.getFullYear() === new Date().getFullYear();

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              disabled={!hasEvents}
              className={`
                aspect-square rounded-lg font-semibold text-sm transition-all
                flex flex-col items-center justify-center relative
                ${isSelected
                  ? 'bg-cyan-600 border-2 border-cyan-400 text-white'
                  : hasEvents
                  ? 'bg-cyan-600/30 border-2 border-cyan-500/50 text-white hover:bg-cyan-600/50 cursor-pointer'
                  : 'bg-white/5 border-2 border-white/10 text-white/50'
                }
                ${isToday && !isSelected ? 'ring-2 ring-cyan-400' : ''}
                ${!hasEvents ? 'cursor-not-allowed' : ''}
              `}
            >
              <span>{day}</span>
              {hasEvents && (
                <span className="text-xs text-white/70 mt-0.5">
                  {eventCount} {eventCount === 1 ? 'evt' : 'evts'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-white/10 space-y-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-cyan-600/30 border border-cyan-500/50 rounded"></div>
          <span className="text-white/60">Jour avec événement</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-cyan-600 border-2 border-cyan-400 rounded"></div>
          <span className="text-white/60">Jour sélectionné</span>
        </div>
      </div>
    </div>
  );
}