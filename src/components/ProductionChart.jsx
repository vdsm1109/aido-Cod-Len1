import React from 'react';
import { getLotColor } from '@/lib/utils';

const ProductionChart = ({ data, period, language = 'en' }) => {
  const processData = () => {
    if (!data || data.length === 0) return [];

    const groups = {};

    const addToGroup = (key, dateLabel, item) => {
      if (!groups[key]) {
        groups[key] = { date: dateLabel, totalEggs: 0, lots: {} };
      }
      const count = parseInt(item.eggsCollected || 0);
      groups[key].totalEggs += count;
      
      const lotName = item.lotName || 'Unknown';
      if (!groups[key].lots[lotName]) {
        groups[key].lots[lotName] = { count: 0, rate: 0 };
      }
      groups[key].lots[lotName].count += count;
      groups[key].lots[lotName].rate = item.layingPercentage; 
    };

    data.forEach(item => {
      const date = new Date(item.date);
      let key = '';
      let dateLabel = '';

      if (period === 'weekly') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
        dateLabel = key;
      } else if (period === 'monthly') {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        dateLabel = key;
      } else if (period === 'annual') {
        key = date.getFullYear().toString();
        dateLabel = key;
      } else {
        // Daily
        key = item.date;
        dateLabel = item.date;
      }

      addToGroup(key, dateLabel, item);
    });

    return Object.values(groups).sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
  };

  const chartData = processData();
  const maxValue = Math.max(...chartData.map(d => d.totalEggs), 10); // Ensure at least some height
  
  // Calculate grid lines (5 steps)
  const gridSteps = 5;
  const gridInterval = Math.ceil(maxValue / gridSteps);
  const gridLines = Array.from({ length: gridSteps + 1 }, (_, i) => i * gridInterval);

  const uniqueLots = [...new Set(data.map(d => d.lotName || 'Unknown'))];

  const formatDate = (dateStr) => {
    if (period === 'annual') return dateStr;
    const date = new Date(dateStr);
    const locale = language === 'es' ? 'es-ES' : 'en-US';
    
    if (period === 'monthly') {
      const str = date.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
      return str.charAt(0).toUpperCase() + str.slice(1);
    }
    const str = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 bg-slate-50/50 dark:bg-slate-800/50 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
        No data available for the selected period
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-6 justify-center">
        {uniqueLots.map(lot => (
          <div key={lot} className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-medium">
            <div className={`w-2.5 h-2.5 rounded-full ${getLotColor(lot)}`}></div>
            <span className="text-slate-600 dark:text-slate-300">{lot}</span>
          </div>
        ))}
      </div>

      <div className="relative h-64 w-full">
        {/* Grid Lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {gridLines.reverse().map((val, i) => (
            <div key={i} className="flex items-center w-full h-0 relative">
              <span className="absolute -left-8 text-[10px] text-slate-400 w-6 text-right">{val}</span>
              <div className="w-full border-t border-slate-100 dark:border-slate-700/50"></div>
            </div>
          ))}
        </div>

        {/* Bars */}
        <div className="absolute inset-0 flex items-end justify-between pl-2 gap-2 sm:gap-4 z-10">
          {chartData.map((item, index) => {
            const totalHeight = (item.totalEggs / (gridLines[0])) * 100; // gridLines[0] is max value due to reverse()
            
            return (
              <div key={index} className="flex-1 flex flex-col items-center h-full justify-end group">
                <div className="relative w-full flex flex-col-reverse justify-start h-full">
                  <div 
                    className="w-full max-w-[40px] mx-auto rounded-t-sm md:rounded-t-md overflow-hidden flex flex-col-reverse relative transition-all duration-300 hover:opacity-90 shadow-sm"
                    style={{ height: `${Math.min(totalHeight, 100)}%` }}
                  >
                    {Object.entries(item.lots).map(([lotName, data]) => {
                      const segmentHeight = (data.count / item.totalEggs) * 100;
                      return (
                        <div 
                          key={lotName}
                          className={`${getLotColor(lotName)} w-full transition-all relative flex items-center justify-center border-b border-white/10`}
                          style={{ height: `${segmentHeight}%` }}
                          title={`${lotName}: ${data.count} eggs (${data.rate}%)`}
                        >
                           {/* Only show label if segment is significant */}
                           {segmentHeight > 20 && (
                             <span className="text-[10px] text-white/90 font-bold drop-shadow-sm hidden sm:block">
                               {data.count}
                             </span>
                           )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-2 text-[10px] sm:text-xs text-slate-500 font-medium text-center truncate w-full">
                  {formatDate(item.date)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductionChart;