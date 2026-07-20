import React, { useState, useEffect } from 'react';
import { WebsiteSettings } from '../types';
import { api } from '../services/api';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export function getWebsiteSettings(): WebsiteSettings | null {
  const cached = localStorage.getItem('indosm_cached_settings');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {}
  }
  return null;
}

export function useWebsiteSettings() {
  const [settings, setSettings] = useState<WebsiteSettings | null>(() => {
    return getWebsiteSettings();
  });

  useEffect(() => {
    // 1. Initial fetch from API
    api.getSettings().then((latest) => {
      if (latest) {
        setSettings(latest);
        localStorage.setItem('indosm_cached_settings', JSON.stringify(latest));
      }
    }).catch(console.error);

    // 2. Setup real-time listener if Firestore is configured
    let unsubscribe: (() => void) | null = null;
    
    if (db) {
      try {
        const docRef = doc(db, 'settings', 'website');
        unsubscribe = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const latestData = docSnap.data() as WebsiteSettings;
            setSettings(latestData);
            localStorage.setItem('indosm_cached_settings', JSON.stringify(latestData));
            
            // Sync dynamic favicon
            if (latestData.faviconUrl) {
              let faviconLink = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
              if (!faviconLink) {
                faviconLink = document.createElement('link');
                faviconLink.rel = 'icon';
                document.head.appendChild(faviconLink);
              }
              faviconLink.href = latestData.faviconUrl;
            }
          }
        }, (err) => {
          console.warn("Firestore onSnapshot subscription error:", err);
        });
      } catch (error) {
        console.error("Failed to subscribe to Firestore website settings:", error);
      }
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return settings;
}

interface WebsiteLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function WebsiteLogo({ className = '', size = 'md' }: WebsiteLogoProps) {
  const settings = useWebsiteSettings();
  const logoUrl = settings?.logoUrl;

  const sizeClasses = {
    sm: 'w-8 h-8 text-base rounded-lg font-extrabold',
    md: 'w-10 h-10 text-xl rounded-xl font-extrabold',
    lg: 'w-12 h-12 text-2xl rounded-2xl font-extrabold',
  };

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={settings?.name || 'INDOSM'}
        className={`${sizeClasses[size]} object-contain ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  // Default INDOSM logo
  return (
    <div className={`${sizeClasses[size]} bg-blue-600 flex items-center justify-center text-white font-display shadow-md ${className}`}>
      I
    </div>
  );
}
