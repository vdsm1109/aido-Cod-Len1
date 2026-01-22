import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Dashboard from '@/components/Dashboard';
import Login from '@/components/Login';
import Register from '@/components/Register';
import SplashScreen from '@/components/SplashScreen';
import { Toaster } from '@/components/ui/toaster';
import { AppProvider } from '@/contexts/AppContext';
import { AuthProvider, useAuth } from '@/contexts/SupabaseAuthContext';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  // Splash Screen Logic handled here to ensure it shows on initial load
  // If we are still loading auth, show splash or nothing
  // If auth is done and no user -> Redirect
  // If auth is done and user -> Show content

  if (loading || showSplash) {
    return (
      <>
        <SplashScreen onComplete={() => setShowSplash(false)} />
        {/* While splash is showing, we can silently load things. 
            Once splash is done (showSplash=false), we check auth. */}
      </>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children ? children : <Outlet />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (!loading && user) {
    return <Navigate to="/" replace />;
  }
  
  return children ? children : <Outlet />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <Helmet>
            <title>Codorniz-Len | Huevos ÑoÑó</title>
            <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
          </Helmet>
          
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Dashboard />} />
            </Route>
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <Toaster />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;