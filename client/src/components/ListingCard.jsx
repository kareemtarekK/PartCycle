import { Link } from 'react-router-dom';
import PartThumb from './PartThumb';
import { money } from '../utils';
import { useI18n } from '../i18n';

export default function ListingCard({ listing }) {
  const { t, lang } = useI18n();

  return (
    <Link to={`/listings/${listing.id}`} className="card part-card">
      <PartThumb
        partType={listing.part_type}
        category={listing.category}
        imageUrl={listing.image_url}
      />
      <div className="part-card-body">
        <div className="part-card-top">
          <span className="chip">{t(`part.${listing.part_type}`)}</span>
          <span className={`grade grade-${listing.grade}`}>{t(`grade.${listing.grade}`)}</span>
        </div>
        <h3 className="part-card-title" dir="auto">
          {listing.title}
        </h3>
        <p className="muted small" dir="auto">
          {t('catalog.fits', { model: listing.compatible_model || '—' })}
        </p>
        <div className="part-card-foot">
          <strong className="price">{money(listing.price_cents, lang)}</strong>
          <span className="muted small">
            {listing.stock > 0
              ? t('catalog.inStock', { count: listing.stock })
              : t('catalog.soldOut')}
          </span>
        </div>
      </div>
    </Link>
  );
}
