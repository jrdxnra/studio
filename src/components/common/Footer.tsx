export function Footer() {
  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-muted-foreground">
        <p className="text-sm">&copy; {new Date().getFullYear()} DeVibes. All rights reserved.</p>
      </div>
    </footer>
  );
}
