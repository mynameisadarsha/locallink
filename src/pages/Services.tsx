import React, { useState, useEffect } from "react";
import { localDb } from "@/lib/localDb";
import { ServiceProvider, CATEGORIES } from "@/types";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Star, Filter, SlidersHorizontal, User } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { selectedCity } = useAuth();
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [areaSearch, setAreaSearch] = useState(searchParams.get("area") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "All");

  // Sync state if search params change
  useEffect(() => {
    const q = searchParams.get("q");
    const area = searchParams.get("area");
    if (q !== null) setSearchTerm(q);
    if (area !== null) setAreaSearch(area);
  }, [searchParams]);

  useEffect(() => {
    const fetchProviders = async () => {
      setLoading(true);
      try {
        let fetchedProviders = await localDb.getProviders(activeCategory);

        // Filter by selected city
        if (selectedCity && selectedCity !== "All Cities") {
          fetchedProviders = fetchedProviders.filter(p => {
            const matchesCityField = p.city && p.city.toLowerCase() === selectedCity.toLowerCase();
            const matchesArea = p.area && p.area.toLowerCase().includes(selectedCity.toLowerCase());
            const matchesAreas = p.areas && p.areas.some(a => a.toLowerCase().includes(selectedCity.toLowerCase()));
            return matchesCityField || matchesArea || matchesAreas;
          });
        }

        // Filter by specific area (neighborhood) if entered
        if (areaSearch.trim()) {
          fetchedProviders = fetchedProviders.filter(p => {
            const matchesArea = p.area && p.area.toLowerCase().includes(areaSearch.toLowerCase());
            const matchesAreas = p.areas && p.areas.some(a => a.toLowerCase().includes(areaSearch.toLowerCase()));
            const matchesCity = p.city && p.city.toLowerCase().includes(areaSearch.toLowerCase());
            return matchesArea || matchesAreas || matchesCity;
          });
        }

        // Client side filtering for search term (simple match)
        const filtered = fetchedProviders.filter(p => 
          (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (p.bio && p.bio.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (p.area && p.area.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (p.pincode && p.pincode.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (p.areas && p.areas.some(a => a.toLowerCase().includes(searchTerm.toLowerCase())))
        );

        setProviders(filtered);
      } catch (err) {
        console.error("Error fetching providers:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, [activeCategory, searchTerm, areaSearch, selectedCity]);

  return (
    <div className="min-h-screen bg-natural-cream flex flex-col">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-12">
          <div className="space-y-4 max-w-xl">
            <h1 className="text-4xl font-serif text-natural-ink italic">Find Your Local Expert</h1>
            <p className="text-natural-charcoal">Connect with trusted neighbors offering professional services in your neighborhood.</p>
          </div>
          
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4 items-stretch">
            <div className="relative group flex-grow sm:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-natural-clay h-5 w-5 group-focus-within:text-natural-moss transition-colors" />
              <Input 
                placeholder="Search services or names..." 
                className="h-14 pl-12 rounded-2xl bg-white border-natural-stone shadow-sm focus:shadow-md transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="relative group flex-grow sm:w-60">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-natural-moss h-5 w-5 group-focus-within:text-natural-moss transition-colors" />
              <Input 
                placeholder="Area (e.g. Indiranagar)" 
                className="h-14 pl-12 rounded-2xl bg-white border-natural-stone shadow-sm focus:shadow-md transition-all"
                value={areaSearch}
                onChange={(e) => setAreaSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 bg-natural-sand/50 border border-natural-stone/60 rounded-2xl px-4 py-2 shrink-0">
              <MapPin className="h-5 w-5 text-natural-moss shrink-0" />
              <div className="text-left flex flex-col justify-center">
                <span className="text-[8px] uppercase tracking-widest font-bold text-natural-clay leading-none">City</span>
                <span className="text-sm font-serif italic text-natural-ink font-bold mt-0.5">{selectedCity}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Scroller */}
        <div className="flex gap-4 overflow-x-auto pb-8 no-scrollbar scroll-smooth">
          <button
            onClick={() => setActiveCategory("All")}
            className={`whitespace-nowrap px-8 py-3 rounded-full text-sm font-bold uppercase tracking-widest transition-all ${activeCategory === "All" ? 'bg-natural-moss text-white shadow-lg' : 'bg-white text-natural-clay border border-natural-stone hover:bg-natural-sand'}`}
          >
            All Services
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-8 py-3 rounded-full text-sm font-bold uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-natural-moss text-white shadow-lg' : 'bg-white text-natural-clay border border-natural-stone hover:bg-natural-sand'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-96 rounded-[2.5rem] bg-white animate-pulse border border-natural-stone/50" />
            ))}
          </div>
        ) : providers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {providers.map((provider, index) => (
                <motion.div
                  key={provider.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className="h-full border-none bg-white shadow-xl hover:shadow-2xl transition-all rounded-[2.5rem] overflow-hidden group cursor-pointer"
                    onClick={() => navigate(`/provider/${provider.id}`)}
                  >
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <img 
                        src={provider.photoURL || `https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600&h=450&fit=crop&sig=${index}`} 
                        alt={provider.name} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                        <div className="space-y-1">
                          <Badge className="bg-white/20 backdrop-blur-md text-white border-white/30 text-[10px] uppercase font-bold tracking-widest">
                            {provider.category}
                          </Badge>
                          <h3 className="text-2xl font-serif text-white italic">{provider.name}</h3>
                        </div>
                        <div className="flex items-center gap-1.5 bg-white rounded-full px-3 py-1 text-natural-moss shadow-lg">
                           <Star size={14} fill="currentColor" />
                           <span className="text-xs font-bold font-sans">4.9</span>
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-8 space-y-6">
                      <div className="flex justify-between items-start gap-4 text-sm">
                        <div className="flex items-start gap-2 text-natural-charcoal max-w-[70%]">
                           <MapPin className="h-4 w-4 text-natural-clay shrink-0 mt-0.5" />
                           <div className="flex flex-col">
                             <span className="font-medium italic leading-tight">
                               {provider.areas && provider.areas.length > 0 ? provider.areas.join(", ") : provider.area || "Neighborhood"}
                             </span>
                             {provider.pincode && (
                               <span className="text-[10px] text-natural-clay font-mono mt-0.5 font-bold tracking-wider">PIN {provider.pincode}</span>
                             )}
                           </div>
                        </div>
                        <div className="text-natural-moss font-bold shrink-0">
                           ₹{(provider.hourlyRate || 25) * 15}/hr
                        </div>
                      </div>
                      <p className="text-sm text-natural-charcoal leading-relaxed line-clamp-3 italic opacity-80">
                        "{provider.bio || "Available for all your neighborhood needs. Dedicated and professional service guaranteed."}"
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full h-12 rounded-xl border-natural-stone hover:bg-natural-sand text-natural-moss font-bold group"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/provider/${provider.id}`);
                        }}
                      >
                        View Profile <Search className="ml-2 h-4 w-4 transition-transform group-hover:scale-110" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-24 space-y-6">
            <div className="h-24 w-24 bg-natural-sand rounded-full flex items-center justify-center text-natural-moss mx-auto">
              <Search size={48} />
            </div>
            <div>
              <h3 className="text-2xl font-serif italic text-natural-ink">No experts found yet</h3>
              <p className="text-natural-charcoal mt-2">Try adjusting your search term or category filters.</p>
            </div>
            <Button variant="outline" className="rounded-full px-8" onClick={() => { setSearchTerm(""); setAreaSearch(""); setActiveCategory("All"); }}>
              Clear All Filters
            </Button>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
