import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { InstallGuideModal } from './Modals';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Install Schedule Check on your mobile home screen"
        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-sky-400/35 text-xs font-semibold text-sky-200 hover:border-purple-400/60 hover:text-white active:scale-95 transition whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-sky-300" />
        <span>Install</span>
      </button>

      <InstallGuideModal
        isOpen={showGuide}
        isIOS={isIOS}
        isInstallable={isInstallable}
        onTriggerInstall={install}
        onClose={() => setShowGuide(false)}
      />
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500/95 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline mode · Local cache active</span>
    </div>
  );
};
