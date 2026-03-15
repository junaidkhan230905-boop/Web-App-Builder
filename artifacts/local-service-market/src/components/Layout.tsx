import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogout, getGetCurrentUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Hammer, LogOut, Menu, UserCircle } from "lucide-react";
import { Chatbot } from "./Chatbot";

export function Layout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    queryClient.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
    setLocation("/");
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    return `/dashboard/${user.role}`;
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="sticky top-0 z-40 w-full glass border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-primary/10 text-primary p-2 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Hammer className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                ServiceMarket
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              {isAuthenticated ? (
                <>
                  <Link href={getDashboardLink()} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Dashboard
                  </Link>
                  <div className="h-6 w-px bg-border"></div>
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                      <span className="text-sm font-semibold leading-none">{user?.name}</span>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">{user?.role}</span>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-colors"
                      title="Logout"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                    Log in
                  </Link>
                  <Link href="/register" className="px-4 py-2 text-sm font-semibold bg-foreground text-background rounded-full hover:bg-primary hover:text-primary-foreground shadow-lg shadow-black/5 transition-all duration-300 hover:-translate-y-0.5">
                    Join as Pro / Customer
                  </Link>
                </>
              )}
            </nav>

            {/* Mobile menu button */}
            <button className="md:hidden p-2 text-muted-foreground">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="bg-white border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Hammer className="w-4 h-4" />
            <span className="text-sm font-medium">© {new Date().getFullYear()} Local Service Market</span>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Contact</a>
          </div>
        </div>
      </footer>

      <Chatbot />
    </div>
  );
}
