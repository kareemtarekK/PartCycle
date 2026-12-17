import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useToast } from '../toast';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import {
  CONDITION_VALUES,
  PAYOUT_STATUS,
  SUBMISSION_STATUS,
  formatDate,
  money,
} from '../utils';

const EMPTY_FORM = {
  device_type: 'phone',
  brand: '',
  model: '',
  condition: 'working',
  description: '',
  asking_price: '',
  image_url: '',
};

export default function Sell() {
  const { token } = useAuth();
  const { t, lang } = useI18n();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [subs, pays] = await Promise.all([
        api('/submissions/mine', { token }),
        api('/payouts/mine', { token }),
      ]);
      setSubmissions(subs.submissions);
      setPayouts(pays.payouts);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    load();
  }, [load]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = {
        device_type: form.device_type,
        brand: form.brand,
        model: form.model,
        condition: form.condition,
        description: form.description,
        image_url: form.image_url,
      };
      if (form.asking_price !== '') {
        body.asking_price = Number(form.asking_price);
      }
      await api('/submissions', { method: 'POST', token, body });
      toast(t('toast.deviceSubmitted'), 'success');
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>{t('sell.title')}</h1>
            <p className="muted">{t('sell.sub')}</p>
          </div>
        </div>

        <div className="sell-grid">
          <div className="card form-card">
            <h2>{t('sell.formTitle')}</h2>
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={submit} className="form">
              <div className="form-row">
                <label>
                  {t('sell.deviceType')}
                  <select value={form.device_type} onChange={(e) => set('device_type', e.target.value)}>
                    <option value="phone">{t('sell.phone')}</option>
                    <option value="computer">{t('sell.computer')}</option>
                    <option value="other">{t('sell.otherDevice')}</option>
                  </select>
                </label>
                <label>
                  {t('sell.condition')}
                  <select value={form.condition} onChange={(e) => set('condition', e.target.value)}>
                    {CONDITION_VALUES.map((value) => (
                      <option key={value} value={value}>
                        {t(`condition.${value}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  {t('sell.brand')}
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => set('brand', e.target.value)}
                    placeholder={t('sell.brandPlaceholder')}
                    dir="auto"
                  />
                </label>
                <label>
                  {t('sell.model')}
                  <input
                    required
                    value={form.model}
                    onChange={(e) => set('model', e.target.value)}
                    placeholder={t('sell.modelPlaceholder')}
                    dir="auto"
                  />
                </label>
              </div>

              <label>
                {t('sell.description')}
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder={t('sell.descriptionPlaceholder')}
                />
              </label>

              <div className="form-row">
                <label>
                  {t('sell.askingPrice')} <span className="muted small">{t('sell.optional')}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.asking_price}
                    onChange={(e) => set('asking_price', e.target.value)}
                    placeholder={t('sell.askingPlaceholder')}
                    dir="ltr"
                  />
                </label>
                <label>
                  {t('sell.photoUrl')} <span className="muted small">{t('sell.optional')}</span>
                  <input
                    value={form.image_url}
                    onChange={(e) => set('image_url', e.target.value)}
                    placeholder="https://…"
                    dir="ltr"
                  />
                </label>
              </div>

              <button className="btn btn-primary btn-block" disabled={busy}>
                {busy ? t('sell.submitting') : t('sell.submit')}
              </button>
            </form>
          </div>

          <aside className="sell-aside">
            <div className="card steps-card">
              <h3>{t('sell.howTitle')}</h3>
              <ol className="steps">
                <li>
                  <span className="step-num">1</span>
                  <div>
                    <strong>{t('sell.how1Title')}</strong>
                    <p className="muted small">{t('sell.how1Text')}</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">2</span>
                  <div>
                    <strong>{t('sell.how2Title')}</strong>
                    <p className="muted small">{t('sell.how2Text')}</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">3</span>
                  <div>
                    <strong>{t('sell.how3Title')}</strong>
                    <p className="muted small">{t('sell.how3Text')}</p>
                  </div>
                </li>
              </ol>
            </div>
            <div className="card info-tip">
              <div className="info-icon small">
                <Icon name="wallet" size={18} />
              </div>
              <strong>{t('sell.noFeesTitle')}</strong>
              <p className="muted small">{t('sell.noFeesText')}</p>
            </div>
          </aside>
        </div>

        <section className="section">
          <div className="section-head">
            <div>
              <h2>{t('sell.submissions')}</h2>
              <p className="muted">{t('sell.submissionsSub')}</p>
            </div>
          </div>

          {loading ? (
            <div className="skeleton-block">{t('sell.loading')}</div>
          ) : submissions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Icon name="box" size={28} />
              </div>
              <h3>{t('sell.noSubmissions')}</h3>
              <p className="muted">{t('sell.noSubmissionsText')}</p>
            </div>
          ) : (
            <div className="stack">
              {submissions.map((sub) => (
                <div key={sub.id} className="card submission-card">
                  <div className="submission-head">
                    <div>
                      <span className="chip">{t(`cat.${sub.device_type}`)}</span>
                      <h3 dir="auto">
                        {sub.brand} {sub.model}
                      </h3>
                      <p className="muted small">
                        {t(`condition.${sub.condition}`)} · {formatDate(sub.created_at, lang)}
                      </p>
                    </div>
                    <StatusBadge map={SUBMISSION_STATUS} status={sub.status} />
                  </div>
                  {sub.description && <p dir="auto">{sub.description}</p>}
                  <div className="submission-meta">
                    {sub.asking_price_cents != null && (
                      <span className="muted small">
                        {t('sell.asked', { amount: money(sub.asking_price_cents, lang) })}
                      </span>
                    )}
                    {sub.offer_cents != null && (
                      <span className="offer-pill">
                        {t('sell.offer', { amount: money(sub.offer_cents, lang) })}
                      </span>
                    )}
                    {sub.listing_id && (
                      <Link to={`/listings/${sub.listing_id}`} className="link">
                        {t('sell.viewListing', { title: sub.listing_title })}
                      </Link>
                    )}
                  </div>
                  {sub.admin_notes && (
                    <p className="muted small">
                      {t('sell.teamNote')} <span dir="auto">{sub.admin_notes}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <h2>{t('sell.payouts')}</h2>
              <p className="muted">{t('sell.payoutsSub')}</p>
            </div>
          </div>

          {payouts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Icon name="wallet" size={28} />
              </div>
              <h3>{t('sell.noPayouts')}</h3>
              <p className="muted">{t('sell.noPayoutsText')}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('sell.tablePart')}</th>
                    <th>{t('sell.tableShare')}</th>
                    <th>{t('sell.tableCommission')}</th>
                    <th>{t('sell.tableReceive')}</th>
                    <th>{t('sell.tableStatus')}</th>
                    <th>{t('sell.tableDate')}</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((p) => (
                    <tr key={p.id}>
                      <td dir="auto">{p.listing_title}</td>
                      <td>{money(p.amount_cents + p.seller_fee_cents, lang)}</td>
                      <td>−{money(p.seller_fee_cents, lang)}</td>
                      <td>
                        <strong>{money(p.amount_cents, lang)}</strong>
                      </td>
                      <td>
                        <StatusBadge map={PAYOUT_STATUS} status={p.status} />
                      </td>
                      <td>{formatDate(p.paid_at || p.created_at, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
