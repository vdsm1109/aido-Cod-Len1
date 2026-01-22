
import { supabase } from '@/lib/customSupabaseClient';

class DataSyncService {
  constructor() {
    this.subscriptions = [];
  }

  // Subscribe to real-time changes
  subscribeToChanges(userId, callbacks) {
    console.log('Setting up real-time subscriptions for user:', userId);

    // Cages subscription
    const cagesSubscription = supabase
      .channel('cages-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cages',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Cages change detected:', payload);
          if (callbacks.onCagesChange) {
            callbacks.onCagesChange(payload);
          }
        }
      )
      .subscribe();

    // Productions subscription
    const productionsSubscription = supabase
      .channel('productions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'productions',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Productions change detected:', payload);
          if (callbacks.onProductionsChange) {
            callbacks.onProductionsChange(payload);
          }
        }
      )
      .subscribe();

    // Incubations subscription
    const incubationsSubscription = supabase
      .channel('incubations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'incubations',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Incubations change detected:', payload);
          if (callbacks.onIncubationsChange) {
            callbacks.onIncubationsChange(payload);
          }
        }
      )
      .subscribe();

    // Feed schedules subscription
    const feedSchedulesSubscription = supabase
      .channel('feed-schedules-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'feed_schedules',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Feed schedules change detected:', payload);
          if (callbacks.onFeedSchedulesChange) {
            callbacks.onFeedSchedulesChange(payload);
          }
        }
      )
      .subscribe();

    this.subscriptions = [
      cagesSubscription,
      productionsSubscription,
      incubationsSubscription,
      feedSchedulesSubscription
    ];

    return this.subscriptions;
  }

  // Unsubscribe from all channels
  unsubscribeAll() {
    console.log('Unsubscribing from all real-time channels');
    this.subscriptions.forEach(subscription => {
      supabase.removeChannel(subscription);
    });
    this.subscriptions = [];
  }

  // Migrate localStorage data to Supabase (one-time migration)
  async migrateLocalStorageData(userId) {
    console.log('Starting localStorage to Supabase migration for user:', userId);
    
    try {
      // Migrate cages
      const localCages = localStorage.getItem('quail_cages');
      if (localCages) {
        const cages = JSON.parse(localCages);
        if (cages.length > 0) {
          const cagesToInsert = cages.map(cage => ({
            user_id: userId,
            name: cage.cageName,
            quantity: parseInt(cage.quantity) || 0,
            birth_date: cage.birthDate,
            purpose: cage.purpose
          }));

          const { error } = await supabase.from('cages').insert(cagesToInsert);
          if (!error) {
            console.log('Cages migrated successfully');
            localStorage.removeItem('quail_cages');
          }
        }
      }

      // Migrate productions
      const localProductions = localStorage.getItem('quail_productions');
      if (localProductions) {
        const productions = JSON.parse(localProductions);
        if (productions.length > 0) {
          const productionsToInsert = productions.map(prod => ({
            user_id: userId,
            cage_name: prod.lotName,
            date: prod.date,
            eggs_collected: parseInt(prod.eggsCollected) || 0,
            laying_percentage: parseFloat(prod.layingPercentage) || 0,
            deaths: parseInt(prod.deaths) || 0,
            death_percentage: parseFloat(prod.deathPercentage) || 0,
            morning_temp: parseFloat(prod.morningTemp) || null,
            afternoon_temp: parseFloat(prod.afternoonTemp) || null,
            humidity: parseInt(prod.humidity) || null
          }));

          const { error } = await supabase.from('productions').insert(productionsToInsert);
          if (!error) {
            console.log('Productions migrated successfully');
            localStorage.removeItem('quail_productions');
          }
        }
      }

      // Migrate incubations
      const localIncubations = localStorage.getItem('quail_incubations');
      if (localIncubations) {
        const incubations = JSON.parse(localIncubations);
        if (incubations.length > 0) {
          const incubationsToInsert = incubations.map(inc => ({
            user_id: userId,
            tray_number: inc.trayNumber,
            eggs_incubated: parseInt(inc.eggsIncubated) || 0,
            incubation_date: inc.incubationDate,
            estimated_hatch_date: inc.estimatedHatchDate,
            chicks_hatched: parseInt(inc.chicksHatched) || 0,
            hatch_percentage: parseFloat(inc.hatchPercentage) || 0,
            deaths: parseInt(inc.deaths) || 0,
            death_percentage: parseFloat(inc.deathPercentage) || 0
          }));

          const { error } = await supabase.from('incubations').insert(incubationsToInsert);
          if (!error) {
            console.log('Incubations migrated successfully');
            localStorage.removeItem('quail_incubations');
          }
        }
      }

      // Migrate feed schedules
      const localSchedules = localStorage.getItem('quail_feed_schedules');
      if (localSchedules) {
        const schedules = JSON.parse(localSchedules);
        if (schedules.length > 0) {
          const schedulesToInsert = schedules.map(sched => ({
            user_id: userId,
            lot_name: sched.lotName,
            deworming_date: sched.dewormingDate || null,
            vitamin_date: sched.vitaminDate || null
          }));

          const { error } = await supabase.from('feed_schedules').insert(schedulesToInsert);
          if (!error) {
            console.log('Feed schedules migrated successfully');
            localStorage.removeItem('quail_feed_schedules');
          }
        }
      }

      console.log('Migration completed successfully');
      return { success: true };
    } catch (error) {
      console.error('Migration error:', error);
      return { success: false, error };
    }
  }
}

export const dataSyncService = new DataSyncService();
