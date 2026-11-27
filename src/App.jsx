import React, { useState, useEffect, useCallback } from "react"
import { Navbar } from "@/components/sections/Navbar"
import { Hero } from "@/components/sections/Hero"
import { CurvedImageRibbon } from "@/components/3d/CurvedImageRibbon"
import { About } from "@/components/sections/About"
import { Skills } from "@/components/sections/Skills"
import { Projects } from "@/components/sections/Projects"
import { Experience } from "@/components/sections/Experience"
import { Contact } from "@/components/sections/Contact"
import { Footer } from "@/components/sections/Footer"
import { useTheme } from "@/hooks/useTheme"
import { useDeviceTier } from "@/hooks/useDeviceTier"
import { SmoothScroll } from "@/components/ui/SmoothScroll"
import { ScrollToTop } from "@/components/ui/ScrollToTop"
import { MagneticCursor } from "@/components/ui/MagneticCursor"
import TubesCursor from "@/components/ui/tubes-curor"
import { Loader } from "@/components/ui/Loader"
import { AnimatePresence } from "framer-motion"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import "./App.css"

export function App() {
  const { allowHeavy3D, allowLoader } = useDeviceTier()
  const [loading, setLoading] = useState(allowLoader)

  // Initialize dark theme system
  useTheme()

  const handleLoaderComplete = useCallback(() => setLoading(false), [])

  // Prevent scroll during loader sequence and refresh layout on finish
  useEffect(() => {
    if (loading) {
      document.body.style.overflow = "hidden"
      window.scrollTo(0, 0)
    } else {
      document.body.style.overflow = ""
      const timer = setTimeout(() => ScrollTrigger.refresh(), 300)
      return () => clearTimeout(timer)
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [loading])

  return (
    <>
      {/* Signature WebGL background — desktop / high-tier only */}
      {allowHeavy3D && <TubesCursor />}

      {/* Magnetic proximity cursor — fine-pointer devices only */}
      {allowHeavy3D && <MagneticCursor />}

      {/* Fast editorial intro — capability gated */}
      <AnimatePresence mode="wait">
        {loading && <Loader onComplete={handleLoaderComplete} />}
      </AnimatePresence>

      {/* Global scroll indicator */}
      <ScrollToTop />

      {/* Unified Lenis + GSAP smooth scroll context */}
      <div className="app-container">
        <SmoothScroll>
          <Navbar />
          <main id="main-content">
            <Hero />
            <CurvedImageRibbon />
            <About />
            <Skills />
            <Projects />
            <Experience />
            <Contact />
          </main>
          <Footer />
        </SmoothScroll>
      </div>
    </>
  )
}

export default App
