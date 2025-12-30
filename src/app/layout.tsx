import Providers from '@/components/layout/providers';
import { Toaster } from '@/components/ui/sonner';
import { fontVariables } from '@/lib/font';
import ThemeProvider from '@/components/layout/ThemeToggle/theme-provider';
import { cn } from '@/lib/utils';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import NextTopLoader from 'nextjs-toploader';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import './globals.css';
import './theme.css';

const META_THEME_COLORS = {
  light: '#ffffff',
  dark: '#09090b'
};

export const metadata: Metadata = {
  title: 'Next Shadcn',
  description: 'Basic dashboard with Next.js and Shadcn'
};

export const viewport: Viewport = {
  themeColor: META_THEME_COLORS.light
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const activeThemeValue = cookieStore.get('active_theme')?.value;
  const isScaled = activeThemeValue?.endsWith('-scaled');

  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
                }
              } catch (_) {}
              const injectCesiumScript = () => {
                if (typeof window !== 'undefined' && !window.CESIUM_BASE_URL) {
                  window.CESIUM_BASE_URL = '${process.env.CESIUM_BASE_URL}'; // 可选：显式指定资源路径

                  const script = document.createElement('script');
                  script.src = '${process.env.CESIUM_BASE_URL}/Cesium.js';
                  script.async = true;
                  script.defer = true;
                  script.onload = () => {
                    console.log('Cesium loaded from CDN');
                  };
                  script.onerror = () => {
                    console.error('Failed to load Cesium from CDN');
                  };
                  document.head.appendChild(script);
                }
              };
              const injectCesiumStyle = () => {
                if (typeof window !== 'undefined' && !document.querySelector('link[href*="Cesium/Widgets/widgets.css"]')) {
                  const link = document.createElement('link');
                  link.rel = 'stylesheet';
                  link.href = '${process.env.CESIUM_BASE_URL}/Widgets/widgets.css';
                  document.head.appendChild(link);
                }
              }
              injectCesiumScript();
              injectCesiumStyle();
            `
          }}
        />
      </head>
      <body
        className={cn(
          'bg-background overflow-hidden overscroll-none font-sans antialiased',
          activeThemeValue ? `theme-${activeThemeValue}` : '',
          isScaled ? 'theme-scaled' : '',
          fontVariables
        )}
      >
        <NextTopLoader color='var(--primary)' showSpinner={false} />
        <NuqsAdapter>
          <ThemeProvider
            attribute='class'
            defaultTheme='system'
            enableSystem
            disableTransitionOnChange
            enableColorScheme
          >
            <Providers activeThemeValue={activeThemeValue as string}>
              <Toaster />
              {children}
            </Providers>
          </ThemeProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
