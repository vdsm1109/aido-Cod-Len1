
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Droplets, CalendarDays, TrendingUp, AlertCircle, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import StatCard from '@/components/StatCard';
import { useApp } from '@/contexts/AppContext';

function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return weekNo;
}

const ProductionModule = () => {
  const { t, currentUser, canEditLot, cages, productions, createProduction, updateProduction, deleteProduction, loading } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewPeriod, setViewPeriod] = useState('daily');
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    lotId: '',
    lotName: '',
    eggsCollected: '',
    layingPercentage: '',
    deaths: '',
    deathPercentage: '',
    morningTemp: '',
    afternoonTemp: '',
    humidity: ''
  });

  const handleInputChange = (field, value) => {
    let newData = { ...formData, [field]: value };

    if (field === 'lotId') {
      const cage = cages.find(c => c.id === value);
      if (cage) {
        newData.lotName = cage.name;
      }
    }

    if (field === 'eggsCollected' || field === 'deaths' || field === 'lotId') {
      const lotId = field === 'lotId' ? value : formData.lotId;
      const eggs = field === 'eggsCollected' ? value : formData.eggsCollected;
      const deaths = field === 'deaths' ? value : formData.deaths;

      if (lotId) {
        const lot = cages.find(c => c.id === lotId);
        if (lot) {
          const birdCount = parseInt(lot.quantity) || 1;
          
          if (eggs) {
            newData.layingPercentage = ((parseInt(eggs) / birdCount) * 100).toFixed(1);
          }
          if (deaths) {
            newData.deathPercentage = ((parseInt(deaths) / birdCount) * 100).toFixed(1);
          }
        }
      }
    }
    setFormData(newData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canAddProduction) {
        toast({ title: t.error, description: t.noPermission, variant: "destructive" });
        return;
    }

    const result = editingId
      ? await updateProduction(editingId, formData)
      : await createProduction(formData);

    if (result.error) {
      toast({ title: t.error, description: result.error.message, variant: "destructive" });
    } else {
      toast({ title: t.success, description: t.saved });
      setIsDialogOpen(false);
      resetForm();
    }
  };

  const handleEdit = (record) => {
    if (viewPeriod !== 'daily' || !canEditLot(record.cage_id)) return;
    setEditingId(record.id);
    setFormData({
      date: record.date,
      lotId: record.cage_id || '',
      lotName: record.cage_name,
      eggsCollected: record.eggs_collected?.toString() || '',
      layingPercentage: record.laying_percentage?.toString() || '',
      deaths: record.deaths?.toString() || '',
      deathPercentage: record.death_percentage?.toString() || '',
      morningTemp: record.morning_temp?.toString() || '',
      afternoonTemp: record.afternoon_temp?.toString() || '',
      humidity: record.humidity?.toString() || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm(t.confirmDelete || "Are you sure?")) {
      const result = await deleteProduction(id);
      if (result.error) {
        toast({ title: t.error, description: result.error.message, variant: "destructive" });
      } else {
        toast({ title: t.success, description: t.deleted });
      }
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      lotId: '',
      lotName: '',
      eggsCollected: '',
      layingPercentage: '',
      deaths: '',
      deathPercentage: '',
      morningTemp: '',
      afternoonTemp: '',
      humidity: ''
    });
  };

  const stats = {
    totalEggs: productions.reduce((sum, p) => sum + parseInt(p.eggs_collected || 0), 0),
    avgLaying: productions.length > 0 ? (productions.reduce((sum, p) => sum + parseFloat(p.laying_percentage || 0), 0) / productions.length).toFixed(1) : 0,
    totalDeaths: productions.reduce((sum, p) => sum + parseInt(p.deaths || 0), 0)
  };

  const getGroupInfo = (dateStr, period) => {
    const date = new Date(dateStr + 'T00:00:00');
    
    if (period === 'annual') {
      const year = date.getFullYear().toString();
      return { key: year, label: year };
    }
    
    if (period === 'monthly') {
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      return { key, label: label.charAt(0).toUpperCase() + label.slice(1) };
    }
    
    if (period === 'weekly') {
      const d = new Date(date);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d.setDate(diff));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      const key = monday.toISOString().split('T')[0];
      const weekNum = getWeekNumber(monday);
      const startStr = monday.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const endStr = sunday.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      const label = `Week #${weekNum} (${startStr} - ${endStr})`;
      return { key, label };
    }
    
    const label = date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    return { 
      key: dateStr, 
      label: label.charAt(0).toUpperCase() + label.slice(1) 
    };
  };

  const aggregateRecords = (records) => {
    const lots = {};
    records.forEach(r => {
      const name = r.cage_name || 'Unknown';
      if (!lots[name]) {
        lots[name] = {
          lotName: name,
          totalEggs: 0,
          totalDeaths: 0,
          layingSum: 0,
          deathSum: 0,
          count: 0,
          ids: []
        };
      }
      lots[name].totalEggs += parseInt(r.eggs_collected || 0);
      lots[name].totalDeaths += parseInt(r.deaths || 0);
      lots[name].layingSum += parseFloat(r.laying_percentage || 0);
      lots[name].deathSum += parseFloat(r.death_percentage || 0);
      lots[name].count += 1;
      lots[name].ids.push(r.id);
    });
    
    return Object.values(lots).map(l => ({
      id: l.ids[0],
      lotName: l.lotName,
      eggsCollected: l.totalEggs,
      deaths: l.totalDeaths,
      layingPercentage: (l.layingSum / l.count).toFixed(1),
      deathPercentage: (l.deathSum / l.count).toFixed(2),
      isAggregated: true
    }));
  };

  const groupedData = productions.reduce((groups, production) => {
    const { key, label } = getGroupInfo(production.date, viewPeriod);
    
    if (!groups[key]) {
      groups[key] = {
        label,
        records: [],
        totalEggs: 0
      };
    }
    groups[key].records.push(production);
    groups[key].totalEggs += parseInt(production.eggs_collected || 0);
    return groups;
  }, {});

  const sortedGroupKeys = Object.keys(groupedData).sort((a, b) => b.localeCompare(a));

  const availableCages = currentUser?.role === 'admin' 
    ? cages 
    : cages.filter(c => currentUser?.assignedLots?.includes(c.id.toString()));

  const canAddProduction = currentUser?.role !== 'readonly' && availableCages.length > 0;

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard title={t.eggsCollected} value={stats.totalEggs} icon="🥚" color="amber" />
        <StatCard title={t.laying + " %"} value={`${stats.avgLaying}%`} icon="📈" color="emerald" />
        <StatCard title={t.deaths} value={stats.totalDeaths} icon="💔" color="red" />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <Tabs value={viewPeriod} onValueChange={setViewPeriod} className="w-full md:w-auto">
          <TabsList className="bg-slate-100 dark:bg-slate-800 w-full md:w-auto grid grid-cols-4 md:flex">
            <TabsTrigger value="daily" className="text-xs md:text-sm">{t.daily}</TabsTrigger>
            <TabsTrigger value="weekly" className="text-xs md:text-sm">{t.weekly}</TabsTrigger>
            <TabsTrigger value="monthly" className="text-xs md:text-sm">{t.monthly}</TabsTrigger>
            <TabsTrigger value="annual" className="text-xs md:text-sm">{t.annual}</TabsTrigger>
          </TabsList>
        </Tabs>

        {canAddProduction ? (
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                {t.addProduction}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-slate-800 dark:text-white max-w-md w-[95%]">
              <DialogHeader>
                <DialogTitle>{editingId ? t.editProduction : t.addProduction}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <div>
                  <Label>{t.cageName}</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white dark:bg-slate-700 dark:border-slate-600 px-3 py-2 text-sm text-slate-900 dark:text-white"
                    value={formData.lotId}
                    onChange={(e) => handleInputChange('lotId', e.target.value)}
                    required
                    disabled={!!editingId}
                  >
                    <option value="">Select Lot</option>
                    {availableCages.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <Label>{t.date}</Label>
                  <Input type="date" value={formData.date} onChange={(e) => handleInputChange('date', e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t.eggsCollected}</Label>
                    <Input type="number" value={formData.eggsCollected} onChange={(e) => handleInputChange('eggsCollected', e.target.value)} required />
                  </div>
                  <div>
                    <Label>{t.laying} %</Label>
                    <Input value={formData.layingPercentage} readOnly className="bg-slate-50 dark:bg-slate-900" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t.deaths}</Label>
                    <Input type="number" value={formData.deaths} onChange={(e) => handleInputChange('deaths', e.target.value)} />
                  </div>
                  <div>
                    <Label>{t.deaths} %</Label>
                    <Input value={formData.deathPercentage} readOnly className="bg-slate-50 dark:bg-slate-900" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t.morning} (°C)</Label>
                    <Input type="number" step="0.1" value={formData.morningTemp} onChange={(e) => handleInputChange('morningTemp', e.target.value)} />
                  </div>
                  <div>
                    <Label>{t.afternoon} (°C)</Label>
                    <Input type="number" step="0.1" value={formData.afternoonTemp} onChange={(e) => handleInputChange('afternoonTemp', e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label>{t.humidity} (%)</Label>
                  <Input type="number" value={formData.humidity} onChange={(e) => handleInputChange('humidity', e.target.value)} />
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white mt-4">{t.save}</Button>
              </form>
            </DialogContent>
          </Dialog>
        ) : (
          <Button disabled variant="outline" className="w-full md:w-auto opacity-70 cursor-not-allowed">
            <Lock className="w-4 h-4 mr-2" />
            {t.viewOnly || "Read Only"}
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {sortedGroupKeys.map(key => {
          const group = groupedData[key];
          const displayRecords = viewPeriod === 'daily' 
            ? group.records.map(r => ({
                ...r,
                lotName: r.cage_name,
                eggsCollected: r.eggs_collected,
                layingPercentage: r.laying_percentage,
                deathPercentage: r.death_percentage
              }))
            : aggregateRecords(group.records);

          return (
            <div key={key} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-700/50 px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <CalendarDays className="w-5 h-5 text-emerald-600" />
                  {group.label}
                </div>
                <div className="text-sm text-slate-500 font-medium">
                  {group.totalEggs} eggs total
                </div>
              </div>
              
              <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {displayRecords.map((record) => {
                  const hasPermission = viewPeriod === 'daily' && canEditLot(record.cage_id);

                  return (
                    <div key={record.id || record.lotName} className="p-4 relative group hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                      
                      {hasPermission && (
                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                           <button onClick={() => handleEdit(record)} className="p-1.5 bg-blue-50 dark:bg-blue-900/50 rounded-md text-blue-600 dark:text-blue-400 hover:bg-blue-100"><Edit2 className="w-3.5 h-3.5" /></button>
                           <button onClick={() => handleDelete(record.id)} className="p-1.5 bg-red-50 dark:bg-red-900/50 rounded-md text-red-600 dark:text-red-400 hover:bg-red-100"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}

                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-slate-900 dark:text-white text-lg">{record.lotName}</span>
                            {viewPeriod === 'weekly' && record.isAggregated && (
                               <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">Weekly Avg</span>
                            )}
                            {viewPeriod === 'monthly' && record.isAggregated && (
                               <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">Monthly Avg</span>
                            )}
                            {viewPeriod === 'annual' && record.isAggregated && (
                               <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">Annual Avg</span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-600 dark:text-slate-400 mt-1">
                            {viewPeriod === 'daily' ? (
                              <>
                                <span className="flex items-center gap-1.5">
                                  <Droplets className="w-3.5 h-3.5 text-blue-500" /> 
                                  {record.humidity ? record.humidity + '%' : '-'}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <span className="text-amber-500 font-bold">°C</span>
                                  {record.morning_temp || record.morningTemp || '-'} / {record.afternoon_temp || record.afternoonTemp || '-'}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="flex items-center gap-1.5" title="Average Laying Percentage">
                                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                                  <span className="font-medium">{record.layingPercentage}% Laying</span>
                                </span>
                                <span className="flex items-center gap-1.5" title="Average Death Percentage">
                                  <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                                  <span className="font-medium text-red-600 dark:text-red-400">{record.deathPercentage}% Death Rate</span>
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="text-right pr-2 min-w-[80px]">
                          <div className="font-bold text-xl text-emerald-600 dark:text-emerald-400">
                            {record.eggsCollected}
                          </div>
                          <div className="text-xs font-medium text-slate-500">total eggs</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        
        {productions.length === 0 && (
          <div className="text-center p-12 text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
            {t.noRecords}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductionModule;
