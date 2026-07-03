import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { Mail, Phone, Eye, EyeOff, Shield, ArrowLeft, ArrowRight, UserCheck, Star, Sparkles, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/lib/AuthContext";
import { localDb } from "@/lib/localDb";

export default function AuthPage() {
  const { user, signInAsGuest } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = (searchParams.get("mode") as "login" | "signup" | "phone" | "guest") || "login";
  const redirectUrl = searchParams.get("redirect") || "/";

  const [mode, setMode] = useState<"login" | "signup" | "phone" | "guest">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [verificationId, setVerificationId] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Guest details state
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCity, setGuestCity] = useState("");

  // Sync mode state with search parameters if they change
  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  // If user is already logged in, redirect them
  useEffect(() => {
    if (user && !loading) {
      navigate(redirectUrl);
    }
  }, [user, navigate, redirectUrl, loading]);

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      await localDb.signInWithGoogle();
      navigate(redirectUrl);
    } catch (err: any) {
      console.error("Google sign in failed:", err);
      setError(err.message || "An error occurred during Google sign-in.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await localDb.signInWithEmail(email);
      } else {
        await localDb.signUpWithEmail(email);
      }
      navigate(redirectUrl);
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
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
        navigate(redirectUrl);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!guestName.trim()) {
      setError("Please enter your Name.");
      return;
    }
    if (!guestEmail.trim()) {
      setError("Please enter your Email Address.");
      return;
    }
    if (!guestPhone.trim()) {
      setError("Please enter your Phone Number.");
      return;
    }
    if (!guestCity.trim()) {
      setError("Please enter your City-Location.");
      return;
    }

    setLoading(true);
    try {
      await signInAsGuest({
        name: guestName.trim(),
        email: guestEmail.trim(),
        phoneNumber: guestPhone.trim(),
        city: guestCity.trim()
      });
      navigate(redirectUrl);
    } catch (err: any) {
      setError("An error occurred during Guest sign-in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-natural-cream flex flex-col lg:flex-row antialiased font-sans">
      {/* Visual Left Sidebar */}
      <div className="hidden lg:flex lg:w-5/12 bg-natural-moss relative p-16 flex-col justify-between overflow-hidden">
        {/* Background Decorative patterns */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-natural-sand rounded-full mix-blend-multiply filter blur-3xl" />
        </div>

        <button 
          onClick={() => navigate("/")}
          className="relative z-10 self-start flex items-center gap-2 text-natural-cream/80 hover:text-white transition-colors text-sm font-semibold tracking-wider uppercase"
        >
          <ArrowLeft size={16} /> Back to home
        </button>

        <div className="relative z-10 space-y-8 my-auto">
          <span className="inline-block py-1.5 px-4 bg-white/10 text-natural-cream text-[10px] font-bold uppercase tracking-[0.25em] rounded-full border border-white/20">
            LocalLink Network
          </span>
          <h1 className="text-5xl font-serif text-white leading-tight">
            Connecting neighbors,<br />
            <span className="italic text-natural-sand">building trust.</span>
          </h1>
          <p className="text-lg text-natural-cream/80 leading-relaxed max-w-md italic">
            Join the circle of trusted local professionals and homeowners who value craftsmanship, accountability, and real human connection.
          </p>

          <div className="pt-8 space-y-4">
            <div className="flex items-start gap-4">
              <div className="h-8 w-8 bg-white/10 rounded-lg flex items-center justify-center text-natural-sand shrink-0">
                <Shield size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Safe & Verified</p>
                <p className="text-xs text-natural-cream/60">Community-vetted profiles and secure localized handshakes.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-8 w-8 bg-white/10 rounded-lg flex items-center justify-center text-natural-sand shrink-0">
                <UserCheck size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Zero Service Charge</p>
                <p className="text-xs text-natural-cream/60">Keep 100% of what you earn with our community model.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-natural-cream/40 text-xs">
          © 2026 LocalLink. Community Referral Network.
        </div>
      </div>

      {/* Forms Area */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-16 bg-natural-cream/50 relative">
        <div className="w-full max-w-lg mx-auto">
          {/* Back button for mobile */}
          <button 
            onClick={() => navigate("/")}
            className="lg:hidden mb-8 flex items-center gap-2 text-natural-clay hover:text-natural-moss transition-colors text-xs font-bold uppercase tracking-wider"
          >
            <ArrowLeft size={14} /> Back to home
          </button>

          {/* Tab Selector */}
          <div className="bg-natural-sand/30 p-1.5 rounded-2xl grid grid-cols-3 gap-1 mb-8">
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className={`py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                mode === "login" || mode === "phone"
                  ? "bg-white text-natural-moss shadow-sm"
                  : "text-natural-clay hover:text-natural-moss"
              }`}
            >
              🔑 Login
            </button>
            <button
              onClick={() => { setMode("signup"); setError(""); }}
              className={`py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                mode === "signup"
                  ? "bg-white text-natural-moss shadow-sm"
                  : "text-natural-clay hover:text-natural-moss"
              }`}
            >
              🌱 Join
            </button>
            <button
              onClick={() => { setMode("guest"); setError(""); }}
              className={`py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                mode === "guest"
                  ? "bg-white text-natural-moss shadow-sm"
                  : "text-natural-clay hover:text-natural-moss"
              }`}
            >
              👤 Guest User
            </button>
          </div>

          <Card className="border-natural-stone/50 bg-white shadow-xl rounded-[2rem] overflow-hidden">
            <CardHeader className="pt-8 pb-4 text-center">
              <CardTitle className="text-3xl font-serif text-natural-ink">
                {mode === "login" 
                  ? "Welcome Back" 
                  : mode === "signup" 
                    ? "Create Account" 
                    : mode === "phone" 
                      ? "Phone Login" 
                      : "Continue as Guest"}
              </CardTitle>
              <CardDescription className="text-natural-charcoal">
                {mode === "guest"
                  ? "Browse local services next door instantly. No registration required."
                  : mode === "phone"
                    ? "Enter your phone number to receive a secure code."
                    : "Connect with your local community today."}
              </CardDescription>
            </CardHeader>

            <CardContent className="px-8 pb-8 space-y-6">
              {/* Show Errors */}
              {error && (
                error === 'PROVIDER_DISABLED_EMAIL' || error === 'PROVIDER_DISABLED_PHONE' ? (
                  <div className="p-4 rounded-xl border border-natural-moss/20 bg-natural-sand/10 text-natural-ink space-y-3 text-left">
                    <p className="text-sm font-semibold flex items-center gap-2 text-natural-moss">
                      <span>⚠️</span> {error === 'PROVIDER_DISABLED_EMAIL' ? 'Email Sign-In Disabled' : 'Phone Sign-In Disabled'}
                    </p>
                    <div className="text-xs text-natural-charcoal space-y-1.5 leading-relaxed">
                      <p>Newly created Firebase projects do not have this auth provider enabled by default.</p>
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
                        className="w-full bg-natural-moss text-white hover:bg-natural-moss/90 text-xs font-bold rounded-xl flex items-center justify-center gap-2 h-10 shadow"
                        onClick={handleGoogleSignIn}
                      >
                        <img src="https://www.google.com/favicon.ico" alt="Google" className="h-4 w-4 bg-white rounded-full p-0.5" />
                        Use Google Sign-In (Ready)
                      </Button>
                    </div>
                  </div>
                ) : error === 'PROVIDER_DISABLED_GOOGLE' ? (
                  <div className="p-4 rounded-xl border border-natural-moss/20 bg-natural-sand/10 text-natural-ink space-y-3 text-left">
                    <p className="text-sm font-semibold flex items-center gap-2 text-natural-moss">
                      <span>⚠️</span> Google Sign-In Disabled
                    </p>
                    <div className="text-xs text-natural-charcoal space-y-1.5 leading-relaxed">
                      <p>Google Sign-In is not enabled on your brand-new Firebase project.</p>
                      <p className="font-semibold text-natural-ink mt-2">To enable Google Sign-In:</p>
                      <ol className="list-decimal list-inside space-y-1.5 font-mono text-[10px] pl-1 text-natural-clay">
                        <li>Go to your Firebase Console.</li>
                        <li>Open <strong>Authentication &gt; Sign-in method</strong>.</li>
                        <li>Click <strong>'Add new provider'</strong> and choose <strong>Google</strong>.</li>
                        <li>Enable it, enter a project support email, and click <strong>Save</strong>.</li>
                      </ol>
                    </div>
                  </div>
                ) : error === 'UNAUTHORIZED_DOMAIN' ? (
                  <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-natural-ink space-y-3 text-left">
                    <p className="text-sm font-semibold flex items-center gap-2 text-red-600">
                      <span>⚠️</span> Unauthorized Domain
                    </p>
                    <div className="text-xs text-natural-charcoal space-y-1.5 leading-relaxed">
                      <p>This domain is not authorized for sign-in in your Firebase project.</p>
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
                  <p className="text-xs text-red-500 bg-red-50 p-3 rounded-lg border border-red-100 leading-normal">{error}</p>
                )
              )}

              {/* MODE: GUEST */}
              {mode === "guest" && (
                <form onSubmit={handleGuestSignIn} className="space-y-4 text-left">
                  <div className="text-center pb-2">
                    <p className="text-xs text-natural-charcoal">
                      Enter your details below to browse and contact local experts as a verified guest.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="guestName" className="text-xs font-bold uppercase tracking-widest text-natural-clay">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                      <Input 
                        id="guestName" 
                        type="text" 
                        placeholder="e.g. Adarsha K" 
                        className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="guestEmail" className="text-xs font-bold uppercase tracking-widest text-natural-clay">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                      <Input 
                        id="guestEmail" 
                        type="email" 
                        placeholder="e.g. adarsha@gmail.com" 
                        className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="guestPhone" className="text-xs font-bold uppercase tracking-widest text-natural-clay">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                      <Input 
                        id="guestPhone" 
                        type="tel" 
                        placeholder="e.g. +91 98765 43210" 
                        className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="guestCity" className="text-xs font-bold uppercase tracking-widest text-natural-clay">City-Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                      <Input 
                        id="guestCity" 
                        type="text" 
                        placeholder="e.g. Jayanagar, Bangalore" 
                        className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                        value={guestCity}
                        onChange={(e) => setGuestCity(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl font-bold text-sm tracking-wider uppercase shadow-md shadow-natural-moss/10 flex items-center justify-center gap-2"
                    >
                      {loading ? "Connecting..." : "Continue as Guest User"}
                      <ArrowRight size={16} />
                    </Button>
                  </div>
                </form>
              )}

              {/* MODE: PHONE */}
              {mode === "phone" && (
                <form onSubmit={handlePhoneSignIn} className="space-y-4">
                  {!verificationId ? (
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-widest text-natural-clay">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                        <Input 
                          id="phone" 
                          type="tel" 
                          placeholder="+1 (555) 000-0000" 
                          className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="otp" className="text-xs font-bold uppercase tracking-widest text-natural-clay">One-Time Password (OTP)</Label>
                      <Input 
                        id="otp" 
                        type="text" 
                        placeholder="Enter 6-digit code" 
                        className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-center text-lg tracking-[0.3em] font-mono"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        maxLength={6}
                        required
                      />
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full h-12 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl font-bold text-sm tracking-wider uppercase mt-2 shadow-md shadow-natural-moss/10"
                  >
                    {loading ? 'Processing...' : !verificationId ? 'Send Code' : 'Verify & Sign In'}
                  </Button>

                  <button 
                    type="button" 
                    className="w-full text-center text-xs font-semibold text-natural-clay hover:text-natural-moss pt-2"
                    onClick={() => { setMode('login'); setVerificationId(null); }}
                  >
                    Back to Email Sign In
                  </button>
                </form>
              )}

              {/* MODE: LOGIN or SIGNUP (EMAIL) */}
              {(mode === "login" || mode === "signup") && (
                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-natural-clay">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                      <Input 
                        id="email" 
                        type="email" 
                        placeholder="you@example.com" 
                        className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="password" className="text-xs font-bold uppercase tracking-widest text-natural-clay">Password</Label>
                    </div>
                    <div className="relative">
                      <Input 
                        id="password" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        className="pr-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-3.5 text-natural-clay hover:text-natural-moss"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full h-12 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl font-bold text-sm tracking-wider uppercase mt-2 shadow-md shadow-natural-moss/10"
                  >
                    {loading ? 'Authentication...' : mode === 'login' ? '🔑 Sign In' : '🌱 Sign Up'}
                  </Button>

                  {mode === 'login' && (
                    <div className="flex items-center justify-center pt-2">
                      <button 
                        type="button" 
                        className="text-xs font-bold text-natural-clay hover:text-natural-moss flex items-center gap-1.5"
                        onClick={() => { setMode('phone'); setError(''); }}
                      >
                        <Phone size={14} /> Log in using Phone Number
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* Social login line separator */}
              {mode !== "guest" && (
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-natural-stone" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-3 text-natural-clay font-bold tracking-widest text-[9px]">Or continue with</span>
                  </div>
                </div>
              )}

              {/* Social authentication buttons */}
              {mode !== "guest" && (
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full border-natural-stone hover:bg-natural-sand/50 h-12 rounded-xl text-natural-charcoal font-bold text-xs uppercase tracking-wider flex gap-3 items-center justify-center shadow-sm"
                  onClick={handleGoogleSignIn}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Google Account
                </Button>
              )}

              {/* Back to Home action */}
              <div className="pt-2 text-center">
                <button 
                  onClick={() => navigate("/")}
                  className="text-xs font-bold text-natural-clay hover:text-natural-moss underline underline-offset-4"
                >
                  🏠 Return to Marketplace Home
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
