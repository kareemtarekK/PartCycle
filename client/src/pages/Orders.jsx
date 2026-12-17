import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useI18n } from '../i18n';
import { useToast } from '../toast';
import Icon from '../components/Icon';
import StatusBadge from '../components/StatusBadge';
import { ORDER_STATUS, formatDate, money } from '../utils';

export default function Orders() {
  const { token } = useAuth();
  const { t, lang } = useI18n();
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await api('/orders/mine', { token });
      setOrders(data.orders);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirm(order) {
    setConfirming(order.id);
    try {
      await api(`/orders/${order.id}/confirm`, { method: 'POST', token });
      toast(t('toast.orderConfirmed'), 'success');
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setConfirming(null);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>{t('orders.title')}</h1>
            <p className="muted">{t('orders.sub')}</p>
          </div>
          <Link to="/catalog" className="btn btn-primary">
            <Icon name="cart" size={16} />
            {t('orders.browse')}
          </Link>
        </div>

        {loading ? (
          <div className="skeleton-block">{t('orders.loading')}</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Icon name="cart" size={28} />
            </div>
            <h3>{t('orders.emptyTitle')}</h3>
            <p className="muted">{t('orders.emptyText')}</p>
            <Link to="/catalog" className="btn btn-primary">
              {t('orders.browse')}
            </Link>
          </div>
        ) : (
          <div className="stack">
            {orders.map((order) => (
              <div key={order.id} className="card order-card">
                <div className="order-head">
                  <div>
                    <h3 dir="auto">{order.listing_title}</h3>
                    <p className="muted small">
                      #{order.id} · {formatDate(order.created_at, lang)} ·{' '}
                      <code dir="ltr">{order.payment_ref}</code>
                    </p>
                  </div>
                  <StatusBadge map={ORDER_STATUS} status={order.status} />
                </div>

                <div className="order-body">
                  <div className="breakdown">
                    <div className="breakdown-row">
                      <span>{t('orders.qty')}</span>
                      <span>{order.quantity}</span>
                    </div>
                    <div className="breakdown-row">
                      <span>{t('orders.itemTotal')}</span>
                      <span>{money(order.item_total_cents, lang)}</span>
                    </div>
                    <div className="breakdown-row">
                      <span>{t('orders.buyerFee')}</span>
                      <span>{money(order.buyer_fee_cents, lang)}</span>
                    </div>
                    <div className="breakdown-row">
                      <span>{t('orders.shipping')}</span>
                      <span>{money(order.shipping_cents, lang)}</span>
                    </div>
                    <div className="breakdown-row total">
                      <span>{t('orders.totalPaid')}</span>
                      <span>{money(order.total_cents, lang)}</span>
                    </div>
                  </div>

                  <div className="order-actions">
                    {['paid', 'shipped'].includes(order.status) && (
                      <>
                        <button
                          className="btn btn-primary"
                          onClick={() => confirm(order)}
                          disabled={confirming === order.id}
                        >
                          {confirming === order.id ? t('orders.confirming') : t('orders.confirm')}
                        </button>
                        <p className="muted small">{t('orders.confirmHint')}</p>
                      </>
                    )}
                    {order.status === 'delivered' && (
                      <p className="muted small">
                        {t('orders.deliveredOn', { date: formatDate(order.delivered_at, lang) })}
                      </p>
                    )}
                    {order.status === 'completed' && (
                      <p className="muted small">
                        {t('orders.completedOn', { date: formatDate(order.completed_at, lang) })}
                      </p>
                    )}
                    {order.status === 'cancelled' && (
                      <p className="muted small">{t('orders.cancelled')}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
