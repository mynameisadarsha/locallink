import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Smartphone, Eye, EyeOff } from 'lucide-react';
import { localDb } from "@/lib/localDb";

export function AuthModal({ open, onOpenChange, initialMode = 'login' }: { open: boolean, onOpenChange: (open: boolean) => void, initialMode?: 'login' | 'signup' | 'phone' }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'phone'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [verificationId, setVerificationId] = useState<any>(null);

  React.useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
    }
  }, [open, initialMode]);

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      await localDb.signInWithGoogle();
      onOpenChange(false);
    } catch (err: any) {
      console.error("Google sign in failed:", err);
      setError(err.message || 'An error occurred during Google sign-in.');
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await localDb.signInWithEmail(email);
      } else {
        await localDb.signUpWithEmail(email);
      }
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    }
  };

  const handlePhoneSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (!verificationId) {
        setVerificationId({
          confirm: async (code: string) => {
            if (code && code.trim().length > 0) {
              await localDb.signInWithPhone(phone);
            } else {
              throw new Error("Invalid verification code. Please try again.");
            }
          }
        });
      } else {
        await verificationId.confirm(otp);
        onOpenChange(false);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-natural-cream border-natural-stone overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-3xl font-serif text-center text-natural-ink">
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Phone Sign In'}
          </DialogTitle>
          <DialogDescription className="text-center text-natural-charcoal">
            {mode === 'phone' ? 'Enter your phone number to receive a secure code.' : 'Connect with your local community today.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          {error && (
            error === 'PROVIDER_DISABLED_EMAIL' || error === 'PROVIDER_DISABLED_PHONE' ? (
              <div id="auth-provider-disabled-warning" className="p-4 rounded-xl border border-natural-moss/20 bg-natural-sand/10 text-natural-ink space-y-3">
                <p className="text-sm font-semibold flex items-center gap-2 text-natural-moss">
                  <span>⚠️</span> {error === 'PROVIDER_DISABLED_EMAIL' ? 'Email Sign-In Disabled' : 'Phone Sign-In Disabled'}
                </p>
                <div className="text-xs text-natural-charcoal space-y-1.5 leading-relaxed">
                  <p>
                    Newly created Firebase projects do not have this auth provider enabled by default.
                  </p>
                  <p className="font-semibold text-natural-ink mt-2">To make Email or Phone authentication work:</p>
                  <ol className="list-decimal list-inside space-y-1 font-mono text-[10px] pl-1 text-natural-clay">
                    <li>Go to your Firebase Console.</li>
                    <li>Open <strong>Authentication &gt; Sign-in method</strong>.</li>
                    <li>Click 'Add new provider' and enable <strong>{error === 'PROVIDER_DISABLED_EMAIL' ? 'Email/Password' : 'Phone'}</strong>.</li>
                  </ol>
                </div>
                <div className="pt-1.5">
                  <Button 
                    type="button" 
                    className="w-full bg-natural-moss text-white hover:bg-natural-moss/90 text-xs font-bold rounded-xl flex items-center justify-center gap-2 h-10 shadow shadow-natural-moss/20"
                    onClick={() => {
                      handleGoogleSignIn();
                    }}
                  >
                    <img src="https://www.google.com/favicon.ico" alt="Google" className="h-4 w-4 bg-white rounded-full p-0.5" />
                    Use Google Sign-In (Ready & Recommended)
                  </Button>
                </div>
              </div>
            ) : error === 'PROVIDER_DISABLED_GOOGLE' ? (
              <div id="auth-provider-disabled-google-warning" className="p-4 rounded-xl border border-natural-moss/20 bg-natural-sand/10 text-natural-ink space-y-3">
                <p className="text-sm font-semibold flex items-center gap-2 text-natural-moss">
                  <span>⚠️</span> Google Sign-In Disabled
                </p>
                <div className="text-xs text-natural-charcoal space-y-1.5 leading-relaxed">
                  <p>
                    Google Sign-In is not enabled on your brand-new Firebase project.
                  </p>
                  <p className="font-semibold text-natural-ink mt-2 font-serif">To enable Google Sign-In:</p>
                  <ol className="list-decimal list-inside space-y-1.5 font-mono text-[10px] pl-1 text-natural-clay">
                    <li>Go to your Firebase Console.</li>
                    <li>Open <strong>Authentication &gt; Sign-in method</strong>.</li>
                    <li>Click <strong>'Add new provider'</strong> and choose <strong>Google</strong>.</li>
                    <li>Enable it, enter a project support email, and click <strong>Save</strong>.</li>
                  </ol>
                </div>
              </div>
            ) : error === 'UNAUTHORIZED_DOMAIN' ? (
              <div id="auth-unauthorized-domain-warning" className="p-4 rounded-xl border border-red-200 bg-red-50 text-natural-ink space-y-3">
                <p className="text-sm font-semibold flex items-center gap-2 text-red-600">
                  <span>⚠️</span> Unauthorized Domain
                </p>
                <div className="text-xs text-natural-charcoal space-y-1.5 leading-relaxed">
                  <p>
                    This domain (<code className="bg-white px-1.5 py-0.5 rounded border border-natural-stone font-mono text-black">{window.location.hostname}</code>) is not authorized for sign-in in your Firebase project.
                  </p>
                  <p className="font-semibold text-natural-ink mt-2">To fix this issue instantly:</p>
                  <ol className="list-decimal list-inside space-y-1.5 font-mono text-[10px] pl-1 text-natural-clay">
                    <li>Go to your Firebase Console.</li>
                    <li>Open <strong>Authentication &gt; Settings &gt; Authorized domains</strong>.</li>
                    <li>Click <strong>'Add domain'</strong> and enter:</li>
                    <li className="list-none pl-4 mt-1"><code className="bg-white px-1.5 py-1 rounded border border-natural-stone font-mono text-natural-ink select-all">{window.location.hostname}</code></li>
                  </ol>
                </div>
              </div>
            ) : (
              <p id="auth-error-message" className="text-xs text-red-500 bg-red-50 p-3 rounded-lg border border-red-100 leading-normal">{error}</p>
            )
          )}
          
          {mode === 'phone' ? (
            <form onSubmit={handlePhoneSignIn} className="space-y-4">
              {!verificationId ? (
                <div className="space-y-2">
                  <Input 
                    type="tel" 
                    placeholder="+91 00000 00000" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)}
                    className="bg-white border-natural-stone rounded-xl"
                  />
                  <div id="recaptcha-container" />
                  <Button type="submit" className="w-full bg-natural-moss text-white">Send OTP</Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Input 
                    type="text" 
                    placeholder="6-digit OTP" 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)}
                    className="bg-white border-natural-stone rounded-xl"
                  />
                  <Button type="submit" className="w-full bg-natural-moss text-white">Verify & Sign In</Button>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-2">
                <Input 
                  type="email" 
                  placeholder="Email address" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  className="bg-white border-natural-stone rounded-xl"
                  required
                />
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)}
                    className="bg-white border-natural-stone rounded-xl pr-10"
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-natural-clay"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-natural-moss text-white">
                {mode === 'login' ? 'Sign In' : 'Sign Up'}
              </Button>
            </form>
          )}

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-natural-stone" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-natural-cream px-2 text-natural-clay">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="border-natural-stone bg-white hover:bg-natural-sand flex gap-2"
              onClick={() => handleGoogleSignIn()}
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="h-4 w-4" />
              Google
            </Button>
            <Button 
              variant="outline" 
              className="border-natural-stone bg-white hover:bg-natural-sand flex gap-2"
              onClick={() => setMode(mode === 'phone' ? 'login' : 'phone')}
            >
              <Smartphone size={16} />
              {mode === 'phone' ? 'Email' : 'Phone'}
            </Button>
          </div>

          <Button 
            variant="outline" 
            className="w-full border-dashed border-natural-moss/50 text-natural-moss bg-natural-moss/5 hover:bg-natural-moss/10 rounded-xl font-bold flex gap-2"
            onClick={() => {
              onOpenChange(false);
              navigate('/auth?mode=guest');
            }}
          >
            👤 Continue as Guest User
          </Button>

          <p className="text-center text-xs text-natural-charcoal mt-2">
            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <button 
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-natural-moss font-bold underline underline-offset-4"
            >
              {mode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
