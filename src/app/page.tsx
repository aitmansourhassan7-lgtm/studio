'use client';

import { Header } from '@/components/app/header';
import { Footer } from '@/components/app/footer';
import { ServiceCard } from '@/components/app/service-card';
import { AITool } from '@/components/app/ai-tool';
import { Separator } from '@/components/ui/separator';
import { useUser } from '@/firebase';

export default function Home() {
  const { user, isUserLoading } = useUser();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header user={user} loading={isUserLoading} />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <div className="space-y-16">
            <section className="text-center pt-8">
              <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-slate-400 py-2">
                Amplify Your Social Influence
              </h1>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                Get real followers, likes, and views from the #1 trusted provider. Instant delivery, premium quality, and 24/7 support.
              </p>
            </section>
            
            <section id="services">
              <ServiceCard />
            </section>

            <Separator className="my-12 bg-border/50" />
            
            <section id="ai-tool">
                <AITool />
            </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
