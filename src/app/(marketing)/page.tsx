// TODO: Build GovConnect landing page
// Features to include:
// - Hero section with value proposition
// - Tier comparison (FREE vs PRO vs ENTERPRISE)
// - Feature highlights (50 unlocks/day, 923 agencies, 5000+ contacts)
// - Call to action (Sign up with Clerk)

export default function MarketingPage() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">GovConnect</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Find Government Contacts Instantly
          </p>
          <p className="text-lg mb-8">
            Access 923 government agencies and 5,000+ contacts across U.S. cities and counties.
            Save time finding the right government contact person - from 30 minutes to 30 seconds.
          </p>
          
          {/* TODO: Add Clerk sign-in/sign-up buttons */}
          {/* TODO: Add tier comparison cards */}
          {/* TODO: Add feature grid */}
          {/* TODO: Add testimonials/social proof */}
        </div>
      </div>
    </div>
  );
}