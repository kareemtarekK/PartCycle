import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useToast } from '../toast';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import {
  CATEGORY_VALUES,
  GRADE_VALUES,
  LISTING_STATUS,
  ORDER_STATUS,
  PART_TYPES,
  PAYOUT_STATUS,
  SUBMISSION_STATUS,
  formatDate,
  money,
} from '../utils';

const TABS = [
  { id: 'overview', key: 'admin.tabOverview', icon: 'bolt' },
  { id: 'submissions', key: 'admin.tabSubmissions', icon: 'box' },
  { id: 'listings', key: 'admin.tabListings', icon: 'tag' },
  { id: 'orders', key: 'admin.tabOrders', icon: 'cart' },
  { id: 'payouts', key: 'admin.tabPayouts', icon: 'wallet' },
];

function SubmissionRow({ sub, token, onSaved, toast }) {
  const { t, lang } = useI18n();

  const [status, setStatus] = useState(sub.status);
  const [offer, setOffer] = useState(
    sub.offer_cents != null ? (sub.offer_cents / 100).toFixed(2) : ''
  );
  const [notes, setNotes] = useState(sub.admin_notes || '');
  const [busy, setBusy] = useState(false);

  async function save() {
    let offerCents = null;
    if (offer.trim() !== '') {
      const value = Number(offer);
      if (!Number.isFinite(value) || value < 0) {
        toast(t('toast.offerInvalid'), 'error');
        return;
      }
      offerCents = Math.round(value * 100);
    }
    setBusy(true);
    try {
      await api(`/admin/submissions/${sub.id}`, {
        method: 'PATCH',
        token,
        body: { status, offer_cents: offerCents, admin_notes: notes },
      });
      toast(t('toast.submissionUpdated', { id: sub.id }), 'success');
      onSaved();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <td>
        <strong>{sub.seller_name}</strong>
        <div className="muted small" dir="ltr">
          {sub.seller_email}
        </div>
      </td>
      <td>
        <span className="chip">{t(`cat.${sub.device_type}`)}</span>{' '}
        <span dir="auto">
          {sub.brand} {sub.model}
        </span>
        <div className="muted small">
          {t(`condition.${sub.condition}`)} · {formatDate(sub.created_at, lang)}
        </div>
        {sub.description && (
          <div className="muted small" dir="auto">
            {sub.description}
          </div>
        )}
      </td>
      <td>{sub.asking_price_cents != null ? money(sub.asking_price_cents, lang) : '—'}</td>
      <td>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('admin.colStatus')}>
          {Object.entries(SUBMISSION_STATUS).map(([value, info]) => (
            <option key={value} value={value}>
              {t(info.key)}
            </option>
          ))}
        </select>
      </td>
      <td>
        <input
          className="input-sm"
          type="number"
          min="0"
          step="0.01"
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          placeholder="0.00"
          aria-label={t('admin.colOffer')}
          dir="ltr"
        />
      </td>
      <td>
        <input
          className="input-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('admin.colNotes')}
          aria-label={t('admin.colNotes')}
        />
      </td>
      <td>
        <button className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
          {busy ? '…' : t('admin.save')}
        </button>
      </td>
    </tr>
  );
}

function ListingRow({ listing, token, onSaved, toast }) {
  const { t } = useI18n();
  const [status, setStatus] = useState(listing.status);
  const [price, setPrice] = useState((listing.price_cents / 100).toFixed(2));
  const [stock, setStock] = useState(String(listing.stock));
  const [busy, setBusy] = useState(false);

  async function save() {
    const priceValue = Number(price);
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      toast(t('toast.priceInvalid'), 'error');
      return;
    }
    const stockValue = Number(stock);
    if (!Number.isInteger(stockValue) || stockValue < 0) {
      toast(t('toast.stockInvalid'), 'error');
      return;
    }
    setBusy(true);
    try {
      await api(`/admin/listings/${listing.id}`, {
        method: 'PATCH',
        token,
        body: {
          status,
          price_cents: Math.round(priceValue * 100),
          stock: stockValue,
        },
      });
      toast(t('toast.listingUpdated', { id: listing.id }), 'success');
      onSaved();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <td>
        <strong dir="auto">{listing.title}</strong>
        <div className="muted small">
          {t(`part.${listing.part_type}`)} · {t(`cat.${listing.category}`)} ·{' '}
          <span dir="auto">{listing.compatible_model || '—'}</span>
        </div>
        <div className="muted small">
          {t('admin.sellerLabel')} {listing.seller_name || t('admin.platformStock')}
        </div>
      </td>
      <td>
        <span className={`grade grade-${listing.grade}`}>{t(`grade.${listing.grade}`)}</span>
      </td>
      <td>
        <input
          className="input-sm"
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          aria-label={t('admin.colPrice')}
          dir="ltr"
        />
      </td>
      <td>
        <input
          className="input-xs"
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          aria-label={t('admin.colStock')}
          dir="ltr"
        />
      </td>
      <td>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('admin.colStatus')}>
          {Object.entries(LISTING_STATUS).map(([value, info]) => (
            <option key={value} value={value}>
              {t(info.key)}
            </option>
          ))}
        </select>
      </td>
      <td className="cell-actions">
        <button className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
          {busy ? '…' : t('admin.save')}
        </button>
        <Link className="btn btn-ghost btn-sm" to={`/listings/${listing.id}`}>
          {t('admin.view')}
        </Link>
      </td>
    </tr>
  );
}

function OrderRow({ order, token, onSaved, toast }) {
  const { t, lang } = useI18n();
  const [status, setStatus] = useState(order.status);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await api(`/admin/orders/${order.id}`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      toast(t('toast.orderUpdated', { id: order.id, status: t(ORDER_STATUS[status]?.key || status) }), 'success');
      onSaved();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <td>
        <strong>#{order.id}</strong>
        <div className="muted small">{formatDate(order.created_at, lang)}</div>
        <div className="muted small">
          <code dir="ltr">{order.payment_ref}</code>
        </div>
      </td>
      <td>
        {order.buyer_name}
        <div className="muted small" dir="ltr">
          {order.buyer_email}
        </div>
      </td>
      <td>
        <span dir="auto">{order.listing_title}</span>
        <div className="muted small">{order.quantity}</div>
      </td>
      <td>
        <strong>{money(order.total_cents, lang)}</strong>
        <div className="muted small">
          {money(order.item_total_cents, lang)} · {money(order.buyer_fee_cents, lang)} ·{' '}
          {money(order.shipping_cents, lang)}
        </div>
      </td>
      <td>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('admin.orderStatusLabel')}>
          {Object.entries(ORDER_STATUS).map(([value, info]) => (
            <option key={value} value={value}>
              {t(info.key)}
            </option>
          ))}
        </select>
        {status === 'cancelled' && order.status !== 'cancelled' && (
          <div className="muted small">{t('admin.cancelNote')}</div>
        )}
      </td>
      <td>
        <button className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
          {busy ? '…' : t('admin.save')}
        </button>
      </td>
    </tr>
  );
}

function CreateListingForm({ token, submissions, onCreated, toast }) {
  const { t } = useI18n();
  const [form, setForm] = useState({
    title: '',
    category: 'phone',
    part_type: 'screen',
    compatible_model: '',
    grade: 'A',
    condition_notes: '',
    price: '',
    stock: '1',
    submission_id: '',
  });
  const [busy, setBusy] = useState(false);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    const priceValue = Number(form.price);
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      toast(t('toast.priceInvalid'), 'error');
      return;
    }
    const stockValue = Number(form.stock);
    if (!Number.isInteger(stockValue) || stockValue < 0) {
      toast(t('toast.stockInvalid'), 'error');
      return;
    }
    setBusy(true);
    try {
      const body = {
        title: form.title,
        category: form.category,
        part_type: form.part_type,
        compatible_model: form.compatible_model,
        grade: form.grade,
        condition_notes: form.condition_notes,
        price_cents: Math.round(priceValue * 100),
        stock: stockValue,
      };
      if (form.submission_id) body.submission_id = Number(form.submission_id);
      await api('/admin/listings', { method: 'POST', token, body });
      toast(t('toast.listingCreated'), 'success');
      setForm({
        title: '',
        category: form.category,
        part_type: form.part_type,
        compatible_model: '',
        grade: 'A',
        condition_notes: '',
        price: '',
        stock: '1',
        submission_id: '',
      });
      onCreated();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card admin-form" onSubmit={submit}>
      <h3>{t('admin.createTitle')}</h3>
      <p className="muted small">{t('admin.createHint')}</p>
      <div className="form-row">
        <label>
          {t('admin.titleLabel')}
          <input
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder={t('admin.titlePlaceholder')}
            dir="auto"
          />
        </label>
        <label>
          {t('admin.linkedSubmission')}
          <select value={form.submission_id} onChange={(e) => set('submission_id', e.target.value)}>
            <option value="">{t('admin.platformStock')}</option>
            {submissions.map((s) => (
              <option key={s.id} value={s.id}>
                #{s.id} · {s.brand} {s.model} · {s.seller_name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row three">
        <label>
          {t('admin.category')}
          <select value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORY_VALUES.map((value) => (
              <option key={value} value={value}>
                {t(`cat.${value}`)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('admin.partType')}
          <select value={form.part_type} onChange={(e) => set('part_type', e.target.value)}>
            {PART_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`part.${type}`)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('admin.grade')}
          <select value={form.grade} onChange={(e) => set('grade', e.target.value)}>
            {GRADE_VALUES.map((value) => (
              <option key={value} value={value}>
                {t(`grade.${value}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row three">
        <label>
          {t('admin.compatibleModel')}
          <input
            value={form.compatible_model}
            onChange={(e) => set('compatible_model', e.target.value)}
            placeholder={t('admin.compatiblePlaceholder')}
            dir="auto"
          />
        </label>
        <label>
          {t('admin.price')}
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            placeholder={t('admin.pricePlaceholder')}
            dir="ltr"
          />
        </label>
        <label>
          {t('admin.stock')}
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={(e) => set('stock', e.target.value)}
            dir="ltr"
          />
        </label>
      </div>
      <label>
        {t('admin.conditionNotes')}
        <textarea
          rows={2}
          value={form.condition_notes}
          onChange={(e) => set('condition_notes', e.target.value)}
          placeholder={t('admin.conditionPlaceholder')}
        />
      </label>
      <button className="btn btn-primary" disabled={busy}>
        {busy ? t('admin.creating') : t('admin.createBtn')}
      </button>
    </form>
  );
}

export default function Admin() {
  const { token } = useAuth();
  const { t, lang } = useI18n();
  const toast = useToast();

  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, sub, l, o, p] = await Promise.all([
        api('/admin/stats', { token }),
        api('/admin/submissions', { token }),
        api('/admin/listings', { token }),
        api('/admin/orders', { token }),
        api('/admin/payouts', { token }),
      ]);
      setStats(s.stats);
      setSubmissions(sub.submissions);
      setListings(l.listings);
      setOrders(o.orders);
      setPayouts(p.payouts);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function release(payout) {
    try {
      await api(`/admin/payouts/${payout.id}/release`, { method: 'POST', token });
      toast(t('toast.payoutReleased', { id: payout.id }), 'success');
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const stats_items = stats
    ? [
        { label: t('admin.users'), value: stats.users, icon: 'users' },
        { label: t('admin.activeListings'), value: stats.active_listings, icon: 'tag' },
        { label: t('admin.openSubmissions'), value: stats.open_submissions, icon: 'box' },
        { label: t('admin.ordersCount'), value: stats.orders, icon: 'cart' },
        { label: t('admin.revenue'), value: money(stats.revenue_cents, lang), icon: 'bolt', money: true },
        { label: t('admin.pendingPayouts'), value: money(stats.pending_payouts_cents, lang), icon: 'wallet', money: true },
      ]
    : [];

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>{t('admin.title')}</h1>
            <p className="muted">{t('admin.sub')}</p>
          </div>
          <button className="btn btn-ghost" onClick={loadAll} disabled={loading}>
            <Icon name="bolt" size={16} />
            {loading ? t('admin.refreshing') : t('admin.refresh')}
          </button>
        </div>

        <div className="tabs" role="tablist">
          {TABS.map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={tab === item.id}
              className={`tab ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <Icon name={item.icon} size={16} />
              <span>{t(item.key)}</span>
            </button>
          ))}
        </div>

        {loading && !stats && <div className="skeleton-block">{t('admin.loading')}</div>}

        {stats && tab === 'overview' && (
          <div className="stack">
            <div className="stat-grid">
              {stats_items.map((item) => (
                <div key={item.label} className={`card stat-card ${item.money ? 'stat-money' : ''}`}>
                  <span className="stat-icon">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span className="stat-label">{item.label}</span>
                  <strong className="stat-value">{item.value}</strong>
                </div>
              ))}
            </div>

            <div className="card info-tip">
              <div className="info-icon small">
                <Icon name="wallet" size={18} />
              </div>
              <strong>{t('admin.flowTitle')}</strong>
              <p className="muted small">{t('admin.flowText')}</p>
            </div>
          </div>
        )}

        {stats && tab === 'submissions' && (
          <div className="section">
            <div className="section-head">
              <div>
                <h2>{t('admin.submissionsTitle')}</h2>
                <p className="muted">{t('admin.submissionsSub')}</p>
              </div>
            </div>
            {submissions.length === 0 ? (
              <div className="empty-state">{t('admin.noSubmissions')}</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t('admin.colSeller')}</th>
                      <th>{t('admin.colDevice')}</th>
                      <th>{t('admin.colAsking')}</th>
                      <th>{t('admin.colStatus')}</th>
                      <th>{t('admin.colOffer')}</th>
                      <th>{t('admin.colNotes')}</th>
                      <th aria-label={t('admin.colActions')} />
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((sub) => (
                      <SubmissionRow
                        key={sub.id}
                        sub={sub}
                        token={token}
                        onSaved={loadAll}
                        toast={toast}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {stats && tab === 'listings' && (
          <div className="section">
            <CreateListingForm
              token={token}
              submissions={submissions}
              onCreated={loadAll}
              toast={toast}
            />
            <div className="section-head">
              <div>
                <h2>{t('admin.allListings')}</h2>
                <p className="muted">{t('admin.allListingsSub')}</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('admin.colPart')}</th>
                    <th>{t('admin.colGrade')}</th>
                    <th>{t('admin.colPrice')}</th>
                    <th>{t('admin.colStock')}</th>
                    <th>{t('admin.colStatus')}</th>
                    <th aria-label={t('admin.colActions')} />
                  </tr>
                </thead>
                <tbody>
                  {listings.map((listing) => (
                    <ListingRow
                      key={listing.id}
                      listing={listing}
                      token={token}
                      onSaved={loadAll}
                      toast={toast}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {stats && tab === 'orders' && (
          <div className="section">
            <div className="section-head">
              <div>
                <h2>{t('admin.ordersTitle')}</h2>
                <p className="muted">{t('admin.ordersSub')}</p>
              </div>
            </div>
            {orders.length === 0 ? (
              <div className="empty-state">{t('admin.noOrders')}</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t('admin.colOrder')}</th>
                      <th>{t('admin.colBuyer')}</th>
                      <th>{t('admin.colItem')}</th>
                      <th>{t('admin.colTotal')}</th>
                      <th>{t('admin.colStatus')}</th>
                      <th aria-label={t('admin.colActions')} />
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <OrderRow
                        key={order.id}
                        order={order}
                        token={token}
                        onSaved={loadAll}
                        toast={toast}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {stats && tab === 'payouts' && (
          <div className="section">
            <div className="section-head">
              <div>
                <h2>{t('admin.payoutsTitle')}</h2>
                <p className="muted">{t('admin.payoutsSub')}</p>
              </div>
            </div>
            {payouts.length === 0 ? (
              <div className="empty-state">{t('admin.noPayouts')}</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t('admin.colPayout')}</th>
                      <th>{t('admin.colSeller')}</th>
                      <th>{t('admin.colPart')}</th>
                      <th>{t('admin.colShare')}</th>
                      <th>{t('admin.colCommission')}</th>
                      <th>{t('admin.colRelease')}</th>
                      <th>{t('admin.colStatus')}</th>
                      <th aria-label={t('admin.colActions')} />
                    </tr>
                  </thead>
                  <tbody>
                    {payouts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>#{p.id}</strong>
                          <div className="muted small">
                            #{p.order_id} · {formatDate(p.created_at, lang)}
                          </div>
                        </td>
                        <td>
                          {p.seller_name || '—'}
                          <div className="muted small" dir="ltr">
                            {p.seller_email}
                          </div>
                        </td>
                        <td>
                          <span dir="auto">{p.listing_title}</span>
                          <div className="muted small">{t(ORDER_STATUS[p.order_status]?.key || '')}</div>
                        </td>
                        <td>{money(p.amount_cents + p.seller_fee_cents, lang)}</td>
                        <td>−{money(p.seller_fee_cents, lang)}</td>
                        <td>
                          <strong>{money(p.amount_cents, lang)}</strong>
                        </td>
                        <td>
                          <StatusBadge map={PAYOUT_STATUS} status={p.status} />
                        </td>
                        <td>
                          {['pending', 'eligible'].includes(p.status) ? (
                            <button className="btn btn-primary btn-sm" onClick={() => release(p)}>
                              {t('admin.release')}
                            </button>
                          ) : (
                            <span className="muted small">
                              {p.paid_at ? t('admin.paidOn', { date: formatDate(p.paid_at, lang) }) : '—'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
