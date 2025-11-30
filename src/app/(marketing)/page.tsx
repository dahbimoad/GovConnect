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
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand/10 via-purple-500/10 to-blue-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
        
        {/* Floating Orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-700" />
        
        <div className="container relative mx-auto px-4 py-20 md:py-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-brand/20 to-purple-500/20 border border-brand/30 backdrop-blur-sm">
                <Sparkles className="size-4 text-brand animate-pulse" />
                <span className="font-semibold text-sm bg-gradient-to-r from-brand to-purple-600 bg-clip-text text-transparent">
                  AI-Powered Government Outreach
                </span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[1.1] tracking-tight">
                Find any
                <br />
                <span className="bg-gradient-to-r from-brand via-purple-500 to-blue-500 bg-clip-text text-transparent animate-gradient">
                  government
                </span>
                <br />
                contact.
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground max-w-xl leading-relaxed">
                Access <span className="font-semibold text-foreground">5,000+</span> verified contacts across <span className="font-semibold text-foreground">923</span> agencies. 
                Let AI craft perfect professional emails in seconds.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <SignedOut>
                  <SignUpButton mode="modal">
                    <Button size="lg" className="text-lg h-14 px-8 bg-gradient-to-r from-brand to-purple-600 hover:from-brand/90 hover:to-purple-700 shadow-lg shadow-brand/25 group">
                      <Sparkles className="mr-2 size-5 group-hover:rotate-12 transition-transform" />
                      Start Free Today
                      <ArrowRight className="ml-2 size-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </SignUpButton>
                  <Link href="/agencies">
                    <Button size="lg" variant="outline" className="text-lg h-14 px-8 border-2 group hover:bg-muted">
                      <Building2 className="mr-2 size-5 group-hover:scale-110 transition-transform" />
                      Browse Agencies
                    </Button>
                  </Link>
                </SignedOut>
                <SignedIn>
                  <Link href="/dashboard">
                    <Button size="lg" className="text-lg h-14 px-8 shadow-lg">
                      Go to Dashboard
                      <ArrowRight className="ml-2 size-5" />
                    </Button>
                  </Link>
                </SignedIn>
              </div>

              <div className="flex items-center gap-6 sm:gap-8 pt-8 border-t">
                <div className="text-center">
                  <div className="text-4xl font-black bg-gradient-to-br from-brand to-purple-600 bg-clip-text text-transparent">923</div>
                  <div className="text-xs sm:text-sm text-muted-foreground font-medium mt-1">Agencies</div>
                </div>
                <div className="h-12 w-px bg-border" />
                <div className="text-center">
                  <div className="text-4xl font-black bg-gradient-to-br from-brand to-purple-600 bg-clip-text text-transparent">5K+</div>
                  <div className="text-xs sm:text-sm text-muted-foreground font-medium mt-1">Contacts</div>
                </div>
                <div className="h-12 w-px bg-border" />
                <div className="text-center">
                  <div className="text-4xl font-black bg-gradient-to-br from-brand to-purple-600 bg-clip-text text-transparent">50+</div>
                  <div className="text-xs sm:text-sm text-muted-foreground font-medium mt-1">States</div>
                </div>
              </div>
            </div>

            {/* Right Content - Enhanced Hero Visual */}
            <div className="relative animate-in fade-in slide-in-from-right duration-700 delay-300">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/40 to-purple-500/40 blur-3xl rounded-full" />
              <Card className="relative p-6 sm:p-8 bg-gradient-to-br from-background/95 to-background/80 border-brand/30 backdrop-blur-xl shadow-2xl">
                <div className="space-y-6">
                  {/* Contact Card */}
                  <div className="flex items-center gap-3 p-4 bg-gradient-to-br from-brand/10 to-purple-500/10 rounded-xl border border-brand/20 backdrop-blur-sm transform hover:scale-[1.02] transition-transform">
                    <div className="size-12 rounded-lg bg-gradient-to-br from-brand to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                      <Building2 className="size-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-base">Parks & Recreation</div>
                      <div className="text-sm text-muted-foreground">City of Springfield, IL</div>
                    </div>
                    <div className="size-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <Check className="size-5 text-green-500" />
                    </div>
                  </div>
                  
                  {/* AI Indicator */}
                  <div className="flex items-center gap-3 py-3">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent" />
                    <div className="relative">
                      <Sparkles className="size-6 text-brand animate-pulse" />
                      <div className="absolute inset-0 bg-brand/30 blur-xl" />
                    </div>
                    <div className="flex-1 h-px bg-gradient-to-r from-brand/50 via-transparent to-transparent" />
                  </div>
                  
                  {/* AI Generated Email */}
                  <div className="p-5 bg-gradient-to-br from-background to-muted/50 rounded-xl border border-border/50 backdrop-blur-sm space-y-3 shadow-inner">
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full bg-green-500 animate-pulse" />
                      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">AI Generated in 2.3s</div>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      <span className="font-semibold">Dear Parks Department,</span>
                      <br /><br />
                      I am writing to formally request access to public records regarding park maintenance budgets for 2024, including all expenditure reports and contractor agreements...
                    </p>
                    <div className="flex items-center gap-2 pt-2">
                      <div className="flex-1 h-1 bg-gradient-to-r from-brand via-purple-500 to-blue-500 rounded-full" />
                      <span className="text-xs font-medium text-brand">100% Ready</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Comparison */}
      <section className="py-24 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(120,119,198,0.1),transparent_50%)]" />
        
        <div className="container relative mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 mb-6">
              <span className="text-sm font-semibold text-red-600 dark:text-red-400">Old way is painfully slow</span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-tight">
              Stop wasting time.
              <br />
              <span className="bg-gradient-to-r from-brand via-purple-500 to-blue-500 bg-clip-text text-transparent">
                Let AI work for you.
              </span>
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Describe what you need in plain English. AI writes the perfect professional email in seconds.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Before - Typing */}
            <Card className="p-8 bg-background border-2 border-red-200/50 dark:border-red-900/30 shadow-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-50" />
              <div className="relative">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                  <div className="size-14 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 flex items-center justify-center shadow-lg">
                    <svg className="size-7 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-red-600/70 dark:text-red-400/70 uppercase tracking-wide">The Old Way</div>
                    <div className="text-2xl font-bold">Manual Typing</div>
                  </div>
                </div>
                <div className="mb-6 p-4 bg-muted/50 rounded-lg border min-h-[120px]">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    I need to request public records from the Parks Department regarding maintenance budgets...
                    <span className="inline-block w-0.5 h-4 bg-muted-foreground/50 animate-pulse ml-0.5">|</span>
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-red-600 dark:text-red-400">
                    <div className="size-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">✗</div>
                    <span className="font-medium">Takes 15+ minutes to write</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-red-600 dark:text-red-400">
                    <div className="size-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">✗</div>
                    <span className="font-medium">Typos and grammatical errors</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-red-600 dark:text-red-400">
                    <div className="size-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">✗</div>
                    <span className="font-medium">Inconsistent formatting</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-red-600 dark:text-red-400">
                    <div className="size-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">✗</div>
                    <span className="font-medium">Unprofessional tone</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* After - AI Generated */}
            <Card className="p-8 bg-gradient-to-br from-brand/10 via-purple-500/10 to-blue-500/10 border-2 border-brand/40 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/5 to-purple-500/5" />
              <div className="absolute top-4 right-4">
                <div className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-xs font-bold text-green-600 dark:text-green-400 flex items-center gap-1.5">
                  <Sparkles className="size-3 animate-pulse" />
                  AI POWERED
                </div>
              </div>
              <div className="relative">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-brand/20">
                  <div className="size-14 rounded-2xl bg-gradient-to-br from-brand to-purple-600 flex items-center justify-center shadow-lg shadow-brand/25">
                    <Sparkles className="size-7 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-brand uppercase tracking-wide">The New Way</div>
                    <div className="text-2xl font-bold">AI Generated</div>
                  </div>
                </div>
                <div className="mb-6 p-4 bg-background/80 backdrop-blur-sm rounded-lg border border-brand/20 shadow-inner min-h-[120px]">
                  <p className="text-sm leading-relaxed">
                    Dear Parks Department, I am writing to formally request access to public records regarding park maintenance budgets for 2024, including all expenditure reports, contractor agreements, and quarterly financial summaries. Please provide these documents in accordance with the Freedom of Information Act...
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-green-600 dark:text-green-400 font-medium">
                    <div className="size-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">✓</div>
                    <span>Generated in 2 seconds</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-green-600 dark:text-green-400 font-medium">
                    <div className="size-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">✓</div>
                    <span>Perfect grammar & spelling</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-green-600 dark:text-green-400 font-medium">
                    <div className="size-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">✓</div>
                    <span>Professional formatting</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-green-600 dark:text-green-400 font-medium">
                    <div className="size-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">✓</div>
                    <span>Government-ready tone</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
        
        <div className="container relative mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand/10 border border-brand/20 mb-6">
              <Sparkles className="size-4 text-brand" />
              <span className="text-sm font-semibold text-brand">Powerful Features</span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-tight">
              Everything you need
              <br />
              <span className="bg-gradient-to-r from-brand via-purple-500 to-blue-500 bg-clip-text text-transparent">
                in one platform
              </span>
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Find contacts. Generate emails. Send with confidence. All in seconds.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                icon: Building2,
                title: '923 Government Agencies',
                description: 'Access contacts from Parks, Public Works, Planning, Police, Fire, and every government department nationwide.',
                color: 'blue',
                gradient: 'from-blue-500 to-cyan-500'
              },
              {
                icon: Sparkles,
                title: 'AI Email Generation',
                description: 'Describe what you need in plain English. AI writes professional government emails instantly with perfect formatting.',
                color: 'purple',
                gradient: 'from-purple-500 to-pink-500'
              },
              {
                icon: Zap,
                title: 'Lightning Fast',
                description: 'Generate perfect professional emails in under 3 seconds. No more writer\'s block or wasted time drafting.',
                color: 'yellow',
                gradient: 'from-yellow-500 to-orange-500'
              },
              {
                icon: Check,
                title: '5,000+ Contact Details',
                description: 'Direct phone numbers, verified emails, job titles, and departments. Find exactly who you need instantly.',
                color: 'green',
                gradient: 'from-green-500 to-emerald-500'
              },
              {
                icon: Globe,
                title: 'All 50 States',
                description: 'From New York to California, small towns to major cities. Complete government contact coverage nationwide.',
                color: 'brand',
                gradient: 'from-brand to-blue-500'
              },
              {
                icon: Mic,
                title: 'Smart Search',
                description: 'Find the right contact in seconds. Advanced filters by agency, department, location, and role.',
                color: 'indigo',
                gradient: 'from-indigo-500 to-purple-500'
              }
            ].map((feature, index) => (
              <Card 
                key={index} 
                className="group p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-brand/50 bg-gradient-to-br from-background to-muted/30 relative overflow-hidden"
              >
                {/* Hover Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-brand/0 to-purple-500/0 group-hover:from-brand/5 group-hover:to-purple-500/5 transition-all duration-300" />
                
                <div className="relative">
                  <div className={`size-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <feature.icon className="size-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 group-hover:text-brand transition-colors">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-gradient-to-b from-muted/50 via-background to-muted/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.1),transparent_50%)]" />
        
        <div className="container relative mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 mb-6">
              <Check className="size-4 text-green-600" />
              <span className="text-sm font-semibold text-green-600 dark:text-green-400">Simple Process</span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-tight">
              So easy, it&apos;s almost
              <br />
              <span className="bg-gradient-to-r from-brand via-purple-500 to-blue-500 bg-clip-text text-transparent">
                too good to be true
              </span>
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Three simple steps. No complexity. Just results.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
            {[
              {
                step: '01',
                title: 'Find Your Contact',
                description: 'Search for Parks Department, Building Inspector, City Clerk—any government contact. Browse 923 agencies and 5,000+ verified contacts.',
                icon: Building2
              },
              {
                step: '02',
                title: 'Let AI Write',
                description: 'Tell AI what you need in plain English. Watch it generate a professional, government-ready email in seconds.',
                icon: Sparkles
              },
              {
                step: '03',
                title: 'Review & Send',
                description: 'Perfect email ready to go. Make quick edits if needed, then send with confidence. Done!',
                icon: Check
              }
            ].map((item, index) => (
              <div key={index} className="relative group">
                <Card className="p-8 text-center h-full bg-gradient-to-br from-background to-muted/30 border-2 hover:border-brand/50 transition-all duration-300 hover:shadow-xl">
                  {/* Step Number Badge */}
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                    <div className="size-16 rounded-2xl bg-gradient-to-br from-brand to-purple-600 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-brand/30 group-hover:scale-110 transition-transform">
                      {item.step}
                    </div>
                  </div>
                  
                  <div className="mt-8 space-y-4">
                    {/* Icon */}
                    <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-gradient-to-br from-brand/10 to-purple-500/10 border border-brand/20 group-hover:scale-110 transition-transform">
                      <item.icon className="size-8 text-brand" />
                    </div>
                    
                    {/* Content */}
                    <h3 className="text-2xl font-bold">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                </Card>
                
                {/* Arrow Connector */}
                {index < 2 && (
                  <div className="hidden lg:block absolute top-1/2 -right-6 -translate-y-1/2 z-10">
                    <ChevronRight className="size-8 text-brand/40" />
                  </div>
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
      <section className="py-24">
        <div className="container mx-auto px-4">
          <Card className="relative overflow-hidden bg-gradient-to-br from-brand via-purple-600 to-blue-600 border-0 shadow-2xl">
            {/* Animated Background */}
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
            </div>
            
            {/* Floating Orbs */}
            <div className="absolute top-0 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 right-10 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000" />
            
            <div className="relative px-6 sm:px-8 lg:px-16 py-20 md:py-24 text-center text-white">
              <div className="max-w-4xl mx-auto space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
                  <Sparkles className="size-4 animate-pulse" />
                  <span className="text-sm font-semibold">Join thousands of users</span>
                </div>
                
                <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight">
                  Ready to transform
                  <br />
                  your outreach?
                </h2>
                
                <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto leading-relaxed font-medium">
                  Start accessing government contacts and generating AI-powered emails today. No credit card required.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
                  <SignedOut>
                    <SignUpButton mode="modal">
                      <Button size="lg" className="text-lg h-14 px-8 bg-white text-brand hover:bg-white/95 hover:scale-105 transition-all shadow-2xl group">
                        <Sparkles className="mr-2 size-5 group-hover:rotate-12 transition-transform" />
                        Start Free Today
                        <ArrowRight className="ml-2 size-5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </SignUpButton>
                    <Link href="/agencies">
                      <Button size="lg" variant="outline" className="text-lg h-14 px-8 border-2 border-white/50 text-white hover:bg-white/15 backdrop-blur-sm">
                        <Building2 className="mr-2 size-5" />
                        Browse 923 Agencies
                      </Button>
                    </Link>
                  </SignedOut>
                  <SignedIn>
                    <Link href="/dashboard">
                      <Button size="lg" className="text-lg h-14 px-8 bg-white text-brand hover:bg-white/90">
                        Go to Dashboard
                        <ArrowRight className="ml-2 size-5" />
                      </Button>
                    </Link>
                  </SignedIn>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8 text-sm text-white/90">
                  <div className="flex items-center gap-2">
                    <Check className="size-5 text-green-300" />
                    <span className="font-medium">50 unlocks/day free</span>
                  </div>
                  <div className="hidden sm:block w-px h-4 bg-white/30" />
                  <div className="flex items-center gap-2">
                    <Check className="size-5 text-green-300" />
                    <span className="font-medium">No credit card needed</span>
                  </div>
                  <div className="hidden sm:block w-px h-4 bg-white/30" />
                  <div className="flex items-center gap-2">
                    <Check className="size-5 text-green-300" />
                    <span className="font-medium">Cancel anytime</span>
                  </div>
                </div>
              </div>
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
