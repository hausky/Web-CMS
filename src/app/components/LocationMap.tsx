import { useMemo, useState } from 'react';

interface LocationMapProps {
  location?: string;
  details?: string;
  className?: string;
  showToggle?: boolean;
  initiallyExpanded?: boolean;
  emptyStateText?: string;
  mapHeightClassName?: string;
}

const hiddenLocationPatterns = [
  /kontakt oss/i,
  /contact us/i,
  /for adresse/i,
  /for address/i,
];

const normalizeLocationText = (value?: string) => (value || '').trim().replace(/\s+/g, ' ');

export function LocationMap({
  location,
  details,
  className = '',
  showToggle = true,
  initiallyExpanded = false,
  emptyStateText,
  mapHeightClassName = 'h-64',
}: LocationMapProps) {
  const [showMap, setShowMap] = useState(!showToggle || initiallyExpanded);

  const locationParts = useMemo(
    () =>
      [normalizeLocationText(location), normalizeLocationText(details)]
        .filter(Boolean)
        .filter((part) => !hiddenLocationPatterns.some((pattern) => pattern.test(part))),
    [details, location],
  );

  const query = locationParts.join(', ');
  if (query.length < 3) {
    return emptyStateText ? <p className={`text-sm text-muted-foreground ${className}`}>{emptyStateText}</p> : null;
  }

  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;

  return (
    <div className={className}>
      {showToggle && (
        <button
          type="button"
          onClick={() => setShowMap((current) => !current)}
          className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
        >
          {showMap ? 'Skjul kart' : 'Vis kart'}
        </button>
      )}
      {showMap && (
        <div className={`${showToggle ? 'mt-3' : ''} rounded-xl overflow-hidden border border-border`}>
          <iframe
            title={`Kart for ${query}`}
            src={embedUrl}
            loading="lazy"
            className={`w-full ${mapHeightClassName}`}
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </div>
  );
}
