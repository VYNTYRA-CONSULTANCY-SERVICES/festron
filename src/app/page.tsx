"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Ticket, Sparkles, ArrowRight } from "lucide-react";
import { AnimatedWrapper, StaggerContainer, StaggerItem } from "@/components/AnimatedWrapper";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center bg-background overflow-hidden selection:bg-primary/30">
      
      {/* Premium Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-indigo-500/10 rounded-full blur-[128px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-5xl px-6 flex flex-col items-center text-center">
        
        <AnimatedWrapper delay={0.1}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md text-primary text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            <span>The Premium Event Experience</span>
          </div>
        </AnimatedWrapper>

        <StaggerContainer delay={0.2} className="flex flex-col items-center">
          <StaggerItem>
            <div className="flex items-center justify-center gap-4 mb-6">
              <motion.div
                whileHover={{ rotate: 15, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20 backdrop-blur-xl">
                  <Ticket className="h-12 w-12 text-primary" />
                </div>
              </motion.div>
              <h1 className="text-6xl sm:text-8xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-foreground via-foreground/90 to-foreground/50 font-headline drop-shadow-sm">
                Festron
              </h1>
            </div>
          </StaggerItem>

          <StaggerItem>
            <p className="mt-4 max-w-2xl text-xl sm:text-2xl leading-relaxed text-muted-foreground font-light">
              Elevate your campus events. Seamlessly create, discover, and join exclusive experiences.
            </p>
          </StaggerItem>

          <StaggerItem className="w-full">
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6">
              <Button 
                asChild 
                size="lg" 
                className="group w-full sm:w-auto h-14 px-8 rounded-full text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_40px_-10px_hsl(var(--primary))] transition-all duration-300"
              >
                <Link href="/login/user">
                  Explore Events
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              <Button 
                asChild 
                variant="outline" 
                size="lg" 
                className="group w-full sm:w-auto h-14 px-8 rounded-full text-base font-semibold border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 text-foreground transition-all duration-300"
              >
                <Link href="/login/organizer">
                  Host an Event
                </Link>
              </Button>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </div>

      {/* Footer */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-8 z-10 text-sm text-muted-foreground/60 font-medium"
      >
        © {new Date().getFullYear()} Festron. Redefining Excellence.
      </motion.footer>

    </main>
  );
}
