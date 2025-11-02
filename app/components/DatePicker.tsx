'use client';

import { useState, useRef, useEffect } from 'react';

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
  style?: React.CSSProperties;
}

export default function DatePicker({ value, onChange, placeholder = "Select date", style }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (value) {
      const date = new Date(value);
      return new Date(date.getFullYear(), date.getMonth(), 1);
    }
    return new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  });
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    // Convert Sunday (0) to be the last day (6), Monday becomes 0
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
      // Don't allow navigation to future months
      const today = new Date();
      if (newMonth.getFullYear() > today.getFullYear() || 
          (newMonth.getFullYear() === today.getFullYear() && newMonth.getMonth() > today.getMonth())) {
        return;
      }
    }
    setCurrentMonth(newMonth);
  };

  const navigateYear = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setFullYear(newMonth.getFullYear() - 1);
    } else {
      newMonth.setFullYear(newMonth.getFullYear() + 1);
      // Don't allow navigation to future years
      const today = new Date();
      if (newMonth.getFullYear() > today.getFullYear()) {
        return;
      }
    }
    setCurrentMonth(newMonth);
  };

  const selectDate = (day: number) => {
    const year = currentMonth.getFullYear();
    const month = (currentMonth.getMonth() + 1).toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    const dateString = `${year}-${month}-${dayStr}`;
    console.log('Selecting day:', day, 'Date string:', dateString);
    onChange(dateString);
    setIsOpen(false);
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const selectedDate = value ? new Date(value) : null;
    const today = new Date();
    const todayStr = today.toISOString().substring(0, 10); // YYYY-MM-DD format
    today.setHours(23, 59, 59, 999); // Set to end of today for comparison
    
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const year = currentMonth.getFullYear();
      const month = (currentMonth.getMonth() + 1).toString().padStart(2, '0');
      const dayStr = day.toString().padStart(2, '0');
      const dayDateString = `${year}-${month}-${dayStr}`;
      const dayDate = new Date(year, currentMonth.getMonth(), day);
      const isSelected = value === dayDateString;
      const isFuture = dayDate > today;
      const isToday = dayDateString === todayStr;
      
      if (day <= 10) {
        console.log(`Day ${day}: comparing "${value}" === "${dayDateString}" = ${isSelected}`);
      }
      
      // Determine background color and styling
      let backgroundColor = '';
      let color = '#333';
      let fontWeight = '400';
      
      if (isSelected) {
        backgroundColor = '#007AFF';
        color = 'white';
        fontWeight = '500';
      } else if (isToday) {
        backgroundColor = '#007AFF';
        color = 'white';
        fontWeight = '500';
      } else if (isFuture) {
        color = '#ccc';
      }
      
      days.push(
        <div
          key={day}
          className={`calendar-day ${isSelected ? 'selected' : ''} ${isFuture ? 'future' : ''} ${isToday ? 'today' : ''}`}
          onClick={isFuture ? undefined : () => selectDate(day)}
          style={{ 
            fontSize: '9px',
            padding: '3px 1px',
            borderRadius: '4px',
            minHeight: '20px',
            opacity: isFuture ? 0.3 : 1,
            cursor: isFuture ? 'not-allowed' : 'pointer',
            backgroundColor,
            color,
            fontWeight
          }}
          onMouseEnter={!isFuture ? (e) => {
            if (!isSelected && !isToday) {
              e.currentTarget.style.backgroundColor = '#007AFF';
              e.currentTarget.style.color = 'white';
              e.currentTarget.style.transform = 'scale(1.05)';
            }
          } : undefined}
          onMouseLeave={!isFuture ? (e) => {
            if (!isSelected && !isToday) {
              e.currentTarget.style.backgroundColor = '';
              e.currentTarget.style.color = '#333';
              e.currentTarget.style.transform = 'scale(1)';
            }
          } : undefined}
        >
          {day}
        </div>
      );
    }

    return days;
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        value={formatDisplayDate(value)}
        placeholder={placeholder}
        readOnly
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          cursor: 'pointer',
          padding: '8px 12px',
          border: '1px solid #ddd',
          borderRadius: '4px',
          fontSize: '14px',
          backgroundColor: 'white',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='%23666' viewBox='0 0 24 24'%3E%3Cpath d='M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 8px center',
          backgroundSize: '16px 16px',
          paddingRight: '32px',
          textAlign: 'center',
          ...style
        }}
      />
      
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          zIndex: 9999,
          backgroundColor: 'white',
          border: '1px solid #e1e5e9',
          borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          padding: '8px',
          width: '220px'
        }}>
          {/* Top Navigation: 2024 (left) and TODAY (right) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '6px'
          }}>
            <button
              onClick={() => navigateYear('prev')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                color: '#666',
                padding: '4px 8px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                fontWeight: '500'
              }}
              title="Go to previous year"
            >
              ‹‹ {currentMonth.getFullYear() - 1}
            </button>
            
            {(() => {
              const today = new Date();
              const nextYear = currentMonth.getFullYear() + 1;
              const canNavigateToNextYear = nextYear <= today.getFullYear();
              
              return (
                <button
                  onClick={canNavigateToNextYear ? () => navigateYear('next') : undefined}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: canNavigateToNextYear ? 'pointer' : 'not-allowed',
                    fontSize: '12px',
                    color: canNavigateToNextYear ? '#666' : '#ccc',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '3px',
                    fontWeight: '500',
                    opacity: canNavigateToNextYear ? 1 : 0.5
                  }}
                  title={canNavigateToNextYear ? "Go to next year" : "Future year not available"}
                >
                  {nextYear} ››
                </button>
              );
            })()}
          </div>

          {/* Month Navigation */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '6px'
          }}>
            <button
              onClick={() => navigateMonth('prev')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#666',
                padding: '2px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px'
              }}
            >
              ‹
            </button>
            
            <div style={{
              fontSize: '12px',
              fontWeight: '600',
              color: '#007AFF'
            }}>
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            
            {(() => {
              const today = new Date();
              const canNavigateToNextMonth = !(currentMonth.getFullYear() > today.getFullYear() || 
                (currentMonth.getFullYear() === today.getFullYear() && currentMonth.getMonth() >= today.getMonth()));
              return (
                <button
                  onClick={canNavigateToNextMonth ? () => navigateMonth('next') : undefined}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: canNavigateToNextMonth ? 'pointer' : 'not-allowed',
                    fontSize: '14px',
                    color: canNavigateToNextMonth ? '#666' : '#ccc',
                    padding: '2px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '24px',
                    height: '24px',
                    opacity: canNavigateToNextMonth ? 1 : 0.5
                  }}
                  title={canNavigateToNextMonth ? "Next Month" : "Future month not available"}
                >
                  ›
                </button>
              );
            })()}
          </div>

          {/* Weekday Headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '1px',
            marginBottom: '3px'
          }}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(day => (
              <div key={day} style={{
                padding: '4px 2px',
                textAlign: 'center',
                fontSize: '8px',
                fontWeight: '500',
                color: '#999'
              }}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '3px'
          }}>
            {renderCalendar()}
          </div>
        </div>
      )}

      <style jsx>{`
        .calendar-day {
          padding: 16px 8px;
          text-align: center;
          cursor: pointer;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 400;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          min-height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #333;
        }
        
        .calendar-day:not(.empty):hover {
          background-color: #007AFF;
          color: white;
        }
        
        .calendar-day.selected {
          background-color: #007AFF;
          color: white;
          font-weight: 500;
        }
        
        .calendar-day.empty {
          cursor: default;
        }
        
        .calendar-day:not(.empty) {
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}