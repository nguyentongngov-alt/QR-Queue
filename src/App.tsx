import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { seedIfEmpty } from './lib/store';

import Home from './pages/Home';
import NotFound from './pages/NotFound';

import RoomsPage from './pages/customer/RoomsPage';
import RoomPage from './pages/customer/RoomPage';
import LoyaltyPage from './pages/customer/LoyaltyPage';
import FeedbackPage from './pages/customer/FeedbackPage';
import ThanksPage from './pages/customer/ThanksPage';

import StaffLogin from './pages/staff/StaffLogin';
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffRooms from './pages/staff/StaffRooms';
import StaffTickets from './pages/staff/StaffTickets';

import TvDisplay from './pages/TvDisplay';

export default function App() {
  useEffect(() => {
    seedIfEmpty();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Customer */}
        <Route path="/s/:siteId/rooms" element={<RoomsPage />} />
        <Route path="/s/:siteId/r/:roomId" element={<RoomPage />} />
        <Route path="/s/:siteId/t/:ticketId" element={<RoomPage />} />
        <Route path="/s/:siteId/t/:ticketId/loyalty" element={<LoyaltyPage />} />
        <Route path="/s/:siteId/t/:ticketId/feedback" element={<FeedbackPage />} />
        <Route path="/s/:siteId/t/:ticketId/thanks" element={<ThanksPage />} />

        {/* Staff */}
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/staff/rooms" element={<StaffRooms />} />
        <Route path="/staff/tickets" element={<StaffTickets />} />

        {/* TV */}
        <Route path="/tv/s/:siteId" element={<TvDisplay />} />
        <Route path="/tv" element={<Navigate to="/tv/s/site-1" replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
