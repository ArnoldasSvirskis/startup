interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex items-center justify-center py-8">
      <p className="text-muted-foreground font-inter">{message}</p>
    </div>
  );
}
