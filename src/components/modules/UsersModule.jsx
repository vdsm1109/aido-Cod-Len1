import React, { useState, useEffect } from 'react';
import { Users, Shield, Edit2, Check, Mail, Calendar, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useApp } from '@/contexts/AppContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';

const UsersModule = () => {
  const { t, users, fetchUsers, currentUser, isAdmin } = useApp();
  const [cages, setCages] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    username: '',
    role: 'readonly',
    assignedLots: []
  });

  useEffect(() => {
    const savedCages = localStorage.getItem('quail_cages');
    if (savedCages) setCages(JSON.parse(savedCages));
  }, []);

  if (!isAdmin()) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-slate-500">
        <Shield className="w-16 h-16 mb-4 text-slate-300" />
        <h2 className="text-xl font-bold mb-2">{t.accessDenied}</h2>
        <p>{t.noPermission}</p>
      </div>
    );
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleLotAssignment = (lotId) => {
    const currentAssignments = formData.assignedLots || [];
    const newAssignments = currentAssignments.includes(lotId)
      ? currentAssignments.filter(id => id !== lotId)
      : [...currentAssignments, lotId];
    
    setFormData(prev => ({ ...prev, assignedLots: newAssignments }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingId) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({
            role: formData.role,
            assigned_lots: formData.assignedLots
          })
          .eq('id', editingId);

        if (error) throw error;
        
        toast({ title: t.success, description: "User permissions updated successfully." });
        fetchUsers(); 
        setIsDialogOpen(false);
        resetForm();
      } catch (err) {
        console.error(err);
        toast({ title: t.error, description: "Failed to update user", variant: "destructive" });
      }
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setFormData({
      username: user.username,
      role: user.role,
      assignedLots: user.assigned_lots || []
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      username: '',
      role: 'readonly',
      assignedLots: []
    });
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'supervisor': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return t.roleAdmin || 'Admin';
      case 'supervisor': return t.roleSupervisor || 'Supervisor';
      case 'readonly': return t.roleReadOnly || 'Read Only';
      default: return role;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const filteredUsers = users.filter(user => 
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6" /> {t.userManagement || 'Admin Dashboard'}
          </h2>
          <p className="text-slate-500 text-sm">{t.manageRoles || 'Manage users, roles and permissions'}</p>
        </div>
        
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input 
            type="text" 
            placeholder="Search users..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm(); }}>
        <DialogContent className="bg-white dark:bg-slate-800 dark:text-white max-w-md">
          <DialogHeader>
            <DialogTitle>{t.editUser || 'Edit User Permissions'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{t.username}</Label>
              <input 
                className="flex h-10 w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-500 cursor-not-allowed dark:bg-slate-900 dark:border-slate-700"
                value={formData.username} 
                readOnly
                disabled
              />
            </div>
            
            <div>
              <Label>{t.role}</Label>
              <select
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white dark:bg-slate-700 dark:border-slate-600 px-3 py-2 text-sm"
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
              >
                <option value="readonly">{t.roleReadOnly || 'Read Only'}</option>
                <option value="supervisor">{t.roleSupervisor || 'Supervisor'}</option>
                <option value="admin">{t.roleAdmin || 'Admin'}</option>
              </select>
            </div>

            {formData.role === 'supervisor' && (
              <div className="space-y-2">
                <Label>{t.assignedLots || 'Assigned Lots'}</Label>
                <div className="max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-md p-2">
                  {cages.length === 0 ? (
                    <p className="text-xs text-slate-500 p-2">{t.noCagesAvailable}</p>
                  ) : (
                    cages.map(cage => (
                      <div key={cage.id} className="flex items-center space-x-2 py-1">
                        <input
                          type="checkbox"
                          id={`cage-${cage.id}`}
                          checked={formData.assignedLots.includes(cage.id.toString())}
                          onChange={() => toggleLotAssignment(cage.id.toString())}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <label htmlFor={`cage-${cage.id}`} className="text-sm cursor-pointer select-none">
                          {cage.cageName}
                        </label>
                      </div>
                    ))
                  )}
                </div>
                <p className="text-xs text-slate-500">{t.supervisorHint || 'Supervisors can only edit data for assigned lots.'}</p>
              </div>
            )}

            <Button type="submit" className="w-full bg-emerald-600 mt-4">{t.saveUser || 'Save Changes'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 uppercase font-medium">
              <tr>
                <th className="px-4 py-3 min-w-[150px]">{t.username || 'User'}</th>
                <th className="px-4 py-3 min-w-[200px]">Email</th>
                <th className="px-4 py-3">{t.role || 'Role'}</th>
                <th className="px-4 py-3 whitespace-nowrap">Joined</th>
                <th className="px-4 py-3 min-w-[150px]">{t.assignedLots || 'Assignments'}</th>
                <th className="px-4 py-3 text-right">{t.actions || 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {user.username || 'Unknown'}
                      {user.id === currentUser?.id && <span className="ml-2 text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">{t.you || 'You'}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {user.email || 'No email'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                     <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(user.created_at)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {user.role === 'admin' ? (
                      <span className="flex items-center gap-1 text-emerald-600 text-xs"><Check className="w-3 h-3" /> {t.allAccess || 'Full Access'}</span>
                    ) : user.role === 'readonly' ? (
                      <span className="flex items-center gap-1 text-slate-400 text-xs"><Shield className="w-3 h-3" /> {t.viewOnly || 'Read Only'}</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {user.assigned_lots && user.assigned_lots.length > 0 ? (
                          user.assigned_lots.map(lotId => {
                            const lot = cages.find(c => c.id.toString() === lotId.toString());
                            return (
                              <span key={lotId} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs border border-slate-200 dark:border-slate-600">
                                {lot ? lot.cageName : `Lot #${lotId}`}
                              </span>
                            );
                          })
                        ) : (
                          <span className="text-xs text-slate-400 italic">{t.noLotsAssigned || 'No lots'}</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleEdit(user)} 
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 transition-colors"
                        title="Edit Permissions"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-500">
                    No users found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UsersModule;