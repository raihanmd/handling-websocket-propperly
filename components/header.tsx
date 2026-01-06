export default function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 max-w-5xl">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground">Activity Feed</h1>
        </div>
      </div>
    </header>
  );
}
