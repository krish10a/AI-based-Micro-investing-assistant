"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const footerLinks = {
  product: [
    { href: "/#features", label: "Features" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/goals", label: "Goal Planner" },
    { href: "/analysis", label: "Analytics" },
  ],
  company: [
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/chat", label: "AI Assistant" },
    { href: "/login", label: "Sign In" },
    { href: "/onboarding", label: "Get Started" },
  ],
  resources: [
    { href: "/analysis", label: "Risk Metrics" },
    { href: "/goals", label: "SIP Strategy" },
    { href: "/chat", label: "Wealth Guide" },
    { href: "http://localhost:8001/docs", label: "API Docs" },
  ],
  legal: [
    { href: "/#security", label: "Privacy Policy" },
    { href: "/#security", label: "Terms of Service" },
    { href: "/#security", label: "Security" },
    { href: "/#security", label: "SEBI Disclaimer" },
  ],
};

const socialLinks = [
  { name: "Twitter", href: "https://twitter.com", icon: "M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" },
  { name: "GitHub", href: "https://github.com", icon: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" },
  { name: "LinkedIn", href: "https://linkedin.com", icon: "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M4 4a2 2 0 100-4 2 2 0 000 4z" },
  { name: "Discord", href: "https://discord.com", icon: "M205 205H200v-5h5v5zm0-20h-5v-5h5v5zm-20 20h-5v-5h5v5zm0-20h-5v-5h5v5z M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-obsidian-light border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-2 min-w-[280px]">
            <Link href="/" className="flex items-center gap-2 mb-4 interactive-press">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-primary to-amber-dark flex items-center justify-center glow-amber flex-shrink-0">
                <span className="text-white font-bold text-xl">M</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-amber-primary to-amber-light bg-clip-text text-transparent whitespace-nowrap">
                Micro Invest
              </span>
            </Link>
            <p className="text-gray-400 text-sm mb-6 min-w-[280px]">
              Smart investing made simple. Start building wealth with micro-investments powered by AI insights.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <Link
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg glass-card flex items-center justify-center text-gray-400 hover:text-amber-primary hover:border-amber-primary/50 transition-all interactive-press flex-shrink-0"
                  aria-label={social.name}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={social.icon} />
                  </svg>
                </Link>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div className="min-w-[140px]">
            <h3 className="text-sm font-semibold text-white mb-4">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-amber-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div className="min-w-[140px]">
            <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-amber-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div className="min-w-[140px]">
            <h3 className="text-sm font-semibold text-white mb-4">Resources</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-amber-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="min-w-[140px]">
            <h3 className="text-sm font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-amber-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <p className="text-gray-500 text-sm">
            &copy; {currentYear} Micro Invest. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500 glow-amber animate-pulse" />
              All systems operational
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
