export default function DashboardLoading() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="w-12 h-12 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" aria-hidden />
      <p className="text-sm text-foreground/70">Loading...</p>
    </div>
  );
}
