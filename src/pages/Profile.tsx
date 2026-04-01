import { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { User, Mail, Link as LinkIcon, Globe, Camera, Save, Loader2, Plus, X, LayoutDashboard, Share, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { db, auth, storage } from '@/firebase';
import { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { onAuthStateChanged } from 'firebase/auth';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  bio: string;
  profilePicUrl: string;
  piWalletAddress: string;
  externalLinks: string[];
  role: string;
  viewCount: number;
  createdAt?: any;
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function Profile() {
  const { uid: paramUid } = useParams();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newLink, setNewLink] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isOwnProfile = !paramUid || (auth.currentUser && paramUid === auth.currentUser.uid);

  useEffect(() => {
    const fetchProfile = async (uid: string) => {
      try {
        // If it's not own profile, increment view count
        if (!isOwnProfile) {
          const profileRef = doc(db, 'profiles', uid);
          await updateDoc(profileRef, {
            viewCount: increment(1)
          }).catch(async (err) => {
            // If document doesn't exist yet, we might need to handle it
            // But usually, it should exist if they are viewing it
            console.warn("Could not increment view count:", err);
          });
        }

        const docRef = doc(db, isOwnProfile ? 'users' : 'profiles', uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else if (isOwnProfile) {
          // Initialize profile if it's own and doesn't exist
          const initialProfile: UserProfile = {
            uid: uid,
            displayName: auth.currentUser?.displayName || '',
            email: auth.currentUser?.email || '',
            bio: '',
            profilePicUrl: auth.currentUser?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
            piWalletAddress: '',
            externalLinks: [],
            role: 'user',
            viewCount: 0
          };
          setProfile(initialProfile);
          
          // Also create the public profile document immediately so it can be viewed/tracked
          const { email, piWalletAddress, ...publicProfile } = initialProfile;
          await setDoc(doc(db, 'profiles', uid), {
            ...publicProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          }, { merge: true });
        } else {
          toast.error("Profile not found");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    if (paramUid) {
      fetchProfile(paramUid);
    } else {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
          fetchProfile(user.uid);
        } else {
          setLoading(false);
        }
      });
      return () => unsubscribe();
    }
  }, [paramUid, isOwnProfile]);

  const handleSave = async () => {
    if (!profile || !auth.currentUser || !isOwnProfile) return;

    // Validation
    if (!profile.displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }
    if (profile.displayName.length > 50) {
      toast.error('Display name must be 50 characters or less');
      return;
    }
    if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (profile.bio.length > 500) {
      toast.error('Bio must be 500 characters or less');
      return;
    }
    if (profile.piWalletAddress && !/^G[A-Z2-7]{55}$/.test(profile.piWalletAddress)) {
      toast.error('Invalid Pi wallet address format. It must start with "G" followed by 55 characters (A-Z, 2-7).');
      return;
    }
    
    setSaving(true);
    try {
      // Update private user document
      await setDoc(doc(db, 'users', auth.currentUser.uid), {
        ...profile,
        createdAt: profile.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      // Update public profile document (excluding PII)
      const { email, piWalletAddress, ...publicProfile } = profile;
      await setDoc(doc(db, 'profiles', auth.currentUser.uid), {
        ...publicProfile,
        createdAt: profile.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast.success("Profile updated successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}`);
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!profile) return;
    
    const shareUrl = `${window.location.origin}/profile/${profile.uid}`;
    const shareData = {
      title: `${profile.displayName || 'User'}'s Profile - Bankesie`,
      text: `Check out ${profile.displayName || 'this'} profile on Bankesie Digital Goods!`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Profile link copied to clipboard!");
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error("Error sharing profile:", error);
        toast.error("Failed to share profile");
      }
    }
  };

  const addLink = () => {
    const trimmedLink = newLink.trim();
    if (!trimmedLink || !profile) return;
    
    if (profile.externalLinks.includes(trimmedLink)) {
      toast.error("This link is already added");
      return;
    }

    if (profile.externalLinks.length >= 5) {
      toast.error("Maximum 5 links allowed");
      return;
    }
    if (!trimmedLink.startsWith('http')) {
      toast.error("Link must start with http:// or https://");
      return;
    }
    
    setProfile({
      ...profile,
      externalLinks: [...profile.externalLinks, trimmedLink]
    });
    setNewLink('');
  };

  const removeLink = (index: number) => {
    if (!profile) return;
    const updatedLinks = profile.externalLinks.filter((_, i) => i !== index);
    setProfile({ ...profile, externalLinks: updatedLinks });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser || !profile) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB');
      return;
    }

    setUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${auth.currentUser.uid}/avatar`);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      
      setProfile({ ...profile, profilePicUrl: downloadUrl });
      toast.success('Image uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image. Please check storage permissions.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-pi-purple" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-pi-dark">Please sign in to view your profile</h2>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <header className="flex flex-col md:flex-row items-center gap-8 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-pi-purple/10 bg-gray-100 relative">
              <img 
                src={profile.profilePicUrl} 
                alt={profile.displayName ? `${profile.displayName}'s profile picture` : "Profile picture"}
                className={cn("w-full h-full object-cover", uploading && "opacity-50")}
                referrerPolicy="no-referrer"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-pi-purple" />
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || !isOwnProfile}
              className="absolute bottom-0 right-0 p-2 bg-pi-purple text-white rounded-full shadow-lg hover:scale-110 transition-transform disabled:opacity-50 disabled:hover:scale-100 md:hidden"
              title="Change Photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          {isOwnProfile && (
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="hidden md:flex items-center gap-2 text-xs font-bold text-pi-purple hover:text-pi-purple/80 transition-colors"
            >
              {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
              Change Photo
            </button>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left space-y-2">
          <h1 className="text-3xl font-black text-pi-dark">{profile.displayName || 'Unnamed User'}</h1>
          {isOwnProfile && (
            <p className="text-gray-500 flex items-center justify-center md:justify-start gap-2">
              <Mail className="w-4 h-4" />
              {profile.email}
            </p>
          )}
          <div className="flex items-center justify-center md:justify-start gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-pi-purple/10 text-pi-purple rounded-lg text-xs font-bold uppercase tracking-widest">
              {profile.role}
            </div>
            <div className="flex items-center gap-1.5 text-gray-400 text-sm font-medium">
              <Eye className="w-4 h-4" />
              <span>{profile.viewCount || 0} views</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full md:w-auto">
          {isOwnProfile && (
            <button 
              onClick={handleShare}
              className="px-8 py-3 bg-white text-pi-dark border border-gray-100 font-bold rounded-2xl hover:bg-gray-50 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <Share className="w-4 h-4" />
              Share Profile
            </button>
          )}

          {profile.role === 'creator' && isOwnProfile && (
            <Link 
              to="/dashboard"
              className="px-8 py-3 bg-pi-dark text-white font-bold rounded-2xl hover:bg-pi-dark/90 transition-all shadow-lg shadow-pi-dark/20 flex items-center justify-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              Creator Dashboard
            </Link>
          )}
          
          {isOwnProfile && (
            <button 
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-3 bg-pi-purple text-white font-bold rounded-2xl hover:bg-pi-purple/90 transition-all shadow-lg shadow-pi-purple/20 flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Basic Info */}
          <section className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-pi-dark flex items-center gap-2">
              <User className="w-5 h-5 text-pi-purple" />
              {isOwnProfile ? 'Basic Information' : 'About'}
            </h2>
            
            <div className="space-y-4">
              {isOwnProfile ? (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Display Name</label>
                    <input 
                      type="text" 
                      value={profile.displayName}
                      onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                      placeholder="Your public name"
                      maxLength={50}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all"
                    />
                    <p className="text-[10px] text-gray-400 text-right">{profile.displayName.length}/50</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
                    <input 
                      type="email" 
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      placeholder="your@email.com"
                      className={cn(
                        "w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 outline-none transition-all",
                        profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
                          ? "border-red-300 focus:ring-red-500/20 focus:border-red-500"
                          : "border-gray-100 focus:ring-pi-purple/20 focus:border-pi-purple"
                      )}
                    />
                    {profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) && (
                      <p className="text-[10px] text-red-500 px-1">Please enter a valid email address.</p>
                    )}
                  </div>
                </>
              ) : null}
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bio</label>
                {isOwnProfile ? (
                  <>
                    <textarea 
                      rows={4}
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      placeholder="Tell the community about yourself..."
                      maxLength={500}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all resize-none"
                    />
                    <p className="text-[10px] text-gray-400 text-right">{profile.bio.length}/500</p>
                  </>
                ) : (
                  <p className="text-gray-600 leading-relaxed">{profile.bio || 'No bio provided.'}</p>
                )}
              </div>

              {isOwnProfile && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Globe className="w-3 h-3" />
                    Pi Wallet Address
                  </label>
                  <input 
                    type="text" 
                    value={profile.piWalletAddress}
                    onChange={(e) => setProfile({ ...profile, piWalletAddress: e.target.value.toUpperCase() })}
                    placeholder="G..."
                    maxLength={56}
                    className={cn(
                      "w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 outline-none transition-all font-mono text-sm",
                      profile.piWalletAddress && !/^G[A-Z2-7]{55}$/.test(profile.piWalletAddress)
                        ? "border-red-300 focus:ring-red-500/20 focus:border-red-500"
                        : "border-gray-100 focus:ring-pi-purple/20 focus:border-pi-purple"
                    )}
                  />
                  <div className="flex justify-between items-center px-1">
                    <p className={cn(
                      "text-[10px]",
                      profile.piWalletAddress && !/^G[A-Z2-7]{55}$/.test(profile.piWalletAddress)
                        ? "text-red-500"
                        : "text-gray-400"
                    )}>
                      {profile.piWalletAddress && !/^G[A-Z2-7]{55}$/.test(profile.piWalletAddress)
                        ? "Invalid format: Must be G + 55 chars (A-Z, 2-7)"
                        : "Your public Pi wallet address for receiving payments."}
                    </p>
                    <p className="text-[10px] text-gray-400">{profile.piWalletAddress.length}/56</p>
                  </div>
                </div>
              )}

              {isOwnProfile && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Profile Picture URL</label>
                  <input 
                    type="url" 
                    value={profile.profilePicUrl}
                    onChange={(e) => setProfile({ ...profile, profilePicUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all"
                  />
                </div>
              )}

              {isOwnProfile && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account Role</label>
                  <select 
                    value={profile.role}
                    onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                    disabled={profile.role !== 'admin' && auth.currentUser?.email !== 'bankesieanthony@gmail.com'}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-pi-purple outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
                  >
                    <option value="user">User</option>
                    <option value="creator">Creator</option>
                    <option value="admin">Admin</option>
                  </select>
                  {(profile.role !== 'admin' && auth.currentUser?.email !== 'bankesieanthony@gmail.com') && (
                    <p className="text-[10px] text-gray-400 px-1 italic">Only administrators can change account roles.</p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          {/* External Links */}
          <section className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-pi-dark flex items-center gap-2">
              <Globe className="w-5 h-5 text-pi-purple" />
              Links
            </h2>
            
            <div className="space-y-4">
              {isOwnProfile && (
                <div className="flex gap-2">
                  <input 
                    type="url" 
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-pi-purple outline-none transition-all"
                  />
                  <button 
                    onClick={addLink}
                    className="p-2 bg-pi-purple text-white rounded-xl hover:scale-105 transition-transform"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              )}

              <div className="space-y-2">
                {profile.externalLinks.map((link, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <LinkIcon className="w-3 h-3 text-pi-purple shrink-0" />
                      <a 
                        href={link} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-xs text-gray-600 truncate hover:text-pi-purple transition-colors"
                      >
                        {link}
                      </a>
                    </div>
                    {isOwnProfile && (
                      <button 
                        onClick={() => removeLink(i)}
                        className="p-1 text-gray-400 hover:text-destructive transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                {profile.externalLinks.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-4 italic">No links added yet</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
