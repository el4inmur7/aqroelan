import { ArrowRight } from 'lucide-react';

interface CTAProps {
  onGetStarted: () => void;
}

export default function CTA({ onGetStarted }: CTAProps) {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-brand-600 rounded-3xl px-8 py-16 sm:px-16 sm:py-20 text-center overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-700 rounded-full translate-y-1/2 -translate-x-1/2 opacity-50" />

          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Ready to streamline your workflow?
            </h2>
            <p className="mt-4 text-lg text-brand-100 max-w-xl mx-auto">
              Join thousands of teams already using Flowboard to deliver projects on time, every time.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={onGetStarted} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-brand-600 font-medium px-8 py-3.5 rounded-lg hover:bg-brand-50 transition-colors">
                Get started free
                <ArrowRight className="w-4 h-4" />
              </button>
              <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-500 text-white font-medium px-8 py-3.5 rounded-lg hover:bg-brand-400 transition-colors border border-brand-400">
                Talk to sales
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
