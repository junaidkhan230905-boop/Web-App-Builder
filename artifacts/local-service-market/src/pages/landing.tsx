import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useGetCategories } from "@workspace/api-client-react";
import { Wrench, Zap, Sparkles, Paintbrush, ArrowRight, ShieldCheck, Clock, Star } from "lucide-react";
import { motion } from "framer-motion";

export function LandingPage() {
  const { data: categories, isLoading } = useGetCategories();

  // Mapping icons dynamically or using fallbacks
  const getIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('plumb')) return <Zap className="w-6 h-6" />;
    if (n.includes('clean')) return <Sparkles className="w-6 h-6" />;
    if (n.includes('paint')) return <Paintbrush className="w-6 h-6" />;
    return <Wrench className="w-6 h-6" />;
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background Image / Pattern */}
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/pattern-bg.png`} 
            alt="Background pattern" 
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background to-background"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wider mb-6 border border-primary/20">
                TRUSTED LOCAL PROFESSIONALS
              </span>
              <h1 className="text-5xl lg:text-7xl font-display font-extrabold text-foreground leading-tight mb-6">
                Home services, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">done right.</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
                Book top-rated plumbers, electricians, cleaners, and more. 
                Instant booking, secure payments, and satisfaction guaranteed.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <Link href="/register" className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2">
                  Book a Service <ArrowRight className="w-5 h-5" />
                </Link>
                <Link href="/register" className="w-full sm:w-auto px-8 py-4 bg-white text-foreground border border-border font-semibold rounded-xl shadow-sm hover:shadow-md hover:border-border/80 transition-all duration-300 text-center">
                  Join as a Pro
                </Link>
              </div>
            </motion.div>
          </div>
          
          <motion.div 
            className="flex-1 w-full max-w-lg lg:max-w-none"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/10 border-8 border-white">
              <img 
                src={`${import.meta.env.BASE_URL}images/hero.png`} 
                alt="Professional tradesperson" 
                className="w-full h-auto object-cover aspect-[4/3] sm:aspect-[16/9] lg:aspect-[4/3]"
              />
              <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white shrink-0 shadow-lg">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">Verified Professionals</p>
                  <p className="text-xs text-muted-foreground">Background checked & highly rated</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">Popular Services</h2>
            <p className="text-muted-foreground">Find exactly what you need from our curated list of professional categories.</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {categories?.map((cat) => (
                <Link key={cat.id} href="/register" className="group p-6 rounded-2xl border border-border/50 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 bg-background transition-all duration-300 flex flex-col items-center text-center gap-4 hover:-translate-y-1">
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    {getIcon(cat.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{cat.description || "Expert service providers ready to help."}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Value Props */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Book Instantly</h3>
              <p className="text-muted-foreground">Pick a time that works for you and get confirmed immediately. No waiting around.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Guaranteed Quality</h3>
              <p className="text-muted-foreground">If you're not satisfied with the work, we'll make it right. Your peace of mind is our priority.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <Star className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Top Professionals</h3>
              <p className="text-muted-foreground">Every pro is vetted, reviewed by customers, and held to the highest standards.</p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
