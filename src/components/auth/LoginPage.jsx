import { Loader2, Lock, LogIn, Mail } from "lucide-react";
import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { CodeField, MfaScreen, useAppInfo, useCooldown } from "@/components/auth/MfaParts";
import { getAppParams } from "@/lib/app-params";
import { loginWithMfa } from "@/lib/authMfa";
import { safeReturnTo } from "@/lib/authReturnTo";

// The server holds each new code to an address for a minute, doubling per send, up to the code's 10 minutes.
const FIRST_RESEND_SECONDS = 60;
const INVALID_CODE = "Ce code n’a pas fonctionné. Vérifiez-le ou demandez-en un nouveau.";
const TOO_MANY_ATTEMPTS = "Trop de tentatives. Patientez une minute puis réessayez.";
const CODE_REFUSED = "Cette adresse ne peut pas se connecter avec un code. Utilisez la connexion de votre organisation si elle en dispose, ou contactez l’administrateur du site.";

function codeFailure(err, fallback) {
  if (err.status === 429) return TOO_MANY_ATTEMPTS;
  if (err.status === 403) return CODE_REFUSED;
  return fallback;
}

function formatWait(seconds) {
  return seconds >= 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : `${seconds}s`;
}

// Sign-in with a one-time email code, and the access request a private app asks for: no SDK method covers them.
async function post(path, body) {
  const { appId } = getAppParams();
  if (!/^[a-f0-9]{24}$/i.test(appId)) throw new Error("Invalid app ID");
  const response = await fetch(`/api/apps/${appId}/${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error?.message || result.detail || "Une erreur est survenue. Réessayez.");
    error.status = response.status;
    throw error;
  }
  return result;
}

// The /login page. ?returnTo= (or the platform's ?from_url=) is where the visitor
// goes after signing in — the login gate and the MCP consent page send people here with it.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);
  const [step, setStep] = useState("form");
  const [codeResent, setCodeResent] = useState(false);
  // With email codes on, the page asks for an email and sends a code; the password form is a fallback.
  const [usePassword, setUsePassword] = useState(false);
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useCooldown();
  const sendsTo = useRef({});
  // Kept once the code is spent, so a failed access request retries only the request.
  const [confirmationToken, setConfirmationToken] = useState(null);
  const appInfo = useAppInfo();
  const authConfig = appInfo?.auth_config;
  // Offered when the app has email-code sign-in on, or when its settings failed to load: the server
  // refuses a method the app turned off, and a page with no way to ask for a code would strand its users.
  const emailCodeEnabled = authConfig ? authConfig.enable_email_code_login : true;
  // With passwords off, the code flow is the only sign-up: no password links.
  const passwordEnabled = authConfig ? authConfig.enable_username_password : true;

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await loginWithMfa(email, password);
      if (result.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      // A hard redirect: the app re-initializes with the new session.
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Adresse e-mail ou mot de passe incorrect.");
      setBusy(false);
    }
  }

  async function sendCode(e) {
    e?.preventDefault();
    if (!email) {
      setError("Indiquez votre adresse e-mail pour recevoir un code de connexion.");
      return;
    }
    setError("");
    setCodeResent(false);
    setSending(true);
    try {
      await post("auth/email-codes", { email });
      setConfirmationToken(null);
      setCode("");
      setCodeResent(step === "code");
      setStep("code");
      const sends = sendsTo.current[email] || 0;
      sendsTo.current[email] = sends + 1;
      setCooldown(Math.min(FIRST_RESEND_SECONDS * 2 ** sends, 600));
    } catch (err) {
      setError(err.status === 400 ? "Impossible d’envoyer un code à cette adresse. Vérifiez-la et réessayez." : codeFailure(err, "Le code n’a pas pu être envoyé. Réessayez."));
    } finally {
      setSending(false);
    }
  }

  async function verifyCode(value = code) {
    if (busy || value.length < 6) return;
    setError("");
    setCodeResent(false);
    setBusy(true);
    let token = confirmationToken;
    try {
      if (!token) {
        const result = await post("auth/email-codes/verifications", { email, code: value });
        if (result.mfa_required) {
          setMfaChallenge(result);
          return;
        }
        if (!result.pending_approval) {
          base44.auth.setToken(result.access_token);
          window.location.href = returnTo;
          return;
        }
        token = result.confirmation_token;
        setConfirmationToken(token);
      }
      await post("access-requests", { confirmation_token: token });
      setStep("access_requested");
      setBusy(false);
    } catch (err) {
      if (token) setError("Une erreur est survenue. Réessayez.");
      else setError(err.status === 400 ? INVALID_CODE : codeFailure(err, "Une erreur est survenue. Réessayez."));
      setBusy(false);
    }
  }

  function backToLogin() {
    setError("");
    setCodeResent(false);
    setStep("form");
  }

  // Until the settings arrive, no form: the wrong one would flash first.
  if (!appInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" aria-label="Chargement" />
      </div>
    );
  }

  // The second sign-in step (authenticator app or text message) replaces the whole page.
  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  if (step === "access_requested") {
    return (
      <AuthLayout icon={Mail} title="Demande d’accès envoyée" subtitle={<>Nous vous écrirons à <bdi className="break-words">{email}</bdi> dès que le propriétaire du site l’aura validée.</>}>
        <button type="button" onClick={backToLogin} className="block w-full text-center text-sm font-medium text-primary hover:underline">
          Revenir à la connexion
        </button>
      </AuthLayout>
    );
  }

  if (step === "code") {
    return (
      <AuthLayout icon={Mail} title="Vérifiez vos e-mails" subtitle={<>Saisissez le code à 6 chiffres envoyé à <bdi className="break-words">{email}</bdi>.</>}>
        <AuthError>{error}</AuthError>
        <div className="space-y-4 session-record-block">
          <CodeField id="login-code" value={code} onChange={setCode} onComplete={verifyCode} />
          <Button className="h-12 w-full font-medium" disabled={busy || code.length < 6} onClick={() => verifyCode()}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
            {busy ? "Connexion..." : "Se connecter"}
          </Button>
          <div className="space-y-1 text-center text-sm text-muted-foreground">
            <p>
              Code non reçu ?{" "}
              {cooldown > 0 ? (
                <span>Nouveau code dans {formatWait(cooldown)}</span>
              ) : (
                <button type="button" disabled={sending} onClick={sendCode} className="font-semibold text-foreground hover:underline disabled:opacity-50">
                  Envoyer un nouveau code
                </button>
              )}
            </p>
            <p role="status">{codeResent && "Nouveau code envoyé. Il peut mettre une minute à arriver."}</p>
          </div>
          <button type="button" onClick={backToLogin} className="block w-full text-center text-sm font-medium text-primary hover:underline">
            Utiliser une autre adresse
            </button>
          {passwordEnabled && (
            <button type="button" onClick={() => { backToLogin(); setUsePassword(true); }} className="block w-full text-center text-sm font-medium text-primary hover:underline">
              Se connecter avec un mot de passe
            </button>
          )}
        </div>
      </AuthLayout>
    );
  }

  if (emailCodeEnabled && !usePassword) {
    return (
      <AuthLayout icon={LogIn} title="Bienvenue" subtitle="Connectez-vous ou créez votre compte">
        {authConfig?.enable_google_login && (
          <>
            <GoogleButton returnTo={returnTo} onError={setError} />
            <OrDivider />
          </>
        )}
        <AuthError>{error}</AuthError>
        <form onSubmit={sendCode} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-email">Adresse e-mail</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="login-email" type="email" autoComplete="username email" autoFocus placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
            </div>
          </div>
          <SubmitButton busy={sending} busyLabel="Envoi...">
            Continuer
          </SubmitButton>
          <p className="text-center text-sm text-muted-foreground">
            Nous vous envoyons un code à 6 chiffres par e-mail pour vous connecter ou créer votre compte. Aucun mot de passe nécessaire.
          </p>
          {passwordEnabled && (
            <button type="button" onClick={() => { setError(""); setUsePassword(true); }} className="block w-full text-center text-sm font-medium text-primary hover:underline">
              Se connecter avec un mot de passe
            </button>
          )}
        </form>
        {passwordEnabled && (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <AuthLink to="/register" returnTo={returnTo}>
              Créer un compte
            </AuthLink>
          </p>
        )}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={LogIn} title="Bon retour" subtitle="Connectez-vous à votre compte">
      <GoogleButton returnTo={returnTo} onError={setError} />
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Adresse e-mail</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-email" type="email" autoComplete="email" autoFocus placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Mot de passe</Label>
            <AuthLink to="/forgot-password" returnTo={returnTo} className="text-xs text-primary hover:underline">
              Mot de passe oublié ?
            </AuthLink>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Connexion...">
          Se connecter
        </SubmitButton>
        {emailCodeEnabled && (
          <button type="button" onClick={() => { setError(""); setUsePassword(false); }} className="block w-full text-center text-sm font-medium text-primary hover:underline">
            Recevoir plutôt un code par e-mail
          </button>
        )}
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          Créer un compte
        </AuthLink>
      </p>
      </AuthLayout>
      );
      }