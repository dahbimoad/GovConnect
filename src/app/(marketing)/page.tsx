import { SignInButton, SignUpButton, SignedIn, SignedOut } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { ArrowRight, Building2, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function MarketingPage() {
    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="border-b">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center">
                        <Image
                            src="/logo.svg"
                            alt="GovConnect"
                            width={160}
                            height={36}
                            className="h-8 w-auto dark:hidden"
                            priority
                        />
                        <Image
                            src="/logo-dark.svg"
                            alt="GovConnect"
                            width={160}
                            height={36}
                            className="hidden h-8 w-auto dark:block"
                            priority
                        />
                    </Link>
                    <nav className="flex items-center gap-4">
                        <SignedOut>
                            <SignInButton mode="modal">
                                <Button variant="ghost">Sign In</Button>
                            </SignInButton>
                            <SignUpButton mode="modal">
                                <Button>Get Started</Button>
                            </SignUpButton>
                        </SignedOut>
                        <SignedIn>
                            <Link href="/dashboard">
                                <Button>Go to Dashboard</Button>
                            </Link>
                        </SignedIn>
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <section className="container mx-auto px-4 py-20 text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-brand to-brand/50 bg-clip-text text-transparent">
                        Find Government Contacts Instantly
                    </h1>
                    <p className="text-xl md:text-2xl text-muted-foreground mb-8">
                        Access 923 government agencies and 5,000+ contacts across U.S. cities and
                        counties. Save time finding the right government contact person - from 30
                        minutes to 30 seconds.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <SignedOut>
                            <SignUpButton mode="modal">
                                <Button size="lg" className="text-lg">
                                    Start Free - 50 Unlocks/Day
                                    <ArrowRight className="ml-2 size-5" />
                                </Button>
                            </SignUpButton>
                        </SignedOut>
                        <SignedIn>
                            <Link href="/dashboard">
                                <Button size="lg" className="text-lg">
                                    Go to Dashboard
                                    <ArrowRight className="ml-2 size-5" />
                                </Button>
                            </Link>
                        </SignedIn>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-20">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="text-center p-6 border rounded-lg">
                        <div className="size-12 mx-auto mb-4 bg-brand/10 rounded-lg flex items-center justify-center">
                            <Building2 className="size-6 text-brand" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">923 Agencies</h3>
                        <p className="text-muted-foreground">
                            Browse government agencies across all U.S. cities and counties
                        </p>
                    </div>
                    <div className="text-center p-6 border rounded-lg">
                        <div className="size-12 mx-auto mb-4 bg-brand/10 rounded-lg flex items-center justify-center">
                            <Users className="size-6 text-brand" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">5,000+ Contacts</h3>
                        <p className="text-muted-foreground">
                            Direct access to government officials and department heads
                        </p>
                    </div>
                    <div className="text-center p-6 border rounded-lg">
                        <div className="size-12 mx-auto mb-4 bg-brand/10 rounded-lg flex items-center justify-center">
                            <Zap className="size-6 text-brand" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Instant Access</h3>
                        <p className="text-muted-foreground">
                            Find and connect with the right person in seconds, not hours
                        </p>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="border-t bg-muted/50">
                <div className="container mx-auto px-4 py-20 text-center">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">
                        Ready to Get Started?
                    </h2>
                    <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                        Join GovConnect today and start finding government contacts instantly.
                        Free tier includes 50 contact unlocks per day.
                    </p>
                    <SignedOut>
                        <SignUpButton mode="modal">
                            <Button size="lg" className="text-lg">
                                Create Free Account
                                <ArrowRight className="ml-2 size-5" />
                            </Button>
                        </SignUpButton>
                    </SignedOut>
                    <SignedIn>
                        <Link href="/dashboard">
                            <Button size="lg" className="text-lg">
                                Go to Dashboard
                                <ArrowRight className="ml-2 size-5" />
                            </Button>
                        </Link>
                    </SignedIn>
                </div>
            </section>
        </div>
    );
}