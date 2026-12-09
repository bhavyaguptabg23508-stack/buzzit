'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Smartphone,
  Lock,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useBuzzit } from '@/lib/store';

export default function LoginPage() {
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { toast } = useToast();
  const { loginWithEmail } = useBuzzit();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    loginWithEmail(email.trim(), isRegistering);
    toast({
      title: isRegistering ? "Account Created" : "Welcome back!",
      description: isRegistering ? "Welcome to Buzzit!" : "Successfully signed in.",
    });
    router.push('/');
  };

  return (
    <div className="min-h-svh bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[390px] space-y-6">
        <div className="text-center space-y-1">
          <div className="w-14 h-14 grey-gradient-bg rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl mx-auto mb-2 animate-bounce">
            BZ
          </div>
          <h1 className="text-3xl font-black grey-gradient-text tracking-tight uppercase">Buzzit</h1>
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest">Wealth Building Simplified</p>
        </div>

        <Card className="glass-card border-none rounded-[2.5rem] shadow-2xl overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-black flex items-center gap-2 uppercase tracking-tighter">
              <LogIn className="w-5 h-5 text-primary" /> {isRegistering ? 'Join Us' : 'Sign In'}
            </CardTitle>
            <CardDescription className="text-xs font-medium uppercase tracking-widest text-muted-foreground/60">
              {isRegistering ? 'Create your investment account' : 'Access your wealth dashboard'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email Address</Label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="investor@buzzit.ai"
                      className="pl-10 h-12 rounded-xl bg-white/5 border-white/10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Security Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      className="pl-10 h-12 rounded-xl bg-white/5 border-white/10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <Button type="submit" className="w-full h-12 rounded-xl grey-gradient-bg text-black font-black uppercase tracking-widest shadow-xl" disabled={loading}>
                  {loading ? 'Processing...' : (
                    <>
                      {isRegistering ? 'Register Now' : 'Continue'} <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
                <button
                  type="button"
                  onClick={() => setIsRegistering(!isRegistering)}
                  className="w-full text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-white transition-colors"
                >
                  {isRegistering ? 'Already have an account? Sign In' : 'New to Buzzit? Create Account'}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
