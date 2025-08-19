export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Gradient backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-[color:var(--color-gradient-hero-from)] via-[color:var(--color-gradient-hero-via)] to-[color:var(--color-gradient-hero-to)] opacity-20" />
      
      {/* Soft particles/vignette effect */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-32 h-32 bg-[color:var(--color-accent-purple)] rounded-full opacity-10 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-[color:var(--color-accent-blue)] rounded-full opacity-10 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-[color:var(--color-brand-primary)] rounded-full opacity-5 blur-2xl" />
      </div>

      {/* Hero content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-8">
        {/* Glassmorphism card */}
        <div className="w-full max-w-4xl mx-auto">
          <div className="relative">
            {/* Caption line */}
            <div className="text-center mb-6">
              <span className="inline-block px-4 py-2 bg-[color:var(--color-frost-bg)] backdrop-blur-2xl border border-[color:var(--color-frost-border)] rounded-[var(--radius-pill)] text-sm text-[color:var(--color-text-med)] font-medium">
                AI chat for property insights
              </span>
            </div>

            {/* Main card */}
            <div className="bg-[color:var(--color-frost-bg)] backdrop-blur-2xl border border-[color:var(--color-frost-border)] rounded-[var(--radius-2xl)] shadow-[var(--shadow-lg)] p-12 text-center">
              {/* Headline */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[color:var(--color-text-high)] mb-6 leading-tight">
                Transform Your
                <span className="block bg-gradient-to-r from-[color:var(--color-gradient-primary-from)] to-[color:var(--color-gradient-primary-to)] bg-clip-text text-transparent">
                  Property Journey
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-xl md:text-2xl text-[color:var(--color-text-med)] max-w-3xl mx-auto mb-10 leading-relaxed">
                Get instant insights, market analysis, and expert guidance through intelligent AI conversations. 
                Your property decisions, simplified.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button className="px-8 py-4 bg-gradient-to-r from-[color:var(--color-gradient-primary-from)] to-[color:var(--color-gradient-primary-to)] text-[color:var(--color-brand-primary-on)] rounded-[var(--radius-2xl)] shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-lg)] transition-all duration-300 hover:scale-105 font-semibold text-lg">
                  Start Chatting Now
                </button>
                <button className="px-8 py-4 bg-[color:var(--color-surface-subtle)] text-[color:var(--color-text-high)] border border-[color:var(--color-surface-divider)] rounded-[var(--radius-xl)] shadow-[var(--shadow-sm)] hover:bg-[color:var(--color-surface-elevated)] hover:shadow-[var(--shadow-md)] transition-all duration-300 font-semibold text-lg">
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
