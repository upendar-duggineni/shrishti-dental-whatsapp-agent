import React from "react";
const I = ({ d, size = 24, fill = "currentColor", vb = "0 0 24 24" }) => (
  <svg viewBox={vb} width={size} height={size} fill={fill} aria-hidden="true"><path d={d} /></svg>
);
export const Back = () => <I d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8z" />;
export const Video = () => <I d="M15 8v8H5V8h10m1-2H4a1 1 0 00-1 1v10a1 1 0 001 1h12a1 1 0 001-1v-3.5l4 4v-11l-4 4V7a1 1 0 00-1-1z" />;
export const Call = () => <I d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" />;
export const Menu = () => <I d="M12 7a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z" />;
export const Emoji = () => <I d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm-3.5-9a1.3 1.3 0 100-2.6 1.3 1.3 0 000 2.6zm7 0a1.3 1.3 0 100-2.6 1.3 1.3 0 000 2.6zM12 17.5c2.3 0 4.2-1.4 5-3.5H7c.8 2.1 2.7 3.5 5 3.500z" />;
export const Clip = () => <I d="M16.5 6.5v9.800a4.5 4.5 0 01-9 0V5.500a3 3 0 016 0v9.300a1.5 1.5 0 01-3 0V6.500H9.500v8.300a3 3 0 006 0V5.500a4.5 4.5 0 00-9 0v10.800a6 6 0 0012 0V6.500z" />;
export const Mic = () => <I d="M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.900V21h2v-3.100A7 7 0 0019 11z" />;
export const Send = () => <I d="M2 21l21-9L2 3v7l15 2-15 2z" />;
export const Reply = () => <I size={16} d="M10 9V5l-7 7 7 7v-4.100c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z" />;
export const Whatsapp = ({ size = 30 }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} fill="#fff" aria-hidden="true">
    <path d="M16 3C9 3 3.3 8.7 3.3 15.700c0 2.3.600 4.4 1.7 6.300L3 29l7.2-1.900a12.7 12.7 0 005.8 1.400c7 0 12.7-5.7 12.7-12.700S23 3 16 3zm0 23.200c-1.9 0-3.7-.5-5.3-1.500l-.4-.2-4.2 1.1 1.1-4.1-.3-.4a10.4 10.4 0 01-1.6-5.500C5.3 9.9 10 5.2 16 5.200s10.7 4.7 10.7 10.500S21.8 26.2 16 26.200zm5.8-7.800c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.100a8.7 8.7 0 01-4.3-3.800c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.900s1.2 3.4 1.4 3.600c.2.2 2.4 3.7 5.8 5.1 2.1.9 2.9.9 4 .8.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
  </svg>
);
export const Verified = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#00a884" d="M12 1l2.7 2 3.3-.3 1 3.2 2.8 1.8-1 3.2 1 3.2-2.8 1.8-1 3.2-3.3-.3L12 23l-2.7-2-3.3.3-1-3.200L2.2 16.300l1-3.2-1-3.200L5 8.100l1-3.2 3.3.3z" /><path fill="#fff" d="M10.5 15.500l-3-3 1.2-1.2 1.8 1.8 4.8-4.8 1.2 1.200z" /></svg>
);
export const Ticks = ({ status }) => {
  const color = status === "read" ? "#53bdeb" : "#8696a0";
  return (
    <svg viewBox="0 0 16 11" width="16" height="11" aria-label={status}>
      {status === "sent" ? (
        <path fill="none" stroke={color} strokeWidth="1.5" d="M2 5.800l3 3L11 1.5" />
      ) : (
        <>
          <path fill="none" stroke={color} strokeWidth="1.5" d="M1 5.800l3 3L10 1.5" />
          <path fill="none" stroke={color} strokeWidth="1.5" d="M6.5 8.200l.8.700L13.5 1.5" />
        </>
      )}
    </svg>
  );
};
