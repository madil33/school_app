import Keycloak from 'keycloak-js';

/**
 * Keycloak Configuration für OIDC Integration
 * 
 * Diese Konfiguration wird geladen beim App Start
 * und stellt die OIDC/OAuth2 Authentifizierung bereit
 */

// Keycloak Instance
let keycloakInstance: Keycloak.Keycloak | null = null;

/**
 * Initialisiere Keycloak mit Konfiguration
 */
export const initializeKeycloak = async (): Promise<Keycloak.Keycloak> => {
  const keycloakURL = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080';
  const realm = import.meta.env.VITE_KEYCLOAK_REALM || 'school-realm';
  const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'school-app-frontend';

  keycloakInstance = new Keycloak({
    url: keycloakURL,
    realm: realm,
    clientId: clientId,
  });

  try {
    // Initialize Keycloak - mit OIDC Flow
    const authenticated = await keycloakInstance.init({
      onLoad: 'login-required',        // Redirect zu Login wenn nicht authentifiziert
      silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`, // Token Refresh
      flow: 'standard',                // OAuth2 Standard Flow
      pkceMethod: 'S256',              // PKCE für zusätzliche Sicherheit
      checkLoginIframe: true,          // Überprüfe Login mit Keycloak Iframe
      enableLogging: true,             // Debug Logging
    });

    if (authenticated) {
      console.log('✅ Keycloak initialized and user is authenticated');
      console.log('User:', keycloakInstance.tokenParsed?.preferred_username);
      console.log('Roles:', keycloakInstance.tokenParsed?.realm_access?.roles);
    } else {
      console.warn('⚠️ Keycloak initialized but user is not authenticated');
    }

    return keycloakInstance;
  } catch (error) {
    console.error('❌ Keycloak initialization failed:', error);
    throw error;
  }
};

/**
 * Hole Keycloak Instanz
 */
export const getKeycloak = (): Keycloak.Keycloak => {
  if (!keycloakInstance) {
    throw new Error('Keycloak not initialized. Call initializeKeycloak() first.');
  }
  return keycloakInstance;
};

/**
 * Login - wird automatisch beim Init aufgerufen (onLoad: 'login-required')
 * Diese Funktion ist für Fallback/Retry
 */
export const keycloakLogin = async (): Promise<void> => {
  const kc = getKeycloak();
  await kc.login();
};

/**
 * Logout
 */
export const keycloakLogout = async (): Promise<void> => {
  const kc = getKeycloak();
  await kc.logout({ redirectUri: window.location.origin });
};

/**
 * Prüfe ob Benutzer authentifiziert ist
 */
export const isKeycloakAuthenticated = (): boolean => {
  const kc = getKeycloak();
  return kc.authenticated || false;
};

/**
 * Hole aktuellen Benutzer
 */
export const getKeycloakUser = () => {
  const kc = getKeycloak();
  return {
    username: kc.tokenParsed?.preferred_username,
    email: kc.tokenParsed?.email,
    name: kc.tokenParsed?.name,
    subject: kc.subject,
  };
};

/**
 * Hole Rollen des Benutzers
 */
export const getKeycloakRoles = (): string[] => {
  const kc = getKeycloak();
  const realmRoles = kc.tokenParsed?.realm_access?.roles || [];
  const clientRoles = kc.tokenParsed?.resource_access?.[kc.clientId]?.roles || [];
  return [...realmRoles, ...clientRoles];
};

/**
 * Prüfe ob Benutzer bestimmte Rolle hat
 */
export const hasKeycloakRole = (role: string): boolean => {
  return getKeycloakRoles().includes(role);
};

/**
 * Hole Access Token
 */
export const getKeycloakToken = (): string | undefined => {
  const kc = getKeycloak();
  return kc.token;
};

/**
 * Hole Refresh Token
 */
export const getKeycloakRefreshToken = (): string | undefined => {
  const kc = getKeycloak();
  return kc.refreshToken;
};

/**
 * Refreshe Token wenn erforderlich
 */
export const refreshKeycloakToken = async (minValidity: number = 30): Promise<boolean> => {
  const kc = getKeycloak();
  try {
    const refreshed = await kc.updateToken(minValidity);
    if (refreshed) {
      console.log('✅ Token refreshed successfully');
    }
    return refreshed;
  } catch (error) {
    console.error('❌ Token refresh failed:', error);
    return false;
  }
};

/**
 * Navigiere zu Account Management
 */
export const openKeycloakAccountManagement = (): void => {
  const kc = getKeycloak();
  kc.accountManagement();
};

/**
 * Erhalte Keycloak Server URL
 */
export const getKeycloakServerUrl = (): string => {
  const kc = getKeycloak();
  return kc.authServerUrl || '';
};

/**
 * Erhalte Realm Name
 */
export const getKeycloakRealm = (): string => {
  const kc = getKeycloak();
  return kc.realm || '';
};

/**
 * Debug Info ausgeben
 */
export const printKeycloakDebugInfo = (): void => {
  const kc = getKeycloak();
  console.log('=== Keycloak Debug Info ===');
  console.log('Authenticated:', kc.authenticated);
  console.log('Subject:', kc.subject);
  console.log('Username:', getKeycloakUser().username);
  console.log('Roles:', getKeycloakRoles());
  console.log('Access Token:', kc.token);
  console.log('Refresh Token:', kc.refreshToken);
  console.log('Token Parsed:', kc.tokenParsed);
  console.log('ID Token Parsed:', kc.idTokenParsed);
  console.log('===========================');
};
