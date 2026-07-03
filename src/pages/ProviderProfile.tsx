import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { localDb } from "@/lib/localDb";
import { ServiceProvider } from "@/types";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Star, 
  Clock, 
  Briefcase, 
  Award, 
  ShieldCheck, 
  ArrowLeft, 
  Phone, 
  Mail, 
  MessageCircle, 
  Copy, 
  Check, 
  Calendar,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";

export default function ProviderProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [showContact, setShowContact] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const fetchProvider = async () => {
      setLoading(true);
      if (id) {
        const prov = await localDb.getProvider(id);
        setProvider(prov);
      }
      setLoading(false);
    };
    fetchProvider();
  }, [id]);

  const copyToClipboard = (text: string, type: "phone" | "email") => {
    navigator.clipboard.writeText(text);
    if (type === "phone") {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-natural-cream flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-8">
          <div className="space-y-4 text-center">
            <div className="h-12 w-12 border-4 border-natural-moss border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-natural-clay font-serif italic">Loading neighborhood expert profile...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen bg-natural-cream flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-8">
          <Card className="max-w-md w-full border-none bg-white p-8 rounded-[2.5rem] shadow-xl text-center space-y-6">
            <div className="h-20 w-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <ShieldCheck size={40} className="opacity-80" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-serif text-natural-ink">Expert Not Found</h3>
              <p className="text-sm text-natural-charcoal">
                The provider profile you are looking for does not exist or has been removed.
              </p>
            </div>
            <Button 
              className="w-full h-12 rounded-xl bg-natural-moss hover:bg-natural-moss/90 text-white font-bold"
              onClick={() => navigate("/services")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Services
            </Button>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  // Format phone number safely
  const rawPhone = provider.phoneNumber || "+919876543210";
  const safePhone = rawPhone.replace(/\s+/g, "");
  const whatsappUrl = `https://wa.me/${safePhone.replace("+", "")}?text=${encodeURIComponent(
    `Hello ${provider.name}, I found your profile on LocalLink for ${provider.category} in ${provider.city} and would like to hire your services.`
  )}`;

  return (
    <div className="min-h-screen bg-natural-cream flex flex-col">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-natural-clay hover:text-natural-moss transition-colors mb-8 font-bold text-sm uppercase tracking-wider"
          id="back-to-list-btn"
        >
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </button>

        {/* Profile Card Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left/Middle Profile Information - takes 2 cols on large screen */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Main Header Information */}
            <Card className="border-none bg-white shadow-xl rounded-[2.5rem] overflow-hidden" id="provider-main-card">
              {/* Cover Banner */}
              <div className="h-48 bg-gradient-to-r from-natural-moss/20 via-natural-sand to-natural-clay/20 relative" />
              
              <div className="p-8 sm:p-12 -mt-24 relative">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  {/* Portrait & Core Identity */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-center sm:text-left">
                    <div className="h-32 w-32 rounded-[2rem] border-4 border-white shadow-xl overflow-hidden shrink-0 bg-natural-sand">
                      <img 
                        src={provider.photoURL || "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=400&fit=crop"} 
                        alt={provider.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <Badge className="bg-natural-moss/10 text-natural-moss hover:bg-natural-moss/20 border-none px-3 py-1 font-bold tracking-widest text-[10px] uppercase">
                          {provider.category}
                        </Badge>
                        {provider.verified && (
                          <Badge className="bg-blue-50 text-blue-600 border-blue-200 px-3 py-1 flex items-center gap-1 font-bold text-[10px] uppercase tracking-wider">
                            <ShieldCheck className="h-3 w-3" /> Vetted Pro
                          </Badge>
                        )}
                      </div>
                      <h1 className="text-3xl sm:text-4xl font-serif text-natural-ink">{provider.name}</h1>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm text-natural-clay">
                        <span className="flex items-center gap-1 font-bold">
                          <MapPin className="h-4 w-4 text-natural-moss" /> {provider.area}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span className="flex items-center gap-1 font-medium italic">
                          Served in {provider.city}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rating / Review Overview */}
                  <div className="bg-natural-sand/30 border border-natural-stone/60 rounded-3xl p-6 flex items-center justify-center gap-6 self-center sm:self-end">
                    <div className="text-center border-r border-natural-stone/60 pr-6">
                      <div className="flex items-center justify-center gap-1 text-natural-moss font-serif italic text-2xl font-bold">
                        <Star className="h-5 w-5 fill-current shrink-0" />
                        {provider.rating || 4.9}
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-natural-clay mt-1">Rating</p>
                    </div>
                    <div className="text-center">
                      <div className="font-serif italic text-2xl font-bold text-natural-ink">
                        {provider.reviewCount || 15}+
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-natural-clay mt-1">Reviews</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* About / Bio Section */}
            <Card className="border-none bg-white shadow-xl rounded-[2.5rem] p-8 sm:p-12" id="about-card">
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-natural-ink italic border-b border-natural-stone/60 pb-4">Professional Bio</h3>
                <p className="text-natural-charcoal leading-relaxed text-lg italic">
                  "{provider.bio || "Dedicated neighborhood service professional committed to executing tasks with precision, care, and reliability."}"
                </p>
                <p className="text-natural-clay text-sm leading-relaxed">
                  With over {provider.experience || "some"} of active expertise, {provider.name} has built a trusted reputation for high quality work, safety, and excellent communication. Backed by verified background verification, they handle residential and light commercial projects around {provider.city}.
                </p>
              </div>
            </Card>

            {/* Core Skills & Specializations */}
            <Card className="border-none bg-white shadow-xl rounded-[2.5rem] p-8 sm:p-12" id="skills-card">
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-natural-ink italic border-b border-natural-stone/60 pb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-natural-moss" /> Core Specialities & Skills
                </h3>
                <div className="flex flex-wrap gap-3">
                  {provider.skills && provider.skills.length > 0 ? (
                    provider.skills.map((skill, idx) => (
                      <span 
                        key={idx} 
                        className="bg-natural-cream border border-natural-stone text-natural-ink rounded-full px-5 py-2 text-sm font-bold tracking-wide uppercase shadow-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    ["Professional Services", "Quality Guarantee", "Timely Execution", "Vetted Expert"].map((skill, idx) => (
                      <span 
                        key={idx} 
                        className="bg-natural-cream border border-natural-stone text-natural-ink rounded-full px-5 py-2 text-sm font-bold tracking-wide uppercase shadow-sm"
                      >
                        {skill}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </Card>

            {/* Localities / Area of Service */}
            <Card className="border-none bg-white shadow-xl rounded-[2.5rem] p-8 sm:p-12" id="areas-card">
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-natural-ink italic border-b border-natural-stone/60 pb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-natural-moss" /> Active Localities Served
                </h3>
                <p className="text-sm text-natural-charcoal leading-relaxed">
                  We operate throughout the primary regional clusters. We can also travel to surrounding locations within a 10km radius if requested in advance:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {provider.areas && provider.areas.length > 0 ? (
                    provider.areas.map((area, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-natural-sand/20 border border-natural-stone/40 p-4 rounded-2xl">
                        <div className="h-2 w-2 rounded-full bg-natural-moss shrink-0" />
                        <span className="text-sm font-bold text-natural-ink">{area}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-2 bg-natural-sand/20 border border-natural-stone/40 p-4 rounded-2xl">
                      <div className="h-2 w-2 rounded-full bg-natural-moss" />
                      <span className="text-sm font-bold text-natural-ink">{provider.area || "Neighborhood"}</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>

          </div>

          {/* Right Column: Pricing & Contact Action Card */}
          <div className="space-y-8">
            
            {/* Cost Summary & Quick Statistics Card */}
            <Card className="border-none bg-white shadow-xl rounded-[2.5rem] overflow-hidden" id="booking-card">
              <div className="bg-natural-moss text-white p-8 text-center space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-natural-cream/80">Est. Hourly Service Charge</span>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-serif font-bold">₹{(provider.hourlyRate || 25) * 15}</span>
                  <span className="text-lg text-natural-cream/80 font-serif italic">/ hour</span>
                </div>
              </div>

              <CardContent className="p-8 space-y-8">
                {/* Statistics List */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-natural-stone/60 text-sm">
                    <span className="flex items-center gap-2 text-natural-charcoal font-medium">
                      <Briefcase className="h-4 w-4 text-natural-moss" /> Experience
                    </span>
                    <span className="font-bold text-natural-ink">{provider.experience || "4+ years"}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-natural-stone/60 text-sm">
                    <span className="flex items-center gap-2 text-natural-charcoal font-medium">
                      <Clock className="h-4 w-4 text-natural-moss" /> Availability
                    </span>
                    <span className="font-bold text-natural-ink text-right max-w-[150px] truncate">{provider.availability || "Mon-Sat"}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-natural-stone/60 text-sm">
                    <span className="flex items-center gap-2 text-natural-charcoal font-medium">
                      <Award className="h-4 w-4 text-natural-moss" /> Service Area
                    </span>
                    <span className="font-bold text-natural-ink text-right">{provider.city || "Local"}</span>
                  </div>
                </div>

                {/* --- CONTACT & HIRE BLOCK --- */}
                <div className="space-y-4 pt-2">
                  <h4 className="font-serif italic font-bold text-natural-ink text-lg text-center">Contact this Provider</h4>
                  
                  {/* Action 1: Get Contact Details Button */}
                  {!showContact ? (
                    <Button 
                      className="w-full h-14 rounded-2xl bg-natural-moss text-white hover:bg-natural-moss/90 font-bold shadow-lg shadow-natural-moss/10 transition-all text-sm uppercase tracking-wider"
                      onClick={() => setShowContact(true)}
                      id="show-contact-info-btn"
                    >
                      <ShieldCheck className="mr-2 h-5 w-5" /> Show Contact Details
                    </Button>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-natural-cream p-4 rounded-2xl border border-natural-stone/80 space-y-3"
                    >
                      {/* Email Display */}
                      <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-natural-stone shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-natural-ink min-w-0 flex-1">
                          <Mail className="h-4 w-4 text-natural-moss shrink-0" />
                          <span className="font-mono font-bold text-[11px] truncate">{provider.email || "provider@example.com"}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-natural-clay hover:text-natural-moss shrink-0"
                          onClick={() => copyToClipboard(provider.email || "provider@example.com", "email")}
                        >
                          {copiedEmail ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {/* Action 2: Direct Dial Button */}
                  <a 
                    href={`tel:${safePhone}`}
                    className="w-full flex items-center justify-center gap-2 h-14 rounded-2xl bg-white border-2 border-natural-moss text-natural-moss hover:bg-natural-sand/30 font-bold transition-all text-sm uppercase tracking-wider"
                    id="direct-dial-link"
                  >
                    <Phone className="h-5 w-5" /> Direct Dial
                  </a>

                  {/* Action 3: WhatsApp Button */}
                  <a 
                    href={whatsappUrl}
                    target="_blank" 
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 h-14 rounded-2xl bg-[#25D366] text-white hover:opacity-95 font-bold transition-all text-sm uppercase tracking-wider shadow-lg shadow-green-500/10"
                    id="whatsapp-chat-link"
                  >
                    <MessageCircle className="h-5 w-5 fill-current" /> Chat on WhatsApp
                  </a>

                </div>
              </CardContent>
            </Card>

            {/* Quick trust assurances */}
            <Card className="border-none bg-natural-sand/30 p-6 rounded-[2rem] text-center space-y-3">
              <ShieldCheck className="h-8 w-8 text-natural-moss mx-auto" />
              <h5 className="font-serif italic font-bold text-natural-ink">LocalLink SafeHire Guarantee</h5>
              <p className="text-xs text-natural-charcoal leading-relaxed">
                All communications and calls are protected under our privacy shield. Your payments are held securely until the task is marked completed by both parties.
              </p>
            </Card>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
