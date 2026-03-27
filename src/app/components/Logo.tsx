import { useData } from '../context/DataContext';

export function Logo({ className = "w-10 h-10" }: { className?: string }) {
  const { settings, loading } = useData();

  if (loading && !settings) {
    return <div className={className} aria-hidden="true" />;
  }
  
  // If custom logo is uploaded, use it
  if (settings?.logoUrl) {
    return (
      <img 
        src={settings.logoUrl} 
        alt={settings.siteName || "Logo"} 
        className={className}
        style={{ objectFit: 'contain' }}
      />
    );
  }
  
  // Default SVG logo
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Stort hjerte som bakgrunn */}
      <path
        d="M50 85 C25 65, 10 50, 10 35 C10 20, 20 12, 30 15 C37 17, 43 22, 50 30 C57 22, 63 17, 70 15 C80 12, 90 20, 90 35 C90 50, 75 65, 50 85 Z"
        fill="var(--logo-heart)"
        opacity="0.4"
      />
      
      {/* Kors i midten */}
      <rect x="45" y="25" width="10" height="50" rx="2" fill="var(--primary)" />
      <rect x="30" y="45" width="40" height="10" rx="2" fill="var(--primary)" />
      
      {/* Hjerte outline */}
      <path
        d="M50 85 C25 65, 10 50, 10 35 C10 20, 20 12, 30 15 C37 17, 43 22, 50 30 C57 22, 63 17, 70 15 C80 12, 90 20, 90 35 C90 50, 75 65, 50 85 Z"
        fill="none"
        stroke="var(--logo-outline)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
