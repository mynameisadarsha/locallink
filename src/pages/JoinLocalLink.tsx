import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { 
  Briefcase, 
  User as UserIcon, 
  MapPin, 
  Clock, 
  Shield, 
  CheckCircle2, 
  Phone, 
  Mail, 
  UserPlus,
  ArrowLeft,
  AlertCircle,
  Camera,
  Upload,
  Sparkles,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/AuthContext";
import { CATEGORIES } from "@/types";

export default function JoinLocalLink() {
  const { user, profile, createProfile } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  // Registration States
  const [userData, setUserData] = useState({
    displayName: user?.displayName || "",
    email: user?.email || "",
    phoneNumber: user?.phoneNumber || "",
    dob: "",
    aadharId: "",
    photoURL: user?.photoURL || ""
  });

  const [providerData, setProviderData] = useState({
    category: "",
    city: "",
    pincode: "",
    experience: "1 Year",
    availability: "",
    hourlyRate: 25,
    bio: ""
  });

  const [areas, setAreas] = useState<string[]>([]);
  const [areaInput, setAreaInput] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [wantsVerification, setWantsVerification] = useState(true);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddArea = () => {
    const trimmed = areaInput.trim();
    if (trimmed) {
      if (areas.some(a => a.toLowerCase() === trimmed.toLowerCase())) {
        setAreaInput("");
        return;
      }
      setAreas([...areas, trimmed]);
      setAreaInput("");
    }
  };

  const handleRemoveArea = (indexToRemove: number) => {
    setAreas(areas.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAreaKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddArea();
    }
  };

  // Prefill when user state loads
  React.useEffect(() => {
    if (user) {
      setUserData(prev => ({
        ...prev,
        displayName: prev.displayName || user.displayName || "",
        email: prev.email || user.email || "",
        phoneNumber: prev.phoneNumber || user.phoneNumber || "",
        photoURL: prev.photoURL || user.photoURL || ""
      }));
    }
  }, [user]);

  // Drag and Drop files handler
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setUserData(prev => ({ ...prev, photoURL: event.target!.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      // Input Validation
      if (!userData.displayName.trim()) {
        throw new Error("Please enter your Full Name.");
      }
      if (!userData.phoneNumber.trim()) {
        throw new Error("Please enter your Phone Number.");
      }
      if (!userData.email.trim()) {
        throw new Error("Please enter your Email Address.");
      }
      if (!providerData.category) {
        throw new Error("Please select your Service Sector (Work Service).");
      }
      if (providerData.category === "Other" && !customCategory.trim()) {
        throw new Error("Please enter your custom Work Service category.");
      }
      if (!providerData.city.trim()) {
        throw new Error("Please enter your City.");
      }
      if (!providerData.pincode.trim()) {
        throw new Error("Please enter your Pin Code.");
      }
      if (areas.length === 0) {
        throw new Error("Please specify and add at least one Area of Service.");
      }
      if (!providerData.availability.trim()) {
        throw new Error("Please enter your Availability schedule.");
      }
      if (!providerData.bio.trim()) {
        throw new Error("Please provide a Service Description / Bio.");
      }

      const chosenCategory = providerData.category === "Other" ? customCategory.trim() : providerData.category;

      const finalProviderData = {
        category: chosenCategory,
        city: providerData.city.trim(),
        pincode: providerData.pincode.trim(),
        area: areas.join(", "),
        areas: areas,
        experience: providerData.experience || "1 Year",
        availability: providerData.availability,
        hourlyRate: Number(providerData.hourlyRate) || 25,
        bio: providerData.bio,
        verified: wantsVerification
      };

      await createProfile('PROVIDER', userData, finalProviderData);
      setShowSuccessOverlay(true);
    } catch (err: any) {
      console.error("Error creating profile:", err);
      setErrorMsg(err?.message || "Failed to finalize registration. Please verify all inputs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (profile && !showSuccessOverlay) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 px-4 text-center">
        <h2 className="text-3xl font-serif text-natural-ink">You already have an active profile!</h2>
        <p className="text-natural-charcoal max-w-md">Your LocalLink profile is already complete and active. You can head straight to your professional dashboard.</p>
        <Button onClick={() => navigate(profile.role === 'PROVIDER' ? "/dashboard" : "/")} className="bg-natural-moss text-white rounded-xl h-12 px-6 font-bold">
          Go to {profile.role === 'PROVIDER' ? "Provider Dashboard" : "Home Marketplace"} &rarr;
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-natural-cream flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-natural-stone/50 bg-white shadow-2xl rounded-[2.5rem] p-10 text-center space-y-8">
           <div className="h-20 w-20 bg-natural-sand rounded-3xl flex items-center justify-center text-natural-moss mx-auto shadow-inner">
             <UserPlus size={40} />
           </div>
           <div className="space-y-4">
              <h2 className="text-3xl font-serif italic text-natural-ink">Start Your Journey</h2>
              <p className="text-natural-charcoal">To register as a service expert, please sign up or sign in to your LocalLink account first.</p>
           </div>
           <Button 
             className="w-full h-16 bg-natural-moss text-white rounded-2xl text-xl font-bold shadow-xl shadow-natural-moss/20"
             onClick={() => navigate("/auth?mode=signup&redirect=/join")}
           >
             Sign In / Register &rarr;
           </Button>
           <Button variant="ghost" onClick={() => navigate("/")} className="text-natural-clay hover:text-natural-moss">Back to Home</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-natural-cream py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Simple Elegant Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate("/")}
              className="h-10 w-10 rounded-xl bg-white hover:bg-natural-sand border border-natural-stone flex items-center justify-center text-natural-clay hover:text-natural-moss transition-colors shadow-sm"
              title="Return to Homepage"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-3xl font-serif text-natural-ink">Become a Service Provider</h1>
              <p className="text-xs text-natural-clay uppercase tracking-widest font-bold mt-1">One-Page Neighborhood Enrollment Form</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 py-1 px-4 bg-natural-moss/10 text-natural-moss border border-natural-moss/20 rounded-full self-start text-xs font-semibold">
            <Sparkles size={14} className="animate-pulse" /> Free Local Enrollment
          </div>
        </div>

        {/* Unified One-Page Form */}
        <form onSubmit={handleComplete} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Personal and Photo Image */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Photo Upload Card */}
              <Card className="border-natural-stone bg-white shadow-lg rounded-[2rem] overflow-hidden">
                <CardContent className="p-6 text-center space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-natural-ink">Profile Photo</h3>
                  
                  <div 
                    className={`relative border-2 border-dashed rounded-2xl p-6 transition-all flex flex-col items-center justify-center gap-3 min-h-[220px] ${
                      dragActive 
                        ? 'border-natural-moss bg-natural-moss/5 scale-[1.01]' 
                        : userData.photoURL 
                          ? 'border-natural-moss/40 bg-white' 
                          : 'border-natural-stone bg-natural-sand/10 hover:border-natural-clay hover:bg-natural-sand/20'
                    }`}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                  >
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleChange} 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    
                    {userData.photoURL ? (
                      <div className="flex flex-col items-center gap-3">
                        <img 
                          src={userData.photoURL} 
                          alt="Profile Preview" 
                          className="h-28 w-28 rounded-full object-cover border-2 border-natural-stone shadow-md"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-xs text-green-600 font-bold flex items-center justify-center gap-1">
                            <CheckCircle2 size={12} /> Photo Uploaded
                          </p>
                          <p className="text-[10px] text-natural-clay mt-1">Click or drag here to change photo</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-2">
                        <div className="h-12 w-12 rounded-full bg-natural-sand text-natural-moss flex items-center justify-center mx-auto shadow-inner">
                          <Camera size={20} />
                        </div>
                        <p className="text-xs font-bold text-natural-ink">Upload Photo</p>
                        <p className="text-[10px] text-natural-clay leading-relaxed">Drag & drop your face photo or click to browse</p>
                        <p className="text-[9px] text-natural-clay/60">JPG, PNG or WEBP format</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Trusted verified check option */}
              <Card className="border-natural-stone bg-white shadow-lg rounded-[2rem] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield size={18} className="text-natural-moss" />
                    <span className="text-xs font-bold uppercase tracking-wider text-natural-ink">Verified Status</span>
                  </div>
                  <span className="text-[9px] bg-natural-moss/15 text-natural-moss font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Free Trial</span>
                </div>
                <p className="text-xs text-natural-charcoal leading-relaxed">
                  Apply a "Verified Partner" badge to your profile. This gives you 3x higher visibility and displays a trust tick to neighborhood homeowners.
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="verification-opt-in"
                    checked={wantsVerification}
                    onChange={(e) => setWantsVerification(e.target.checked)}
                    className="h-5 w-5 rounded border-natural-stone text-natural-moss focus:ring-natural-moss accent-natural-moss cursor-pointer"
                  />
                  <Label htmlFor="verification-opt-in" className="text-xs font-bold text-natural-ink cursor-pointer select-none">
                    Get Verified Pro Badge &uarr;
                  </Label>
                </div>
              </Card>
            </div>

            {/* Right Column: Information form fields */}
            <div className="lg:col-span-2 space-y-6">
              
              <Card className="border-natural-stone bg-white shadow-lg rounded-[2rem] overflow-hidden">
                <CardContent className="p-8 space-y-6">
                  
                  {/* Personal Information section */}
                  <div>
                    <h3 className="text-md font-serif text-natural-ink flex items-center gap-2 mb-4 border-b border-natural-stone pb-2">
                      <UserIcon size={18} className="text-natural-moss" /> Personal Credentials
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Full Name</Label>
                        <Input 
                          id="name"
                          placeholder="e.g. Adarsh Sharma" 
                          className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                          value={userData.displayName}
                          onChange={e => setUserData({...userData, displayName: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Phone Number</Label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                          <Input 
                            id="phone"
                            type="tel"
                            placeholder="e.g. +91 98765 43210" 
                            className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                            value={userData.phoneNumber}
                            onChange={e => setUserData({...userData, phoneNumber: e.target.value})}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                          <Input 
                            id="email"
                            type="email"
                            placeholder="e.g. professional@example.com" 
                            className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                            value={userData.email}
                            onChange={e => setUserData({...userData, email: e.target.value})}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="aadhar" className="text-xs font-bold uppercase tracking-wider text-natural-clay">ID No (National ID / Aadhar / License)</Label>
                        <div className="relative">
                          <FileText className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                          <Input 
                            id="aadhar"
                            placeholder="e.g. 5234 9876 1102" 
                            className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl"
                            value={userData.aadharId}
                            onChange={e => setUserData({...userData, aadharId: e.target.value})}
                          />
                        </div>
                        <p className="text-[9px] text-natural-clay leading-relaxed">Keep secure & strictly used for community security clearance.</p>
                      </div>
                    </div>
                  </div>

                  {/* Professional Services Details section */}
                  <div className="pt-4">
                    <h3 className="text-md font-serif text-natural-ink flex items-center gap-2 mb-4 border-b border-natural-stone pb-2">
                      <Briefcase size={18} className="text-natural-moss" /> Professional Skillset & Service
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-natural-clay">Work Service (Sector)</Label>
                        <Select value={providerData.category} onValueChange={(val) => setProviderData({...providerData, category: val})}>
                          <SelectTrigger className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink">
                            <SelectValue placeholder="Select service category" />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-natural-clay">Experience Level</Label>
                        <Select value={providerData.experience} onValueChange={(val) => setProviderData({...providerData, experience: val})}>
                          <SelectTrigger className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink">
                            <SelectValue placeholder="Select experience" />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            <SelectItem value="1 Year">1 Year Experience</SelectItem>
                            <SelectItem value="2 Years">2 Years Experience</SelectItem>
                            <SelectItem value="3 Years">3 Years Experience</SelectItem>
                            <SelectItem value="5+ Years">5+ Years Experience</SelectItem>
                            <SelectItem value="10+ Years">10+ Years Experience</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {providerData.category === "Other" && (
                        <div className="space-y-1.5 sm:col-span-2 animate-in fade-in slide-in-from-top-1 duration-200">
                          <Label htmlFor="customCategory" className="text-xs font-bold uppercase tracking-wider text-natural-moss">Specify Custom Work Service</Label>
                          <Input 
                            id="customCategory"
                            placeholder="e.g. Pet Sitter, Yoga Instructor, Gardener, Cook" 
                            className="h-12 bg-natural-sand/20 border-natural-moss/40 focus:border-natural-moss rounded-xl"
                            value={customCategory}
                            onChange={e => setCustomCategory(e.target.value)}
                            required
                          />
                          <p className="text-[10px] text-natural-moss font-medium">Please enter your specialized neighborhood service.</p>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <Label htmlFor="city" className="text-xs font-bold uppercase tracking-wider text-natural-clay">City</Label>
                        <Input 
                          id="city"
                          placeholder="e.g. Bangalore" 
                          className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                          value={providerData.city}
                          onChange={e => setProviderData({...providerData, city: e.target.value})}
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="pincode" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Pin Code</Label>
                        <Input 
                          id="pincode"
                          placeholder="e.g. 560001" 
                          className="h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                          value={providerData.pincode}
                          onChange={e => setProviderData({...providerData, pincode: e.target.value})}
                          required
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="areaInput" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Areas of Service (Neighborhoods)</Label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                            <Input 
                              id="areaInput"
                              placeholder="e.g. Westwood, South Gate, Jayanagar" 
                              className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                              value={areaInput}
                              onChange={e => setAreaInput(e.target.value)}
                              onKeyDown={handleAreaKeyDown}
                            />
                          </div>
                          <Button 
                            type="button" 
                            onClick={handleAddArea} 
                            className="h-12 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl font-bold px-5"
                          >
                            Add
                          </Button>
                        </div>
                        
                        {/* Display Added Areas */}
                        {areas.length > 0 ? (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {areas.map((ar, idx) => (
                              <span 
                                key={idx} 
                                className="inline-flex items-center gap-1.5 px-3 py-1 bg-natural-moss/10 text-natural-moss text-xs font-semibold rounded-full border border-natural-moss/20 shadow-sm"
                              >
                                {ar}
                                <button 
                                  type="button" 
                                  onClick={() => handleRemoveArea(idx)} 
                                  className="text-natural-moss hover:text-red-600 font-bold text-sm leading-none focus:outline-none transition-colors"
                                  title="Remove Area"
                                >
                                  &times;
                                </button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[10px] text-red-500 font-semibold pt-1">Please type and add at least one specific neighborhood area.</p>
                        )}
                        <p className="text-[9px] text-natural-clay mt-1">Type each service neighborhood and click "Add". Multiple neighborhoods are supported.</p>
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="availability" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Availability Schedule</Label>
                        <div className="relative">
                          <Clock className="absolute left-4 top-3.5 h-5 w-5 text-natural-clay" />
                          <Input 
                            id="availability"
                            placeholder="e.g. Mon-Fri, 9:00 AM - 6:00 PM" 
                            className="pl-12 h-12 bg-natural-sand/20 border-natural-stone rounded-xl text-natural-ink"
                            value={providerData.availability}
                            onChange={e => setProviderData({...providerData, availability: e.target.value})}
                            required
                          />
                        </div>
                        <p className="text-[9px] text-natural-clay">Let clients know your available working hours.</p>
                      </div>
                    </div>

                    {/* Bio / Service description */}
                    <div className="space-y-1.5 pt-4">
                      <div className="flex justify-between items-center">
                        <Label htmlFor="bio" className="text-xs font-bold uppercase tracking-wider text-natural-clay">Service Description</Label>
                        <span className={`text-[10px] font-mono font-bold ${providerData.bio.length >= 380 ? "text-red-500 font-extrabold" : "text-natural-clay"}`}>
                          {providerData.bio.length} / 400 letters
                        </span>
                      </div>
                      <textarea 
                        id="bio"
                        maxLength={400}
                        className="w-full min-h-[120px] p-4 bg-natural-sand/20 border border-natural-stone rounded-xl focus:outline-none focus:ring-2 focus:ring-natural-moss/20 text-sm text-natural-ink leading-relaxed"
                        placeholder="Describe your expertise, past work quality, tools, and general client service guidelines (max 400 letters)..."
                        value={providerData.bio}
                        onChange={e => setProviderData({...providerData, bio: e.target.value.slice(0, 400)})}
                        required
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit / Error messages */}
              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-50 text-red-700 border border-red-200 text-sm flex items-start gap-3">
                  <AlertCircle size={20} className="shrink-0 text-red-500 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Please complete missing fields</p>
                    <p className="text-xs">{errorMsg}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="h-14 sm:w-1/3 rounded-xl text-md font-bold text-natural-clay hover:text-natural-moss hover:bg-natural-sand/40"
                  onClick={() => navigate("/")}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="h-14 flex-1 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-xl text-md font-bold shadow-xl shadow-natural-moss/20 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? "Finalizing Account..." : "Complete Enrollment & Launch Dashboard"} &rarr;
                </Button>
              </div>

            </div>

          </div>
        </form>

        {/* Success Dialog overlay */}
        <AnimatePresence>
          {showSuccessOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 50 }}
                className="max-w-md w-full bg-white rounded-[2.5rem] border border-natural-stone p-10 text-center space-y-8 shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-natural-moss via-natural-clay to-natural-moss animate-pulse" />
                
                <div className="h-24 w-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner border border-green-100">
                  <CheckCircle2 size={56} className="animate-bounce" />
                </div>

                <div className="space-y-4">
                  <h3 className="text-3xl font-serif font-bold text-natural-ink italic">Account Created!</h3>
                  <p className="text-sm text-natural-charcoal leading-relaxed">
                    Congratulations! Your professional service provider account has been created successfully. Welcome to the LocalLink community.
                  </p>
                  
                  <div className="p-4 rounded-xl bg-natural-sand/20 border border-natural-stone/50 space-y-1.5 text-left text-xs text-natural-charcoal font-sans">
                    <p className="font-bold text-natural-moss uppercase tracking-wider text-[10px] mb-1">Registration Summary</p>
                    <p><strong>Professional Name:</strong> {userData.displayName || "Local Pro"}</p>
                    <p><strong>Work Service Category:</strong> {providerData.category === "Other" ? customCategory : providerData.category || "General Pro"}</p>
                    <p><strong>City & Pin Code:</strong> {providerData.city}, {providerData.pincode}</p>
                    <p><strong>Service Locations:</strong> {areas.join(", ")}</p>
                    <p><strong>Verified Pro Status:</strong> <span className={wantsVerification ? "text-green-600 font-semibold" : "text-natural-clay font-medium"}>{wantsVerification ? "Active (Trial Badge)" : "Standard Profile"}</span></p>
                  </div>
                </div>

                <Button
                  className="w-full h-14 bg-natural-moss hover:bg-natural-moss/90 text-white rounded-2xl font-bold font-sans text-lg tracking-wide transition-all shadow-lg shadow-natural-moss/20"
                  onClick={() => {
                    navigate("/dashboard");
                  }}
                >
                  Go to Provider Dashboard &rarr;
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
