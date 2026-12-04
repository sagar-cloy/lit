import React, { useState } from 'react';
import { STUDENT_AVATAR_URL } from '../../data/demoData';
import { getInitials } from '../../utils/calculations';

interface AvatarProps {
  name: string;
  sizeClass?: string;
  textClass?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  sizeClass = 'h-9 w-9',
  textClass = 'text-xs',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`${sizeClass} shrink-0 rounded-full bg-gradient-to-br from-[#5B4FE8] to-[#2563EB] flex items-center justify-center font-semibold text-white select-none ${textClass}`}
        aria-hidden="true"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={STUDENT_AVATAR_URL}
      alt={`${name} profile portrait`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} shrink-0 rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800`}
    />
  );
};
