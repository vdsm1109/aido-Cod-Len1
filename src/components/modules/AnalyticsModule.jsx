
import React from 'react';
import { Thermometer, Calendar } from 'lucide-react';
import StatCard from '@/components/StatCard';
import ProductionChart from '@/components/ProductionChart';
import { useApp } from '@/contexts/AppContext';
import { getLotColor } from '@/lib/utils';

const AnalyticsModule = () => {
  const { t, language, cages, productions, incubations, loading } = useApp();

  const totalBirds = cages.reduce((sum, c) => sum + parseInt(c.quantity||0), 0);
  const totalEggs = productions.reduce((sum, p) => sum + parseInt(p.eggs_collected||0), 0);
  const totalChicks = incubations.reduce((sum, i) => sum + parseInt(i.chicks_hatched||0), 0);
  
  const activeIncubations = incubations.filter(i => !i.chicks_hatched).length;
  const totalEggsIncubated = incubations.reduce((sum, i) => sum + parseInt(i.eggs_incubated || 0), 0);
  const avgHatchRate = incubations.length > 0
    ? (incubations.reduce((sum, i) => sum + parseFloat(i.hatch_percentage || 0), 0) / incubations.length).toFixed(1)
    : 0;

  const calculateWeeklyLaying = () => {
    if (!productions.length) return 0;
    const today = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(today.getDate() - 7);
    
    const recentRecords = productions.filter(p => new Date(p.date) >= oneWeekAgo);
    if (recentRecords.length === 0) return 0;

    const sumPercentages = recentRecords.reduce((sum, p) => sum + parseFloat(p.laying_percentage || 0), 0);
    return (sumPercentages / recentRecords.length).toFixed(1);
  };
  
  const weeklyLayingRate = calculateWeeklyLaying();

  const getLatestDayRecords = () => {
    if (!productions.length) return null;
    const sorted = [...productions].sort((a, b) => new Date(b.date) - new Date(a.date));
    const latestDate = sorted[0].date;
    const latestRecords = sorted.filter(p => p.date === latestDate);
    return { date: latestDate, records: latestRecords };
  };

  const latestDay = getLatestDayRecords();

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t.totalBirds} value={totalBirds} icon="🐦" color="emerald" />
        <StatCard 
          title={t.eggsCollected} 
          value={
            <div className="flex flex-col">
              <span>{totalEggs}</span>
              <span className="text-xs font-normal text-slate-500 mt-1">
                {weeklyLayingRate}% {t.weekly} rate
              </span>
            </div>
          } 
          icon="🥚" 
          color="amber" 
        />
        <StatCard title={t.chicks} value={totalChicks} icon="🐣" color="yellow" />
        <StatCard title={t.activeLots} value={cages.length} icon="📦" color="blue" />
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            {t.daily} {t.production}
          </h3>
        </div>
        <ProductionChart data={productions.map(p => ({
          date: p.date,
          lotName: p.cage_name,
          eggsCollected: p.eggs_collected,
          layingPercentage: p.laying_percentage
        }))} period="daily" language={language} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-between">
            <span>{t.recentRecords}</span>
            {latestDay && (
              <span className="text-xs font-normal bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full text-slate-600 dark:text-slate-300">
                {new Date(latestDay.date).toLocaleDateString()}
              </span>
            )}
          </h3>
          
          {latestDay ? (
            <div className="space-y-4 flex-1 overflow-y-auto max-h-[300px] pr-2">
              <div className="grid grid-cols-1 gap-3">
                {latestDay.records.map(p => (
                  <div key={p.id} className="flex items-center p-3 bg-slate-50 dark:bg-slate-700/30 rounded-lg border border-slate-100 dark:border-slate-700/50">
                    <div className={`w-12 h-12 rounded-full ${getLotColor(p.cage_name)} flex items-center justify-center text-white font-bold text-lg shadow-sm shrink-0`}>
                      {p.laying_percentage}%
                    </div>
                    
                    <div className="ml-4 flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-900 dark:text-white truncate">{p.cage_name}</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-lg">{p.eggs_collected}</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Eggs collected</span>
                        {p.deaths > 0 && <span className="text-red-500 font-medium">{p.deaths} deaths</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm italic">
              {t.noRecords}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">{t.incubationSummary}</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{t.eggs} Incubated</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalEggsIncubated}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-100 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Avg {t.hatchRate}</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{avgHatchRate}%</p>
            </div>
          </div>

          <div className="space-y-3">
             <div className="flex justify-between items-center p-3 border-b border-slate-100 dark:border-slate-700">
               <span className="text-slate-600 dark:text-slate-400 flex items-center gap-2 text-sm font-medium">
                 <Thermometer className="w-4 h-4 text-amber-500" /> Active Batches
               </span>
               <span className="font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full text-sm">{activeIncubations}</span>
             </div>
             
             {incubations.slice(-3).reverse().map(inc => (
                !inc.chicks_hatched && (
                  <div key={inc.id} className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm flex justify-between items-center border border-blue-100 dark:border-blue-900/30">
                    <div>
                      <span className="block font-medium text-blue-900 dark:text-blue-100">Tray #{inc.tray_number}</span>
                      <span className="text-xs text-blue-700 dark:text-blue-300">{t.estHatch}: {new Date(inc.estimated_hatch_date).toLocaleDateString()}</span>
                    </div>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{inc.eggs_incubated} eggs</span>
                  </div>
                )
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsModule;
