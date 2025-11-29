'use client';

import { SignInButton, SignUpButton, SignedIn, SignedOut } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Mic, 
  ArrowRight, 
  Building2, 
  Zap, 
  Globe, 
  Sparkles,
  ChevronRight,
  Check
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function MarketingPage() {

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <SignedOut>
            <Link href="/" className="flex items-center">
              <Image
                src="/logo.svg"
                alt="GovConnect"
                width={120}
                height={32}
                className="h-8 w-auto dark:hidden"
                priority
              />
              <Image
                src="/logo-dark.svg"
                alt="GovConnect"
                width={120}
                height={32}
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
                width={120}
                height={32}
                className="h-8 w-auto dark:hidden"
                priority
              />
              <Image
                src="/logo-dark.svg"
                alt="GovConnect"
                width={120}
                height={32}
                className="hidden h-8 w-auto dark:block"
                priority
              />
            </Link>
          </SignedIn>
          
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
              How it Works
            </Link>
            <Link href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm">Sign In</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="sm" className="bg-gradient-to-r from-brand to-brand/80 hover:from-brand/90 hover:to-brand/70">
                  Get Started
                </Button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard">
                <Button size="sm">Dashboard</Button>
              </Link>
            </SignedIn>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand/5 via-transparent to-purple-500/5" />
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        
        <div className="container relative mx-auto px-4 py-24 md:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand/10 border border-brand/20 text-sm">
                <Sparkles className="size-4 text-brand" />
                <span className="font-medium">AI-Powered Government Outreach</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                Find any government contact.
                <br />
                <span className="bg-gradient-to-r from-brand via-purple-500 to-blue-500 bg-clip-text text-transparent">
                  Generate perfect emails.
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground max-w-xl">
                Access thousands of verified government contacts and let AI write professional emails for you instantly.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <SignedOut>
                  <SignUpButton mode="modal">
                    <Button size="lg" className="text-lg bg-gradient-to-r from-brand to-brand/80 hover:from-brand/90 hover:to-brand/70">
                      <Sparkles className="mr-2 size-5" />
                      Start Free
                      <ArrowRight className="ml-2 size-5" />
                    </Button>
                  </SignUpButton>
                  <Link href="/agencies">
                    <Button size="lg" variant="outline" className="text-lg group">
                      <Building2 className="mr-2 size-5 group-hover:scale-110 transition-transform" />
                      Browse Agencies
                    </Button>
                  </Link>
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

              <div className="flex items-center gap-8 pt-4">
                <div>
                  <div className="text-3xl font-bold">923</div>
                  <div className="text-sm text-muted-foreground">Agencies</div>
                </div>
                <div className="h-12 w-px bg-border" />
                <div>
                  <div className="text-3xl font-bold">5,000+</div>
                  <div className="text-sm text-muted-foreground">Contacts</div>
                </div>
                <div className="h-12 w-px bg-border" />
                <div>
                  <div className="text-3xl font-bold">50+</div>
                  <div className="text-sm text-muted-foreground">Cities</div>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image/Graphic */}
            <div className="relative">
              <Card className="p-8 bg-gradient-to-br from-brand/5 to-purple-500/5 border-brand/20">
                <div className="space-y-6">
                  <div className="flex items-center gap-3 p-4 bg-background rounded-lg border">
                    <Building2 className="size-8 text-brand flex-shrink-0" />
                    <div className="flex-1">
                      <div className="font-semibold">Parks & Recreation</div>
                      <div className="text-sm text-muted-foreground">City of Springfield</div>
                    </div>
                    <Check className="size-5 text-green-500" />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-border" />
                    <Sparkles className="size-5 text-brand" />
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  
                  <div className="p-4 bg-background rounded-lg border space-y-2">
                    <div className="text-xs text-muted-foreground">AI Generated Email</div>
                    <p className="text-sm">
                      Dear Parks Department,<br /><br />
                      I am writing to formally request access to public records regarding park maintenance budgets for 2024...
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Comparison */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Stop wasting time.
              {' '}<span className="bg-gradient-to-r from-brand to-purple-500 bg-clip-text text-transparent">
                Let AI help.
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Describe what you need, AI writes the perfect email
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Before - Typing */}
            <Card className="p-8 bg-background">
              <div className="flex items-center gap-3 mb-6">
                <div className="size-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <svg className="size-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">The Old Way</div>
                  <div className="text-xl font-bold">Typing Everything</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                I need to request public records from the Parks Department regarding maintenance budgets...
                <span className="animate-pulse">|</span>
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">❌ Takes forever to type</div>
                <div className="flex items-center gap-2">❌ Make typos and mistakes</div>
                <div className="flex items-center gap-2">❌ Forget proper formatting</div>
              </div>
            </Card>

            {/* After - AI Generated */}
            <Card className="p-8 bg-gradient-to-br from-brand/10 to-purple-500/10 border-brand/30">
              <div className="flex items-center gap-3 mb-6">
                <div className="size-12 rounded-lg bg-brand/20 flex items-center justify-center">
                  <Sparkles className="size-6 text-brand" />
                </div>
                <div>
                  <div className="text-sm text-brand">The New Way</div>
                  <div className="text-xl font-bold">AI Generated</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed mb-4">
                Dear Parks Department, I am writing to formally request access to public records regarding park maintenance budgets for 2024, including all expenditure reports, contractor agreements, and quarterly financial summaries. Please provide these documents in accordance with the Freedom of Information Act. Thank you for your assistance.
              </p>
              <div className="space-y-2 text-sm text-brand font-medium">
                <div className="flex items-center gap-2">✓ Describe what you need</div>
                <div className="flex items-center gap-2">✓ AI writes it professionally</div>
                <div className="flex items-center gap-2">✓ Perfect emails every time</div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Everything you need in one place
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Find contacts, speak your message, send professional emails
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Building2,
                title: '923 Government Agencies',
                description: 'Find contacts from Parks, Public Works, Planning, Police, Fire, and every other department.',
                color: 'blue'
              },
              {
                icon: Sparkles,
                title: 'AI Email Generation',
                description: 'Describe what you need in plain English. AI writes professional government emails instantly.',
                color: 'brand'
              },
              {
                icon: Zap,
                title: 'Perfect Formatting',
                description: 'Professional tone, proper grammar, correct structure. Every email is polished and ready to send.',
                color: 'purple'
              },
              {
                icon: Check,
                title: '5,000+ Contact Details',
                description: 'Phone numbers, emails, departments, and titles. Find exactly who you need to reach.',
                color: 'green'
              },
              {
                icon: Mic,
                title: 'Smart Search',
                description: 'Find the right contact in seconds. Search by agency, department, city, or role.',
                color: 'yellow'
              },
              {
                icon: Globe,
                title: 'All 50 States Covered',
                description: 'From New York to California, small towns to big cities. Every government contact you need.',
                color: 'red'
              }
            ].map((feature, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-all hover:-translate-y-1 group">
                <div className={`size-12 rounded-lg bg-${feature.color}-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`size-6 text-${feature.color}-600 dark:text-${feature.color}-400`} />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Here&apos;s how easy it is
            </h2>
            <p className="text-xl text-muted-foreground">
              Three simple steps to reach any government contact
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: '01',
                title: 'Find Who You Need',
                description: 'Search for Parks Department, Building Inspector, City Clerk, or any government contact. We have them all.'
              },
              {
                step: '02',
                title: 'Generate Your Email',
                description: 'Tell AI what you need in plain English. It creates a professional government email for you.'
              },
              {
                step: '03',
                title: 'Review & Send',
                description: 'AI-generated email is ready. Make any tweaks, then send with confidence. That\'s it!'
              }
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center size-16 rounded-full bg-gradient-to-br from-brand to-purple-500 text-white text-2xl font-bold mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
                {index < 2 && (
                  <ChevronRight className="hidden md:block absolute top-8 -right-4 size-6 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start free, upgrade when you need more
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Tier */}
            <Card className="p-8">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="size-6 text-blue-500" />
                    <h3 className="text-2xl font-bold">Free</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">$0</span>
                    <span className="text-muted-foreground text-sm">/forever</span>
                  </div>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mt-1">
                    50 unlocks/day
                  </p>
                </div>

                <ul className="space-y-3">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>50 contact unlocks per day</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Access to all agencies</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Basic search filters</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Email & phone reveal</span>
                  </li>
                </ul>

                <SignedOut>
                  <SignUpButton mode="modal">
                    <Button className="w-full" variant="outline">Start Free</Button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <Link href="/dashboard">
                    <Button className="w-full" variant="outline">Go to Dashboard</Button>
                  </Link>
                </SignedIn>
              </div>
            </Card>

            {/* Pro Tier */}
            <Card className="p-8 border-2 border-purple-500/50 relative shadow-lg">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </span>
              </div>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="size-6 text-purple-500" />
                    <h3 className="text-2xl font-bold">Pro</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">$29</span>
                    <span className="text-muted-foreground text-sm">/month</span>
                  </div>
                  <p className="text-sm text-purple-600 dark:text-purple-400 font-medium mt-1">
                    500 unlocks/day
                  </p>
                </div>

                <ul className="space-y-3">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>500 contact unlocks per day</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Everything in Free</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Advanced filters</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>CSV export</span>
                  </li>
                </ul>

                <SignedOut>
                  <SignUpButton mode="modal">
                    <Button className="w-full bg-purple-500 hover:bg-purple-600 text-white">Get Pro</Button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <Link href="/settings">
                    <Button className="w-full bg-purple-500 hover:bg-purple-600 text-white">Upgrade to Pro</Button>
                  </Link>
                </SignedIn>
              </div>
            </Card>

            {/* Enterprise Tier */}
            <Card className="p-8">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="size-6 text-amber-500" />
                    <h3 className="text-2xl font-bold">Enterprise</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">$99</span>
                    <span className="text-muted-foreground text-sm">/month</span>
                  </div>
                  <p className="text-sm text-amber-600 dark:text-amber-400 font-medium mt-1">
                    Unlimited unlocks
                  </p>
                </div>

                <ul className="space-y-3">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Unlimited contact unlocks</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Everything in Pro</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Bulk CSV export</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Priority support</span>
                  </li>
                </ul>

                <SignedOut>
                  <SignUpButton mode="modal">
                    <Button className="w-full" variant="outline">Get Enterprise</Button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <Link href="/settings">
                    <Button className="w-full" variant="outline">Upgrade to Enterprise</Button>
                  </Link>
                </SignedIn>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="relative overflow-hidden bg-gradient-to-br from-brand via-purple-500 to-blue-500 border-0">
            <div className="absolute inset-0 bg-grid-pattern opacity-10" />
            <div className="relative px-8 py-16 text-center text-white">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Ready to get started?
              </h2>
              <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
                Access thousands of government contacts. Let AI write perfect professional emails.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <SignedOut>
                  <SignUpButton mode="modal">
                    <Button size="lg" className="text-lg bg-white text-brand hover:bg-white/90">
                      <Sparkles className="mr-2 size-5" />
                      Start Free Today
                      <ArrowRight className="ml-2 size-5" />
                    </Button>
                  </SignUpButton>
                  <Link href="/agencies">
                    <Button size="lg" variant="outline" className="text-lg border-white text-white hover:bg-white/10">
                      <Building2 className="mr-2 size-5" />
                      Browse Contacts
                    </Button>
                  </Link>
                </SignedOut>
                <SignedIn>
                  <Link href="/dashboard">
                    <Button size="lg" className="text-lg bg-white text-brand hover:bg-white/90">
                      Go to Dashboard
                      <ArrowRight className="ml-2 size-5" />
                    </Button>
                  </Link>
                </SignedIn>
              </div>
              <p className="mt-6 text-sm text-white/80">
                Free tier: 50 contact unlocks per day • No credit card required
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Link href="/" className="flex items-center mb-4">
                <Image
                  src="/logo.svg"
                  alt="GovConnect"
                  width={120}
                  height={32}
                  className="h-8 w-auto dark:hidden"
                />
                <Image
                  src="/logo-dark.svg"
                  alt="GovConnect"
                  width={120}
                  height={32}
                  className="hidden h-8 w-auto dark:block"
                />
              </Link>
              <p className="text-sm text-muted-foreground">
                Find government contacts. Generate professional emails with AI.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Product</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>Features</div>
                <div>Pricing</div>
                <div>Demo</div>
                <div>FAQ</div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>About</div>
                <div>Careers</div>
                <div>Contact</div>
                <div>Blog</div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>Privacy</div>
                <div>Terms</div>
                <div>Security</div>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t text-center text-sm text-muted-foreground">
            © 2025 GovConnect. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
