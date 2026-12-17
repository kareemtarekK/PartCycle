import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useToast } from '../toast';
import Icon from '../components/Icon';
import PartThumb from '../components/PartThumb';
import { calcBuyerFees, money } from '../utils';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token } = useAuth();
  const { t, lang } = useI18n();
  const toast = useToast();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [buying, setBuying] = useState(false);
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setPlaced(null);
    api(`/listings/${id}`)
      .then((data) => {
        if (!cancelled) {
          setListing(data.listing);
          setQty(1);
        }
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
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="skeleton-block">{t('listing.loading')}</div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">
              <Icon name="box" size={30} />
            </div>
            <h3>{error || t('listing.notFound')}</h3>
            <Link to="/catalog" className="btn btn-primary">
              {t('listing.back')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const outOfStock = listing.status !== 'active' || listing.stock < 1;
  const safeQty = outOfStock ? 0 : Math.min(qty, listing.stock);
  const fees = calcBuyerFees(listing.price_cents, safeQty);

  async function buy() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setBuying(true);
    try {
      const data = await api('/orders', {
        method: 'POST',
        token,
        body: { listing_id: listing.id, quantity: safeQty },
      });
      setPlaced(data);
      toast(t('toast.paymentReceived'), 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBuying(false);
    }
  }

  if (placed) {
    const { order } = placed;
    return (
      <div className="page">
        <div className="container narrow">
          <div className="card checkout-done">
            <div className="check-icon">
              <Icon name="check" size={26} />
            </div>
            <h2>{t('listing.orderPlaced')}</h2>
            <p className="muted">
              {t('listing.orderMeta', { id: order.id, ref: order.payment_ref })}
            </p>

            <div className="breakdown">
              <div className="breakdown-row">
                <span dir="auto">
                  {order.listing_title} × {order.quantity}
                </span>
                <span>{money(order.item_total_cents, lang)}</span>
              </div>
              <div className="breakdown-row">
                <span>{t('listing.buyerFee')}</span>
                <span>{money(order.buyer_fee_cents, lang)}</span>
              </div>
              <div className="breakdown-row">
                <span>{t('listing.shipping')}</span>
                <span>{money(order.shipping_cents, lang)}</span>
              </div>
              <div className="breakdown-row total">
                <span>{t('listing.totalPaid')}</span>
                <span>{money(order.total_cents, lang)}</span>
              </div>
            </div>

            <div className="alert alert-info">{t('listing.demoAlert')}</div>

            <div className="btn-row center">
              <Link to="/orders" className="btn btn-primary">
                {t('listing.viewOrders')}
              </Link>
              <Link to="/catalog" className="btn btn-ghost">
                {t('listing.keepBrowsing')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <Link to="/catalog" className="back-link">
          <Icon name="arrow" size={16} className="flip-ltr" />
          {t('listing.back')}
        </Link>

        <div className="detail-grid">
          <div className="card detail-media">
            <PartThumb
              partType={listing.part_type}
              category={listing.category}
              imageUrl={listing.image_url}
            />
          </div>

          <div className="detail-info">
            <div className="part-card-top">
              <span className="chip">{t(`part.${listing.part_type}`)}</span>
              <span className={`grade grade-${listing.grade}`}>{t(`grade.${listing.grade}`)}</span>
            </div>
            <h1 dir="auto">{listing.title}</h1>
            <p className="detail-fits">
              <strong>{t('listing.fitsLabel')}</strong>{' '}
              <span dir="auto">{listing.compatible_model || '—'}</span>
            </p>

            <div className="card detail-buy">
              <div className="buy-price-row">
                <strong className="price price-lg">{money(listing.price_cents, lang)}</strong>
                <span className={`stock-pill ${outOfStock ? 'out' : ''}`}>
                  {outOfStock
                    ? t('listing.soldOut')
                    : t('listing.stock', { count: listing.stock })}
                </span>
              </div>

              {!outOfStock && (
                <>
                  {listing.stock > 1 && (
                    <div className="qty-row">
                      <span className="muted small">{t('listing.quantity')}</span>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => setQty((v) => Math.max(1, v - 1))}
                          disabled={safeQty <= 1}
                          aria-label="−"
                        >
                          −
                        </button>
                        <span>{safeQty}</span>
                        <button
                          type="button"
                          onClick={() => setQty((v) => Math.min(listing.stock, v + 1))}
                          disabled={safeQty >= listing.stock}
                          aria-label="+"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="breakdown">
                    <div className="breakdown-row">
                      <span>
                        {t('listing.itemTotal', {
                          qty: safeQty,
                          price: money(listing.price_cents, lang),
                        })}
                      </span>
                      <span>{money(fees.item, lang)}</span>
                    </div>
                    <div className="breakdown-row">
                      <span>{t('listing.buyerFee')}</span>
                      <span>{money(fees.fee, lang)}</span>
                    </div>
                    <div className="breakdown-row">
                      <span>{t('listing.shipping')}</span>
                      <span>{money(fees.shipping, lang)}</span>
                    </div>
                    <div className="breakdown-row total">
                      <span>{t('listing.total')}</span>
                      <span>{money(fees.total, lang)}</span>
                    </div>
                  </div>

                  <button className="btn btn-primary btn-block" onClick={buy} disabled={buying}>
                    {buying
                      ? t('listing.processing')
                      : t('listing.buyNow', { total: money(fees.total, lang) })}
                  </button>
                  <p className="fine-print">
                    {t('listing.demoNote')}{' '}
                    {user ? t('listing.signedIn') : t('listing.notLoggedIn')}
                  </p>
                </>
              )}
            </div>

            <div className="card detail-notes">
              <h3>{t('listing.conditionNotes')}</h3>
              <p dir="auto">{listing.condition_notes || t('listing.noNotes')}</p>
              <p className="muted small">
                {t('listing.categoryLabel')} {t(`cat.${listing.category}`)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
