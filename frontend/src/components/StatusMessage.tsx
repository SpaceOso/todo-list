interface StatusMessageProps {
  message: string;
  isError?: boolean;
}

export function StatusMessage({ message, isError = false }: StatusMessageProps) {
  return (
    <div className={isError ? 'status error' : 'status'} role="status" aria-live="polite">
      {message}
    </div>
  );
}
