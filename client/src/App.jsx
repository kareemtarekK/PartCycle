import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth';
import { LanguageProvider } from './i18n';
import { ThemeProvider } from './theme';
import { ToastProvider } from './toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Protected from './components/Protected';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ListingDetail from './pages/ListingDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Sell from './pages/Sell';
import Orders from './pages/Orders';
import Admin from './pages/Admin';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/catalog" element={<Catalog />} />
                  <Route path="/listings/:id" element={<ListingDetail />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route
                    path="/sell"
                    element={
                      <Protected>
                        <Sell />
                      </Protected>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <Protected>
                        <Orders />
                      </Protected>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <Protected admin>
                        <Admin />
                      </Protected>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}
