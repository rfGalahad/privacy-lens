//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface GoogleButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  label?: string;
}

//-----------------------------------------------------------
// SUB-COMPONENTS
//-----------------------------------------------------------

function Spinner() {
  return (
    <svg
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className="w-4.5 h-4.5 shrink-0 animate-google-btn-spin motion-reduce:animate-none"
    >
      <circle
        cx="9" cy="9" r="7" fill="none" stroke="currentColor"
        strokeWidth="2" strokeDasharray="32" strokeDashoffset="12" strokeLinecap="round"
      />
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className="w-4.5 h-4.5 shrink-0"
    >
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908C16.658 14.013 17.64 11.705 17.64 9.2z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" fill="#EA4335" />
    </svg>
  );
}

//-----------------------------------------------------------
// GOOGLE BUTTON
//-----------------------------------------------------------

export const GoogleButton = ({ 
  onClick, 
  isLoading = false, 
  label = "Continue with Google" 
}: GoogleButtonProps ) => {
  return (
    <button
      type="button"
      className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-transparent
                 border border-border rounded-sm text-sm font-medium
                 text-text-primary cursor-pointer transition-colors duration-150 ease-in-out
                 mb-5 disabled:opacity-50 disabled:cursor-not-allowed
                 enabled:hover:bg-white/5 focus-visib le:outline-2 focus-visible:outline-border focus-visible:outline-offset-2"
      disabled={isLoading}
      aria-busy={isLoading}
      onClick={onClick}
    >
      {isLoading ? <Spinner /> : <GoogleLogo />}
      {isLoading ? "Signing in..." : label}
    </button>
  );
}