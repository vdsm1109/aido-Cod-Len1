import React from 'react';
import { motion } from 'framer-motion';

const SplashScreen = ({ onComplete }) => {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-yellow-400"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.8, delay: 2.5, ease: "easeInOut" }}
      onAnimationComplete={onComplete}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative"
      >
        <div className="w-64 h-64 md:w-80 md:h-80 bg-white rounded-full shadow-2xl flex items-center justify-center overflow-hidden p-2">
           <img 
            src="https://horizons-cdn.hostinger.com/0f7d3766-a04d-4de0-bfb3-81e0fecab604/320786fb147b9008a4934894a0f9fc06.png" 
            alt="Huevos ÑoÑó Logo" 
            className="w-full h-full object-contain rounded-full"
          />
        </div>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="mt-8 flex flex-col items-center"
      >
        <div className="flex gap-2 mb-2">
          <motion.div 
            className="w-3 h-3 bg-white rounded-full"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
          />
          <motion.div 
            className="w-3 h-3 bg-white rounded-full"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
          />
          <motion.div 
            className="w-3 h-3 bg-white rounded-full"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
          />
        </div>
        <p className="text-yellow-900 font-bold text-lg tracking-widest uppercase opacity-80">Cargando...</p>
      </motion.div>
    </motion.div>
  );
};

export default SplashScreen;