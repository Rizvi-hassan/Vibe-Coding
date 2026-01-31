import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout
import Layout from './components/Layout';

// Public pages
import Landing from './pages/Landing';
import Explore from './pages/Explore';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected pages (user)
import Profile from './pages/Profile';
import SavedEvents from './pages/SavedEvents';
import MyReminders from './pages/MyReminders';

// Protected pages (organizer)
import OrganizerDashboard from './pages/OrganizerDashboard';
import CreateEvent from './pages/CreateEvent';
import EditEvent from './pages/EditEvent';
import EventAnalytics from './pages/EventAnalytics';

function ProtectedRoute({ children, requireOrganizer = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pearl">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireOrganizer && user.role !== 'organizer') {
    return <Navigate to="/explore" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="explore" element={<Explore />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="saved"
          element={
            <ProtectedRoute>
              <SavedEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="reminders"
          element={
            <ProtectedRoute>
              <MyReminders />
            </ProtectedRoute>
          }
        />

        <Route
          path="organizer"
          element={
            <ProtectedRoute requireOrganizer>
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="organizer/events/new"
          element={
            <ProtectedRoute requireOrganizer>
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="organizer/events/:id/edit"
          element={
            <ProtectedRoute requireOrganizer>
              <EditEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="organizer/events/:id/analytics"
          element={
            <ProtectedRoute requireOrganizer>
              <EventAnalytics />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
