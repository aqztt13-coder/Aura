import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="font-label fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-xl border border-[#C6A472]/35 bg-[#2A1219] px-4 py-2.5 text-xs font-bold text-[#FAF6F2] shadow-lg md:bottom-5"
    >
      <WifiOff className="h-4 w-4 text-[#C6A472]" />
      <span>تصفّحين أورا الآن من دون اتصال بالإنترنت</span>
    </div>
  );
};
