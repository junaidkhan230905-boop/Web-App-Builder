import { Layout } from "@/components/Layout";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Users,
  Star,
  Hammer,
  Globe,
  HeartHandshake,
  CheckCircle2,
  ArrowRight,
  Zap,
  Clock,
} from "lucide-react";

const team = [
  {
    name: "Sarah Johnson",
    role: "CEO & Co-Founder",
    bio: "10+ years in marketplace businesses. Passionate about connecting communities with trusted local services.",
    avatar: "SJ",
    color: "from-violet-500 to-purple-600",
  },
  {
    name: "Marcus Chen",
    role: "CTO & Co-Founder",
    bio: "Full-stack engineer who believes technology should make everyday life simpler and more efficient.",
    avatar: "MC",
    color: "from-blue-500 to-cyan-600",
  },
  {
    name: "Priya Patel",
    role: "Head of Operations",
    bio: "Ensures every professional on the platform delivers excellence. Customer success is her north star.",
    avatar: "PP",
    color: "from-emerald-500 to-teal-600",
  },
  {
    name: "James Rivera",
    role: "Head of Growth",
    bio: "Grew 3 startups from zero to thousands of users. Brings data-driven strategy to every decision.",
    avatar: "JR",
    color: "from-orange-500 to-rose-600",
  },
];

const values = [
  {
    icon: ShieldCheck,
    title: "Trust & Safety",
    description:
      "Every professional is background-checked, verified, and continuously reviewed. Your home is safe with us.",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: HeartHandshake,
    title: "Community First",
    description:
      "We're building bridges between skilled local professionals and the people who need them most.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Star,
    title: "Quality Guaranteed",
    description:
      "If you're not satisfied, we'll make it right. Our quality guarantee backs every single booking.",
    color: "bg-amber-100 text-amber-600",
  },
  {
    icon: Globe,
    title: "Local Impact",
    description:
      "By choosing Local Service Market, you support skilled tradespeople in your own community.",
    color: "bg-purple-100 text-purple-600",
  },
];

const stats = [
  { label: "Service Professionals", value: "2,400+", icon: Users },
  { label: "Bookings Completed", value: "18,000+", icon: CheckCircle2 },
  { label: "Cities Covered", value: "50+", icon: Globe },
  { label: "Average Rating", value: "4.9 / 5", icon: Star },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

export function AboutPage() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-24 overflow-hidden bg-gradient-to-b from-primary/5 to-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wider mb-6 border border-primary/20">
              OUR STORY
            </span>
            <h1 className="text-5xl font-display font-extrabold text-foreground mb-6 leading-tight">
              Connecting homes with{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                trusted professionals
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Local Service Market was founded on a simple belief: finding a reliable home-service
              professional should be as easy as ordering food online — fast, transparent, and
              guaranteed to satisfy.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white border-y border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="text-3xl font-display font-extrabold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <h2 className="text-3xl font-display font-bold text-foreground mb-6">
                Why we built this
              </h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Too many homeowners have been burned by unreliable contractors — missed
                appointments, unclear pricing, and poor-quality work. At the same time, skilled
                tradespeople struggle to find steady work and build a loyal customer base.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Local Service Market solves both problems. We give homeowners a platform they can
                trust, and we give skilled professionals a steady pipeline of quality jobs — no
                cold calling, no middlemen, no hassle.
              </p>
              <ul className="space-y-3">
                {[
                  "Transparent pricing — no surprise charges",
                  "Real-time booking status updates",
                  "Admin-vetted, verified professionals only",
                  "Secure, session-based authentication",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{ ...fadeUp, visible: { ...fadeUp.visible(), transition: { delay: 0.2, duration: 0.5 } } }}
              className="grid grid-cols-2 gap-6"
            >
              {[
                { icon: Zap, label: "Instant Booking", sub: "Confirmed in seconds", color: "bg-amber-50 text-amber-600" },
                { icon: ShieldCheck, label: "Verified Pros", sub: "Background checked", color: "bg-green-50 text-green-600" },
                { icon: Clock, label: "24/7 Support", sub: "Always here for you", color: "bg-blue-50 text-blue-600" },
                { icon: Hammer, label: "Any Service", sub: "8+ categories", color: "bg-purple-50 text-purple-600" },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl border border-border p-6 flex flex-col gap-3 hover:shadow-lg transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center`}>
                    <card.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{card.label}</p>
                    <p className="text-xs text-muted-foreground">{card.sub}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">Our Values</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything we build is guided by a core set of principles we refuse to compromise on.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="bg-white rounded-2xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl ${v.color} flex items-center justify-center mb-4`}>
                  <v.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">Meet the Team</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A small, passionate team obsessed with making home services better for everyone.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center"
              >
                <div
                  className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${member.color} flex items-center justify-center text-white text-xl font-bold shadow-lg mb-4`}
                >
                  {member.avatar}
                </div>
                <h3 className="font-semibold text-foreground">{member.name}</h3>
                <p className="text-xs text-primary font-medium mb-2">{member.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-accent">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-display font-bold text-white mb-4">
            Ready to experience better home services?
          </h2>
          <p className="text-white/80 mb-8">
            Join thousands of happy customers and top-rated professionals on Local Service Market.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-4 bg-white text-primary font-semibold rounded-xl hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 bg-white/10 border border-white/30 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors text-center"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
