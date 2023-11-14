interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Loading..." }: LoadingStateProps) {
  return (
    <div className="flex items-center justify-center py-8">
      <p className="text-muted-foreground font-inter">{message}</p>
    </div>
  );
}
