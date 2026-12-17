import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../i18n';
import Icon from '../components/Icon';
import ListingCard from '../components/ListingCard';

export default function Home() {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const [featured, setFeatured] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api('/listings')
      .then((d) => setFeatured(d.listings.slice(0, 4)))
      .catch(() => {});
  }, []);

  function search(e) {
    e.preventDefault();
    navigate(q.trim() ? `/catalog?q=${encodeURIComponent(q.trim())}` : '/catalog');
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="container hero-inner">
          <span className="eyebrow">
            <Icon name="bolt" size={14} />
            {t('home.eyebrow')}
          </span>
          <h1>
            {t('home.title')} <span className="hero-accent">{t('home.titleAccent')}</span>
          </h1>
          <p className="hero-lead">{t('home.lead')}</p>

          <form className="hero-search" onSubmit={search} role="search">
            <Icon name="search" size={19} className="hero-search-icon" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('home.searchPlaceholder')}
              aria-label={t('home.searchPlaceholder')}
            />
            <button className="btn btn-hero" type="submit">
              {t('home.searchBtn')}
            </button>
          </form>

          <div className="hero-actions">
            <Link to="/sell" className="btn btn-hero">
              <Icon name="tag" size={17} />
              {t('home.sellBtn')}
            </Link>
            <Link to="/catalog" className="btn btn-outline-light">
              <Icon name="cart" size={17} />
              {t('home.browseBtn')}
            </Link>
          </div>

          <ul className="hero-stats">
            <li>
              <Icon name="shield" size={16} />
              {t('home.stat1')}
            </li>
            <li>
              <Icon name="wallet" size={16} />
              {t('home.stat2')}
            </li>
            <li>
              <Icon name="cpu" size={16} />
              {t('home.stat3')}
            </li>
          </ul>
        </div>
      </section>

      <section className="container section">
        <div className="grid-3">
          <div className="info-card">
            <div className="info-icon">
              <Icon name="search" size={22} />
            </div>
            <h3>{t('home.trust1Title')}</h3>
            <p>{t('home.trust1Text')}</p>
          </div>
          <div className="info-card">
            <div className="info-icon">
              <Icon name="wallet" size={22} />
            </div>
            <h3>{t('home.trust2Title')}</h3>
            <p>{t('home.trust2Text')}</p>
          </div>
          <div className="info-card">
            <div className="info-icon">
              <Icon name="shield" size={22} />
            </div>
            <h3>{t('home.trust3Title')}</h3>
            <p>{t('home.trust3Text')}</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <h2>{t('home.howTitle')}</h2>
            <p className="muted">{t('home.howSub')}</p>
          </div>
        </div>
        <div className="grid-2">
          <div className="card steps-card">
            <h3>{t('home.sellCardTitle')}</h3>
            <ol className="steps">
              <li>
                <span className="step-num">1</span>
                <div>
                  <strong>{t('home.sell1Title')}</strong>
                  <p className="muted small">{t('home.sell1Text')}</p>
                </div>
              </li>
              <li>
                <span className="step-num">2</span>
                <div>
                  <strong>{t('home.sell2Title')}</strong>
                  <p className="muted small">{t('home.sell2Text')}</p>
                </div>
              </li>
              <li>
                <span className="step-num">3</span>
                <div>
                  <strong>{t('home.sell3Title')}</strong>
                  <p className="muted small">{t('home.sell3Text')}</p>
                </div>
              </li>
            </ol>
            <Link to="/sell" className="btn btn-primary">
              {t('home.startSelling')}
            </Link>
          </div>

          <div className="card steps-card">
            <h3>{t('home.buyCardTitle')}</h3>
            <ol className="steps">
              <li>
                <span className="step-num">1</span>
                <div>
                  <strong>{t('home.buy1Title')}</strong>
                  <p className="muted small">{t('home.buy1Text')}</p>
                </div>
              </li>
              <li>
                <span className="step-num">2</span>
                <div>
                  <strong>{t('home.buy2Title')}</strong>
                  <p className="muted small">{t('home.buy2Text')}</p>
                </div>
              </li>
              <li>
                <span className="step-num">3</span>
                <div>
                  <strong>{t('home.buy3Title')}</strong>
                  <p className="muted small">{t('home.buy3Text')}</p>
                </div>
              </li>
            </ol>
            <Link to="/catalog" className="btn btn-primary">
              {t('home.browseParts')}
            </Link>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container section">
          <div className="section-head">
            <div>
              <h2>{t('home.popularTitle')}</h2>
              <p className="muted">{t('home.popularSub')}</p>
            </div>
            <Link to="/catalog" className="btn btn-ghost">
              {t('home.viewAll')}
              <Icon name="arrow" size={16} className="flip-x" />
            </Link>
          </div>
          <div className="grid-4">
            {featured.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      <section className="container section">
        <div className="fee-panel">
          <div className="fee-copy">
            <h2>{t('home.feesTitle')}</h2>
            <p className="muted">{t('home.feesSub')}</p>
          </div>
          <div className="fee-grid">
            <div className="fee-item">
              <span className="fee-rate">5%</span>
              <strong>{t('home.buyerFeeTitle')}</strong>
              <p className="muted small">{t('home.buyerFeeText')}</p>
            </div>
            <div className="fee-item">
              <span className="fee-rate">10%</span>
              <strong>{t('home.sellerFeeTitle')}</strong>
              <p className="muted small">{t('home.sellerFeeText')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="cta-banner">
          <div>
            <h2>{t('home.ctaTitle')}</h2>
            <p>{t('home.ctaText')}</p>
          </div>
          <Link to="/sell" className="btn btn-hero">
            {t('home.ctaBtn')}
          </Link>
        </div>
      </section>
    </div>
  );
}
