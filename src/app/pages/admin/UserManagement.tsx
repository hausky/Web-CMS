import { useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  Loader,
  Mail,
  Lock,
  User as UserIcon,
  AlertCircle,
  CheckCircle,
  Pencil,
  Trash2,
  KeyRound,
  Save,
  X,
} from 'lucide-react';
import { publicAnonKey } from '/utils/supabase/info';
import { useAuth } from '../../context/AuthContext';
import { fetchFunctionApi } from '../../lib/functionApi';

interface NewUserForm {
  name: string;
  email: string;
  password: string;
}

interface ManagedUser {
  id: string;
  email: string | null;
  name: string | null;
  createdAt: string | null;
  lastSignInAt: string | null;
  emailConfirmedAt: string | null;
}

export function UserManagement() {
  const { getAccessToken, changePassword, user: currentUser } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userActionLoading, setUserActionLoading] = useState<string | null>(null);

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ name: '', email: '' });

  const [passwordTargetId, setPasswordTargetId] = useState<string | null>(null);
  const [adminPasswordData, setAdminPasswordData] = useState({
    password: '',
    confirmPassword: '',
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const [formData, setFormData] = useState<NewUserForm>({
    name: '',
    email: '',
    password: '',
  });
  const getAuthorizedHeaders = async () => {
    const token = await getAccessToken();
    if (!token) {
      throw new Error('Innloggingen har utløpt. Logg inn på nytt.');
    }

    return {
      'Content-Type': 'application/json',
      apikey: publicAnonKey,
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const headers = await getAuthorizedHeaders();
      const response = await fetchFunctionApi('/auth/users', {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(
            'Backend-endepunktet /auth/users finnes ikke i deployet Edge Function. Deploy siste backend-kode først.',
          );
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Kunne ikke hente brukere');
      }

      const data = await response.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err: any) {
      console.error('Fetch users error:', err);
      setError(err.message || 'Kunne ikke hente brukere');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (field: keyof NewUserForm, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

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
      const headers = await getAuthorizedHeaders();

      const response = await fetchFunctionApi('/auth/signup', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Kunne ikke opprette bruker');
      }

      setSuccess(`Bruker ${formData.email} ble opprettet!`);
      setFormData({ name: '', email: '', password: '' });
      setShowForm(false);
      await fetchUsers();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      console.error('Create user error:', err);
      setError(err.message || 'Kunne ikke opprette bruker. Vennligst prøv igjen.');
    } finally {
      setLoading(false);
    }
  };

  const startEditUser = (user: ManagedUser) => {
    setEditingUserId(user.id);
    setEditData({
      name: user.name || '',
      email: user.email || '',
    });
    setError('');
    setSuccess('');
  };

  const cancelEditUser = () => {
    setEditingUserId(null);
    setEditData({ name: '', email: '' });
  };

  const handleUpdateUser = async (userId: string) => {
    setError('');
    setSuccess('');

    if (!editData.email.trim()) {
      setError('E-post kan ikke være tom');
      return;
    }

    try {
      setUserActionLoading(`edit:${userId}`);
      const headers = await getAuthorizedHeaders();
      const response = await fetchFunctionApi(`/auth/users/${userId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          email: editData.email.trim(),
          name: editData.name.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Kunne ikke oppdatere bruker');
      }

      setSuccess('Brukeren ble oppdatert.');
      cancelEditUser();
      await fetchUsers();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      console.error('Update user error:', err);
      setError(err.message || 'Kunne ikke oppdatere bruker');
    } finally {
      setUserActionLoading(null);
    }
  };

  const startPasswordReset = (userId: string) => {
    setPasswordTargetId(userId);
    setAdminPasswordData({ password: '', confirmPassword: '' });
    setError('');
    setSuccess('');
  };

  const cancelPasswordReset = () => {
    setPasswordTargetId(null);
    setAdminPasswordData({ password: '', confirmPassword: '' });
  };

  const handleResetUserPassword = async (userId: string) => {
    setError('');
    setSuccess('');

    if (!adminPasswordData.password || !adminPasswordData.confirmPassword) {
      setError('Vennligst fyll ut begge passordfeltene');
      return;
    }

    if (adminPasswordData.password.length < 8) {
      setError('Nytt passord må være minst 8 tegn');
      return;
    }

    if (adminPasswordData.password !== adminPasswordData.confirmPassword) {
      setError('Passordene er ikke like');
      return;
    }

    try {
      setUserActionLoading(`password:${userId}`);
      const headers = await getAuthorizedHeaders();
      const response = await fetchFunctionApi(`/auth/users/${userId}/password`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ password: adminPasswordData.password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Kunne ikke oppdatere passord');
      }

      setSuccess('Passordet ble oppdatert for valgt bruker.');
      cancelPasswordReset();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      console.error('Reset user password error:', err);
      setError(err.message || 'Kunne ikke oppdatere passord');
    } finally {
      setUserActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string | null) => {
    const confirmed = window.confirm(`Slette bruker ${userEmail || userId}? Dette kan ikke angres.`);
    if (!confirmed) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      setUserActionLoading(`delete:${userId}`);
      const headers = await getAuthorizedHeaders();
      const response = await fetchFunctionApi(`/auth/users/${userId}`, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Kunne ikke slette bruker');
      }

      setSuccess('Brukeren ble slettet.');
      await fetchUsers();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      console.error('Delete user error:', err);
      setError(err.message || 'Kunne ikke slette bruker');
    } finally {
      setUserActionLoading(null);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('Vennligst fyll ut begge passordfeltene');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setPasswordError('Nytt passord må være minst 8 tegn');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passordene er ikke like');
      return;
    }

    try {
      setPasswordLoading(true);
      await changePassword(passwordData.newPassword);
      setPasswordSuccess('Passordet ditt ble oppdatert.');
      setPasswordData({ newPassword: '', confirmPassword: '' });
      setTimeout(() => setPasswordSuccess(''), 5000);
    } catch (err: any) {
      console.error('Change password error:', err);
      setPasswordError(err.message || 'Kunne ikke oppdatere passordet. Prøv igjen.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const formatDate = (value: string | null) => {
    if (!value) {
      return 'Aldri';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'Ukjent';
    }

    return date.toLocaleString('nb-NO');
  };

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl mb-2 flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Brukerhåndtering
          </h1>
          <p className="text-muted-foreground">
            Opprett, rediger, slett brukere og oppdater passord i admin-panelet
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center justify-center gap-2"
          >
            <UserPlus className="w-5 h-5" />
            Opprett ny bruker
          </button>
        )}
      </div>

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-xl p-5 sm:p-8 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl">Opprett ny admin-bruker</h2>
            <button
              onClick={() => {
                setShowForm(false);
                setError('');
                setFormData({ name: '', email: '', password: '' });
              }}
              className="text-muted-foreground hover:text-gray-700"
            >
              Avbryt
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Navn</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Fullt navn"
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
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="bruker@epost.no"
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
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Minst 6 tegn"
                  disabled={loading}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Del innloggingsdetaljer sikkert med brukeren.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 py-3 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2 ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-primary hover:bg-primary/90'
                } text-white`}
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Oppretter...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Opprett bruker
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError('');
                  setFormData({ name: '', email: '', password: '' });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium border border-border hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Avbryt
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-card rounded-xl p-5 sm:p-8 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="text-2xl">Alle brukere</h2>
          <button
            onClick={fetchUsers}
            disabled={usersLoading}
            className="w-full sm:w-auto px-4 py-2 rounded-lg border border-border hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {usersLoading ? 'Laster...' : 'Oppdater liste'}
          </button>
        </div>

        {usersLoading ? (
          <div className="py-10 flex justify-center">
            <Loader className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : users.length === 0 ? (
          <p className="text-muted-foreground">Ingen brukere funnet.</p>
        ) : (
          <div className="space-y-4">
            {users.map((managedUser) => {
              const isCurrentUser = managedUser.id === currentUser?.id;
              const isEditing = editingUserId === managedUser.id;
              const isResettingPassword = passwordTargetId === managedUser.id;
              const isActionLoading =
                userActionLoading?.endsWith(`:${managedUser.id}`) || false;

              return (
                <div key={managedUser.id} className="border border-border rounded-lg p-5">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-semibold text-gray-900">
                        {managedUser.name || 'Uten navn'}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                            Dette er deg
                          </span>
                        )}
                      </p>
                      <p className="text-gray-700">{managedUser.email || 'Ingen e-post'}</p>
                      <p className="text-sm text-muted-foreground">
                        Opprettet: {formatDate(managedUser.createdAt)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Sist innlogget: {formatDate(managedUser.lastSignInAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => startEditUser(managedUser)}
                        disabled={isActionLoading}
                        className="px-3 py-2 text-sm rounded-lg border border-border hover:bg-gray-50 inline-flex items-center gap-2 disabled:opacity-50"
                      >
                        <Pencil className="w-4 h-4" />
                        Rediger
                      </button>
                      <button
                        onClick={() => startPasswordReset(managedUser.id)}
                        disabled={isActionLoading}
                        className="px-3 py-2 text-sm rounded-lg border border-border hover:bg-gray-50 inline-flex items-center gap-2 disabled:opacity-50"
                      >
                        <KeyRound className="w-4 h-4" />
                        Endre passord
                      </button>
                      <button
                        onClick={() => handleDeleteUser(managedUser.id, managedUser.email)}
                        disabled={isActionLoading || isCurrentUser}
                        className="px-3 py-2 text-sm rounded-lg border border-red-300 text-red-600 hover:bg-red-50 inline-flex items-center gap-2 disabled:opacity-50"
                      >
                        {userActionLoading === `delete:${managedUser.id}` ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        Slett
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="mt-4 p-4 bg-gray-50 border border-border rounded-lg space-y-4">
                      <h3 className="font-medium">Rediger bruker</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Navn</label>
                          <input
                            type="text"
                            value={editData.name}
                            onChange={(e) => setEditData((prev) => ({ ...prev, name: e.target.value }))}
                            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">E-post</label>
                          <input
                            type="email"
                            value={editData.email}
                            onChange={(e) => setEditData((prev) => ({ ...prev, email: e.target.value }))}
                            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          onClick={() => handleUpdateUser(managedUser.id)}
                          disabled={userActionLoading === `edit:${managedUser.id}`}
                          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 disabled:opacity-50"
                        >
                          {userActionLoading === `edit:${managedUser.id}` ? (
                            <Loader className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                          Lagre bruker
                        </button>
                        <button
                          onClick={cancelEditUser}
                          className="px-4 py-2 rounded-lg border border-border hover:bg-gray-100 inline-flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          Avbryt
                        </button>
                      </div>
                    </div>
                  )}

                  {isResettingPassword && (
                    <div className="mt-4 p-4 bg-gray-50 border border-border rounded-lg space-y-4">
                      <h3 className="font-medium">Endre passord for bruker</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Nytt passord</label>
                          <input
                            type="password"
                            value={adminPasswordData.password}
                            onChange={(e) =>
                              setAdminPasswordData((prev) => ({ ...prev, password: e.target.value }))
                            }
                            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            placeholder="Minst 8 tegn"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Bekreft passord</label>
                          <input
                            type="password"
                            value={adminPasswordData.confirmPassword}
                            onChange={(e) =>
                              setAdminPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                            }
                            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            placeholder="Skriv passordet på nytt"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          onClick={() => handleResetUserPassword(managedUser.id)}
                          disabled={userActionLoading === `password:${managedUser.id}`}
                          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 disabled:opacity-50"
                        >
                          {userActionLoading === `password:${managedUser.id}` ? (
                            <Loader className="w-4 h-4 animate-spin" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                          Oppdater passord
                        </button>
                        <button
                          onClick={cancelPasswordReset}
                          className="px-4 py-2 rounded-lg border border-border hover:bg-gray-100 inline-flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          Avbryt
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl p-5 sm:p-8 shadow-sm mb-8">
        <h2 className="text-2xl mb-2">Bytt ditt passord</h2>
        <p className="text-muted-foreground mb-6">
          Endre passord for brukeren du er logget inn som.
        </p>

        <form onSubmit={handlePasswordSubmit} className="space-y-6 max-w-xl">
          {passwordError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{passwordError}</p>
            </div>
          )}

          {passwordSuccess && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-800">{passwordSuccess}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Nytt passord</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Minst 8 tegn"
                disabled={passwordLoading}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Bekreft nytt passord</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Skriv passordet på nytt"
                disabled={passwordLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className={`py-3 px-6 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2 ${
              passwordLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-primary hover:bg-primary/90'
            } text-white`}
          >
            {passwordLoading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Oppdaterer...
              </>
            ) : (
              <>
                <Lock className="w-5 h-5" />
                Oppdater passord
              </>
            )}
          </button>
        </form>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Om brukerhåndtering
        </h3>
        <div className="space-y-2 text-gray-700">
          <p>• Alle brukere som opprettes her får full tilgang til admin-panelet</p>
          <p>• Brukere kan logge inn på <strong>/login</strong> med e-post og passord</p>
          <p>• Det er ingen offentlig registreringsside - kun admin kan opprette nye brukere</p>
          <p>• Av sikkerhetsgrunner kan du ikke slette din egen konto her</p>
        </div>
      </div>
    </div>
  );
}
