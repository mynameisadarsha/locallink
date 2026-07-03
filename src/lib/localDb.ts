import { UserProfile, ServiceProvider, ServiceRequest } from '../types';

export interface LocalUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
}

type AuthCallback = (user: LocalUser | null) => void;
const authListeners = new Set<AuthCallback>();

const KEYS = {
  CURRENT_USER: 'locallink_current_user',
  USERS: 'locallink_users',
  PROVIDERS: 'locallink_providers',
  REQUESTS: 'locallink_requests',
};

// Seed high-quality mock data for categories
const INITIAL_PROVIDERS: ServiceProvider[] = [
  {
    id: "sample_prov_1",
    uid: "sample_prov_1",
    name: "Aarav Sharma",
    photoURL: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?q=80&w=400&h=400&fit=crop",
    category: "Plumbers",
    bio: "Experienced plumber with 8+ years fixing pipe leaks, bathroom fitting, and kitchen clogging issues in the neighborhood.",
    availability: "Mon-Sat, 8:00 AM - 6:00 PM",
    area: "Indiranagar, Bangalore",
    pincode: "560038",
    city: "Bangalore",
    areas: ["Indiranagar", "Domlur", "Halasuru"],
    experience: "8 years",
    verified: true,
    rating: 4.8,
    reviewCount: 24,
    hourlyRate: 40,
    skills: ["Drain cleaning", "Leak repair", "Pipe fitting", "Water heater repair"],
    email: "aarav.sharma@example.com",
    phoneNumber: "+919876543210"
  },
  {
    id: "sample_prov_2",
    uid: "sample_prov_2",
    name: "Priya Patel",
    photoURL: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&h=400&fit=crop",
    category: "Beautician",
    bio: "Professional bridal and casual makeup artist and hairstylist. Certified organic skin treatments.",
    availability: "Everyday, 9:00 AM - 8:00 PM",
    area: "Koramangala, Bangalore",
    pincode: "560034",
    city: "Bangalore",
    areas: ["Koramangala", "HSR Layout", "BTM Layout"],
    experience: "5 years",
    verified: true,
    rating: 4.9,
    reviewCount: 38,
    hourlyRate: 50,
    skills: ["Bridal Makeup", "Facials", "Hair Styling", "Waxing", "Threading"],
    email: "priya.patel@example.com",
    phoneNumber: "+919876543211"
  },
  {
    id: "sample_prov_3",
    uid: "sample_prov_3",
    name: "Rohan Das",
    photoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&fit=crop",
    category: "Electricians",
    bio: "Licensed residential electrician. Specialist in short circuits, home wiring, smart appliance installs, and ceiling fans.",
    availability: "24/7 Emergency Service",
    area: "Whitefield, Bangalore",
    pincode: "560066",
    city: "Bangalore",
    areas: ["Whitefield", "Marathahalli", "Kadugodi"],
    experience: "10 years",
    verified: true,
    rating: 4.7,
    reviewCount: 42,
    hourlyRate: 35,
    skills: ["Wiring", "Short circuit repair", "Appliance setup", "Inverter repair"],
    email: "rohan.das@example.com",
    phoneNumber: "+919876543212"
  },
  {
    id: "sample_prov_4",
    uid: "sample_prov_4",
    name: "Sunita Reddy",
    photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&h=400&fit=crop",
    category: "Helpers",
    bio: "Friendly local helper for elderly assistance, grocery shopping, meal prep, and light housekeeping. Reliable and vetted.",
    availability: "Mon-Fri, 10:00 AM - 4:00 PM",
    area: "Jayanagar, Bangalore",
    pincode: "560041",
    city: "Bangalore",
    areas: ["Jayanagar", "JP Nagar", "Basavanagudi"],
    experience: "3 years",
    verified: false,
    rating: 4.6,
    reviewCount: 12,
    hourlyRate: 20,
    skills: ["Elderly care", "Groceries", "Housekeeping", "Cooking"],
    email: "sunita.reddy@example.com",
    phoneNumber: "+919876543213"
  }
];

// Lists for Dynamic Generation
const FIRST_NAMES_MALE = ["Amit", "Rahul", "Vijay", "Rajesh", "Sanjay", "Anil", "Vikram", "Suresh", "Ramesh", "Karan", "Arjun", "Deepak", "Sunil", "Manoj", "Alok", "Dev", "Yash", "Rohan", "Kabir", "Arav"];
const FIRST_NAMES_FEMALE = ["Pooja", "Sunita", "Anjali", "Neha", "Kiran", "Meena", "Ritu", "Deepa", "Jyoti", "Shalini", "Preeti", "Kavita", "Sita", "Geeta", "Rekha", "Nisha", "Riya", "Aanya", "Ishita", "Tanu"];
const LAST_NAMES = ["Sharma", "Verma", "Kumar", "Singh", "Yadav", "Patel", "Joshi", "Das", "Reddy", "Nair", "Choudhury", "Gupta", "Mehta", "Rao", "Mishra", "Pillai", "Bose", "Sen", "Joshi", "Deshmukh"];

const PHOTOS_MALE = [
  "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=400&h=400&fit=crop"
];

const PHOTOS_FEMALE = [
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&h=400&fit=crop"
];

const CITY_AREAS: Record<string, { area: string; pincode: string; areas: string[] }> = {
  "Bangalore": { area: "Jayanagar, Bangalore", pincode: "560041", areas: ["Jayanagar", "JP Nagar", "Basavanagudi", "Indiranagar", "Koramangala"] },
  "Mumbai": { area: "Bandra West, Mumbai", pincode: "400050", areas: ["Bandra", "Khar", "Andheri", "Juhu", "Colaba"] },
  "Delhi": { area: "Connaught Place, Delhi", pincode: "110001", areas: ["Connaught Place", "Saket", "Karol Bagh", "Rajouri Garden", "Vasant Kunj"] },
  "Chennai": { area: "Adyar, Chennai", pincode: "600020", areas: ["Adyar", "Mylapore", "Velachery", "T Nagar", "Nungambakkam"] },
  "Kolkata": { area: "Salt Lake, Kolkata", pincode: "700091", areas: ["Salt Lake", "New Town", "Gariahat", "Park Street", "Howrah"] },
  "Hyderabad": { area: "Gachibowli, Hyderabad", pincode: "500032", areas: ["Gachibowli", "Madhapur", "Jubilee Hills", "Banjara Hills", "Kondapur"] },
  "Pune": { area: "Koregaon Park, Pune", pincode: "411001", areas: ["Koregaon Park", "Kalyani Nagar", "Viman Nagar", "Kothrud", "Aundh"] },
  "Ahmedabad": { area: "Satellite, Ahmedabad", pincode: "380015", areas: ["Satellite", "Bodakdev", "C G Road", "Vastrapur", "Prahlad Nagar"] },
  "Gurgaon": { area: "DLF Phase 3, Gurgaon", pincode: "122002", areas: ["DLF Phase 3", "Sector 56", "Sector 45", "Sohna Road", "Golf Course Road"] },
  "Noida": { area: "Sector 62, Noida", pincode: "201301", areas: ["Sector 62", "Sector 18", "Sector 15", "Sector 50", "Sector 137"] },
  "Jaipur": { area: "Malviya Nagar, Jaipur", pincode: "302017", areas: ["Malviya Nagar", "Vaishali Nagar", "C Scheme", "Mansarovar", "Raja Park"] }
};

const CATEGORY_DETAILS: Record<string, {
  isFemale: boolean;
  bios: string[];
  skills: string[];
  baseRate: number;
  experienceRange: [number, number];
}> = {
  "Labours": {
    isFemale: false,
    bios: [
      "Hardworking helper for loading, unloading, construction site help, shifting, and manual farm/garden work.",
      "Reliable physical worker with high stamina. Expert in bricklaying help, lifting bulky goods, and house shifting."
    ],
    skills: ["Heavy lifting", "Loading & Unloading", "Digging", "Shifting help", "Material handling"],
    baseRate: 15,
    experienceRange: [2, 10]
  },
  "Helpers": {
    isFemale: true,
    bios: [
      "Attentive and caring helper for domestic needs, elderly care assistance, grocery shopping, and light cooking.",
      "Dedicated home companion and housekeeping helper. Trustworthy, friendly, and willing to assist with day-to-day household errands."
    ],
    skills: ["Elderly care", "Grocery shopping", "Meal prep", "Housekeeping", "Child supervision"],
    baseRate: 18,
    experienceRange: [3, 12]
  },
  "Drivers": {
    isFemale: false,
    bios: [
      "Professional personal chauffeur with a clean driving record and valid commercial/private license. Punctual and safe driver.",
      "Experienced city and highway driver. Well-versed with local traffic rules, GPS navigation, and vehicle maintenance."
    ],
    skills: ["SUV driving", "Automatic/Manual", "Outstation trips", "Night driving", "Valet parking"],
    baseRate: 25,
    experienceRange: [5, 15]
  },
  "Gym Trainers": {
    isFemale: false,
    bios: [
      "Certified personal fitness coach and nutritionist. Specialized in weight loss, strength training, and muscle-building routines.",
      "Enthusiastic bodybuilding and yoga trainer. Ready to guide you with customized workout plans and clean diet guidance."
    ],
    skills: ["Cardio", "Strength training", "Diet planning", "Yoga", "HIIT", "Weight management"],
    baseRate: 35,
    experienceRange: [4, 9]
  },
  "Beautician": {
    isFemale: true,
    bios: [
      "Licensed aesthetician and skin specialist. Offering home salon services, organic facials, waxing, and hair treatments.",
      "Expert beauty therapist with a passion for skincare. Well-trained in body polishing, manicures, and modern hair styling."
    ],
    skills: ["Facials", "Waxing", "Hair massage", "Manicure & Pedicure", "Skin analysis"],
    baseRate: 28,
    experienceRange: [3, 8]
  },
  "Makeup Artist": {
    isFemale: true,
    bios: [
      "Professional bridal, reception, and party makeup specialist. Uses premium, skin-safe products for long-lasting glamour.",
      "Creative makeup and hair styling expert. Custom modern, traditional, or minimal looks for shoots and family events."
    ],
    skills: ["Bridal Makeup", "Party Glam", "HD Makeup", "Airbrush technique", "Saree draping"],
    baseRate: 45,
    experienceRange: [4, 10]
  },
  "Electricians": {
    isFemale: false,
    bios: [
      "Licensed residential electrician. Expert in home rewiring, finding short circuits, mounting TVs, and fixing faulty wiring.",
      "Skillful electrician for immediate repairs. Specialized in inverter setups, smart home fittings, and appliance servicing."
    ],
    skills: ["Home wiring", "Inverter setup", "Appliance install", "Short circuit triage", "Switchboard repairs"],
    baseRate: 22,
    experienceRange: [4, 14]
  },
  "Plumbers": {
    isFemale: false,
    bios: [
      "Dedicated plumbing engineer with expertise in locating hidden water pipe leaks, drainage blockages, and installing premium bath fixtures.",
      "Professional local plumber. Specialized in water tank cleaning, pump installation, and emergency clogged sink clearing."
    ],
    skills: ["Drain cleaning", "Pipe leak repair", "Bathroom fixtures", "Water pump repairs", "Clogged line repair"],
    baseRate: 20,
    experienceRange: [3, 11]
  },
  "Technicians": {
    isFemale: false,
    bios: [
      "Certified appliance technician. Fast diagnostic and repair service for AC units, refrigerators, and washing machines.",
      "Expert microwave, TV, and home theatre setup specialist. High-quality repairs with authentic spare replacement parts."
    ],
    skills: ["AC servicing", "Fridge repair", "Washing machine repair", "TV wall mount", "Audio calibration"],
    baseRate: 30,
    experienceRange: [5, 12]
  },
  "Carpenters": {
    isFemale: false,
    bios: [
      "Artisan carpenter. Skilled in modular kitchen installation, wooden furniture assembly, sofa repair, and cabinet work.",
      "Prompt wood technician for door locks, creaking hinges, bed assembly, and custom cabinet/shelf crafting."
    ],
    skills: ["Furniture assembly", "Modular kitchen", "Door lock repair", "Sofa upholstery", "Cabinet making"],
    baseRate: 24,
    experienceRange: [5, 16]
  },
  "Cleaners": {
    isFemale: true,
    bios: [
      "Deep cleaning expert for kitchens, bathrooms, and entire homes. Uses eco-friendly disinfectants and sanitizing agents.",
      "Professional house cleaner. Efficient stain removal, sofa shampooing, balcony washing, and carpet vacuuming."
    ],
    skills: ["Deep cleaning", "Sofa shampooing", "Bathroom sanitizing", "Window washing", "Floor polishing"],
    baseRate: 16,
    experienceRange: [2, 7]
  },
  "Other": {
    isFemale: false,
    bios: [
      "Versatile neighborhood handyman and general tasks technician. Always ready to help with custom odd jobs around the house.",
      "Professional multi-tasker. Offering packing help, pet walking, custom errands, and small repairs."
    ],
    skills: ["Handyman services", "Pet care", "Packing & Moving help", "Errand running", "Home organization"],
    baseRate: 20,
    experienceRange: [3, 10]
  }
};

function generateDummyProviders(): ServiceProvider[] {
  const providers: ServiceProvider[] = [];
  const cities = Object.keys(CITY_AREAS);
  const categories = Object.keys(CATEGORY_DETAILS);

  // Simple LCG pseudo-random seed to keep generation stable and realistic
  let seed = 101;
  function random(): number {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }
  function randomElement<T>(arr: T[]): T {
    return arr[Math.floor(random() * arr.length)];
  }

  cities.forEach((city) => {
    categories.forEach((category) => {
      const config = CATEGORY_DETAILS[category];
      const isFemale = config.isFemale;
      const firstName = isFemale ? randomElement(FIRST_NAMES_FEMALE) : randomElement(FIRST_NAMES_MALE);
      const lastName = randomElement(LAST_NAMES);
      const fullName = `${firstName} ${lastName}`;
      
      const photoPool = isFemale ? PHOTOS_FEMALE : PHOTOS_MALE;
      const photoURL = randomElement(photoPool);
      
      const bio = randomElement(config.bios);
      const minExp = config.experienceRange[0];
      const maxExp = config.experienceRange[1];
      const experienceYears = Math.floor(random() * (maxExp - minExp + 1)) + minExp;
      const hourlyRate = config.baseRate + Math.floor(random() * 8) - 4; // slight fluctuation
      
      const cityLoc = CITY_AREAS[city];
      const rating = parseFloat((4.4 + random() * 0.5).toFixed(1));
      const reviewCount = Math.floor(random() * 35) + 8;
      
      const categoryIdSafe = category.toLowerCase().replace(/[^a-z0-9]/g, "_");
      const cityIdSafe = city.toLowerCase().replace(/[^a-z0-9]/g, "_");
      const uid = `dummy_${cityIdSafe}_${categoryIdSafe}`;

      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(random() * 90) + 10}@example.com`;
      const phoneNumber = `+91${Math.floor(6000000000 + random() * 4000000000)}`;

      providers.push({
        id: uid,
        uid: uid,
        name: fullName,
        photoURL,
        category,
        bio,
        availability: "Mon-Sat, 9:00 AM - 7:00 PM",
        area: cityLoc.area,
        pincode: cityLoc.pincode,
        city: city,
        areas: cityLoc.areas,
        experience: `${experienceYears} years`,
        verified: random() > 0.35,
        rating,
        reviewCount,
        hourlyRate,
        skills: config.skills,
        email,
        phoneNumber
      });
    });
  });

  return providers;
}

const INITIAL_REQUESTS: ServiceRequest[] = [
  {
    requestId: "sample_req_1",
    customerId: "sample_cust_1",
    status: "PENDING",
    category: "Plumbers",
    description: "Main water bypass leak in kitchen sink. Need urgent repair as it is flooding.",
    location: "Indiranagar Flat 4B, Bangalore",
    scheduledAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  },
  {
    requestId: "sample_req_2",
    customerId: "sample_cust_2",
    providerId: "sample_prov_1",
    status: "ACCEPTED",
    category: "Plumbers",
    description: "Bathroom tap replacement and washbasin clogging fix.",
    location: "Koramangala Block 3, Bangalore",
    scheduledAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  }
];

function initStorage() {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify({}));
  }
  
  // Load or initialize providers list
  const storedProvidersStr = localStorage.getItem(KEYS.PROVIDERS);
  let storedProviders: Record<string, ServiceProvider> = {};
  if (storedProvidersStr) {
    try {
      storedProviders = JSON.parse(storedProvidersStr);
    } catch (e) {
      storedProviders = {};
    }
  }

  // Generate dynamic dummy providers across all combinations of cities & service sectors
  const generated = generateDummyProviders();
  const allInitial = [...INITIAL_PROVIDERS, ...generated];
  
  let updated = false;
  allInitial.forEach(prov => {
    // If the provider doesn't exist yet, or is missing a city, email, or phoneNumber, update it
    if (!storedProviders[prov.uid] || !storedProviders[prov.uid].city || !storedProviders[prov.uid].phoneNumber || !storedProviders[prov.uid].email) {
      storedProviders[prov.uid] = prov;
      updated = true;
    }
  });

  if (!storedProvidersStr || updated) {
    localStorage.setItem(KEYS.PROVIDERS, JSON.stringify(storedProviders));
  }

  if (!localStorage.getItem(KEYS.REQUESTS)) {
    localStorage.setItem(KEYS.REQUESTS, JSON.stringify(
      INITIAL_REQUESTS.reduce((acc, req) => ({ ...acc, [req.requestId]: req }), {})
    ));
  }
}
initStorage();

export const localDb = {
  // --- AUTH FLOWS ---
  getCurrentUser(): LocalUser | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(KEYS.CURRENT_USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  onAuthStateChanged(callback: AuthCallback) {
    authListeners.add(callback);
    callback(this.getCurrentUser());
    return () => {
      authListeners.delete(callback);
    };
  },

  notifyListeners() {
    const user = this.getCurrentUser();
    authListeners.forEach(listener => listener(user));
  },

  async signUpWithEmail(email: string): Promise<LocalUser> {
    const uid = 'user_' + Math.random().toString(36).substring(2, 11);
    const newUser: LocalUser = {
      uid,
      email,
      displayName: email.split('@')[0],
      photoURL: null,
      phoneNumber: null
    };
    
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(newUser));
    this.notifyListeners();
    return newUser;
  },

  async signInWithEmail(email: string): Promise<LocalUser> {
    const uid = 'user_' + Math.random().toString(36).substring(2, 11);
    const user: LocalUser = {
      uid,
      email,
      displayName: email.split('@')[0],
      photoURL: null,
      phoneNumber: null
    };
    
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    this.notifyListeners();
    return user;
  },

  async signInWithGoogle(): Promise<LocalUser> {
    const uid = 'google_user_' + Math.random().toString(36).substring(2, 11);
    const user: LocalUser = {
      uid,
      email: 'local.neighbor@gmail.com',
      displayName: 'Local Neighbor',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&h=150&fit=crop',
      phoneNumber: null
    };
    
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    this.notifyListeners();
    return user;
  },

  async signInWithPhone(phoneNumber: string): Promise<LocalUser> {
    const uid = 'phone_user_' + Math.random().toString(36).substring(2, 11);
    const user: LocalUser = {
      uid,
      email: null,
      displayName: 'Phone User',
      photoURL: null,
      phoneNumber
    };
    
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    this.notifyListeners();
    return user;
  },

  async signInAsGuest(details: { name: string; email: string; phoneNumber: string; city: string }): Promise<LocalUser> {
    const uid = 'guest_' + Math.random().toString(36).substring(2, 11);
    const user: LocalUser = {
      uid,
      email: details.email,
      displayName: details.name,
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&h=150&fit=crop',
      phoneNumber: details.phoneNumber
    };
    
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    
    const guestProfile: UserProfile = {
      uid,
      email: details.email,
      displayName: details.name,
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&h=150&fit=crop',
      role: 'USER' as const,
      phoneNumber: details.phoneNumber,
      city: details.city,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '{}');
    users[uid] = guestProfile;
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));

    this.notifyListeners();
    return user;
  },

  async logOut() {
    localStorage.removeItem(KEYS.CURRENT_USER);
    this.notifyListeners();
  },

  // --- USER PROFILES ---
  async getProfile(uid: string): Promise<UserProfile | null> {
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '{}');
    return users[uid] || null;
  },

  async setProfile(uid: string, profile: UserProfile): Promise<void> {
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '{}');
    users[uid] = profile;
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  // --- SERVICE PROVIDERS ---
  async getProviders(category?: string): Promise<ServiceProvider[]> {
    const provsMap = JSON.parse(localStorage.getItem(KEYS.PROVIDERS) || '{}');
    const provsList = Object.values(provsMap) as ServiceProvider[];
    if (category && category !== 'All') {
      return provsList.filter(p => p.category === category);
    }
    return provsList;
  },

  async getProvider(uid: string): Promise<ServiceProvider | null> {
    const provsMap = JSON.parse(localStorage.getItem(KEYS.PROVIDERS) || '{}');
    return provsMap[uid] || null;
  },

  async setProvider(uid: string, provider: Partial<ServiceProvider>): Promise<void> {
    const provsMap = JSON.parse(localStorage.getItem(KEYS.PROVIDERS) || '{}');
    const existing = provsMap[uid] || {};
    provsMap[uid] = {
      id: uid,
      uid: uid,
      name: provider.name || existing.name || 'Service Pro',
      photoURL: provider.photoURL || existing.photoURL || '',
      category: provider.category || existing.category || 'Other',
      bio: provider.bio || existing.bio || '',
      availability: provider.availability || existing.availability || '',
      area: provider.area || existing.area || '',
      pincode: provider.pincode || existing.pincode || '',
      areas: provider.areas || existing.areas || [],
      experience: provider.experience || existing.experience || '',
      verified: provider.verified !== undefined ? provider.verified : (existing.verified || false),
      rating: existing.rating || 5,
      reviewCount: existing.reviewCount || 0,
      hourlyRate: provider.hourlyRate || existing.hourlyRate || 25,
      skills: provider.skills || existing.skills || [],
    };
    localStorage.setItem(KEYS.PROVIDERS, JSON.stringify(provsMap));
  },

  // --- SERVICE REQUESTS ---
  async getRequests(): Promise<ServiceRequest[]> {
    const reqMap = JSON.parse(localStorage.getItem(KEYS.REQUESTS) || '{}');
    return Object.values(reqMap) as ServiceRequest[];
  },

  async addRequest(request: Partial<ServiceRequest>): Promise<ServiceRequest> {
    const reqMap = JSON.parse(localStorage.getItem(KEYS.REQUESTS) || '{}');
    const requestId = 'req_' + Math.random().toString(36).substring(2, 11);
    const newRequest: ServiceRequest = {
      requestId,
      customerId: request.customerId || 'anonymous',
      providerId: request.providerId,
      status: request.status || 'PENDING',
      category: request.category || 'Other',
      description: request.description || '',
      scheduledAt: request.scheduledAt || new Date().toISOString(),
      location: request.location || '',
      createdAt: new Date().toISOString(),
    };
    reqMap[requestId] = newRequest;
    localStorage.setItem(KEYS.REQUESTS, JSON.stringify(reqMap));
    return newRequest;
  },

  async updateRequest(requestId: string, updates: Partial<ServiceRequest>): Promise<void> {
    const reqMap = JSON.parse(localStorage.getItem(KEYS.REQUESTS) || '{}');
    if (reqMap[requestId]) {
      reqMap[requestId] = {
        ...reqMap[requestId],
        ...updates
      };
      localStorage.setItem(KEYS.REQUESTS, JSON.stringify(reqMap));
    }
  }
};
