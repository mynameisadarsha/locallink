import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile, UserRole, ServiceProvider } from '../types';
import { localDb, LocalUser } from './localDb';

interface AuthContextType {
  user: LocalUser | null;
  profile: UserProfile | null;
  providerProfile: ServiceProvider | null;
  loading: boolean;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  createProfile: (role: UserRole, userData?: Partial<UserProfile>, providerData?: Partial<ServiceProvider>) => Promise<void>;
  signInAsGuest: (details: { name: string; email: string; phoneNumber: string; city: string }) => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  providerProfile: null,
  loading: true,
  selectedCity: "All Cities",
  setSelectedCity: () => {},
  createProfile: async () => {},
  signInAsGuest: async () => {},
  logOut: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [providerProfile, setProviderProfile] = useState<ServiceProvider | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCityState] = useState<string>(() => {
    return localStorage.getItem('locallink_selected_city') || 'All Cities';
  });

  const setSelectedCity = (city: string) => {
    setSelectedCityState(city);
    localStorage.setItem('locallink_selected_city', city);
  };

  useEffect(() => {
    const unsubscribe = localDb.onAuthStateChanged(async (localUser) => {
      setUser(localUser);
      if (localUser) {
        const userProfileData = await localDb.getProfile(localUser.uid);
        if (userProfileData) {
          setProfile(userProfileData);
          if (userProfileData.role === 'PROVIDER') {
            const providerData = await localDb.getProvider(localUser.uid);
            if (providerData) {
              setProviderProfile(providerData);
            }
          }
        } else {
          setProfile(null);
          setProviderProfile(null);
        }
      } else {
        setProfile(null);
        setProviderProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const createProfile = async (role: UserRole, userData?: Partial<UserProfile>, providerData?: Partial<ServiceProvider>) => {
    if (!user) return;
    
    const existingData = await localDb.getProfile(user.uid);

    const newProfile: UserProfile = {
      uid: user.uid,
      email: userData?.email || user.email || existingData?.email || '',
      displayName: userData?.displayName || user.displayName || existingData?.displayName || 'User',
      photoURL: userData?.photoURL || user.photoURL || existingData?.photoURL || '',
      role: role,
      createdAt: existingData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (userData?.phoneNumber || existingData?.phoneNumber) {
      newProfile.phoneNumber = userData?.phoneNumber || existingData?.phoneNumber;
    }
    if (userData?.dob || existingData?.dob) {
      newProfile.dob = userData?.dob || existingData?.dob;
    }
    if (userData?.aadharId || existingData?.aadharId) {
      newProfile.aadharId = userData?.aadharId || existingData?.aadharId;
    }
    
    await localDb.setProfile(user.uid, newProfile);
    setProfile(newProfile);

    if (role === 'PROVIDER' && providerData) {
      const existingProv = await localDb.getProvider(user.uid);

      const newProvider: ServiceProvider = {
        id: user.uid,
        uid: user.uid,
        name: newProfile.displayName,
        photoURL: newProfile.photoURL,
        category: providerData.category || existingProv?.category || 'Other',
        bio: providerData.bio || existingProv?.bio || '',
        availability: providerData.availability || existingProv?.availability || '',
        area: providerData.area || existingProv?.area || '',
        pincode: providerData.pincode || existingProv?.pincode || '',
        city: providerData.city || existingProv?.city || '',
        areas: providerData.areas || existingProv?.areas || [],
        experience: providerData.experience || existingProv?.experience || '',
        verified: providerData.verified !== undefined ? providerData.verified : (existingProv?.verified || false),
        rating: existingProv?.rating || 5,
        reviewCount: existingProv?.reviewCount || 0,
        hourlyRate: providerData.hourlyRate || existingProv?.hourlyRate || 0,
        skills: providerData.skills || existingProv?.skills || [],
      };
      
      await localDb.setProvider(user.uid, newProvider);
      setProviderProfile(newProvider);
    }
  };

  const signInAsGuest = async (details: { name: string; email: string; phoneNumber: string; city: string }) => {
    await localDb.signInAsGuest(details);
  };

  const logOut = async () => {
    await localDb.logOut();
  };

  return (
    <AuthContext.Provider value={{ user, profile, providerProfile, loading, selectedCity, setSelectedCity, createProfile, signInAsGuest, logOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
