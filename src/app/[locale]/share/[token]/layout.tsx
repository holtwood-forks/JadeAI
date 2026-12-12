import type { Metadata } from 'next';

// Share links are capability URLs for people who already possess them, not
// public catalogue pages. robots.txt cannot express per-token rules.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function ShareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
