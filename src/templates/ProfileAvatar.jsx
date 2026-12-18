import { getInitials, hexToRgba } from './templateHelpers';

export default function ProfileAvatar({
  personal = {},
  accentColor = '#ea580c',
  defaultShape = 'circle',
  sizeClass = 'w-20 h-20',
  className = '',
  style = {},
}) {
  const photo = personal.photo || {};
  if (photo.enabled === false) return null;

  const shape = photo.dataUrl ? photo.shape || defaultShape : defaultShape;
  const shapeClass =
    shape === 'circle' ? 'rounded-full' : shape === 'rounded' ? 'rounded-xl' : 'rounded-none';

  return (
    <div
      className={`overflow-hidden shrink-0 flex items-center justify-center ${sizeClass} ${shapeClass} ${className}`}
      style={{
        backgroundColor: photo.dataUrl ? '#f1f5f9' : hexToRgba(accentColor, 0.14),
        color: accentColor,
        ...style,
      }}
    >
      {photo.dataUrl ? (
        <img
          src={photo.dataUrl}
          alt={personal.fullName || 'Profile portrait'}
          className="w-full h-full object-cover"
          style={{
            objectPosition: `50% ${photo.offsetY ?? 50}%`,
            transform: `scale(${photo.zoom ?? 1})`,
          }}
        />
      ) : (
        <span className="font-bold tracking-wider text-[18px] select-none">
          {getInitials(personal.fullName)}
        </span>
      )}
    </div>
  );
}
