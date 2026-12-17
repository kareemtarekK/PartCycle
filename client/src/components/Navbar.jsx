import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useTheme } from '../theme';
import Icon from './Icon';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useI18n();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label="PartCycle">
          <span className="brand-mark">
            <Icon name="cpu" size={18} strokeWidth={2} />
          </span>
          <span className="brand-name">
            Part<span className="brand-accent">Cycle</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/catalog">{t('nav.browse')}</NavLink>
          <NavLink to="/sell">{t('nav.sell')}</NavLink>
          {user && <NavLink to="/orders">{t('nav.orders')}</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">{t('nav.admin')}</NavLink>}
        </nav>

        <div className="nav-user">
          <button
            type="button"
            className="icon-btn"
            onClick={toggle}
            aria-label={t(theme === 'light' ? 'theme.toDark' : 'theme.toLight')}
            title={t(theme === 'light' ? 'theme.toDark' : 'theme.toLight')}
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
          </button>

          <button
            type="button"
            className="lang-btn"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            aria-label="Change language"
            title="Change language"
          >
            <Icon name="globe" size={15} />
            <span>{t('lang.switch')}</span>
          </button>

          {user ? (
            <>
              <span className="nav-hello">{t('nav.hi', { name: user.name.split(' ')[0] })}</span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" to="/login">
                {t('nav.login')}
              </Link>
              <Link className="btn btn-primary btn-sm" to="/register">
                {t('nav.register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
