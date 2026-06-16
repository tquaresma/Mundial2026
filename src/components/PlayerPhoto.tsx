import { useState } from 'react';

type PlayerPhotoProps = {
  photoUrl?: string;
  name?: string;
  className?: string;
};

export function PlayerPhoto({ photoUrl, name, className }: PlayerPhotoProps) {
  const [errored, setErrored] = useState(false);

  if (!photoUrl || errored) {
    return (
      <span className={`${className ?? ''} player-photo-fallback`} aria-hidden="true">
        👤
      </span>
    );
  }

  return (
    <img
      className={className}
      src={photoUrl}
      alt={name ? `Foto de ${name}` : ''}
      loading="lazy"
      onError={() => setErrored(true)}
    />
  );
}
