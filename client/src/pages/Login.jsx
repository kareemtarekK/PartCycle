import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useToast } from '../toast';

const DEMO = {
  admin: { email: 'admin@partcycle.test', password: 'Admin123!' },
  buyer: { email: 'buyer@partcycle.test', password: 'Buyer123!' },
  seller: { email: 'seller@partcycle.test', password: 'Seller123!' },
};

export default function Login() {
  const { login, user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const from = location.state?.from || '/';

  if (user) return <Navigate to={from} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
      toast(t('toast.welcomeBack'), 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="container narrow auth-wrap">
        <div className="card auth-card">
          <h1>{t('auth.loginTitle')}</h1>
          <p className="muted">{t('auth.loginSub')}</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={submit} className="form">
            <label>
              {t('auth.email')}
              <input
                type="email"
                required
                autoComplete="email"
                dir="ltr"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </label>
            <label>
              {t('auth.password')}
              <input
                type="password"
                required
                autoComplete="current-password"
                dir="ltr"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? t('auth.loggingIn') : t('auth.loginBtn')}
            </button>
          </form>

          <p className="auth-switch">
            {t('auth.noAccount')} <Link to="/register">{t('auth.createAccount')}</Link>
          </p>

          <div className="demo-box">
            <strong>{t('auth.demoTitle')}</strong>
            <p className="muted small">{t('auth.demoHint')}</p>
            <div className="demo-buttons">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(DEMO.admin)}>
                {t('auth.demoAdmin')}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(DEMO.buyer)}>
                {t('auth.demoBuyer')}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(DEMO.seller)}>
                {t('auth.demoSeller')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
