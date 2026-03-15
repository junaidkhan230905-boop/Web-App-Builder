import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { useVerifyOtp, useResendOtp, getGetCurrentUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Shield } from "lucide-react";

export function VerifyOtpPage() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const email = searchParams.get('email') || '';
  
  const [otp, setOtp] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const verifyMutation = useVerifyOtp();
  const resendMutation = useResendOtp();

  useEffect(() => {
    if (!email) {
      setLocation("/login");
    }
  }, [email, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    try {
      const response = await verifyMutation.mutateAsync({
        data: { email, otp }
      });
      
      toast({ title: "Account verified!" });
      await queryClient.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
      setLocation(`/dashboard/${response.user.role}`);
    } catch (error: any) {
      toast({
        title: "Verification failed",
        description: error.error || "Invalid code",
        variant: "destructive"
      });
    }
  };

  const handleResend = async () => {
    try {
      await resendMutation.mutateAsync({ data: { email } });
      toast({ title: "Code resent to your email" });
    } catch (error: any) {
      toast({ title: "Failed to resend", description: error.error, variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="w-16 h-16 bg-primary/10 text-primary mx-auto rounded-full flex items-center justify-center mb-6">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-display font-bold text-foreground">
            Verify your email
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow-xl shadow-black/5 sm:rounded-2xl sm:px-10 border border-border/50">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-foreground text-center mb-2">Enter code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="block w-full text-center text-3xl tracking-[0.5em] font-mono py-4 border border-border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-background"
                  placeholder="------"
                />
              </div>

              <button
                type="submit"
                disabled={verifyMutation.isPending || otp.length !== 6}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"
              >
                {verifyMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify Account"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button 
                onClick={handleResend}
                disabled={resendMutation.isPending}
                className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
              >
                {resendMutation.isPending ? "Sending..." : "Didn't receive a code? Resend"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
