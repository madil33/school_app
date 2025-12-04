import React, { useState, useRef } from 'react';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useRef<Toast>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const success = login(username, password);
      if (!success) {
        toast.current?.show({
          severity: 'error',
          summary: 'Fehler',
          detail: 'Ungültiger Benutzername oder Passwort',
          life: 3000,
        });
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="login-container">
      <Toast ref={toast} />
      <div className="login-card">
        <div className="login-header">
          <h1>🔐 Anmeldung</h1>
          <p>Bitte melden Sie sich an</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field mb-4">
            <label htmlFor="username" className="block mb-2">Benutzername</label>
            <InputText
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Benutzername eingeben"
              className="w-full"
              required
            />
          </div>

          <div className="field mb-4">
            <label htmlFor="password" className="block mb-2">Passwort</label>
            <Password
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Passwort eingeben"
              className="w-full"
              inputClassName="w-full"
              feedback={false}
              toggleMask
              required
            />
          </div>

          <Button
            type="submit"
            label="Anmelden"
            icon="pi pi-sign-in"
            className="w-full"
            loading={loading}
          />
        </form>

        <div className="login-info mt-4">
          <p><strong>Admin:</strong> admin / admin123</p>
          <p><strong>User:</strong> user / user123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
