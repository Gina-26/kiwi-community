import type { Metadata } from 'next';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';
import Header from '@/components/Header';
import ToastProvider from '@/components/ToastProvider';
import ServiceWorkerInit from '@/components/ServiceWorkerInit';
import AddToHomeScreen from '@/components/AddToHomeScreen';
import PageTracker from '@/components/PageTracker';

export const metadata: Metadata = {
  title: 'Kiwi瓜田 - 新西兰华人留学生匿名社区',
  description: '面向新西兰华人留学生的匿名社区。分享生活、吐槽日常、寻找共鸣。',
  keywords: ['新西兰', '留学生', '华人', '匿名', '社区', '奥克兰', '惠灵顿'],
  openGraph: {
    title: 'Kiwi瓜田',
    description: '新西兰华人留学生匿名社区',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
          <ServiceWorkerInit />
          <PageTracker />
          <Header />
          <main style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', paddingTop: 72 }}>
            {children}
          </main>
          <AddToHomeScreen />
        </ToastProvider>
        <Analytics />
      </body>
    </html>
  );
}
