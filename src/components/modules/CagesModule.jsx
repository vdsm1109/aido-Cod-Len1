
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Calendar, Tag, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import StatCard from '@/components/StatCard';
import { useApp } from '@/contexts/AppContext';

const CagesModule = () => {
  const { t, currentUser, cages, createCage, updateCage, deleteCage, loading } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCage, setEditingCage] = useState(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    cageName: '',
    quantity: '',
    birthDate: '',
    purpose: 'eggSale'
  });

  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'supervisor';

  const calculateAgeInWeeks = (birthDate) => {
    if (!birthDate) return 0;
    const diff = new Date() - new Date(birthDate);
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) {
      toast({ title: t.error, description: t.noPermission, variant: "destructive" });
      return;
    }

    const result = editingCage 
      ? await updateCage(editingCage.id, formData)
      : await createCage(formData);

    if (result.error) {
      toast({ title: t.error, description: result.error.message, variant: "destructive" });
    } else {
      toast({ title: t.success, description: t.saved });
      setIsDialogOpen(false);
      setEditingCage(null);
      setFormData({ cageName: '', quantity: '', birthDate: '', purpose: 'eggSale' });
    }
  };

  const handleEdit = (cage) => {
    if (!canEdit) return;
    setEditingCage(cage);
    setFormData({
      cageName: cage.name,
      quantity: cage.quantity.toString(),
      birthDate: cage.birth_date,
      purpose: cage.purpose
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!canEdit) return;
    if (window.confirm(t.confirmDelete || "Delete?")) {
      const result = await deleteCage(id);
      if (result.error) {
        toast({ title: t.error, description: result.error.message, variant: "destructive" });
      } else {
        toast({ title: t.success, description: t.deleted });
      }
    }
  };

  const totalBirds = cages.reduce((sum, cage) => sum + parseInt(cage.quantity || 0), 0);

  if (loading) {
    return <div className="flex items-center justify-center p-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard title={t.totalBirds} value={totalBirds} icon="🐦" color="emerald" />
        <StatCard title={t.activeLots} value={cages.length} icon="📦" color="blue" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.cages}</h2>
        
        {canEdit ? (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                <Plus className="w-4 h-4 mr-2" />
                {t.addCage}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-slate-800 dark:text-white max-w-md w-[95%] rounded-xl">
              <DialogHeader>
                <DialogTitle>{editingCage ? t.editCage : t.addCage}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div>
                  <Label>{t.cageName}</Label>
                  <Input value={formData.cageName} onChange={(e) => setFormData({...formData, cageName: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t.quantity}</Label>
                    <Input type="number" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} required />
                  </div>
                  <div>
                    <Label>{t.purpose}</Label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-slate-300 bg-white dark:bg-slate-700 dark:border-slate-600 px-3 py-2 text-sm focus:ring-emerald-500 text-slate-900 dark:text-white"
                      value={formData.purpose}
                      onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                    >
                      <option value="eggSale">{t.eggSale}</option>
                      <option value="fertileEggs">{t.fertileEggs}</option>
                      <option value="meat">{t.meat}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <Label>{t.birthDate}</Label>
                  <Input type="date" value={formData.birthDate} onChange={(e) => setFormData({...formData, birthDate: e.target.value})} required />
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white mt-4">{t.save}</Button>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cages.map((cage) => (
          <div key={cage.id} className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 relative overflow-hidden group">
            {canEdit && (
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button onClick={() => handleEdit(cage)} className="p-2 bg-blue-50 dark:bg-blue-900/50 rounded-full text-blue-600 dark:text-blue-400"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(cage.id)} className="p-2 bg-red-50 dark:bg-red-900/50 rounded-full text-red-600 dark:text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            )}
            
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{cage.name}</h3>
                <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-600 dark:text-slate-300">
                  {calculateAgeInWeeks(cage.birth_date)} {t.weeks}
                </span>
              </div>
              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{cage.quantity} <span className="text-sm font-normal text-slate-500">birds</span></p>
            </div>

            <div className="space-y-2 text-sm border-t border-slate-100 dark:border-slate-700 pt-4">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  <span>{t[cage.purpose]}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Calendar className="w-4 h-4" />
                <span>{new Date(cage.birth_date).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CagesModule;
