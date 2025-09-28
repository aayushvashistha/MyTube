import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Video from './pages/Video';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import Search from './pages/Search';
import Onboarding from './pages/Onboarding';
import { useAuth } from './hooks/useAuth';
import Spinner from './components/Spinner';

const App: React.FC = () => {
  const { user, userProfile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  // If user is logged in but hasn't completed onboarding, force them to the onboarding page.
  if (user && userProfile && userProfile.onboardingCompleted === false && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  // If a user has completed onboarding, don't let them go back to the onboarding page.
  if (user && userProfile && userProfile.onboardingCompleted === true && location.pathname === '/onboarding') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header />
      <main className="container mx-auto p-4 lg:p-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/" />} />
          <Route path="/onboarding" element={user ? <Onboarding /> : <Navigate to="/auth" />} />
          <Route path="/upload" element={user ? <Upload /> : <Navigate to="/auth" />} />
          <Route path="/video/:id" element={<Video />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
