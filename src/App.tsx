import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, Link } from "react-router-dom";
import { Search, MapPin, Briefcase, User as UserIcon, Star, ArrowRight, Shield, CheckCircle2, Menu, X, Mail, Phone } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import Services from "./pages/Services";
import JoinLocalLink from "./pages/JoinLocalLink";
import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderProfile from "./pages/ProviderProfile";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import { CATEGORIES } from "./types";
import { AuthModal } from "./components/AuthModal";
import AuthPage from "./pages/AuthPage";
import { localDb } from "./lib/localDb";

function Hero() {
  const navigate = useNavigate();
  const { selectedCity } = useAuth();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = [];
    if (query.trim()) {
      params.push(`q=${encodeURIComponent(query.trim())}`);
    }
    if (area.trim()) {
      params.push(`area=${encodeURIComponent(area.trim())}`);
    }
    
    if (params.length > 0) {
      navigate(`/services?${params.join("&")}`);
    } else {
      navigate("/services");
    }
  };

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-natural-cream py-12">
      {/* Background Images Layer */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=2000')] bg-cover bg-center grayscale opacity-10" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-natural-cream via-natural-cream/80 to-natural-cream" />
      </div>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="mb-8 inline-block py-2 px-6 bg-natural-sand text-natural-moss text-[10px] font-bold uppercase tracking-[0.3em] rounded-full border border-natural-stone/50">Community Verified Expertise</span>
            <h1 className="max-w-5xl text-6xl font-serif leading-[1.05] text-natural-ink sm:text-8xl">
              Elevate your home,<br />
              <span className="text-natural-clay italic">with local heart.</span>
            </h1>
            <p className="mx-auto mt-10 max-w-2xl text-xl text-natural-charcoal sm:text-2xl leading-relaxed italic opacity-80">
              Personalized service from your own neighbors. Transparent, secure, and community-first.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 w-full max-w-4xl"
          >
            <form onSubmit={handleSearch} className="flex flex-col gap-0 rounded-[2.5rem] border border-natural-stone/50 bg-white shadow-2xl sm:flex-row shadow-natural-clay/20 overflow-hidden">
              <div className="flex flex-[1.5] items-center gap-4 px-8 py-6">
                <Search className="h-6 w-6 text-natural-clay" />
                <Input
                  className="border-none bg-transparent p-0 text-xl focus-visible:ring-0 placeholder:text-natural-clay/30 font-serif italic"
                  placeholder="What service do you need?"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="hidden h-10 w-px bg-natural-stone self-center sm:block" />
              <div className="flex flex-[1.2] items-center gap-4 px-8 py-4">
                <MapPin className="h-6 w-6 text-natural-moss shrink-0" />
                <div className="text-left flex flex-col justify-center flex-grow min-w-0">
                  <span className="text-[9px] uppercase tracking-widest font-bold text-natural-clay leading-none">City: {selectedCity}</span>
                  <Input
                    className="border-none bg-transparent p-0 text-lg focus-visible:ring-0 placeholder:text-natural-clay/30 font-serif italic text-natural-ink h-auto mt-1"
                    placeholder="Enter area / locality"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="m-2 rounded-[1.8rem] px-10 bg-natural-moss hover:bg-natural-moss/90 text-lg h-auto py-5 shadow-inner shrink-0">
                Find Expert
              </Button>
            </form>
            
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-[11px] font-bold uppercase tracking-widest text-natural-clay items-center">
              <span className="opacity-40">Trusted Pros for:</span>
              <button 
                onClick={() => navigate("/services?category=Electrician")}
                className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss"
              >
                Electricians
              </button>
              <button 
                onClick={() => navigate("/services?category=Landscaper")}
                className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss"
              >
                Landscapers
              </button>
              <button 
                onClick={() => navigate("/services?category=Beautician")}
                className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss"
              >
                Beauticians
              </button>
              <button 
                onClick={() => navigate("/services?category=Wellness")}
                className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss"
              >
                Wellness
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function CategoryGrid() {
  const navigate = useNavigate();
  const getEmoji = (cat: string) => {
    if (cat.includes("Driver")) return "🚗";
    if (cat.includes("Beautician") || cat.includes("Makeup")) return "💄";
    if (cat.includes("Technician") || cat.includes("Electrician")) return "🛠️";
    if (cat.includes("Trainer")) return "💪";
    if (cat.includes("Plumber")) return "🚰";
    if (cat.includes("Carpenter")) return "🪚";
    if (cat.includes("Cleaner")) return "🧹";
    return "💼";
  };

  return (
    <section id="services" className="bg-white py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end border-l-4 border-natural-moss pl-8">
          <div>
            <h2 className="text-4xl font-serif text-natural-ink">Explore Categories</h2>
            <p className="mt-4 text-lg text-natural-charcoal">Hand-picked professionals for your every need.</p>
          </div>
          <Button 
            variant="outline" 
            className="border-natural-stone text-natural-moss hover:bg-natural-sand group rounded-full"
            onClick={() => navigate("/services")}
          >
            View All <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {CATEGORIES.slice(0, 12).map((category) => (
            <motion.button
              key={category}
              whileHover={{ y: -8 }}
              onClick={() => navigate(`/services?category=${encodeURIComponent(category)}`)}
              className="flex flex-col items-center rounded-3xl border border-natural-stone bg-white p-8 shadow-sm transition-all hover:shadow-xl hover:shadow-natural-clay/10"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-natural-cream text-3xl">
                {getEmoji(category)}
              </div>
              <span className="text-center text-xs font-bold uppercase tracking-widest text-natural-clay">{category}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProviderSection({ onJoinClick }: { onJoinClick: () => void }) {
  const navigate = useNavigate();
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-2 items-center">
          <div className="order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-6">
               <Card className="border border-natural-stone bg-natural-sand/30 shadow-none rounded-[2rem]">
                 <CardContent className="p-8">
                   <h3 className="text-2xl font-serif text-natural-moss italic">Flexible</h3>
                   <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Take full control of your schedule and service area.</p>
                 </CardContent>
               </Card>
               <Card className="border border-natural-stone bg-white shadow-xl shadow-natural-clay/5 rounded-[2rem]">
                 <CardContent className="p-8">
                   <h3 className="text-2xl font-serif text-natural-clay italic">Secure</h3>
                   <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Guaranteed payments handled through our trust system.</p>
                 </CardContent>
               </Card>
               <Card className="border border-natural-stone bg-white shadow-xl shadow-natural-clay/5 rounded-[2rem]">
                 <CardContent className="p-8">
                   <h3 className="text-2xl font-serif text-natural-moss italic">Growth</h3>
                   <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Expand your local reputation with a verified profile.</p>
                 </CardContent>
               </Card>
               <Card className="border border-natural-stone bg-natural-sand/30 shadow-none rounded-[2rem]">
                 <CardContent className="p-8">
                   <h3 className="text-2xl font-serif text-natural-clay italic">Support</h3>
                   <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Dedicated regional team to help you succeed.</p>
                 </CardContent>
               </Card>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-5xl font-serif text-natural-ink leading-tight">Turn your skills <br/>into a legacy</h2>
            <p className="mt-8 text-xl text-natural-charcoal leading-relaxed">
              Join a network of over 1,000 local professionals earning with LocalLink. 
              Whether you're a specialist or a generalist, build Your brand today.
            </p>
            <div className="mt-10 space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-6 w-6 rounded-full bg-natural-moss flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-natural-ink text-sm uppercase tracking-wide">Direct Weekly Payouts</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-6 w-6 rounded-full bg-natural-moss flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-natural-ink text-sm uppercase tracking-wide">Liability Coverage Protection</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-6 w-6 rounded-full bg-natural-moss flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-natural-ink text-sm uppercase tracking-wide">Community Referral Network</span>
              </div>
            </div>
            <Button className="mt-12 h-16 px-10 text-lg bg-natural-moss rounded-2xl shadow-xl" onClick={onJoinClick}>Join as Professional</Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className="bg-natural-moss py-24 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-4">
           <div className="flex flex-col items-center text-center">
             <Shield className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Background Checked</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">Every professional undergoes a rigorous identity and community verification.</p>
           </div>
           <div className="flex flex-col items-center text-center">
             <Star className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Verified Excellence</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">Maintained by a high average rating and genuine local neighbors' reviews.</p>
           </div>
           <div className="flex flex-col items-center text-center">
             <CheckCircle2 className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Trust Guarantee</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">Secure escrow payments. Your satisfaction is our primary community metric.</p>
           </div>
           <div className="flex flex-col items-center text-center">
             <Mail className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Local Presence</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">A dedicated regional presence ready to support you 24 hours a day.</p>
           </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedExperts() {
  const navigate = useNavigate();
  const { selectedCity } = useAuth();
  const [experts, setExperts] = useState<any[]>([]);

  useEffect(() => {
    const loadExperts = async () => {
      let provs = await localDb.getProviders();
      if (selectedCity && selectedCity !== "All Cities") {
        provs = provs.filter(p => {
          const matchesCityField = p.city && p.city.toLowerCase() === selectedCity.toLowerCase();
          const matchesArea = p.area && p.area.toLowerCase().includes(selectedCity.toLowerCase());
          return matchesCityField || matchesArea;
        });
      }
      
      const mapped = provs.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        area: p.area ? p.area.split(',')[0] : "Local",
        rating: p.rating || 4.9,
        image: p.photoURL || "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=400&h=450&fit=crop"
      }));

      if (mapped.length === 0) {
        // Fallback matching the selected city
        const citySuffix = selectedCity === "All Cities" ? "Bangalore" : selectedCity;
        setExperts([
          { name: "Marcus J.", category: "Carpenter", area: `Indiranagar, ${citySuffix}`, rating: 4.9, image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=400&h=400&fit=crop" },
          { name: "Elena R.", category: "Technician", area: `Andheri, ${citySuffix}`, rating: 4.8, image: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=400&h=400&fit=crop" },
          { name: "David K.", category: "Electrician", area: `Saket, ${citySuffix}`, rating: 5.0, image: "https://images.unsplash.com/photo-1558444479-c8f027d499fe?q=80&w=400&h=400&fit=crop" },
          { name: "Sarah L.", category: "Wellness", area: `Jayanagar, ${citySuffix}`, rating: 4.9, image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=400&h=400&fit=crop" },
        ]);
      } else {
        setExperts(mapped.slice(0, 4));
      }
    };
    loadExperts();
  }, [selectedCity]);

  return (
    <section className="py-24 bg-natural-sand/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-serif text-natural-ink">Neighbors You Can Trust</h2>
          <p className="text-natural-charcoal max-w-xl mx-auto">Vetted professionals with a proven track record in your local community.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {experts.map((expert, i) => (
            <motion.div
              key={expert.name + "-" + i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group relative cursor-pointer"
              onClick={() => {
                if (expert.id) {
                  navigate(`/provider/${expert.id}`);
                } else {
                  navigate("/services");
                }
              }}
            >
              <div className="aspect-square overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl">
                 <img src={expert.image} alt={expert.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
              </div>
              <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-md p-5 rounded-[2rem] shadow-lg border border-natural-stone/50">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-serif italic font-bold text-natural-ink">{expert.name}</h4>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-natural-clay">{expert.category} • {expert.area}</p>
                  </div>
                  <div className="flex items-center gap-1 text-natural-moss">
                    <Star size={12} fill="currentColor" />
                    <span className="text-xs font-bold">{expert.rating}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection({ onJoinClick }: { onJoinClick: () => void }) {
  const navigate = useNavigate();
  return (
    <section className="relative h-[600px] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2000" 
          alt="Skilled Worker" 
          className="h-full w-full object-cover grayscale opacity-20"
        />
        <div className="absolute inset-0 bg-natural-moss/90 backdrop-blur-[2px]" />
      </div>
      
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           whileInView={{ opacity: 1, scale: 1 }}
           viewport={{ once: true }}
           className="max-w-3xl mx-auto space-y-8"
         >
          <h2 className="text-5xl sm:text-6xl font-serif italic">Ready to earn in your <br/>neighborhood?</h2>
          <p className="text-xl text-natural-cream/80 leading-relaxed italic">
            Join the community of trusted local professionals and turn your skills into a thriving local business.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button className="h-16 px-10 rounded-2xl bg-white text-natural-moss hover:bg-natural-cream text-lg font-bold shadow-2xl" onClick={onJoinClick}>Start Earning Today</Button>
            <Button variant="outline" className="h-16 px-10 rounded-2xl border-white text-white hover:bg-white/10 text-lg font-bold">Contact Support</Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleJoinClick = () => {
    if (user) {
      navigate("/join");
    } else {
      navigate("/auth?mode=signup&redirect=/join");
    }
  };
  
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-gray-950 antialiased">
      <Navbar />
      <main>
        <Hero />
        <CategoryGrid />
        <FeaturedExperts />
        <ProviderSection onJoinClick={handleJoinClick} />
        <TrustSection />
        <CTASection onJoinClick={handleJoinClick} />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/join" element={<JoinLocalLink />} />
          <Route path="/services" element={<Services />} />
          <Route path="/provider/:id" element={<ProviderProfile />} />
          <Route path="/dashboard" element={<ProviderDashboard />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
