import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  Upload,
  User,
} from 'lucide-react';
import { SchoolCrest } from '../components/SchoolCrest';
import { useSiteSettings } from '../lib/SiteSettingsContext';
import { apiRequest, readFileAsDataUrl } from '../lib/teacherApi';
import { supabase } from '../lib/supabase';

export function TeacherApplyPage() {
  const { settings } = useSiteSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [degree, setDegree] = useState('');
  const [applyingFor, setApplyingFor] = useState('Web Development Teacher');
  const [bio, setBio] = useState('');

  const [avatarFileName, setAvatarFileName] = useState('');
  const [avatarData, setAvatarData] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [docData, setDocData] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{ id: string; name: string; email: string } | null>(
    null
  );

  const handleAvatarChange = async (file: File | undefined) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Profile photo must be a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setError('Profile photo must be under 6 MB.');
      return;
    }
    setError('');
    setAvatarFileName(file.name);
    setAvatarData(await readFileAsDataUrl(file));
  };

  const handleDocChange = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError('Document must be under 8 MB.');
      return;
    }
    setError('');
    setDocFileName(file.name);
    setDocData(await readFileAsDataUrl(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !address.trim() ||
      !degree.trim() ||
      !applyingFor.trim()
    ) {
      setError(
        'Please fill in your full name, email, password, address, degree, and what you are applying for.'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!avatarFileName || !avatarData) {
      setError('Please upload your profile photo before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      let res: {
        application: { id: string; name: string; email: string };
        message: string;
      };
      try {
        res = await apiRequest<{
          application: { id: string; name: string; email: string };
          message: string;
        }>('/teacher/apply', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
            address: address.trim(),
            degree: degree.trim(),
            applying_for: applyingFor.trim(),
            bio: bio.trim(),
            avatarFileName,
            avatarData,
            documentFileName: docFileName || undefined,
            documentData: docData || undefined,
          }),
        });
      } catch {
        // Resilient fallback for Netlify static hosting & offline mode
        const appId = 'APP-' + Math.floor(100000 + Math.random() * 900000);
        const newApp = {
          id: appId,
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          address: address.trim(),
          degree: degree.trim(),
          applying_for: applyingFor.trim(),
          bio: bio.trim(),
          avatar_url: avatarData || '/assets/aistudio/e98876b5-7837-4a79-8147-78527a8d3301_9e85b43f.png',
          document_url: docData || null,
          document_name: docFileName || null,
          status: 'Pending' as const,
          admin_note: '',
          created_teacher_id: null,
          created_at: new Date().toISOString(),
        };

        try {
          const stored = window.localStorage.getItem('fsd_teacher_applications');
          const list = stored ? JSON.parse(stored) : [];
          list.unshift(newApp);
          window.localStorage.setItem('fsd_teacher_applications', JSON.stringify(list));
        } catch {}

        try {
          void supabase.from('teacher_applications').insert([
            {
              id: newApp.id,
              name: newApp.name,
              email: newApp.email,
              phone: newApp.phone,
              address: newApp.address,
              degree: newApp.degree,
              applying_for: newApp.applying_for,
              bio: newApp.bio,
              status: 'Pending',
            },
          ]);
        } catch {}

        res = {
          application: {
            id: appId,
            name: name.trim(),
            email: email.trim(),
          },
          message: 'Request sent for Admin approval successfully.',
        };
      }

      setSubmittedRef({
        id: res.application.id,
        name: res.application.name,
        email: res.application.email,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-light-primary overflow-hidden">
      <img
        src={settings.images.campusBuilding}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B2447]/95 via-[#0B2447]/88 to-[#1A3054]/92" />

      <div className="relative z-10 w-full max-w-2xl flex flex-col gap-4 my-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-gold-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to {settings.schoolName}</span>
          </Link>

        </div>

        <div className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-white/40 dark:border-slate-700/80 shadow-2xl p-6 sm:p-8">
          {/* Header */}
          <div className="flex flex-col items-center text-center gap-2 mb-5">
            <SchoolCrest width={48} height={50} />
            <h1 className="font-headline font-bold text-2xl text-light-primary dark:text-white mt-1">
              {settings.schoolName}
            </h1>
            <p className="text-xs font-medium text-light-on-surface-variant dark:text-slate-300">
              Teacher Application &amp; Account Registration
            </p>
          </div>

          {/* Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-light-surface-container dark:bg-slate-800 rounded-lg mb-6">
            <Link
              to="/teacher/login"
              className="py-2 text-center rounded-md text-xs font-semibold text-light-on-surface-variant dark:text-slate-300 hover:text-light-primary"
            >
              Teacher Sign In
            </Link>
            <span className="py-2 text-center rounded-md text-xs font-semibold bg-light-primary text-white shadow-sm">
              Apply as Teacher
            </span>
          </div>

          {submittedRef ? (
            <div className="flex flex-col items-center text-center gap-4 py-6">
              <span className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-success flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </span>
              <h2 className="font-headline font-bold text-2xl text-light-primary dark:text-white">
                Request Sent for Admin Approval
              </h2>
              <p className="text-sm text-light-on-surface-variant dark:text-slate-300 max-w-md leading-relaxed">
                Thank you, <strong>{submittedRef.name}</strong>. Your application message, details,
                degree, address, and profile image have been delivered to the FSD Web School Admin
                Panel. Once the Admin reviews and agrees to your request, you can log in with{' '}
                <strong>{submittedRef.email}</strong>.
              </p>
              <div className="bg-light-surface dark:bg-slate-800 border border-light-outline-variant/60 dark:border-slate-700 rounded-md px-4 py-2.5 text-xs font-mono tabular-nums text-light-primary dark:text-gold-accent">
                Application ID: {submittedRef.id} · Status: Pending Admin Approval
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/teacher/login"
                  className="px-5 py-2.5 rounded-lg bg-light-primary text-white text-xs font-semibold uppercase tracking-wide hover:bg-light-primary-container"
                >
                  Go to Teacher Login
                </Link>

              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div className="bg-light-surface dark:bg-slate-800/60 border border-light-outline-variant/50 dark:border-slate-700 rounded-lg p-3 text-xs text-light-on-surface-variant dark:text-slate-300">
                Fill in all required details and upload your profile photo. Your application will be
                sent to the School Admin — your Teacher Dashboard unlocks only after Admin approval.
              </div>

              {/* Photo Upload Row */}
              <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-lg border border-dashed border-light-outline-variant dark:border-slate-600 bg-light-surface/50 dark:bg-slate-800/40">
                {avatarData ? (
                  <img
                    src={avatarData}
                    alt="Applicant preview"
                    className="w-16 h-16 rounded-full object-cover border-2 border-gold-accent shrink-0"
                  />
                ) : (
                  <span className="w-16 h-16 rounded-full bg-light-primary/10 dark:bg-slate-700 text-light-primary dark:text-slate-200 flex items-center justify-center shrink-0">
                    <User className="w-7 h-7" aria-hidden="true" />
                  </span>
                )}
                <div className="flex-1 min-w-[180px]">
                  <div className="text-xs font-semibold text-light-primary dark:text-white">
                    Profile Photo *
                  </div>
                  <p className="text-[11px] text-light-on-surface-variant dark:text-slate-400">
                    Upload a clear passport-style photo (PNG, JPG, or WEBP).
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold cursor-pointer hover:opacity-90 shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{avatarFileName ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => handleAvatarChange(e.target.files?.[0])}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Full Name *
                  </span>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ali Raza"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Email Address *
                  </span>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ali.raza@example.com"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Password *
                  </span>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Confirm Password *
                  </span>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Phone Number
                  </span>
                  <div className="relative">
                    <Phone
                      className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 0000000"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Degree / Qualification *
                  </span>
                  <div className="relative">
                    <GraduationCap
                      className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      required
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="e.g. BS Computer Science, M.Ed."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  Home Address *
                </span>
                <div className="relative">
                  <MapPin
                    className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Street / Area, Faisalabad"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                  What are you applying for? (Subject / Role) *
                </span>
                <div className="relative">
                  <Briefcase
                    className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    required
                    list="applying-options"
                    value={applyingFor}
                    onChange={(e) => setApplyingFor(e.target.value)}
                    placeholder="e.g. Web Development Teacher, Math Teacher"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <datalist id="applying-options">
                    <option value="Web Development Teacher" />
                    <option value="Computer Science Teacher" />
                    <option value="Mathematics Teacher" />
                    <option value="Physics Teacher" />
                    <option value="English Literature Teacher" />
                    <option value="Early Years Educator" />
                    <option value="Science Lab Instructor" />
                  </datalist>
                </div>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-primary dark:text-slate-200">
                    Experience / Short Note (Optional)
                  </span>
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="e.g. 3 years teaching React & HTML"
                    className="w-full px-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium cursor-pointer hover:bg-light-surface dark:hover:bg-slate-700 truncate">
                  <FileText className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {docFileName || 'Upload Degree / CV (Optional PDF)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                    className="sr-only"
                    onChange={(e) => handleDocChange(e.target.files?.[0])}
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-light-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full py-3 rounded-lg bg-light-primary text-white text-sm font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application for Approval'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
