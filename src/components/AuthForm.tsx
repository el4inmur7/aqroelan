import { useState } from 'react';
import { signInWithPhone, signUpWithPhone, phoneToEmail } from '../lib/auth';
import { upsertProfile } from '../lib/ads';
import { X, Loader2, Phone } from 'lucide-react';

const AZ_OPERATORS = ['10', '50', '51', '55', '70', '77', '99'];

interface AuthFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthForm({ onClose, onSuccess }: AuthFormProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [operator, setOperator] = useState('50');
  const [digits, setDigits] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Full phone string used for auth, e.g. "994501234567"
  function fullPhone() {
    return `994${operator}${digits}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const clean = digits.replace(/\D/g, '');
    if (clean.length !== 7) {
      setError('Telefon nömrəsinin son 7 rəqəmini daxil edin.');
      return;
    }
    if (password.length < 6) {
      setError('Şifrə minimum 6 simvol olmalıdır.');
      return;
    }

    setLoading(true);
    try {
      const phone = fullPhone();
      if (isSignUp) {
        const { data } = await signUpWithPhone(phone, password);
        // Store phone in profile so AddListingForm can auto-fill it
        if (data.user) {
          await upsertProfile('', `+${phone}`).catch(() => {/* non-fatal */});
        }
      } else {
        await signInWithPhone(phone, password);
      }
      onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Xəta baş verdi';
      // Translate common Supabase error messages to Azerbaijani
      if (msg.includes('Invalid login credentials')) {
        setError('Telefon nömrəsi və ya şifrə yanlışdır.');
      } else if (msg.includes('User already registered')) {
        setError('Bu nömrə artıq qeydiyyatdan keçib. Daxil olmağa çalışın.');
      } else if (msg.includes('Email rate limit')) {
        setError('Çox sayda cəhd. Bir az gözləyin.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsSignUp((v) => !v);
    setError('');
    setDigits('');
    setPassword('');
  }

  const phonePreview = digits.length > 0 ? `+994 ${operator} ${digits}` : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isSignUp ? 'Qeydiyyat' : 'Xoş gördük'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isSignUp ? 'Yeni hesab yaradın' : 'Hesabınıza daxil olun'}
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Phone number field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Telefon nömrəsi <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 shrink-0 px-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-600 font-medium">
                <Phone className="w-3.5 h-3.5 text-gray-400" />
                +994
              </div>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-20 shrink-0 px-2 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                {AZ_OPERATORS.map((op) => (
                  <option key={op} value={op}>{op}</option>
                ))}
              </select>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={7}
                required
                value={digits}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, 7))}
                placeholder="0000000"
                className="flex-1 min-w-0 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-shadow"
              />
            </div>
            {phonePreview && (
              <p className="mt-1 text-xs text-gray-400">{phonePreview}</p>
            )}
          </div>

          {/* Password field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Şifrə</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-shadow"
              placeholder="Minimum 6 simvol"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSignUp ? 'Qeydiyyatdan keç' : 'Daxil ol'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          {isSignUp ? 'Hesabınız var?' : 'Hesabınız yoxdur?'}{' '}
          <button
            onClick={switchMode}
            className="text-emerald-600 font-medium hover:text-emerald-700"
          >
            {isSignUp ? 'Daxil ol' : 'Qeydiyyatdan keç'}
          </button>
        </p>
      </div>
    </div>
  );
}
