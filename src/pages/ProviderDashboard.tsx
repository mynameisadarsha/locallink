import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { 
  Briefcase, 
  User as UserIcon, 
  MapPin, 
  Calendar, 
  Award, 
  Shield, 
  CheckCircle2, 
  SlidersHorizontal,
  Wallet,
  Star,
  Plus,
  Trash2,
  X,
  Sparkles,
  ListFilter,
  Check,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/AuthContext";
import { CATEGORIES, ServiceProvider, ServiceRequest } from "@/types";
import { localDb } from "@/lib/localDb";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ProviderDashboard() {
  const { user, profile, providerProfile, createProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Local profile states
  const [category, setCategory] = useState("");
  const [bio, setBio] = useState("");
  const [availability, setAvailability] = useState("");
  const [experience, setExperience] = useState("");
  const [hourlyRate, setHourlyRate] = useState(25);
  const [pincode, setPincode] = useState("");
  const [areas, setAreas] = useState<string[]>([]);
  const [tempArea, setTempArea] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  // Stats
  const [completedJobsCount, setCompletedJobsCount] = useState(3);
  const [activeJobs, setActiveJobs] = useState<ServiceRequest[]>([]);
  const [publicRequests, setPublicRequests] = useState<ServiceRequest[]>([]);

  // Show "Welcome newly registered pro" banner if profile was created recently
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);

  useEffect(() => {
    // If not logged in, redirect to home
    if (!user) {
      navigate("/join");
      return;
    }
  }, [user, navigate]);

  // Fetch or initialize provider data
  useEffect(() => {
    const fetchOrCreateProvider = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const data = await localDb.getProvider(user.uid);
        
        if (data) {
          setCategory(data.category || "");
          setBio(data.bio || "");
          setAvailability(data.availability || "");
          setExperience(data.experience || "");
          setHourlyRate(data.hourlyRate || 25);
          setPincode(data.pincode || "");
          setAreas(data.areas || (data.area ? [data.area] : []));
          setIsVerified(data.verified || false);
        } else {
          // If profile says they are a provider, but no provider detail exists, pre-populate
          if (profile?.role === "PROVIDER") {
            const initialProvider: Partial<ServiceProvider> = {
              uid: user.uid,
              category: "Other",
              bio: "Dedicated service professional.",
              availability: "Mon-Fri, 9am - 5pm",
              experience: "1 year",
              hourlyRate: 25,
              pincode: "560001",
              areas: ["South Neighborhood"],
              verified: false
            };
            await localDb.setProvider(user.uid, initialProvider);
            
            setCategory("Other");
            setBio("Dedicated service professional.");
            setAvailability("Mon-Fri, 9am - 5pm");
            setExperience("1 year");
            setHourlyRate(25);
            setPincode("560001");
            setAreas(["South Neighborhood"]);
            setIsVerified(false);
          }
        }

        const allRequests = await localDb.getRequests();
        const activeAndCompleted = allRequests.filter(j => j.providerId === user.uid && (j.status === "ACCEPTED" || j.status === "COMPLETED"));
        setActiveJobs(activeAndCompleted);

        // Fetch other pending requests in category
        const pendingJobs = allRequests.filter(j => j.status === "PENDING" && j.category === (category || "Plumbers"));
        setPublicRequests(pendingJobs);

      } catch (err) {
        console.error("Error setting up dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrCreateProvider();
  }, [user, profile, category]);

  // Show a message
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleAddArea = () => {
    if (tempArea.trim()) {
      const trimmed = tempArea.trim();
      if (!areas.includes(trimmed)) {
        setAreas([...areas, trimmed]);
        showToast(`"${trimmed}" added to your service areas.`);
      }
      setTempArea("");
    }
  };

  const handleRemoveArea = (areaToRemove: string) => {
    const updated = areas.filter(a => a !== areaToRemove);
    setAreas(updated);
    showToast(`Removed "${areaToRemove}". Click 'Save Profile Changes' to finalize.`);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      let finalAreas = [...areas];
      if (tempArea.trim()) {
        const trimmed = tempArea.trim();
        if (!finalAreas.includes(trimmed)) {
          finalAreas.push(trimmed);
          setAreas(finalAreas);
        }
        setTempArea("");
      }

      await localDb.setProvider(user.uid, {
        category,
        bio,
        availability,
        experience,
        hourlyRate: Number(hourlyRate) || 25,
        pincode,
        areas: finalAreas,
        area: finalAreas.join(", "),
        verified: isVerified
      });

      showToast("✓ Profile changes saved successfully to your dashboard!");
    } catch (err) {
      console.error("Error updating profile:", err);
      showToast("⚠️ Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Simulates accepting a job
  const handleAcceptJob = async (id: string) => {
    try {
      await localDb.updateRequest(id, {
        status: "ACCEPTED",
        providerId: user?.uid
      });
      
      // Update local states
      setPublicRequests(prev => prev.filter(r => r.requestId !== id));
      showToast("💼 Job Accepted! It has been added to your Active Jobs.");
      
      // Refresh list
      const allRequests = await localDb.getRequests();
      const updatedReq = allRequests.find(r => r.requestId === id);
      if (updatedReq) {
        setActiveJobs(prev => [...prev, updatedReq]);
      }
    } catch (err) {
      console.error(err);
      showToast("Error accepting job.");
    }
  };

  // Simulates completing a job
  const handleCompleteJob = async (id: string) => {
    try {
      await localDb.updateRequest(id, {
        status: "COMPLETED"
      });
      // Update locally
      setActiveJobs(prev => prev.map(job => job.requestId === id ? { ...job, status: "COMPLETED" } : job));
      setCompletedJobsCount(prev => prev + 1);
      showToast("🎉 Job Completed! Well done. Rating has been calculated.");
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Verification status instantly (simulation)
  const handleToggleVerification = async () => {
    if (!user) return;
    try {
      const newStatus = !isVerified;
      await localDb.setProvider(user.uid, {
        verified: newStatus
      });
      setIsVerified(newStatus);
      showToast(newStatus ? "🌟 Verified Pro Badge Activated on your profile!" : "Verified badge disabled.");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-natural-cream">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-12">
          <div className="text-center space-y-4">
            <div className="h-16 w-16 border-4 border-natural-moss border-t-transparent rounded-full animate-spin mx-auto" />
            <h3 className="text-xl font-serif text-natural-ink italic">Loading Service Provider Dashboard...</h3>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-natural-cream font-sans text-gray-950 antialiased">
      <Navbar />

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 inset-x-0 z-50 flex justify-center px-4"
          >
            <div className="bg-natural-moss text-white px-6 py-3.5 rounded-full shadow-2xl border border-white/20 flex items-center gap-3 font-bold font-sans text-sm">
              <Sparkles size={18} className="text-natural-sand animate-pulse" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-grow container mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Welcome Celebration Banner */}
        {showWelcomeBanner && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[2.5rem] bg-gradient-to-r from-natural-moss to-natural-ink text-white p-8 relative overflow-hidden shadow-2xl border border-natural-sand/20"
          >
            <div className="absolute top-0 right-0 p-4">
              <button 
                onClick={() => setShowWelcomeBanner(false)}
                className="text-white/60 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
                title="Dismiss Banner"
              >
                <X size={20} />
              </button>
            </div>
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur text-natural-sand rounded-xl text-[10px] font-bold uppercase tracking-widest border border-white/20">
                  <Sparkles size={12} /> Active Professional Account
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif italic text-white leading-tight">Your Professional Account is Created!</h2>
                <p className="text-natural-cream/80 max-w-2xl text-sm leading-relaxed">
                  Welcome to the neighborhood expert network! Your profile is configured and fully live. Customers in your specified PIN Code and Service Areas can now find and hire you for projects.
                </p>
              </div>
              <div className="shrink-0 flex gap-3 h-fit">
                <Button 
                  onClick={handleToggleVerification} 
                  className="bg-white text-natural-moss hover:bg-natural-sand rounded-xl px-6 h-12 font-bold flex items-center gap-2 text-sm shadow-xl"
                >
                  <Shield size={16} className={isVerified ? "fill-natural-moss text-natural-moss" : ""} /> {isVerified ? "Verified Active" : "Get Verified Pro Status"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Dashboard Title & Quick Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-natural-stone/50 pb-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-serif text-natural-ink italic">Service Provider Dashboard</h1>
            <p className="text-natural-clay text-sm font-semibold uppercase tracking-widest">Manage your live LocalLink portfolio, areas, and local jobs</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-lg font-serif italic text-natural-ink">{user.displayName || "Professional"}</span>
              <Badge className="bg-natural-moss capitalize">{category}</Badge>
            </div>
            <div className="h-12 w-12 bg-natural-sand border border-natural-stone rounded-full flex items-center justify-center font-bold text-natural-moss font-serif italic text-xl shadow-inner">
              {user.displayName?.[0] || user.email?.[0] || "P"}
            </div>
          </div>
        </div>

        {/* Bento KPI Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <Card className="border border-natural-stone bg-white shadow-lg rounded-[2rem]">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-neutral-100 flex items-center justify-center text-natural-moss">
                <Wallet size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-natural-clay">Hourly Rate</p>
                <p className="text-2xl font-serif font-bold text-natural-ink mt-1">₹{hourlyRate * 15}/hr</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-natural-stone bg-white shadow-lg rounded-[2rem]">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500">
                <Star size={24} fill="currentColor" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-natural-clay">Expert Rating</p>
                <p className="text-2xl font-serif font-bold text-natural-ink mt-1">5.0 <span className="text-xs text-natural-clay font-normal font-sans">(3 reviews)</span></p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-natural-stone bg-white shadow-lg rounded-[2rem]">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <MapPin size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-natural-clay">Service PIN Code</p>
                <p className="text-2xl font-serif font-bold text-natural-ink mt-1">{pincode || "560001"}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-natural-stone bg-white shadow-lg rounded-[2rem]">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-natural-clay">Completed Jobs</p>
                <p className="text-2xl font-serif font-bold text-natural-ink mt-1">{completedJobsCount}</p>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Dashboard Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-8">
          
          {/* Profile settings form (6 cols on lg) */}
          <div className="lg:col-span-6 space-y-8">
            <Card className="border border-natural-stone bg-white shadow-xl rounded-[2.5rem]">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-serif text-natural-ink italic">Professional Details & Area Profiles</CardTitle>
                <CardDescription className="text-natural-charcoal">Update your primary service definitions, check PIN Code listings and configure multiple service neighborhoods.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Category */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">Primary Service Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Hourly rate */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">Avg Hourly Rate (₹ scaled: ₹{hourlyRate * 15}/hr)</Label>
                    <Input 
                      type="number" 
                      placeholder="Pricing per hour"
                      className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                      value={hourlyRate}
                      onChange={e => setHourlyRate(Number(e.target.value) || 0)}
                    />
                  </div>

                  {/* Experience */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">Experience Description</Label>
                    <Input 
                      placeholder="e.g. 5+ Years as Carpenter"
                      className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                      value={experience}
                      onChange={e => setExperience(e.target.value)}
                    />
                  </div>

                  {/* Availability */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">Availability Hours</Label>
                    <Input 
                      placeholder="e.g. Weekdays 8 AM - 6 PM"
                      className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                      value={availability}
                      onChange={e => setAvailability(e.target.value)}
                    />
                  </div>

                  {/* PIN Code */}
                  <div className="space-y-2 col-span-1 sm:col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">PIN Code of Service</Label>
                    <Input 
                      placeholder="e.g. 560001"
                      className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                      value={pincode}
                      onChange={e => setPincode(e.target.value)}
                    />
                    <p className="text-[10px] text-natural-clay">We use this PIN Code to match you with customers in your nearby area.</p>
                  </div>

                  {/* Multiple Service areas */}
                  <div className="space-y-2 col-span-1 sm:col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">Service Areas (Multiple neighborhoods or sectors)</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Add another area... e.g. Westwood"
                        className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl flex-grow"
                        value={tempArea}
                        onChange={e => setTempArea(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddArea();
                          }
                        }}
                      />
                      <Button 
                        type="button" 
                        onClick={handleAddArea}
                        className="h-12 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl px-5"
                      >
                        Add
                      </Button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 pt-2">
                      {areas.map(a => (
                        <Badge 
                          key={a} 
                          className="bg-natural-sand text-natural-ink hover:bg-red-50 hover:border-red-200 group gap-1.5 px-3 py-1.5 rounded-full cursor-pointer transition-all border border-natural-stone"
                          onClick={() => handleRemoveArea(a)}
                        >
                          <span>{a}</span>
                          <span className="text-natural-clay group-hover:text-red-500 font-bold ml-1">×</span>
                        </Badge>
                      ))}
                      {areas.length === 0 && (
                        <p className="text-xs italic text-natural-clay">No service areas listed yet.</p>
                      )}
                    </div>
                  </div>

                </div>

                {/* Short Bio */}
                <div className="space-y-2 pt-2">
                  <Label className="text-xs font-bold uppercase tracking-widest text-natural-clay">Professional Bio Details</Label>
                  <textarea 
                    className="w-full min-h-[120px] p-4 bg-natural-sand/20 border border-natural-stone rounded-xl focus:outline-none focus:ring-2 focus:ring-natural-moss/20 text-sm leading-relaxed"
                    placeholder="Tell local residents about your specialty, qualifications, and core offerings..."
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                  />
                </div>

                {/* Submit button */}
                <Button 
                  disabled={saving}
                  onClick={handleSaveProfile}
                  className="w-full h-14 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-2xl font-bold font-sans text-lg tracking-wide shadow-lg shadow-natural-moss/20"
                >
                  {saving ? "Saving Changes..." : "Save Profile Changes"}
                </Button>

              </CardContent>
            </Card>

            {/* Verified Pro status card */}
            <Card className="border border-natural-stone bg-white shadow-xl rounded-[2.5rem] overflow-hidden">
              <div className="p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-gradient-to-br from-natural-sand/10 to-natural-sand/30">
                <div className="flex items-center gap-4">
                  <div className={`h-14 w-14 rounded-full flex items-center justify-center text-white ${isVerified ? 'bg-natural-moss' : 'bg-natural-clay/40'}`}>
                    <Shield size={28} className={isVerified ? "fill-white" : ""} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif text-natural-ink italic flex items-center gap-2">
                      Verified Pro Status 
                      {isVerified && <Badge className="bg-natural-moss gap-1 text-[10px]"><CheckCircle2 size={10} /> Active Verified Badge</Badge>}
                    </h3>
                    <p className="text-sm text-natural-charcoal mt-1">Complete your professional registration verification for higher priority search indexing.</p>
                  </div>
                </div>
                <Button 
                  onClick={handleToggleVerification}
                  variant={isVerified ? "outline" : "default"}
                  className={`h-12 px-6 rounded-xl font-bold border-natural-stone ${isVerified ? "text-natural-moss" : "bg-natural-moss text-white shadow shadow-natural-moss/20"}`}
                >
                  {isVerified ? "Disable Badge" : "Complete Registration Verification"}
                </Button>
              </div>
            </Card>

          </div>

          {/* Local Service requests tracker (4 cols on lg) */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Active Jobs Widget */}
            <Card className="border border-natural-stone bg-white shadow-xl rounded-[2.5rem]">
              <CardHeader className="p-6 border-b border-natural-stone/50">
                <CardTitle className="text-xl font-serif text-natural-ink italic flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-natural-moss" strokeWidth={2.5} /> Active Service Bookings
                </CardTitle>
                <CardDescription className="text-natural-charcoal">Assigned jobs or current scheduled customer appointments near you.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <AnimatePresence mode="popLayout">
                  {activeJobs.map(job => (
                    <motion.div 
                      key={job.requestId}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-4 rounded-2xl bg-natural-sand/10 border border-natural-stone/50 space-y-3 relative"
                    >
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="border-natural-stone bg-white text-natural-clay font-bold text-[9px] uppercase tracking-wider">{job.category}</Badge>
                        <Badge className={`${job.status === "COMPLETED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"} text-[9px] uppercase tracking-wider font-sans font-bold border-none`}>
                          {job.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-natural-ink font-semibold leading-relaxed">
                        "{job.description}"
                      </p>
                      <div className="text-[10px] text-natural-clay flex flex-col gap-1 pt-2 font-mono border-t border-dashed border-natural-stone">
                        <span className="flex items-center gap-1"><MapPin size={10} /> {job.location}</span>
                        <span className="flex items-center gap-1"><Calendar size={10} /> Scheduled: Standard</span>
                      </div>

                      {job.status !== "COMPLETED" && (
                        <Button 
                          onClick={() => handleCompleteJob(job.requestId)}
                          className="w-full h-10 mt-2 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl text-xs font-bold"
                        >
                          Mark as Completed
                        </Button>
                      )}
                    </motion.div>
                  ))}
                  {activeJobs.length === 0 && (
                    <div className="p-8 text-center text-natural-clay italic space-y-2">
                      <p className="text-sm">No active assigned service bookings found.</p>
                      <p className="text-xs">Accept incoming matching public requests below to start working.</p>
                    </div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Public Service requests matching category */}
            <Card className="border border-natural-stone bg-white shadow-xl rounded-[2.5rem]">
              <CardHeader className="p-6 border-b border-natural-stone/50">
                <CardTitle className="text-xl font-serif text-natural-ink italic flex items-center gap-2">
                  <ListFilter size={18} className="text-natural-moss" /> Match Neighborhood Feed
                </CardTitle>
                <CardDescription className="text-natural-charcoal">Public job requests in your neighborhood matching category: <span className="text-natural-moss font-semibold font-serif italic">{category || "General"}</span></CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <AnimatePresence mode="popLayout">
                  {publicRequests.map(job => (
                    <motion.div 
                      key={job.requestId}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-4 rounded-2xl bg-white border border-natural-stone hover:shadow-md transition-all space-y-3 relative"
                    >
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="border-natural-stone bg-natural-sand/20 text-natural-clay font-bold text-[9px] uppercase tracking-wider">{job.category}</Badge>
                        <Badge className="bg-blue-100 text-blue-700 text-[9px] uppercase tracking-wider font-sans font-bold border-none">
                          In Area
                        </Badge>
                      </div>
                      <p className="text-xs text-natural-ink leading-relaxed italic opacity-80">
                        "{job.description}"
                      </p>
                      <div className="text-[10px] text-natural-clay flex flex-col gap-1 pt-2 font-mono border-t border-dashed border-natural-stone">
                        <span className="flex items-center gap-1"><MapPin size={10} /> {job.location}</span>
                      </div>

                      <Button 
                        onClick={() => handleAcceptJob(job.requestId)}
                        className="w-full h-10 mt-2 bg-natural-moss hover:bg-natural-moss/95 text-white rounded-xl text-xs font-bold shadow-md shadow-natural-moss/10"
                      >
                        Accept Booking &rarr;
                      </Button>
                    </motion.div>
                  ))}
                  {publicRequests.length === 0 && (
                    <div className="p-8 text-center text-natural-clay italic space-y-2">
                      <p className="text-sm">No new matching requests in your area.</p>
                      <p className="text-xs">Configure more service areas or a different pincode / category to get matched.</p>
                    </div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

          </div>

        </div>

      </main>
      <Footer />
    </div>
  );
}
