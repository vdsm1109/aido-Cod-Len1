
import React, { useState } from 'react';
import { Bell, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useApp } from '@/contexts/AppContext';

const FeedModule = () => {
  const { t, currentUser, feedSchedules, createFeedSchedule, deleteFeedSchedule, loading } = useApp();
  const { toast } = useToast();

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'supervisor';

  const [scheduleData, setScheduleData] = useState({
    lotName: '',
    dewormingDate: '',
    vitaminDate: ''
  });

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) {
      toast({ title: t.error, description: t.noPermission, variant: "destructive" });
      return;
    }

    const result = await createFeedSchedule(scheduleData);
    if (result.error) {
      toast({ title: t.error, description: result.error.message, variant: "destructive" });
    } else {
      toast({ title: t.success, description: t.saved });
      setScheduleData({ lotName: '', dewormingDate: '', vitaminDate: '' });
    }
  };

  const handleDeleteSchedule = async (id) => {
    if (!canEdit) return;
    const result = await deleteFeedSchedule(id);
    if (result.error) {
      toast({ title: t.error, description: result.error.message, variant: "destructive" });
    } else {
      toast({ title: t.success, description: t.deleted });
    }
  };

  const getDaysDiff = (dateStr) => {
    if (!dateStr) return null;
    const today = new Date();
    today.setHours(0,0,0,0);
    const target = new Date(dateStr);
    target.setHours(0,0,0,0);
    const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-rose-100 dark:bg-rose-900/30 rounded-xl text-rose-600 dark:text-rose-400">
          <Bell className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t.healthCalendar}</h2>
          <p className="text-slate-500 dark:text-slate-400">{t.medicationAlert}</p>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${canEdit ? 'md:grid-cols-2' : ''} gap-6`}>
        {canEdit && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm h-fit">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
              <Bell className="w-5 h-5 text-emerald-600" />
              {t.addSchedule}
            </h3>
            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <Label>{t.cageName}</Label>
                <Input 
                  placeholder={t.cageName} 
                  value={scheduleData.lotName} 
                  onChange={e => setScheduleData({...scheduleData, lotName: e.target.value})} 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <Label className="text-xs mb-1.5 block">{t.deworming}</Label>
                   <Input type="date" value={scheduleData.dewormingDate} onChange={e => setScheduleData({...scheduleData, dewormingDate: e.target.value})} />
                 </div>
                 <div>
                   <Label className="text-xs mb-1.5 block">{t.vitamins}</Label>
                   <Input type="date" value={scheduleData.vitaminDate} onChange={e => setScheduleData({...scheduleData, vitaminDate: e.target.value})} />
                 </div>
              </div>
              <Button size="lg" type="submit" className="w-full bg-slate-900 dark:bg-slate-600 text-white mt-2">{t.save}</Button>
            </form>
          </div>
        )}

        <div className="space-y-3">
          {!canEdit && (
             <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm mb-2">
                <Lock className="w-4 h-4" />
                <span>You are in read-only mode.</span>
             </div>
          )}

          {feedSchedules.length === 0 && (
            <div className="text-center p-8 text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              {t.noRecords}
            </div>
          )}
          
          {feedSchedules.map(sch => (
            <div key={sch.id} className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm relative group">
               {canEdit && (
                 <button 
                    onClick={() => handleDeleteSchedule(sch.id)}
                    className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    &times;
                  </button>
               )}
              <div className="font-bold text-lg text-slate-900 dark:text-white mb-3">{sch.lot_name}</div>
              <div className="space-y-2">
                {sch.deworming_date && (
                  <div className={`flex justify-between items-center p-2 rounded ${getDaysDiff(sch.deworming_date) <= 0 ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 font-bold' : 'bg-slate-50 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300'}`}>
                    <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-current" /> {t.deworming}</span>
                    <span className="text-sm">{getDaysDiff(sch.deworming_date)} {t.days}</span>
                  </div>
                )}
                {sch.vitamin_date && (
                  <div className={`flex justify-between items-center p-2 rounded ${getDaysDiff(sch.vitamin_date) <= 0 ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 font-bold' : 'bg-slate-50 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300'}`}>
                    <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-current" /> {t.vitamins}</span>
                    <span className="text-sm">{getDaysDiff(sch.vitamin_date)} {t.days}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeedModule;
