import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FlashArray True Install Environment',
  description: 'Workflow-driven FlashArray installation training simulator.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
