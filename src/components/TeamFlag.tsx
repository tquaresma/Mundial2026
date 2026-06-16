type TeamFlagProps = {
  logoUrl?: string;
  name?: string;
  className?: string;
};

export function TeamFlag({ logoUrl, name, className }: TeamFlagProps) {
  if (!logoUrl) {
    return (
      <span className={`${className ?? ''} flag-fallback`} aria-hidden="true">
        🏳️
      </span>
    );
  }

  return <img className={className} src={logoUrl} alt={name ? `Bandeira de ${name}` : ''} loading="lazy" />;
}
