import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import Keycloak from 'keycloak-js';
import { User, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const API_BASE_URL = 'http://localhost:8082';

// Keycloak Instance (global)
let keycloakInstance: Keycloak.Keycloak | null = null;

/**
 * Initialisiere Keycloak mit OIDC Configuration
 */
const initKeycloak = async (): Promise<Keycloak.Keycloak> => {
  const keycloakURL = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080';
  const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'school-realm';
  const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'school-app-frontend';

  keycloakInstance = new Keycloak({
    url: keycloakURL,
    realm: realm,
    clientId: clientId,
  });

  try {
    const authenticated = await keycloakInstance.init({
      onLoad: 'login-required',
      silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
      flow: 'standard',
      pkceMethod: 'S256',
      checkLoginIframe: true,
      enableLogging: true,
    });

    return keycloakInstance;
  } catch (error) {
    console.error('Keycloak initialization failed:', error);
    // Fallback wenn Keycloak nicht verfügbar
    return null as any;
  }
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [keycloak, setKeycloak] = useState<Keycloak.Keycloak | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  /**
   * Initialisiere Keycloak beim Component Mount
   */
  useEffect(() => {
    const initAuth = async () => {
      try {
        const kc = await initKeycloak();
        
        if (kc && kc.authenticated) {
          // Benutzer ist authentifiziert
          const username = kc.tokenParsed?.preferred_username || 'Unknown';
          const roles = kc.tokenParsed?.realm_access?.roles || [];
          const isAdmin = roles.includes('admin');

          const userData: User = {
            username,
            role: isAdmin ? 'admin' : 'user',
            loginTime: new Date().toISOString(),
            token: kc.token,
          };

          setUser(userData);
          
          // Setze Authorization Header mit Keycloak Token
          if (kc.token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${kc.token}`;
          }
        }
        
        setKeycloak(kc);
      } catch (error) {
        console.error('Auth initialization failed:', error);
        // Fallback zu Mock-Authentifizierung
        const mockUser: User = {
          username: 'demo-user',
          role: 'user',
          loginTime: new Date().toISOString(),
        };
        setUser(mockUser);
      } finally {
        setIsInitialized(true);
      }
    };

    initAuth();
  }, []);

  /**
   * Token Auto-Refresh bei Expiration
   */
  useEffect(() => {
    if (!keycloak) return;

    const refreshInterval = setInterval(async () => {
      try {
        const refreshed = await keycloak.updateToken(30); // Refresh wenn < 30s verbleibend
        if (refreshed && keycloak.token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${keycloak.token}`;
          console.log('✅ Token auto-refreshed');
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
      }
    }, 10000); // Check alle 10 Sekunden

    return () => clearInterval(refreshInterval);
  }, [keycloak]);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // Mit Keycloak wird Login über OIDC Flow durchgeführt
      // Diese Funktion würde normalerweise nicht direkt aufgerufen
      if (keycloak && !keycloak.authenticated) {
        await keycloak.login();
      }
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      if (keycloak && keycloak.authenticated) {
        await keycloak.logout({ redirectUri: window.location.origin });
      }
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  const isAdmin = (): boolean => {
    return user?.role === 'admin';
  };

  const getToken = (): string | null => {
    return user?.token || keycloak?.token || null;
  };

  return (
    <AuthContext.Provider
      value={{
        user: isInitialized ? user : null,
        login,
        logout,
        isAdmin,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

