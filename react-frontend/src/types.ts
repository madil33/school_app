// Types für die Anwendung

export interface Student {
  id?: number;
  name: string;
  email: string;
  klasse: string;
}

export interface Teacher {
  id?: number;
  name: string;
  email: string;
  subject: string;
}

export interface Staff {
  id?: number;
  name: string;
  email: string;
  role: string;
}

export interface User {
  username: string;
  role: 'admin' | 'user';
  loginTime: string;
  token?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAdmin: () => boolean;
  getToken: () => string | null;
}
