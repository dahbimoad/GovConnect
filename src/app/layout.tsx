import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import ReactQueryProvider from '@/lib/providers/react-query-provider';
import { ThemeProvider } from '@/lib/providers/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { ClerkProvider } from '@clerk/nextjs';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Script from 'next/script';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export const metadata: Metadata = {
    title: 'GovConnect - Find Government Contacts Instantly',
    description:
        'Access government agencies and contact information across U.S. cities and counties',
    icons: {
        icon: '/favicon.svg',
        apple: '/icon.svg',
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <ClerkProvider>
            <html lang="en" suppressHydrationWarning>
                <head>
                    {/* Google Analytics */}
                    {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
                        <>
                            <Script
                                src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
                                strategy="afterInteractive"
                            />
                            <Script id="google-analytics" strategy="afterInteractive">
                                {`
                                    window.dataLayer = window.dataLayer || [];
                                    function gtag(){dataLayer.push(arguments);}
                                    gtag('js', new Date());
                                    gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', {
                                        page_path: window.location.pathname,
                                    });
                                `}
                            </Script>
                        </>
                    )}
                </head>
                <body
                    className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
                >
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="system"
                        enableSystem
                        disableTransitionOnChange
                    >
                        <ReactQueryProvider>
                            {children}
                            <Toaster richColors position="top-center" closeButton />
                        </ReactQueryProvider>
                    </ThemeProvider>
                    {/* Vercel Analytics */}
                    <Analytics />
                    {/* Vercel Speed Insights */}
                    <SpeedInsights />
                </body>
            </html>
        </ClerkProvider>
    );
}
