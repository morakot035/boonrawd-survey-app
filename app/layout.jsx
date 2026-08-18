import { Kanit } from 'next/font/google';
import './globals.css';

const kanit = Kanit({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-kanit',
  display: 'swap',
});

export const metadata = {
  title: 'แบบประเมินความพึงพอใจหลังการอบรม',
  description: 'Training Satisfaction Evaluation Form',
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={kanit.variable}>
      <body className="font-kanit text-ink antialiased">{children}</body>
    </html>
  );
}
