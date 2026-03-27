import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { UserPlus, Loader, Mail, Lock, User as UserIcon, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { publicAnonKey } from '/utils/supabase/info';
import { Logo } from '../components/Logo';
import { fetchFunctionApi } from '../lib/functionApi';

interface NewUserForm {
  name: string;
  email: string;
  password: string;
}

export function FirstSetup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [hasUsers, setHasUsers] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<NewUserForm>({
    name: '',
    email: '',
    password: '',
  });

  // Check if any users exist
  useEffect(() => {
    const checkForUsers = async () => {
      try {
        const response = await fetchFunctionApi('/auth/bootstrap/status', {
          headers: {
            'apikey': publicAnonKey,
          },
        });
        
        if (response.ok) {
          const data = await response.json().catch(() => ({}));
          setHasUsers(Boolean((data?.adminsCount ?? 0) > 0));
        }
      } catch (err) {
        console.error('Error checking setup status:', err);
      } finally {
        setChecking(false);
      }
    };

    checkForUsers();
  }, []);

  const handleChange = (field: keyof NewUserForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.password) {
      setError('Vennligst fyll ut alle felt');
      return;
    }

    if (formData.password.length < 6) {
      setError('Passordet må være minst 6 tegn');
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetchFunctionApi('/auth/bootstrap/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': publicAnonKey,
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Kunne ikke opprette bruker');
      }

      // Success! Redirect to login
      alert(`Admin-bruker opprettet! Du kan nå logge inn med ${formData.email}`);
      navigate('/login');
    } catch (err: any) {
      console.error('Create user error:', err);
      setError(err.message || 'Kunne ikke opprette bruker. Vennligst prøv igjen.');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo and title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo className="w-20 h-20" />
          </div>
          <h1 className="text-3xl mb-2">Første gangs oppsett</h1>
          <p className="text-muted-foreground">Opprett din første admin-bruker</p>
        </div>

        {/* Setup form */}
        <div className="bg-card rounded-2xl shadow-xl p-8 border border-border">
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Velkommen!</p>
              <p>Opprett din første admin-bruker for å få tilgang til admin-panelet.</p>
            </div>
          </div>

          {hasUsers && (
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-900">
                Systemet er allerede satt opp. Logg inn i stedet for å opprette en ny første-admin.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Navn</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border bg-input-background rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Ditt fulle navn"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">E-post</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border bg-input-background rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="din@epost.no"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Passord</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border bg-input-background rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Minst 6 tegn"
                  disabled={loading}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Bruk et sterkt passord. Du trenger dette for å logge inn senere.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || hasUsers}
              className={`w-full py-3 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2 ${
                loading || hasUsers
                  ? 'bg-muted text-muted-foreground cursor-not-allowed'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Oppretter...
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Opprett admin-bruker
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-muted-foreground text-sm text-center">
              Har du allerede en bruker?{' '}
              <a href="/login" className="text-primary hover:underline">
                Logg inn her
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
