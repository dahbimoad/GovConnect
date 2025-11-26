import { SignInButton, SignUpButton, SignedIn, SignedOut } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Building2, Users, Zap, Search, Unlock, Settings, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function MarketingPage() {
    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="border-b">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    {/* Logo - Context-aware: Marketing page when signed out, Dashboard when signed in */}
                    <SignedOut>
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
                    </SignedOut>
                    <SignedIn>
                        <Link href="/dashboard" className="flex items-center hover:opacity-80 transition-opacity">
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
                    </SignedIn>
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

            {/* Hero Section - Not Signed In */}
            <SignedOut>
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
                            <SignUpButton mode="modal">
                                <Button size="lg" className="text-lg">
                                    Start Free - 50 Unlocks/Day
                                    <ArrowRight className="ml-2 size-5" />
                                </Button>
                            </SignUpButton>
                            <SignInButton mode="modal">
                                <Button size="lg" variant="outline" className="text-lg">
                                    Sign In
                                </Button>
                            </SignInButton>
                        </div>
                    </div>
                </section>
            </SignedOut>

            {/* Hero Section - Signed In */}
            <SignedIn>
                <section className="container mx-auto px-4 py-20">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-12">
                            <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-brand to-brand/50 bg-clip-text text-transparent">
                                Welcome Back!
                            </h1>
                            <p className="text-lg md:text-xl text-muted-foreground">
                                Continue exploring government contacts and agencies
                            </p>
                        </div>

                        {/* Quick Actions Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            <Link href="/dashboard">
                                <Card className="hover:shadow-lg transition-all hover:border-brand/50 cursor-pointer group h-full">
                                    <CardHeader className="pb-3">
                                        <div className="size-10 mb-2 bg-brand/10 rounded-lg flex items-center justify-center group-hover:bg-brand/20 transition-colors">
                                            <BarChart3 className="size-5 text-brand" />
                                        </div>
                                        <CardTitle className="text-lg">Dashboard</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription>
                                            View your usage stats and recent activity
                                        </CardDescription>
                                    </CardContent>
                                </Card>
                            </Link>

                            <Link href="/agencies">
                                <Card className="hover:shadow-lg transition-all hover:border-brand/50 cursor-pointer group h-full">
                                    <CardHeader className="pb-3">
                                        <div className="size-10 mb-2 bg-blue-500/10 rounded-lg flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                                            <Building2 className="size-5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <CardTitle className="text-lg">Browse Agencies</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription>
                                            Explore 923 government agencies
                                        </CardDescription>
                                    </CardContent>
                                </Card>
                            </Link>

                            <Link href="/contacts">
                                <Card className="hover:shadow-lg transition-all hover:border-brand/50 cursor-pointer group h-full">
                                    <CardHeader className="pb-3">
                                        <div className="size-10 mb-2 bg-green-500/10 rounded-lg flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                                            <Unlock className="size-5 text-green-600 dark:text-green-400" />
                                        </div>
                                        <CardTitle className="text-lg">My Contacts</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription>
                                            View your unlocked contacts library
                                        </CardDescription>
                                    </CardContent>
                                </Card>
                            </Link>

                            <Link href="/settings">
                                <Card className="hover:shadow-lg transition-all hover:border-brand/50 cursor-pointer group h-full">
                                    <CardHeader className="pb-3">
                                        <div className="size-10 mb-2 bg-purple-500/10 rounded-lg flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                                            <Settings className="size-5 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <CardTitle className="text-lg">Settings</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription>
                                            Manage your account and preferences
                                        </CardDescription>
                                    </CardContent>
                                </Card>
                            </Link>
                        </div>

                        {/* Quick Search CTA */}
                        <Card className="bg-gradient-to-br from-brand/5 to-brand/10 border-brand/20">
                            <CardContent className="p-8 text-center">
                                <div className="size-16 mx-auto mb-4 bg-brand/20 rounded-full flex items-center justify-center">
                                    <Search className="size-8 text-brand" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Ready to Find Contacts?</h3>
                                <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                                    Start by browsing agencies or search for specific government contacts across the U.S.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Link href="/agencies">
                                        <Button size="lg" className="w-full sm:w-auto">
                                            <Building2 className="mr-2 size-5" />
                                            Browse Agencies
                                        </Button>
                                    </Link>
                                    <Link href="/dashboard">
                                        <Button size="lg" variant="outline" className="w-full sm:w-auto">
                                            <BarChart3 className="mr-2 size-5" />
                                            View Dashboard
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </SignedIn>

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

            {/* CTA Section - Only for non-signed-in users */}
            <SignedOut>
                <section className="border-t bg-muted/50">
                    <div className="container mx-auto px-4 py-20 text-center">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">
                            Ready to Get Started?
                        </h2>
                        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                            Join GovConnect today and start finding government contacts instantly.
                            Free tier includes 50 contact unlocks per day.
                        </p>
                        <SignUpButton mode="modal">
                            <Button size="lg" className="text-lg">
                                Create Free Account
                                <ArrowRight className="ml-2 size-5" />
                            </Button>
                        </SignUpButton>
                    </div>
                </section>
            </SignedOut>
        </div>
    );
}