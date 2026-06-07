import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-primary">
          AI UI Generator
        </Link>
        <div className="flex gap-6">
          <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">Dashboard</Link>
          <Link to="/generate" className="text-muted-foreground hover:text-primary transition-colors">Generate</Link>
          <Link to="/library" className="text-muted-foreground hover:text-primary transition-colors">Library</Link>
        </div>
      </div>
    </nav>
  );
}
