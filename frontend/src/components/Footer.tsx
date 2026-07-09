interface FooterProps {
  remainingCount: number;
}

export function Footer({ remainingCount }: FooterProps) {
  const label = `${remainingCount} item${remainingCount === 1 ? '' : 's'} remaining`;

  return (
    <footer className="footer">
      <span>{label}</span>
      <a href="/health" target="_blank" rel="noopener noreferrer">
        Health
      </a>
      <a href="/metrics" target="_blank" rel="noopener noreferrer">
        Metrics
      </a>
    </footer>
  );
}
