import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useI18n } from '../i18n';
import Icon from '../components/Icon';
import ListingCard from '../components/ListingCard';
import { GRADE_VALUES, PART_TYPES } from '../utils';

export default function Catalog() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const grade = params.get('grade') || '';
  const partType = params.get('part_type') || '';
  const sort = params.get('sort') || 'newest';

  const [searchText, setSearchText] = useState(q);

  useEffect(() => {
    setSearchText(q);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    if (grade) qs.set('grade', grade);
    if (partType) qs.set('part_type', partType);
    if (sort) qs.set('sort', sort);

    api(`/listings${qs.toString() ? `?${qs.toString()}` : ''}`)
      .then((data) => {
        if (!cancelled) setListings(data.listings);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q, category, grade, partType, sort]);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  function submitSearch(e) {
    e.preventDefault();
    update('q', searchText.trim());
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>{t('catalog.title')}</h1>
            <p className="muted">{t('catalog.sub')}</p>
          </div>
          <Link className="btn btn-primary" to="/sell">
            <Icon name="tag" size={16} />
            {t('catalog.sellBtn')}
          </Link>
        </div>

        <form className="filters" onSubmit={submitSearch}>
          <div className="filter-search-wrap">
            <Icon name="search" size={17} className="filter-icon" />
            <input
              className="filter-search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t('catalog.searchPlaceholder')}
              aria-label={t('catalog.searchPlaceholder')}
            />
          </div>
          <select
            value={category}
            onChange={(e) => update('category', e.target.value)}
            aria-label={t('catalog.allCategories')}
          >
            <option value="">{t('catalog.allCategories')}</option>
            <option value="phone">{t('catalog.phones')}</option>
            <option value="computer">{t('catalog.computers')}</option>
            <option value="other">{t('catalog.other')}</option>
          </select>
          <select
            value={partType}
            onChange={(e) => update('part_type', e.target.value)}
            aria-label={t('catalog.allTypes')}
          >
            <option value="">{t('catalog.allTypes')}</option>
            {PART_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`part.${type}`)}
              </option>
            ))}
          </select>
          <select
            value={grade}
            onChange={(e) => update('grade', e.target.value)}
            aria-label={t('catalog.allGrades')}
          >
            <option value="">{t('catalog.allGrades')}</option>
            {GRADE_VALUES.map((value) => (
              <option key={value} value={value}>
                {t(`grade.${value}`)}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => update('sort', e.target.value)}
            aria-label={t('catalog.sortNewest')}
          >
            <option value="newest">{t('catalog.sortNewest')}</option>
            <option value="price_asc">{t('catalog.sortPriceAsc')}</option>
            <option value="price_desc">{t('catalog.sortPriceDesc')}</option>
          </select>
          <button className="btn btn-primary" type="submit">
            {t('catalog.search')}
          </button>
        </form>

        {loading && (
          <div className="grid-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card skeleton-card" />
            ))}
          </div>
        )}

        {!loading && error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && listings.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <Icon name="search" size={30} />
            </div>
            <h3>{t('catalog.emptyTitle')}</h3>
            <p className="muted">{t('catalog.emptyText')}</p>
            <button className="btn btn-ghost" onClick={() => setParams({}, { replace: true })}>
              {t('catalog.clear')}
            </button>
          </div>
        )}

        {!loading && !error && listings.length > 0 && (
          <>
            <p className="muted small result-count">
              {t('catalog.results', { count: listings.length })}
            </p>
            <div className="grid-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
