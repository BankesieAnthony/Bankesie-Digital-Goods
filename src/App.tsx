/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Library from './pages/Library';
import Profile from './pages/Profile';
import Assistant from './components/ai/Assistant';
import { Toaster } from 'sonner';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-pi-light font-sans selection:bg-pi-purple/30 selection:text-pi-purple">
        <Navbar />
        <main className="pt-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/library" element={<Library />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:uid" element={<Profile />} />
            {/* Add other routes as they are created */}
            <Route path="/wishlist" element={<div className="p-8 text-center text-gray-500">My Wishlist (Coming Soon)</div>} />
          </Routes>
        </main>
        <Assistant />
        <Toaster position="bottom-right" richColors />
      </div>
    </Router>
  );
}





