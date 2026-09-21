import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/forms/Input';
import { RoleBadge } from '../components/common/StatusBadge';
import { DEMO_ACCOUNTS } from '../utils/dummyUsers';
import { APP_NAME, DEMO_PASSWORD } from '../utils/constants';
import { formatRoleLabel } from '../utils/format';

export function Login() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard', { replace: true });
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Unable to sign in.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        <section className="hidden flex-col justify-between border-r border-slate-200 bg-white px-12 py-10 lg:flex">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-900">{APP_NAME}</p>
              <p className="text-sm text-slate-500">Enterprise leave management</p>
            </div>
          </div>
          <div>
            <h1 className="max-w-md text-4xl font-semibold tracking-tight text-slate-900">
              A quieter, clearer way to manage leave.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">
              Employees apply, managers approve, and HR keeps a complete company log — all in one
              workspace.
            </p>
          </div>
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} LeaveSync</p>
        </section>

        <section className="flex items-center px-4 py-10 sm:px-8">
          <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-semibold text-slate-900">{APP_NAME}</p>
            </div>
            <h2 className="text-xl font-semibold text-slate-900">Sign in</h2>
            <p className="mt-1 text-sm text-slate-500">Use a demo account to explore the workspace.</p>

            <form className="mt-6 space-y-4" onSubmit={(event) => void handleSubmit(event)}>
              <Input
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <Input
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              {error ? (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              ) : null}
              <Button type="submit" fullWidth isLoading={isSubmitting}>
                Sign in
              </Button>
            </form>

            <div className="mt-8">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                Demo accounts
              </p>
              <ul className="space-y-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <li key={account.user._id}>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(account.user.email);
                        setPassword(DEMO_PASSWORD);
                        setError('');
                      }}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      <span>
                        <span className="block text-sm font-medium text-slate-800">
                          {account.user.name}
                        </span>
                        <span className="block text-xs text-slate-500">{account.user.email}</span>
                      </span>
                      <RoleBadge role={account.user.role} />
                    </button>
                    <span className="sr-only">
                      {formatRoleLabel(account.user.role)} demo account
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-slate-400">Password for all demo users: {DEMO_PASSWORD}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
