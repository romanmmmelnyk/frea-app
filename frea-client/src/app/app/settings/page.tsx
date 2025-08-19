"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AvatarUpload } from '@/components/ui/AvatarUpload';
import { 
  Mail, 
  Phone, 
  Globe, 
  LogOut, 
  User, 
  Shield, 
  CheckCircle, 
  XCircle,
  Sun,
  Moon,
  Palette,
  Bell,
  Eye,
  Lock,
  Smartphone,
  CreditCard,
  FileText,
  HelpCircle,
  Zap,
  Check,
  ChevronDown
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/contexts/ThemeContext';

// Custom Checkbox Component
function CustomCheckbox({ 
  checked, 
  onChange, 
  label, 
  description 
}: { 
  checked: boolean; 
  onChange: (checked: boolean) => void; 
  label: string; 
  description?: string; 
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-[color:var(--color-surface-subtle)] transition-colors">
      <div className="space-y-1">
        <p className="text-sm font-medium text-[color:var(--color-text-high)]">{label}</p>
        {description && (
          <p className="text-xs text-[color:var(--color-text-med)]">{description}</p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-6 h-6 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${
          checked 
            ? 'bg-[color:var(--color-brand-primary)] border-[color:var(--color-brand-primary)]' 
            : 'bg-[color:var(--color-surface-base)] border-[color:var(--color-surface-divider)] hover:border-[color:var(--color-brand-primary)]/50'
        }`}
      >
        {checked && (
          <Check size={14} className="text-[color:var(--color-brand-primary-on)]" />
        )}
      </button>
    </div>
  );
}

// Custom Toggle Component
function CustomToggle({ 
  checked, 
  onChange, 
  label, 
  description 
}: { 
  checked: boolean; 
  onChange: (checked: boolean) => void; 
  label: string; 
  description?: string; 
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-[color:var(--color-surface-subtle)] transition-colors">
      <div className="space-y-1">
        <p className="text-sm font-medium text-[color:var(--color-text-high)]">{label}</p>
        {description && (
          <p className="text-xs text-[color:var(--color-text-med)]">{description}</p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-all duration-200 ${
          checked 
            ? 'bg-[color:var(--color-brand-primary)]' 
            : 'bg-[color:var(--color-surface-divider)]'
        }`}
      >
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-all duration-200 shadow-sm ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`} />
      </button>
    </div>
  );
}

// Custom Language Selector Component
function CustomLanguageSelector({ 
  value, 
  onChange 
}: { 
  value: string; 
  onChange: (value: 'en' | 'uk') => void; 
}) {
  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'uk', name: 'Українська', flag: '🇺🇦' }
  ];

  return (
    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => onChange(lang.code as 'en' | 'uk')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all duration-200 ${
            value === lang.code
              ? 'border-[color:var(--color-brand-primary)] bg-[color:var(--color-brand-primary)]/10 text-[color:var(--color-brand-primary)]'
              : 'border-[color:var(--color-surface-divider)] bg-[color:var(--color-surface-subtle)] text-[color:var(--color-text-med)] hover:border-[color:var(--color-brand-primary)]/50 hover:bg-[color:var(--color-brand-primary)]/5'
          }`}
        >
          <span className="text-lg">{lang.flag}</span>
          <span className="font-medium">{lang.name}</span>
        </button>
      ))}
    </div>
  );
}

// Custom Selection Component
function CustomSelect({ 
  value, 
  onChange, 
  options, 
  placeholder 
}: { 
  value: string; 
  onChange: (value: string) => void; 
  options: { value: string; label: string }[]; 
  placeholder: string; 
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2 bg-[color:var(--color-surface-subtle)] border border-[color:var(--color-surface-divider)] rounded-lg text-[color:var(--color-text-high)] focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-transparent flex items-center justify-between"
      >
        <span className={value ? 'text-[color:var(--color-text-high)]' : 'text-[color:var(--color-text-muted)]'}>
          {value ? options.find(opt => opt.value === value)?.label : placeholder}
        </span>
        <ChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-[color:var(--color-surface-base)] border border-[color:var(--color-surface-divider)] rounded-lg shadow-lg max-h-60 overflow-auto">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-2 text-left hover:bg-[color:var(--color-surface-subtle)] transition-colors ${
                value === option.value 
                  ? 'bg-[color:var(--color-brand-primary)]/10 text-[color:var(--color-brand-primary)]' 
                  : 'text-[color:var(--color-text-high)]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const [language, setLanguage] = useState<'en' | 'uk'>('en');
  const { user, updateProfile, isLoading, setupTwoFactor, enableTwoFactor, getTwoFactorStatus } = useAuthStore();
  const { theme, toggleTheme, setTheme } = useTheme();
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [isEditing, setIsEditing] = useState(false);
  const [twoFactorStatus, setTwoFactorStatus] = useState<any>(null);
  const [isLoading2FA, setIsLoading2FA] = useState(false);
  
  // Additional preferences
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false
  });
  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    activityVisible: false,
    analyticsEnabled: true
  });

  // Additional user information for better property insights
  const [additionalInfo, setAdditionalInfo] = useState({
    investmentGoals: '',
    preferredPropertyTypes: [] as string[],
    budgetRange: '',
    investmentTimeline: '',
    experienceLevel: ''
  });

  // Section expansion state
  const [isInvestmentProfileExpanded, setIsInvestmentProfileExpanded] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setPhoneNumber(user.phoneNumber || '');
    }
  }, [user]);

  useEffect(() => {
    const loadTwoFactorStatus = async () => {
      try {
        const status = await getTwoFactorStatus();
        setTwoFactorStatus(status);
      } catch (error) {
        console.error('Failed to load 2FA status:', error);
      }
    };

    if (user) {
      loadTwoFactorStatus();
    }
  }, [user, getTwoFactorStatus]);

  const handleSave = async () => {
    try {
      await updateProfile({ firstName, lastName, phoneNumber });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleCancel = () => {
    setFirstName(user?.firstName || '');
    setLastName(user?.lastName || '');
    setPhoneNumber(user?.phoneNumber || '');
    setIsEditing(false);
  };

  const handleTwoFactorToggle = async () => {
    if (!twoFactorStatus) return;

    setIsLoading2FA(true);
    try {
      const newStatus = !twoFactorStatus.twoFactorEnabled;
      await enableTwoFactor(newStatus);
      
      // Reload 2FA status
      const status = await getTwoFactorStatus();
      setTwoFactorStatus(status);
    } catch (error) {
      console.error('Failed to toggle 2FA:', error);
    } finally {
      setIsLoading2FA(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[color:var(--color-text-high)]">Settings</h1>
        <p className="text-[color:var(--color-text-med)] mt-2">Manage your account preferences and security settings</p>
      </div>

      {/* Main Content - Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left Column - Main Settings */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          {/* Appearance Section */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[color:var(--color-accent-purple)]/20 rounded-full flex items-center justify-center">
                <Palette size={20} className="text-[color:var(--color-accent-purple)]" />
              </div>
              <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Appearance</h2>
            </div>
            
            <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] shadow-sm">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[color:var(--color-text-high)]">Theme</p>
                    <p className="text-sm text-[color:var(--color-text-med)]">Choose your preferred theme for the application</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant={theme === 'light' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('light')}
                      className="flex items-center justify-center space-x-2 w-full sm:w-auto"
                    >
                      <Sun size={16} />
                      <span>Light</span>
                    </Button>
                    
                    <Button
                      variant={theme === 'dark' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('dark')}
                      className="flex items-center justify-center space-x-2 w-full sm:w-auto"
                    >
                      <Moon size={16} />
                      <span>Dark</span>
                    </Button>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[color:var(--color-text-high)]">Interface Language</p>
                    <p className="text-sm text-[color:var(--color-text-med)]">Choose your preferred language for the application</p>
                  </div>
                  <CustomLanguageSelector value={language} onChange={setLanguage} />
                </div>
              </div>
            </div>
          </div>

          {/* Account Information Section */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[color:var(--color-state-info)]/20 rounded-full flex items-center justify-center">
                <User size={20} className="text-[color:var(--color-state-info)]" />
              </div>
              <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Account Information</h2>
            </div>
            
            <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] shadow-sm">
              <div className="space-y-6">
                {/* Avatar Upload */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
                  <div className="flex-shrink-0">
                    <AvatarUpload currentAvatar={user?.avatar} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Label className="text-sm font-medium text-[color:var(--color-text-high)] mb-2 block">
                      Profile Picture
                    </Label>
                    <p className="text-xs text-[color:var(--color-text-muted)]">
                      Upload a profile picture to personalize your account. We support JPG and PNG formats up to 5MB.
                    </p>
                  </div>
                </div>

                {/* Email Section */}
                <div className="space-y-2">
                  <Label className="text-[color:var(--color-text-high)]">Email Address</Label>
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <Input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="flex-1"
                    />
                    <Button variant="outline" size="sm" disabled>
                      Change
                    </Button>
                  </div>
                  <p className="text-xs text-[color:var(--color-text-muted)]">
                    Email address cannot be changed for security reasons
                  </p>
                </div>
                
                {/* Name and Phone Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="text-[color:var(--color-text-high)]">First Name</Label>
                    <Input 
                      id="firstName" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="John" 
                      disabled={!isEditing}
                      className="bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-transparent"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="text-[color:var(--color-text-high)]">Last Name</Label>
                    <Input 
                      id="lastName" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Doe" 
                      disabled={!isEditing}
                      className="bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-[color:var(--color-text-high)]">Phone Number</Label>
                  <Input 
                    id="phoneNumber" 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+1234567890" 
                    disabled={!isEditing}
                    className="bg-[color:var(--color-surface-subtle)] border-[color:var(--color-surface-divider)] focus:ring-2 focus:ring-[color:var(--color-brand-primary)] focus:border-transparent"
                  />
                  <p className="text-xs text-[color:var(--color-text-muted)]">
                    Enter in international format (e.g., +1234567890)
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
                {!isEditing ? (
                  <Button 
                    onClick={() => setIsEditing(true)}
                    className="bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)] hover:bg-[color:var(--color-brand-primary-hover)] w-full sm:w-auto"
                  >
                    <User size={16} className="mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button 
                      variant="outline" 
                      onClick={handleCancel}
                      className="border-[color:var(--color-surface-divider)] text-[color:var(--color-text-high)] hover:bg-[color:var(--color-surface-subtle)] w-full sm:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSave}
                      disabled={isLoading}
                      className="bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)] hover:bg-[color:var(--color-brand-primary-hover)] w-full sm:w-auto"
                    >
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Additional Information Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[color:var(--color-state-info)]/20 rounded-full flex items-center justify-center">
                  <User size={20} className="text-[color:var(--color-state-info)]" />
                </div>
                <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Investment Profile</h2>
              </div>
              <Button
                variant="ghost"
                onClick={() => setIsInvestmentProfileExpanded(!isInvestmentProfileExpanded)}
                className="text-[color:var(--color-text-med)] hover:text-[color:var(--color-text-high)]"
              >
                <ChevronDown 
                  size={16} 
                  className={`transition-transform duration-200 ${isInvestmentProfileExpanded ? 'rotate-180' : ''}`} 
                />
              </Button>
            </div>
            
            {isInvestmentProfileExpanded && (
              <div className="space-y-4">
                <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] shadow-sm">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[color:var(--color-text-high)]">Investment Goals</Label>
                      <CustomSelect
                        value={additionalInfo.investmentGoals}
                        onChange={(value) => setAdditionalInfo(prev => ({ ...prev, investmentGoals: value }))}
                        options={[
                          { value: 'rental-income', label: 'Rental Income' },
                          { value: 'capital-appreciation', label: 'Capital Appreciation' },
                          { value: 'portfolio-diversification', label: 'Portfolio Diversification' },
                          { value: 'first-home', label: 'First Home Purchase' },
                          { value: 'holiday-home', label: 'Holiday Home' },
                          { value: 'student-accommodation', label: 'Student Accommodation' }
                        ]}
                        placeholder="Select your primary goal"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[color:var(--color-text-high)]">Preferred Property Types</Label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {['Apartment', 'House', 'Studio', 'Maisonette', 'Penthouse', 'Townhouse'].map((type) => (
                          <button
                            key={type}
                            onClick={() => {
                              const current = additionalInfo.preferredPropertyTypes;
                              const updated = current.includes(type) 
                                ? current.filter(t => t !== type)
                                : [...current, type];
                              setAdditionalInfo(prev => ({ ...prev, preferredPropertyTypes: updated }));
                            }}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              additionalInfo.preferredPropertyTypes.includes(type)
                                ? 'bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)]'
                                : 'bg-[color:var(--color-surface-subtle)] text-[color:var(--color-text-med)] hover:bg-[color:var(--color-surface-divider)]'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[color:var(--color-text-high)]">Budget Range</Label>
                        <CustomSelect
                          value={additionalInfo.budgetRange}
                          onChange={(value) => setAdditionalInfo(prev => ({ ...prev, budgetRange: value }))}
                          options={[
                            { value: 'under-200k', label: 'Under £200,000' },
                            { value: '200k-400k', label: '£200,000 - £400,000' },
                            { value: '400k-600k', label: '£400,000 - £600,000' },
                            { value: '600k-800k', label: '£600,000 - £800,000' },
                            { value: '800k-1m', label: '£800,000 - £1,000,000' },
                            { value: 'over-1m', label: 'Over £1,000,000' }
                          ]}
                          placeholder="Select budget range"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-[color:var(--color-text-high)]">Investment Timeline</Label>
                        <CustomSelect
                          value={additionalInfo.investmentTimeline}
                          onChange={(value) => setAdditionalInfo(prev => ({ ...prev, investmentTimeline: value }))}
                          options={[
                            { value: 'immediate', label: 'Immediate (0-6 months)' },
                            { value: 'short-term', label: 'Short-term (6-12 months)' },
                            { value: 'medium-term', label: 'Medium-term (1-3 years)' },
                            { value: 'long-term', label: 'Long-term (3+ years)' }
                          ]}
                          placeholder="Select timeline"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[color:var(--color-text-high)]">Experience Level</Label>
                      <CustomSelect
                        value={additionalInfo.experienceLevel}
                        onChange={(value) => setAdditionalInfo(prev => ({ ...prev, experienceLevel: value }))}
                        options={[
                          { value: 'first-time', label: 'First-time investor' },
                          { value: 'beginner', label: 'Beginner (1-2 properties)' },
                          { value: 'intermediate', label: 'Intermediate (3-5 properties)' },
                          { value: 'experienced', label: 'Experienced (5+ properties)' },
                          { value: 'professional', label: 'Professional investor' }
                        ]}
                        placeholder="Select experience level"
                      />
                    </div>

                    <div className="pt-4 border-t border-[color:var(--color-surface-divider)]">
                      <p className="text-xs text-[color:var(--color-text-muted)]">
                        💡 This information helps us provide more personalized property insights and investment recommendations tailored to your goals and preferences.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Two-Factor Authentication Section */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[color:var(--color-state-success)]/20 rounded-full flex items-center justify-center">
                <Shield size={20} className="text-[color:var(--color-state-success)]" />
              </div>
              <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Two-Factor Authentication</h2>
            </div>
            
            <div className="space-y-4">
              <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] shadow-sm">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium text-[color:var(--color-text-high)]">SMS Verification</h3>
                      <p className="text-sm text-[color:var(--color-text-med)]">
                        {twoFactorStatus?.twoFactorEnabled 
                          ? 'Two-factor authentication is currently enabled for your account.'
                          : 'Add an extra layer of security by requiring a verification code sent to your phone.'
                        }
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {twoFactorStatus?.twoFactorEnabled ? (
                        <div className="flex items-center space-x-2 text-[color:var(--color-state-success)]">
                          <CheckCircle size={16} />
                          <span className="text-sm font-medium">Enabled</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-[color:var(--color-text-muted)]">
                          <XCircle size={16} />
                          <span className="text-sm font-medium">Disabled</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {twoFactorStatus?.phoneNumber && (
                    <div className="p-3 bg-[color:var(--color-surface-subtle)] rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Phone size={16} className="text-[color:var(--color-text-muted)]" />
                        <span className="text-sm text-[color:var(--color-text-med)]">
                          Phone number: <span className="font-medium text-[color:var(--color-text-high)]">{twoFactorStatus.phoneNumber}</span>
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button
                      onClick={handleTwoFactorToggle}
                      disabled={isLoading2FA || !twoFactorStatus?.phoneNumber}
                      variant={twoFactorStatus?.twoFactorEnabled ? "outline" : "default"}
                      className={`w-full sm:w-auto ${
                        twoFactorStatus?.twoFactorEnabled 
                          ? "border-[color:var(--color-state-danger)] text-[color:var(--color-state-danger)] hover:bg-[color:var(--color-state-danger)]/10"
                          : "bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)] hover:bg-[color:var(--color-brand-primary-hover)]"
                      }`}
                    >
                      <Shield size={16} className="mr-2" />
                      {isLoading2FA ? 'Updating...' : 
                        twoFactorStatus?.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'
                      }
                    </Button>
                  </div>

                  {!twoFactorStatus?.phoneNumber && (
                    <div className="p-3 bg-[color:var(--color-brand-primary)]/10 border border-[color:var(--color-brand-primary)]/20 rounded-lg">
                      <div className="flex items-start space-x-2">
                        <Shield size={16} className="text-[color:var(--color-brand-primary)] mt-0.5" />
                        <div className="text-xs text-[color:var(--color-brand-primary)]">
                          <p className="font-medium">Phone number required</p>
                          <p className="mt-1 text-[color:var(--color-brand-primary)]/80">
                            You need to add a phone number to your profile before enabling two-factor authentication.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Additional Settings */}
        <div className="space-y-8">
          {/* Notifications Section */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[color:var(--color-state-info)]/20 rounded-full flex items-center justify-center">
                <Bell size={20} className="text-[color:var(--color-state-info)]" />
              </div>
              <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Notifications</h2>
            </div>
            
            <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] shadow-sm">
              <div className="space-y-4">
                <CustomCheckbox
                  checked={notifications.email}
                  onChange={(checked) => setNotifications(prev => ({ ...prev, email: checked }))}
                  label="Email Notifications"
                  description="Receive updates via email"
                />
                
                <CustomCheckbox
                  checked={notifications.push}
                  onChange={(checked) => setNotifications(prev => ({ ...prev, push: checked }))}
                  label="Push Notifications"
                  description="Receive browser notifications"
                />
                
                <CustomCheckbox
                  checked={notifications.sms}
                  onChange={(checked) => setNotifications(prev => ({ ...prev, sms: checked }))}
                  label="SMS Notifications"
                  description="Receive updates via SMS"
                />
              </div>
            </div>
          </div>

          {/* Privacy Section */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[color:var(--color-state-warning)]/20 rounded-full flex items-center justify-center">
                <Eye size={20} className="text-[color:var(--color-state-warning)]" />
              </div>
              <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Privacy</h2>
            </div>
            
            <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)] shadow-sm">
              <div className="space-y-4">
                <CustomToggle
                  checked={privacy.profileVisible}
                  onChange={(checked) => setPrivacy(prev => ({ ...prev, profileVisible: checked }))}
                  label="Profile Visibility"
                  description="Make profile visible to others"
                />
                
                <CustomToggle
                  checked={privacy.activityVisible}
                  onChange={(checked) => setPrivacy(prev => ({ ...prev, activityVisible: checked }))}
                  label="Activity Visibility"
                  description="Show activity to other users"
                />
                
                <CustomToggle
                  checked={privacy.analyticsEnabled}
                  onChange={(checked) => setPrivacy(prev => ({ ...prev, analyticsEnabled: checked }))}
                  label="Analytics"
                  description="Help improve the app"
                />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[color:var(--color-accent-blue)]/20 rounded-full flex items-center justify-center">
                <Zap size={20} className="text-[color:var(--color-accent-blue)]" />
              </div>
              <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Quick Actions</h2>
            </div>
            
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start" size="sm">
                <CreditCard size={16} className="mr-2" />
                Billing & Subscription
              </Button>
              
              <Button variant="outline" className="w-full justify-start" size="sm">
                <FileText size={16} className="mr-2" />
                Export Data
              </Button>
              
              <Button variant="outline" className="w-full justify-start" size="sm">
                <HelpCircle size={16} className="mr-2" />
                Help & Support
              </Button>
              
              <Button variant="outline" className="w-full justify-start" size="sm">
                <LogOut size={16} className="mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
