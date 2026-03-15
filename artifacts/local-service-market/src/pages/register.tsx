import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { useRegister, useGetCategories, type RegisterBodyRole } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Lock, Phone, Briefcase, Loader2, ArrowRight } from "lucide-react";

export function RegisterPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const registerMutation = useRegister();
  const { data: categories, isLoading: catsLoading } = useGetCategories();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "customer" as RegisterBodyRole,
    categoryId: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMutation.mutateAsync({
        data: {
          ...formData,
          categoryId: formData.role === 'professional' ? parseInt(formData.categoryId) : null,
          phone: formData.phone || null
        }
      });
      
      toast({
        title: "Registration successful!",
        description: "Please check your email for the verification code.",
      });
      
      setLocation(`/verify-otp?email=${encodeURIComponent(formData.email)}`);
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.error || "An error occurred",
        variant: "destructive"
      });
    }
  };

  return (
    <Layout>
      <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <h2 className="mt-6 text-3xl font-display font-bold text-foreground">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
          <div className="bg-white py-8 px-4 shadow-xl shadow-black/5 sm:rounded-2xl sm:px-10 border border-border/50">
            <form className="space-y-5" onSubmit={handleSubmit}>
              
              {/* Role Selection Tabs */}
              <div className="flex p-1 bg-muted rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'customer' })}
                  className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${formData.role === 'customer' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  I'm a Customer
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'professional' })}
                  className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${formData.role === 'professional' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  I'm a Professional
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-foreground">Full Name</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground"><User className="h-5 w-5" /></div>
                    <input
                      type="text" required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm bg-background"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-foreground">Email address</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground"><Mail className="h-5 w-5" /></div>
                    <input
                      type="email" required
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm bg-background"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground">Password</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground"><Lock className="h-5 w-5" /></div>
                    <input
                      type="password" required minLength={6}
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm bg-background"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground">Phone (optional)</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground"><Phone className="h-5 w-5" /></div>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm bg-background"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>
              </div>

              {formData.role === 'professional' && (
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-foreground">Service Category</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground"><Briefcase className="h-5 w-5" /></div>
                    <select
                      required
                      disabled={catsLoading}
                      value={formData.categoryId}
                      onChange={e => setFormData({...formData, categoryId: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors sm:text-sm bg-background appearance-none"
                    >
                      <option value="" disabled>Select your expertise</option>
                      {categories?.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={registerMutation.isPending || (formData.role === 'professional' && !formData.categoryId)}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"
                >
                  {registerMutation.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>Create Account <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
