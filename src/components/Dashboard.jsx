import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bird, Egg, Thermometer, ShoppingCart, Home, Users, LogOut } from 'lucide-react';
import Header from '@/components/Header';
import CagesModule from '@/components/modules/CagesModule';
import ProductionModule from '@/components/modules/ProductionModule';
import IncubatorModule from '@/components/modules/IncubatorModule';
import FeedModule from '@/components/modules/FeedModule';
import AnalyticsModule from '@/components/modules/AnalyticsModule';
import UsersModule from '@/components/modules/UsersModule';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const Dashboard = () => {
  const [activeModule, setActiveModule] = useState('analytics');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    t,
    isMobile,
    currentUser,
    isAdmin
  } = useApp();
  const { signOut } = useAuth();

  const modules = [{
    id: 'analytics',
    name: t.dashboard,
    icon: Home
  }, {
    id: 'cages',
    name: t.cages,
    icon: Bird
  }, {
    id: 'production',
    name: t.production,
    icon: Egg
  }, {
    id: 'incubator',
    name: t.incubator,
    icon: Thermometer
  }, {
    id: 'feed',
    name: t.feed,
    icon: ShoppingCart
  }];

  // Only show Users module to admins
  if (isAdmin()) {
    modules.push({
      id: 'users',
      name: 'Admin Users',
      icon: Users
    });
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'cages':
        return <CagesModule />;
      case 'production':
        return <ProductionModule />;
      case 'incubator':
        return <IncubatorModule />;
      case 'feed':
        return <FeedModule />;
      case 'analytics':
        return <AnalyticsModule />;
      case 'users':
        return <UsersModule />;
      default:
        return <AnalyticsModule />;
    }
  };

  const Sidebar = () => <div className="flex flex-col h-full bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
      <div className="p-6 h-full flex flex-col">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden shadow-md bg-white border border-slate-100 dark:border-slate-700">
            <img 
              src="https://horizons-cdn.hostinger.com/0f7d3766-a04d-4de0-bfb3-81e0fecab604/320786fb147b9008a4934894a0f9fc06.png" 
              alt="Huevos ÑoÑó" 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">Codorniz-Len</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Huevos ÑoÑó</p>
          </div>
        </div>

        <nav className="space-y-2 mb-8 flex-1">
          {modules.map(module => <button key={module.id} onClick={() => {
          setActiveModule(module.id);
          if (isMobile) setSidebarOpen(false);
        }} className={cn("w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200", activeModule === module.id ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-medium" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50")}>
              <module.icon className="w-5 h-5" />
              <span>{module.name}</span>
            </button>)}
        </nav>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold">
              {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{currentUser?.username}</p>
              <p className="text-xs text-slate-500 truncate capitalize">{currentUser?.role}</p>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            className="w-full justify-start text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            onClick={() => signOut()}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>;

  return <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Desktop Sidebar */}
      {!isMobile && <aside className="w-72 hidden md:block z-20">
          <Sidebar />
        </aside>}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobile && sidebarOpen && <>
            <motion.div initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" />
            <motion.aside initial={{
          x: "-100%"
        }} animate={{
          x: 0
        }} exit={{
          x: "-100%"
        }} transition={{
          type: "spring",
          damping: 25,
          stiffness: 200
        }} className="fixed inset-y-0 left-0 w-72 z-50 shadow-2xl">
              <Sidebar />
            </motion.aside>
          </>}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title={modules.find(m => m.id === activeModule)?.name || ''} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6 scroll-smooth">
          <motion.div key={activeModule} initial={{
          opacity: 0,
          y: 10
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 0.2
        }} className="max-w-6xl mx-auto">
            {renderModule()}
          </motion.div>
        </main>
      </div>
    </div>;
};
export default Dashboard;