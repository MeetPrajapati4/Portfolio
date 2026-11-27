import React, { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Github, Linkedin, Mail, Instagram, Phone } from "lucide-react";
import { useLenis } from 'lenis/react';
import { Magnetic } from "@/components/ui/Magnetic";
import resumeFile from "../../../Doc/Final_Resume.pdf";
import "./Hero.css";

export function Hero() {
    const lenis = useLenis();
    const containerRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end start"]
    });

    const contentY = useTransform(scrollYProgress, [0, 1], [0, 60]);
    const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0.2]);

    const [text, setText] = useState({ first: "Crafting Digital", second: "Experiences" });

    useEffect(() => {
        const phrases = [
            { first: "Crafting Digital", second: "Experiences" },
            { first: "Building Scalable", second: "AI Solutions" },
            { first: "Designing Future", second: "3D Interfaces" },
            { first: "Architecting Modern", second: "Full-Stack Systems" },
            { first: "Innovating Web", second: "Technologies" }
        ];
        const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
        setText(randomPhrase);
    }, []);

    const handleScrollToProjects = () => {
        if (lenis) {
            lenis.scrollTo('#projects');
        } else {
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Transform-only entrance: text is painted immediately, so LCP is not
    // delayed by an opacity:0 initial state on above-the-fold content.
    const containerVariants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.07,
                delayChildren: 0.05
            }
        }
    };

    const itemVariants = {
        hidden: { y: 18 },
        visible: {
            y: 0,
            transition: {
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1]
            }
        }
    };

    return (
        <section ref={containerRef} id="hero" className="hero-wrapper">
            <div className="hero-section">
                {/* Hero Content Header */}
                <motion.div
                    className="hero-content-side"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{ y: contentY, opacity }}
                >
                    {/* Status Pill */}
                    <motion.div variants={itemVariants} className="hero-pill">
                        <span className="hero-pill-dot" />
                        <span>Mit Chadotara — Full-Stack & AI Systems</span>
                    </motion.div>

                    {/* Dynamic Main Headline */}
                    <div className="hero-title-wrapper">
                        <motion.h1 variants={itemVariants} className="hero-title">
                            {text.first}
                        </motion.h1>
                        <motion.h1 variants={itemVariants} className="hero-title hero-title-highlight">
                            {text.second}
                        </motion.h1>
                    </div>

                    {/* Subtext */}
                    <motion.p variants={itemVariants} className="hero-description">
                        Full-Stack Developer and AI Engineer architecting high-performance web applications,
                        multimodal intelligence systems, and interactive 3D spatial experiences.
                    </motion.p>

                    {/* Action Buttons */}
                    <motion.div variants={itemVariants} className="hero-actions">
                        <Magnetic>
                            <Button
                                variant="default"
                                className="hero-btn hero-btn-primary"
                                onClick={handleScrollToProjects}
                            >
                                View Projects
                            </Button>
                        </Magnetic>
                        <Magnetic>
                            <Button
                                variant="outline"
                                className="hero-btn hero-btn-outline"
                                asChild
                            >
                                <a href={resumeFile} download="Mit_Chadotara_Resume.pdf">
                                    <Download className="hero-btn-icon" />
                                    Download Resume
                                </a>
                            </Button>
                        </Magnetic>
                    </motion.div>

                    {/* Social Channels */}
                    <motion.div variants={itemVariants} className="hero-socials">
                        {[
                            { Icon: Github, href: "https://github.com/MeetPrajapati4", label: "GitHub" },
                            { Icon: Linkedin, href: "https://www.linkedin.com/in/chadotara-mit-0412004md", label: "LinkedIn" },
                            { Icon: Instagram, href: "https://www.instagram.com/mit_chadotara_412", label: "Instagram" },
                            { Icon: Phone, href: "https://wa.me/919023614970", label: "WhatsApp" },
                            { Icon: Mail, href: "mailto:mitchadotara412@gmail.com", label: "Email" }
                        ].map((social, i) => (
                            <Magnetic key={social.label}>
                                <a
                                    href={social.href}
                                    target={social.href.startsWith("http") ? "_blank" : undefined}
                                    rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                                    className="social-link"
                                    aria-label={social.label}
                                >
                                    <social.Icon size={20} />
                                </a>
                            </Magnetic>
                        ))}
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}

export default Hero;
