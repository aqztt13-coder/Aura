import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="font-label fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-2xl bg-[#2D2338] px-4 py-2.5 text-xs font-bold text-white shadow-lg md:bottom-5"
    >
      <WifiOff className="h-4 w-4 text-[#F4EFF8]" />
      <span>تصفّحين أورا الآن من دون اتصال بالإنترنت</span>
    </div>
  );
};
