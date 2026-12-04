function Icon({ size = 20, children }: { size?: number; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

type Props = { size?: number };

export const HeartIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 20.5 4.2 12.9a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1Z" />
  </Icon>
);

export const PhoneIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M21 16.5v3a1.5 1.5 0 0 1-1.6 1.5A17 17 0 0 1 3 4.6 1.5 1.5 0 0 1 4.500 3h3A1.500 1.500 0 0 1 9 4.300l.6 2.900a1.500 1.500 0 0 1-.4 1.400L7.900 9.900a13 13 0 0 0 6.200 6.200l1.300-1.300a1.500 1.500 0 0 1 1.400-.4l2.900.6a1.500 1.500 0 0 1 1.300 1.500Z" />
  </Icon>
);

export const ChatIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M20.500 11.700a8.300 8.300 0 0 1-12.200 7.300L3.500 20.500 5 15.700a8.300 8.300 0 1 1 15.500-4Z" />
  </Icon>
);

export const CheckIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m4 12.5 5.500 5.500L20 6.500" />
  </Icon>
);

export const HouseIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m3 11.500 9-8 9 8M5.500 9.500V20h13V9.500M10 20v-6h4v6" />
  </Icon>
);

export const DiamondIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M6.500 4h11L22 9.500 12 21 2 9.500ZM2 9.500h20M8.500 9.500 12 21l3.500-11.500L12 4Z" />
  </Icon>
);

export const ArrowDownIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M12 4v16m-6-6 6 6 6-6" />
  </Icon>
);

export const PlayIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m8 5 11 7-11 7Z" fill="currentColor" />
  </Icon>
);

export const MenuIcon =(p: Props) => (
  <Icon {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icon>
);

export const CloseIcon = (p: Props) => (
  <Icon {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
);

export const FacebookIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M16 3h-2a4 4 0 0 0-4 4v3H7.500v4H10v7h4v-7h2.500l.500-4h-3V7.500A1 1 0 0 1 15 6.500h1Z" />
  </Icon>
);

export const InstagramIcon = (p: Props) => (
  <Icon {...p}>
    <rect x="4" y="4" width="16" height="16" rx="4.500" />
    <circle cx="12" cy="12" r="3.500" />
    <path d="M16.500 7.500h.01" />
  </Icon>
);

export const YouTubeIcon = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="5.500" width="18" height="13" rx="3.500" />
    <path d="m10.500 9.500 4 2.500-4 2.500Z" />
  </Icon>
);
