import Icon from './Icon';

export default function PartThumb({ partType = 'other', category = 'other', imageUrl, className = '' }) {
  if (imageUrl) {
    return (
      <div className={`part-thumb has-image ${className}`}>
        <img src={imageUrl} alt="" loading="lazy" />
      </div>
    );
  }
  return (
    <div className={`part-thumb cat-${category} ${className}`} aria-hidden="true">
      <span className="part-icon">
        <Icon name={partType} />
      </span>
    </div>
  );
}
