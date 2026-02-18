export default function Loading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-6 px-4 bg-background">
      <div className="w-14 h-14 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" aria-hidden />
      <p className="text-sm text-foreground/70">Loading...</p>
    </div>
  );
}
