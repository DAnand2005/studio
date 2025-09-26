import type { SVGProps } from 'react';

export function AISpeakLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2a10 10 0 0 0-10 10c0 5.52 4.48 10 10 10s10-4.48 10-10A10 10 0 0 0 12 2z" />
      <path d="M12 6v1" />
      <path d="M12 11v1" />
      <path d="M12 16v1" />
      <path d="M9.5 8.5v1" />
      <path d="M14.5 8.5v1" />
      <path d="M9.5 13.5v1" />
      <path d="M14.5 13.5v1" />
    </svg>
  );
}
