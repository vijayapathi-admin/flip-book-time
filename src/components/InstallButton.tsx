import React, { useState } from 'react';
import { CheckCircle2, Download, Share } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export const InstallButton: React.FC = () => {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWA();
  const [showManual, setShowManual] = useState(false);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#17243A]/80 border border-white/12 text-xs sm:text-sm text-[#BCC5D4]">
        <CheckCircle2 className="w-4 h-4 text-[#FFAD65]" />
        <span>Installed as standalone app</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={async () => {
          if (canInstall) {
            await promptInstall();
          } else {
            setShowManual((v) => !v);
          }
        }}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-[#071225] cursor-pointer hover:brightness-105 transition-all"
        style={{ background: 'linear-gradient(135deg, #FFC27E 0%, #FF9B50 100%)' }}
      >
        <Download className="w-4 h-4" />
        <span>Install App</span>
      </button>

      {showManual && !canInstall && (
        <div className="rounded-xl bg-[#17243A]/90 border border-white/15 p-3 text-xs text-[#BCC5D4] leading-relaxed">
          {isIOS ? (
            <p className="flex items-start gap-2">
              <Share className="w-4 h-4 text-[#FFAD65] shrink-0 mt-0.5" />
              <span>
                In Safari, tap the <strong>Share</strong> button and choose{' '}
                <strong>Add to Home Screen</strong> to install Flip Book Time.
              </span>
            </p>
          ) : (
            <p>
              Use your browser&apos;s address bar install icon or menu (
              <strong>Install Flip Book Time</strong> / <strong>Add to Home screen</strong>) to
              launch in standalone mode.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

