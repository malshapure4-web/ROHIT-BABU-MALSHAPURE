import { useState } from 'react';
import { Activity } from 'lucide-react';

interface BrandIconProps {
  className?: string;
}

const LOCAL_ICON_SRC = '/src/assets/images/ironpulse_gym_icon_1797781063794.jpg';

export function BrandIcon({ className = 'w-9 h-9' }: BrandIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`${className} rounded-[8px] bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0`}
      >
        <Activity className="w-5 h-5 stroke-[2.25]" />
      </span>
    );
  }

  return (
    <img
      src={LOCAL_ICON_SRC}
      alt="IronPulse Gym"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-[8px] object-cover shrink-0 bg-light-primary`}
    />
  );
}
