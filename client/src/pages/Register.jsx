import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useToast } from '../toast';

export default function Register() {
  const { register, user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const from = location.state?.from || '/';

  if (user) return <Navigate to={from} replace />;

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 6) {
      setError(t('auth.passwordMin'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      toast(t('toast.accountCreated'), 'success');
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
          <h1>{t('auth.registerTitle')}</h1>
          <p className="muted">{t('auth.registerSub')}</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={submit} className="form">
            <label>
              {t('auth.name')}
              <input
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t('auth.namePlaceholder')}
              />
            </label>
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
                autoComplete="new-password"
                dir="ltr"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={t('auth.passwordPlaceholder')}
              />
            </label>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? t('auth.registering') : t('auth.registerBtn')}
            </button>
          </form>

          <p className="auth-switch">
            {t('auth.haveAccount')} <Link to="/login">{t('auth.loginLink')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
