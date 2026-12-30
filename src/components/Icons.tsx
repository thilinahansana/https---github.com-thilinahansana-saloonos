import type { ReactNode } from "react";

const Icon = ({ children }: { children: ReactNode }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const WhatsApp = () => <Icon><path d="M4 20l1.300-4.200A8.500 8.500 0 1 1 8.500 19L4 20Z" /><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l.8-1.800-2-1.100-1 .8c-1-.5-1.700-1.200-2.200-2.200l.8-1-1.100-2L9 8.500Z" fill="currentColor" stroke="none" /></Icon>;
export const Home = () => <Icon><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></Icon>;
export const Calendar = () => <Icon><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></Icon>;
export const People = () => <Icon><circle cx="9" cy="8" r="3.500" /><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500" /></Icon>;
export const Scissors = () => <Icon><circle cx="6" cy="6" r="2.500" /><circle cx="6" cy="18" r="2.500" /><path d="M8 7.500L20 17M8 16.500L20 7" /></Icon>;
export const Chart = () => <Icon><path d="M4 20h16M7 16v-5M12 16V5M17 16V9" /></Icon>;
export const Bell = () => <Icon><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4" /></Icon>;
export const Gear = () => <Icon><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></Icon>;
export const Next = () => <Icon><path d="M9 5l7 7-7 7" /></Icon>;
export const Back = () => <Icon><path d="M15 5l-7 7 7 7" /></Icon>;
export const Close = () => <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const Check = () => <Icon><path d="M5 12.500l4.500 4.500L19 7.500" /></Icon>;
export const Plus = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
export const Menu = () => <Icon><path d="M4 7h16M4 12h16M4 17h16" /></Icon>;
export const Send = () => <Icon><path d="M4 12L20 4l-5 16-3-7z" /></Icon>;
export const Door = () => <Icon><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" /></Icon>;
export const Search = () => <Icon><circle cx="11" cy="11" r="6.500" /><path d="M16 16l4.500 4.500" /></Icon>;
