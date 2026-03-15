import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogout, getGetCurrentUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Hammer,
  LogOut,
  Menu,
  X,
  ChevronRight,
  LayoutDashboard,
  Info,
  Phone,
  Home,
} from "lucide-react";
import { Chatbot } from "./Chatbot";

export function Layout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    queryClient.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
    setLocation("/");
    setMobileOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    return `/dashboard/${user.role}`;
  };

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/about", label: "About", icon: Info },
    { href: "/contact", label: "Contact", icon: Phone },
  ];

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group" onClick={() => setMobileOpen(false)}>
              <div className="bg-primary/10 text-primary p-2 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Hammer className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                ServiceMarket
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-lg transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop Auth */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-lg transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <div className="h-6 w-px bg-border" />
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col items-end">
                      <span className="text-sm font-semibold leading-none">{user?.name}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">{user?.role}</span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-colors"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-lg transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background shadow-lg">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/60 rounded-xl transition-colors"
                >
                  <link.icon className="w-4 h-4 text-muted-foreground" />
                  {link.label}
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </Link>
              ))}

              {isAuthenticated ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/60 rounded-xl transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-muted-foreground" />
                    Dashboard
                    <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                  </Link>
                  <div className="pt-2 mt-2 border-t border-border">
                    <div className="px-4 py-2 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">{user?.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm text-destructive hover:bg-destructive/10 px-3 py-2 rounded-lg transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="pt-2 mt-2 border-t border-border grid grid-cols-2 gap-3 px-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 text-sm font-semibold text-center border border-border rounded-xl hover:bg-muted/60 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 text-sm font-semibold text-center bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer className="bg-foreground text-background mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-primary/20 text-primary p-2 rounded-xl">
                  <Hammer className="w-4 h-4" />
                </div>
                <span className="font-display font-bold text-lg">ServiceMarket</span>
              </div>
              <p className="text-background/60 text-sm leading-relaxed">
                Connecting homes with trusted local professionals. Fast, reliable, guaranteed.
              </p>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-sm mb-4 text-background/80 uppercase tracking-wider">Company</h4>
              <ul className="space-y-2.5">
                {[
                  { href: "/about", label: "About Us" },
                  { href: "/contact", label: "Contact" },
                  { href: "/register", label: "Join as Pro" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-background/60 hover:text-background transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h4 className="font-semibold text-sm mb-4 text-background/80 uppercase tracking-wider">Services</h4>
              <ul className="space-y-2.5">
                {["Plumbing", "Electrical", "Cleaning", "Carpentry", "Painting"].map((s) => (
                  <li key={s}>
                    <Link href="/register" className="text-sm text-background/60 hover:text-background transition-colors">
                      {s}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-sm mb-4 text-background/80 uppercase tracking-wider">Legal</h4>
              <ul className="space-y-2.5">
                {[
                  { href: "/terms", label: "Terms of Service" },
                  { href: "/privacy", label: "Privacy Policy" },
                  { href: "/contact", label: "Support" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-background/60 hover:text-background transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-background/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-background/40 text-sm">
              © {new Date().getFullYear()} Local Service Market. All rights reserved.
            </p>
            <p className="text-background/30 text-xs">
              support@localservicemarket.com · +1 (800) 555-0199
            </p>
          </div>
        </div>
      </footer>

      <Chatbot />
    </div>
  );
}
