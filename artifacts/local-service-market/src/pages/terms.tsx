import { Layout } from "@/components/Layout";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using Local Service Market ('the Platform'), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you may not use our services.",
  },
  {
    title: "2. Service Description",
    content:
      "Local Service Market is an online marketplace connecting customers who need home services with qualified, verified service professionals. We act as an intermediary and are not directly responsible for the services rendered by professionals.",
  },
  {
    title: "3. User Accounts",
    content:
      "You must register for an account to use our platform. You are responsible for maintaining the confidentiality of your credentials. You must provide accurate, current, and complete information. Accounts are non-transferable. We reserve the right to suspend or terminate accounts that violate these terms.",
  },
  {
    title: "4. Customer Responsibilities",
    content:
      "Customers agree to: provide accurate service addresses and descriptions, be present or arrange access during scheduled service times, pay for completed services as agreed, and treat professionals with respect and courtesy.",
  },
  {
    title: "5. Professional Responsibilities",
    content:
      "Service professionals agree to: maintain accurate profile information and service offerings, hold all required licenses and insurance, fulfill booked appointments or provide advance notice of cancellation, deliver services in a professional and workmanlike manner, and comply with all applicable laws and regulations.",
  },
  {
    title: "6. Booking and Cancellation",
    content:
      "Bookings are confirmed when a professional accepts a request. Customers may cancel bookings before acceptance at no charge. Late cancellations or no-shows may result in account restrictions. Professionals who repeatedly cancel may be removed from the platform.",
  },
  {
    title: "7. Privacy",
    content:
      "Your use of the Platform is also governed by our Privacy Policy, which is incorporated into these Terms by reference. By using our Platform, you consent to our collection and use of personal data as described in the Privacy Policy.",
  },
  {
    title: "8. Prohibited Conduct",
    content:
      "You may not use the Platform for any unlawful purpose, to harass or harm others, to post false or misleading information, to circumvent the Platform to conduct transactions off-platform, or to scrape or collect user data without consent.",
  },
  {
    title: "9. Limitation of Liability",
    content:
      "Local Service Market is not liable for the quality, safety, or legality of services offered; any damage to property or personal injury resulting from a professional's work; disputes between customers and professionals; or any indirect, incidental, or consequential damages.",
  },
  {
    title: "10. Changes to Terms",
    content:
      "We reserve the right to modify these Terms at any time. Changes will be posted on this page with an updated date. Continued use of the Platform after changes constitutes acceptance of the new Terms.",
  },
];

export function TermsPage() {
  return (
    <Layout>
      <section className="py-16 bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">Legal</span>
            </div>
            <h1 className="text-4xl font-display font-extrabold text-foreground mb-3">Terms of Service</h1>
            <p className="text-muted-foreground text-sm">Last updated: March 15, 2026</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-sm max-w-none space-y-8">
            {sections.map((sec, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <h2 className="text-lg font-semibold text-foreground mb-2">{sec.title}</h2>
                <p className="text-muted-foreground leading-relaxed">{sec.content}</p>
              </motion.div>
            ))}
            <div className="pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Questions about these terms? Contact us at{" "}
                <a href="mailto:legal@localservicemarket.com" className="text-primary hover:underline">
                  legal@localservicemarket.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
