import { useI18n } from '../i18n';

export default function StatusBadge({ map, status }) {
  const { t } = useI18n();
  const info = map[status] || { tone: 'info' };
  return <span className={`badge tone-${info.tone}`}>{info.key ? t(info.key) : status}</span>;
}
