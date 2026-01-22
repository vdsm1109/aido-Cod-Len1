
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import StatCard from '@/components/StatCard';
import { useApp } from '@/contexts/AppContext';

const IncubatorModule = () => {
  const { t, currentUser, incubations, createIncubation, updateIncubation, deleteIncubation, loading } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const { toast } = useToast();

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'supervisor';

  const [formData, setFormData] = useState({
    trayNumber: '',
    eggsIncubated: '',
    incubationDate: new Date().toISOString().split('T')[0],
    estimatedHatchDate: '',
    chicksHatched: '',
    hatchPercentage: '',
    deaths: '',
    deathPercentage: ''
  });

  useEffect(() => {
    if (formData.incubationDate) {
      const date = new Date(formData.incubationDate);
      date.setDate(date.getDate() + 17);
      setFormData(prev => ({ ...prev, estimatedHatchDate: date.toISOString().split('T')[0] }));
    }
  }, [formData.incubationDate]);

  const handleUpdateStats = (field, value) => {
    let newData = { ...formData, [field]: value };
    const total = parseInt(newData.eggsIncubated) || 0;

    if ((field === 'chicksHatched' || field === 'eggsIncubated') && total > 0) {
      const chicks = field === 'chicksHatched' ? parseInt(value) : (parseInt(formData.chicksHatched) || 0);
      newData.hatchPercentage = ((chicks / total) * 100).toFixed(1);
    }
    
    setFormData(newData);
  };

  const handleEdit = (inc) => {
    if (!canEdit) return;
    setEditingId(inc.id);
    setFormData({
      trayNumber: inc.tray_number,
      eggsIncubated: inc.eggs_incubated?.toString() || '',
      incubationDate: inc.incubation_date,
      estimatedHatchDate: inc.estimated_hatch_date,
      chicksHatched: inc.chicks_hatched?.toString() || '',
      hatchPercentage: inc.hatch_percentage?.toString() || '',
      deaths: inc.deaths?.toString() || '',
      deathPercentage: inc.death_percentage?.toString() || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!canEdit) return;
    if(window.confirm(t.confirmDelete || "Delete?")) {
      const result = await deleteIncubation(id);
      if (result.error) {
        toast({ title: t.error, description: result.error.message, variant: "destructive" });
      } else {
        toast({ title: t.success, description: t.deleted });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) {
      toast({ title: t.error, description: t.noPermission, variant: "destructive" });
      return;
    }

    const result = editingId
      ? await updateIncubation(editingId, formData)
      : await createIncubation(formData);

    if (result.error) {
      toast({ title: t.error, description: result.error.message, variant: "destructive" });
    } else {
      toast({ title: t.success, description: t.saved });
      setIsDialogOpen(false);
      setEditingId(null);
      setFormData({ 
        trayNumber: '', 
        eggsIncubated: '', 
        incubationDate: new Date().toISOString().split('T')[0], 
        estimatedHatchDate: '', 
        chicksHatched: '', 
        hatchPercentage: '', 
        deaths: '', 
        deathPercentage: '' 
      });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard title={t.eggs} value={incubations.reduce((a,b) => a + parseInt(b.eggs_incubated||0), 0)} icon="🥚" color="amber" />
        <StatCard title={t.chicks} value={incubations.reduce((a,b) => a + parseInt(b.chicks_hatched||0), 0)} icon="🐣" color="yellow" />
        <StatCard title={t.hatching} value={incubations.filter(i => !i.chicks_hatched).length} icon="⏳" color="blue" />
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if(!open) {
              setEditingId(null);
              setFormData({ trayNumber: '', eggsIncubated: '', incubationDate: new Date().toISOString().split('T')[0], estimatedHatchDate: '', chicksHatched: '', hatchPercentage: '', deaths: '', deathPercentage: '' });
            }
          }}>
            <DialogTrigger asChild>
              <Button className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                {t.addIncubation}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-slate-800 dark:text-white max-w-md w-[95%]">
              <DialogHeader><DialogTitle>{editingId ? t.editIncubation : t.addIncubation}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>{t.tray} #</Label><Input value={formData.trayNumber} onChange={e => setFormData({...formData, trayNumber: e.target.value})} required /></div>
                  <div><Label>{t.eggs}</Label><Input type="number" value={formData.eggsIncubated} onChange={e => handleUpdateStats('eggsIncubated', e.target.value)} required /></div>
                </div>
                <div><Label>{t.startDate}</Label><Input type="date" value={formData.incubationDate} onChange={e => setFormData({...formData, incubationDate: e.target.value})} required /></div>
                <div><Label>{t.estHatch}</Label><Input value={formData.estimatedHatchDate} readOnly className="bg-slate-50 dark:bg-slate-900" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>{t.chicks}</Label><Input type="number" value={formData.chicksHatched} onChange={e => handleUpdateStats('chicksHatched', e.target.value)} /></div>
                  <div><Label>{t.hatchRate} %</Label><Input value={formData.hatchPercentage} readOnly className="bg-slate-50 dark:bg-slate-900" /></div>
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">{t.save}</Button>
              </form>
            </DialogContent>
          </Dialog>
        ) : (
          <Button disabled variant="outline" className="opacity-70 cursor-not-allowed">
            <Lock className="w-4 h-4 mr-2" />
            {t.viewOnly || "Read Only"}
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {incubations.slice().reverse().map((inc) => (
          <div key={inc.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 relative group">
             {canEdit && (
                <div className="absolute top-2 right-2 opacity-100 flex gap-2">
                  <button onClick={() => handleEdit(inc)} className="p-2 bg-blue-50 dark:bg-blue-900/50 rounded-full text-blue-600 dark:text-blue-400 hover:bg-blue-100"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(inc.id)} className="p-2 bg-red-50 dark:bg-red-900/50 rounded-full text-red-600 dark:text-red-400 hover:bg-red-100"><Trash2 className="w-4 h-4" /></button>
                </div>
             )}

            <div className="flex justify-between items-start mb-2 pr-20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 font-bold">{inc.tray_number}</div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{t.eggs}: {inc.eggs_incubated}</h4>
                  <p className="text-xs text-slate-500">{t.startDate}: {inc.incubation_date}</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-3">
              {inc.chicks_hatched ? (
                 <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">{inc.chicks_hatched} {t.chicks}</span>
                    <span className="text-xs text-emerald-600 font-medium">({inc.hatch_percentage}%)</span>
                 </div>
              ) : (
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">{t.hatching}</span>
              )}
              
               {!inc.chicks_hatched && (
                 <div className="text-xs bg-slate-50 dark:bg-slate-700 px-2 py-1 rounded text-slate-600 dark:text-slate-300">
                   {t.estHatch}: <span className="font-bold">{inc.estimated_hatch_date}</span>
                 </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IncubatorModule;
