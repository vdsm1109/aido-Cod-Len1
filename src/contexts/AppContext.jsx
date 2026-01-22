
import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '@/lib/translations';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { dataSyncService } from '@/services/dataSync';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [theme, setTheme] = useState('light');
  const [isMobile, setIsMobile] = useState(false);
  const { toast } = useToast();
  const { user: authUser } = useAuth();

  // User Management State
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Data states
  const [cages, setCages] = useState([]);
  const [productions, setProductions] = useState([]);
  const [incubations, setIncubations] = useState([]);
  const [feedSchedules, setFeedSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch Current User Profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!authUser) {
        setCurrentUser(null);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();

        if (error) {
          setCurrentUser({
            id: authUser.id,
            email: authUser.email,
            role: 'readonly',
            username: authUser.user_metadata?.username || authUser.email?.split('@')[0],
            assignedLots: []
          });
        } else if (profile) {
          setCurrentUser({
            ...profile,
            email: authUser.email
          });
        }
      } catch (err) {
        console.error("Unexpected error fetching profile:", err);
        setCurrentUser({
          id: authUser.id,
          email: authUser.email,
          role: 'readonly',
          username: authUser.user_metadata?.username || 'User',
          assignedLots: []
        });
      }
    };

    fetchProfile();
  }, [authUser]);

  // Fetch All Users (If Admin)
  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchUsers();
    }
  }, [currentUser?.role]);

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error) {
      setUsers(data);
    }
  };

  // Initialize data when user logs in
  useEffect(() => {
    if (authUser) {
      initializeData();
      setupRealtimeSync();
      
      // Try to migrate localStorage data (one-time)
      dataSyncService.migrateLocalStorageData(authUser.id);
    } else {
      // Clear data when logged out
      setCages([]);
      setProductions([]);
      setIncubations([]);
      setFeedSchedules([]);
      dataSyncService.unsubscribeAll();
    }

    return () => {
      dataSyncService.unsubscribeAll();
    };
  }, [authUser]);

  const initializeData = async () => {
    setLoading(true);
    await Promise.all([
      fetchCages(),
      fetchProductions(),
      fetchIncubations(),
      fetchFeedSchedules()
    ]);
    setLoading(false);
  };

  const setupRealtimeSync = () => {
    if (!authUser) return;

    dataSyncService.subscribeToChanges(authUser.id, {
      onCagesChange: () => fetchCages(),
      onProductionsChange: () => fetchProductions(),
      onIncubationsChange: () => fetchIncubations(),
      onFeedSchedulesChange: () => fetchFeedSchedules()
    });
  };

  // CAGES CRUD
  const fetchCages = async () => {
    if (!authUser) return;
    const { data, error } = await supabase
      .from('cages')
      .select('*')
      .eq('user_id', authUser.id)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setCages(data);
    }
  };

  const createCage = async (cageData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('cages')
      .insert([{
        user_id: authUser.id,
        name: cageData.cageName,
        quantity: parseInt(cageData.quantity) || 0,
        birth_date: cageData.birthDate,
        purpose: cageData.purpose
      }])
      .select()
      .single();

    if (!error) {
      await fetchCages();
    }
    return { data, error };
  };

  const updateCage = async (id, cageData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('cages')
      .update({
        name: cageData.cageName,
        quantity: parseInt(cageData.quantity) || 0,
        birth_date: cageData.birthDate,
        purpose: cageData.purpose
      })
      .eq('id', id)
      .eq('user_id', authUser.id)
      .select()
      .single();

    if (!error) {
      await fetchCages();
    }
    return { data, error };
  };

  const deleteCage = async (id) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { error } = await supabase
      .from('cages')
      .delete()
      .eq('id', id)
      .eq('user_id', authUser.id);

    if (!error) {
      await fetchCages();
    }
    return { error };
  };

  // PRODUCTIONS CRUD
  const fetchProductions = async () => {
    if (!authUser) return;
    const { data, error } = await supabase
      .from('productions')
      .select('*')
      .eq('user_id', authUser.id)
      .order('date', { ascending: false });
    
    if (!error && data) {
      setProductions(data);
    }
  };

  const createProduction = async (productionData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('productions')
      .insert([{
        user_id: authUser.id,
        cage_id: productionData.lotId || null,
        cage_name: productionData.lotName,
        date: productionData.date,
        eggs_collected: parseInt(productionData.eggsCollected) || 0,
        laying_percentage: parseFloat(productionData.layingPercentage) || 0,
        deaths: parseInt(productionData.deaths) || 0,
        death_percentage: parseFloat(productionData.deathPercentage) || 0,
        morning_temp: parseFloat(productionData.morningTemp) || null,
        afternoon_temp: parseFloat(productionData.afternoonTemp) || null,
        humidity: parseInt(productionData.humidity) || null
      }])
      .select()
      .single();

    if (!error) {
      await fetchProductions();
    }
    return { data, error };
  };

  const updateProduction = async (id, productionData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('productions')
      .update({
        cage_id: productionData.lotId || null,
        cage_name: productionData.lotName,
        date: productionData.date,
        eggs_collected: parseInt(productionData.eggsCollected) || 0,
        laying_percentage: parseFloat(productionData.layingPercentage) || 0,
        deaths: parseInt(productionData.deaths) || 0,
        death_percentage: parseFloat(productionData.deathPercentage) || 0,
        morning_temp: parseFloat(productionData.morningTemp) || null,
        afternoon_temp: parseFloat(productionData.afternoonTemp) || null,
        humidity: parseInt(productionData.humidity) || null
      })
      .eq('id', id)
      .eq('user_id', authUser.id)
      .select()
      .single();

    if (!error) {
      await fetchProductions();
    }
    return { data, error };
  };

  const deleteProduction = async (id) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { error } = await supabase
      .from('productions')
      .delete()
      .eq('id', id)
      .eq('user_id', authUser.id);

    if (!error) {
      await fetchProductions();
    }
    return { error };
  };

  // INCUBATIONS CRUD
  const fetchIncubations = async () => {
    if (!authUser) return;
    const { data, error } = await supabase
      .from('incubations')
      .select('*')
      .eq('user_id', authUser.id)
      .order('incubation_date', { ascending: false });
    
    if (!error && data) {
      setIncubations(data);
    }
  };

  const createIncubation = async (incubationData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('incubations')
      .insert([{
        user_id: authUser.id,
        tray_number: incubationData.trayNumber,
        eggs_incubated: parseInt(incubationData.eggsIncubated) || 0,
        incubation_date: incubationData.incubationDate,
        estimated_hatch_date: incubationData.estimatedHatchDate,
        chicks_hatched: parseInt(incubationData.chicksHatched) || 0,
        hatch_percentage: parseFloat(incubationData.hatchPercentage) || 0,
        deaths: parseInt(incubationData.deaths) || 0,
        death_percentage: parseFloat(incubationData.deathPercentage) || 0
      }])
      .select()
      .single();

    if (!error) {
      await fetchIncubations();
    }
    return { data, error };
  };

  const updateIncubation = async (id, incubationData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('incubations')
      .update({
        tray_number: incubationData.trayNumber,
        eggs_incubated: parseInt(incubationData.eggsIncubated) || 0,
        incubation_date: incubationData.incubationDate,
        estimated_hatch_date: incubationData.estimatedHatchDate,
        chicks_hatched: parseInt(incubationData.chicksHatched) || 0,
        hatch_percentage: parseFloat(incubationData.hatchPercentage) || 0,
        deaths: parseInt(incubationData.deaths) || 0,
        death_percentage: parseFloat(incubationData.deathPercentage) || 0
      })
      .eq('id', id)
      .eq('user_id', authUser.id)
      .select()
      .single();

    if (!error) {
      await fetchIncubations();
    }
    return { data, error };
  };

  const deleteIncubation = async (id) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { error } = await supabase
      .from('incubations')
      .delete()
      .eq('id', id)
      .eq('user_id', authUser.id);

    if (!error) {
      await fetchIncubations();
    }
    return { error };
  };

  // FEED SCHEDULES CRUD
  const fetchFeedSchedules = async () => {
    if (!authUser) return;
    const { data, error } = await supabase
      .from('feed_schedules')
      .select('*')
      .eq('user_id', authUser.id)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setFeedSchedules(data);
    }
  };

  const createFeedSchedule = async (scheduleData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('feed_schedules')
      .insert([{
        user_id: authUser.id,
        lot_name: scheduleData.lotName,
        deworming_date: scheduleData.dewormingDate || null,
        vitamin_date: scheduleData.vitaminDate || null
      }])
      .select()
      .single();

    if (!error) {
      await fetchFeedSchedules();
    }
    return { data, error };
  };

  const updateFeedSchedule = async (id, scheduleData) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { data, error } = await supabase
      .from('feed_schedules')
      .update({
        lot_name: scheduleData.lotName,
        deworming_date: scheduleData.dewormingDate || null,
        vitamin_date: scheduleData.vitaminDate || null
      })
      .eq('id', id)
      .eq('user_id', authUser.id)
      .select()
      .single();

    if (!error) {
      await fetchFeedSchedules();
    }
    return { data, error };
  };

  const deleteFeedSchedule = async (id) => {
    if (!authUser) return { error: 'Not authenticated' };
    
    const { error } = await supabase
      .from('feed_schedules')
      .delete()
      .eq('id', id)
      .eq('user_id', authUser.id);

    if (!error) {
      await fetchFeedSchedules();
    }
    return { error };
  };

  // Theme Management
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  // Mobile Detection
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Medication Checks
  useEffect(() => {
    const checkMedications = () => {
      const today = new Date().toISOString().split('T')[0];
      const t = translations[language];

      feedSchedules.forEach(schedule => {
        if (schedule.deworming_date === today) {
          toast({
            title: t.medicationAlert,
            description: `${schedule.lot_name} ${t.medicationDue} ${t.deworming}`,
            variant: "destructive"
          });
        }
        if (schedule.vitamin_date === today) {
          toast({
            title: t.medicationAlert,
            description: `${schedule.lot_name} ${t.medicationDue} ${t.vitamins}`,
            className: "bg-blue-600 text-white border-none"
          });
        }
      });
    };

    if (feedSchedules.length > 0) {
      checkMedications();
    }
  }, [feedSchedules, language, toast]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const toggleLanguage = () => setLanguage(prev => prev === 'en' ? 'es' : 'en');
  const t = translations[language];

  const isAdmin = () => currentUser?.role === 'admin';
  const isSupervisor = () => currentUser?.role === 'supervisor';
  
  const canEditLot = (lotId) => {
    if (isAdmin()) return true;
    if (isSupervisor()) {
      return currentUser.assigned_lots?.includes(String(lotId));
    }
    return false;
  };

  const updateUsersList = (newUsers) => {
    setUsers(newUsers); 
    fetchUsers(); 
  };

  return (
    <AppContext.Provider value={{ 
      language, 
      setLanguage, 
      theme, 
      toggleTheme, 
      toggleLanguage,
      t,
      isMobile,
      users,
      setUsers: updateUsersList, 
      fetchUsers, 
      currentUser,
      setCurrentUser, 
      isAdmin,
      isSupervisor,
      canEditLot,
      // Data
      cages,
      productions,
      incubations,
      feedSchedules,
      loading,
      // CRUD methods
      fetchCages,
      createCage,
      updateCage,
      deleteCage,
      fetchProductions,
      createProduction,
      updateProduction,
      deleteProduction,
      fetchIncubations,
      createIncubation,
      updateIncubation,
      deleteIncubation,
      fetchFeedSchedules,
      createFeedSchedule,
      updateFeedSchedule,
      deleteFeedSchedule
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
