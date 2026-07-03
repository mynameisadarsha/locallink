import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, User as UserIcon, Menu, X, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/AuthContext";
import { AuthModal } from "./AuthModal";

export const INDIAN_CITIES = [
  "All Cities",
  "Bangalore",
  "Mumbai",
  "Delhi",
  "Chennai",
  "Kolkata",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Gurgaon",
  "Noida",
  "Jaipur"
];

export function Navbar() {
  const { user, profile, signInAsGuest, logOut, selectedCity, setSelectedCity } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const navigate = useNavigate();

  return (
    <nav id="top-nav" className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-natural-moss text-white shadow-lg shadow-natural-stone">
              <Briefcase className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-natural-ink font-serif italic hidden sm:inline-block">LocalLink</span>
          </Link>

          {/* City Selection Dropdown */}
          <div className="flex items-center bg-natural-sand/50 hover:bg-natural-sand/80 border border-natural-stone/60 rounded-full px-3 py-1.5 gap-1.5 transition-all">
            <MapPin className="h-4 w-4 text-natural-moss shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => {
                setSelectedCity(e.target.value);
                // Redirect/Navigate to services page with city parameter if they switch cities, or simply update state
              }}
              className="bg-transparent text-xs font-bold text-natural-ink focus:outline-none cursor-pointer pr-1 py-0 border-none font-sans"
              title="Select City"
            >
              {INDIAN_CITIES.map((city) => (
                <option key={city} value={city} className="bg-white text-natural-ink font-sans font-medium text-sm">
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-natural-charcoal">
          <Link to="/services" className="hover:text-natural-moss transition-colors">Find Services</Link>
          {profile?.role === 'PROVIDER' && (
            <Link to="/dashboard" className="text-natural-moss font-semibold hover:opacity-80 transition-colors flex items-center gap-1">
              <span>Provider Dashboard</span>
              <Badge className="bg-natural-moss/20 text-natural-moss hover:bg-natural-moss/25 hover:text-natural-moss font-bold px-2 py-0 text-[9px] uppercase border border-natural-moss/10">Active</Badge>
            </Link>
          )}
        </div>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-sm font-semibold text-natural-ink">{user.displayName || user.email || user.phoneNumber}</span>
                <Badge variant="outline" className="text-[10px] uppercase border-natural-stone text-natural-clay font-bold tracking-widest">{profile?.role || "Pending"}</Badge>
              </div>
              <Avatar className="h-9 w-9 border border-natural-stone shadow-sm">
                <AvatarImage src={user.photoURL || ""} />
                <AvatarFallback className="bg-natural-sand text-natural-moss font-bold">{user.displayName?.[0] || user.email?.[0] || <UserIcon size={16}/>}</AvatarFallback>
              </Avatar>
              {user && !profile && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-natural-moss text-natural-moss hover:bg-natural-moss hover:text-white rounded-full font-bold text-xs uppercase tracking-wider px-4" 
                  onClick={() => navigate("/join")}
                >
                  Complete Profile
                </Button>
              )}
              <Button variant="ghost" size="sm" className="text-natural-charcoal hover:text-natural-moss font-bold text-xs uppercase tracking-widest" onClick={() => logOut()}>Sign Out</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost"
                className="text-natural-charcoal hover:text-natural-moss hover:bg-natural-sand/50 rounded-full px-4 font-bold tracking-wide text-xs uppercase"
                onClick={() => navigate("/auth?mode=login")}
              >
                Login
              </Button>
              <Button 
                className="bg-natural-moss hover:bg-natural-moss/90 text-white rounded-full px-5 font-bold tracking-wide shadow-lg shadow-natural-moss/20 text-xs uppercase"
                onClick={() => navigate("/auth?mode=signup")}
              >
                Join
              </Button>
              <Button 
                variant="outline"
                className="border-natural-stone text-natural-charcoal hover:bg-natural-sand rounded-full px-4 font-bold tracking-wide text-xs uppercase"
                onClick={() => navigate("/auth?mode=guest")}
              >
                Guest User
              </Button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2 text-natural-moss" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-white px-6 py-8"
          >
            <div className="flex flex-col gap-6">
              <Link to="/services" className="text-xl font-serif italic text-natural-ink" onClick={() => setIsMobileMenuOpen(false)}>Find Services</Link>
              {profile?.role === 'PROVIDER' && (
                <Link to="/dashboard" className="text-xl font-serif italic text-natural-moss font-bold" onClick={() => setIsMobileMenuOpen(false)}>Provider Dashboard</Link>
              )}
              {user && !profile && (
                <Link to="/join" className="text-xl font-serif italic text-natural-moss font-bold" onClick={() => setIsMobileMenuOpen(false)}>Complete Profile</Link>
              )}
              <hr className="border-natural-stone" />
              {!user && (
                <div className="flex flex-col gap-3">
                  <Button 
                    variant="outline"
                    className="w-full border-natural-stone h-12 rounded-xl text-md font-bold text-natural-charcoal" 
                    onClick={() => { 
                      navigate("/auth?mode=login");
                      setIsMobileMenuOpen(false); 
                    }}
                  >
                    Login
                  </Button>
                  <Button 
                    className="w-full bg-natural-moss h-12 rounded-xl text-md font-bold text-white shadow-lg shadow-natural-moss/20" 
                    onClick={() => { 
                      navigate("/auth?mode=signup");
                      setIsMobileMenuOpen(false); 
                    }}
                  >
                    Join
                  </Button>
                  <Button 
                    variant="secondary"
                    className="w-full bg-natural-sand h-12 rounded-xl text-md font-bold text-natural-moss" 
                    onClick={() => { 
                      navigate("/auth?mode=guest");
                      setIsMobileMenuOpen(false); 
                    }}
                  >
                    Guest User
                  </Button>
                </div>
              )}
              {user && (
                <Button variant="outline" className="w-full h-12 border-natural-stone rounded-xl" onClick={() => { logOut(); setIsMobileMenuOpen(false); }}>Sign Out</Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
