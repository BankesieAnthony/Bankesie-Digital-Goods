import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  User, 
  Menu, 
  X, 
  LayoutDashboard, 
  Library, 
  Heart,
  Sparkles,
  LogOut,
  LogIn
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { auth } from '@/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { toast } from 'sonner';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success("Signed in successfully!");
    } catch (error) {
      console.error("Sign in error:", error);
      toast.error("Failed to sign in");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out successfully!");
    } catch (error) {
      console.error("Sign out error:", error);
      toast.error("Failed to sign out");
    }
  };

  const navItems = [
    { name: 'Marketplace', path: '/', icon: ShoppingBag },
    { name: 'Library', path: '/library', icon: Library },
    { name: 'Wishlist', path: '/wishlist', icon: Heart },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-pi-purple rounded-lg flex items-center justify-center text-pi-gold font-bold text-xl">
                π
              </div>
              <span className="font-bold text-xl tracking-tight text-pi-dark hidden sm:block">
                Bankesie
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-pi-purple",
                  location.pathname === item.path ? "text-pi-purple" : "text-gray-500"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-500 hover:text-pi-purple transition-colors">
              <Search className="w-5 h-5" />
            </button>
            
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="p-2 text-gray-500 hover:text-pi-purple transition-colors">
                  <User className="w-5 h-5" />
                </Link>
                <button 
                  onClick={handleSignOut}
                  className="p-2 text-gray-500 hover:text-destructive transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleSignIn}
                className="flex items-center gap-2 px-4 py-2 bg-pi-purple text-white text-sm font-bold rounded-xl hover:bg-pi-purple/90 transition-all shadow-lg shadow-pi-purple/20"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </button>
            )}

            <button 
              className="md:hidden p-2 text-gray-500"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 py-4 px-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors",
                location.pathname === item.path 
                  ? "bg-pi-purple/10 text-pi-purple" 
                  : "text-gray-600 hover:bg-gray-50"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          ))}
          {!user && (
            <button 
              onClick={handleSignIn}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium bg-pi-purple text-white"
            >
              <LogIn className="w-5 h-5" />
              Sign In
            </button>
          )}
        </div>
      )}
    </nav>
  );
}

