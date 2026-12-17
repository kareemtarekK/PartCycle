import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import Icon from './Icon';

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="brand brand-light">
            <span className="brand-mark">
              <Icon name="cpu" size={18} strokeWidth={2} />
            </span>
            <span className="brand-name">
              Part<span className="brand-accent">Cycle</span>
            </span>
          </div>
          <p className="footer-note">{t('footer.tagline')}</p>
        </div>
        <div className="footer-links">
          <Link to="/catalog">{t('footer.browse')}</Link>
          <Link to="/sell">{t('footer.sell')}</Link>
          <Link to="/login">{t('footer.login')}</Link>
        </div>
      </div>
      <div className="container footer-fine">{t('footer.fine', { year: new Date().getFullYear() })}</div>
    </footer>
  );
}
