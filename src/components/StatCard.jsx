import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon, color = 'emerald' }) => {
  const colorClasses = {
    emerald: 'from-emerald-500 to-teal-600',
    blue: 'from-blue-500 to-cyan-600',
    amber: 'from-amber-500 to-orange-600',
    purple: 'from-purple-500 to-pink-600',
    red: 'from-red-500 to-pink-600',
    green: 'from-green-500 to-emerald-600',
    yellow: 'from-yellow-500 to-amber-600'
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white dark:bg-slate-800 rounded-xl p-4 md:p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col justify-between h-full"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mb-1 font-medium">{title}</p>
          <p className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        </div>
        <div className={`w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center text-xl md:text-2xl shadow-md`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;