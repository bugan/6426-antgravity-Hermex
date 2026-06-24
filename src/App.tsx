import { Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { CarListingPage } from './pages/CarListingPage';
import { CarDetailPage } from './pages/CarDetailPage';
import { AuthPage } from './pages/AuthPage';
import { CadastroVeiculoPage } from './pages/CadastroVeiculoPage';
import { ProfilePage } from './pages/ProfilePage';
import { MyReservationsPage } from './pages/MyReservationsPage';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/carros" element={<CarListingPage />} />
      <Route path="/carros/:id" element={<CarDetailPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/cadastro" element={<CadastroVeiculoPage />} />
      
      {/* Protected Routes */}
      <Route
        path="/perfil"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/perfil/reservas"
        element={
          <ProtectedRoute>
            <MyReservationsPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
