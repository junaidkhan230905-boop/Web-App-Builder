import { Layout } from "@/components/Layout";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

const sections = [
  {
    title: "1. Information We Collect",
    content:
      "We collect information you provide when registering (name, email, phone), information about your service bookings and interactions, technical data like IP addresses and browser type, and session data to keep you logged in securely.",
  },
  {
    title: "2. How We Use Your Information",
    content:
      "We use your information to operate and improve the Platform, to connect customers with appropriate service professionals, to send booking confirmations and service updates, to verify user identities, to detect and prevent fraud, and to communicate important account information.",
  },
  {
    title: "3. Information Sharing",
    content:
      "We share your information with the service professionals you book with (name, address, contact details), with administrators managing the platform, and with service providers who help us operate the Platform. We do not sell your personal data to third parties.",
  },
  {
    title: "4. Data Security",
    content:
      "We implement industry-standard security measures including password hashing (bcrypt), secure session management with httpOnly cookies, encrypted data transmission (HTTPS), and regular security audits. No method of transmission over the internet is 100% secure, however.",
  },
  {
    title: "5. Cookies and Sessions",
    content:
      "We use session cookies to maintain your login state. These are httpOnly cookies that cannot be accessed by JavaScript. We do not use tracking cookies for advertising purposes. You can control cookie settings in your browser.",
  },
  {
    title: "6. Data Retention",
    content:
      "We retain your account information for as long as your account is active. Booking records are kept for 3 years for business and compliance purposes. You may request deletion of your account and associated data at any time.",
  },
  {
    title: "7. Your Rights",
    content:
      "You have the right to access the personal data we hold about you, to correct inaccurate data, to request deletion of your data, to withdraw consent where processing is based on consent, and to lodge a complaint with a supervisory authority.",
  },
  {
    title: "8. Children's Privacy",
    content:
      "Our Platform is not directed to children under 16. We do not knowingly collect personal information from children. If we become aware that a child has provided us with personal information, we will take steps to delete it.",
  },
  {
    title: "9. Changes to This Policy",
    content:
      "We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the new policy on this page and updating the 'last updated' date. Continued use of the Platform after changes constitutes acceptance.",
  },
  {
    title: "10. Contact Us",
    content:
      "If you have any questions about this Privacy Policy or our data practices, please contact our Privacy Team at privacy@localservicemarket.com or write to us at 123 Market Street, Suite 400, San Francisco, CA 94105.",
  },
];

export function PrivacyPage() {
  return (
    <Layout>
      <section className="py-16 bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">Legal</span>
            </div>
            <h1 className="text-4xl font-display font-extrabold text-foreground mb-3">Privacy Policy</h1>
            <p className="text-muted-foreground text-sm">Last updated: March 15, 2026</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            {sections.map((sec, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <h2 className="text-lg font-semibold text-foreground mb-2">{sec.title}</h2>
                <p className="text-muted-foreground leading-relaxed text-sm">{sec.content}</p>
              </motion.div>
            ))}
            <div className="pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground">
                For privacy-related inquiries, contact{" "}
                <a href="mailto:privacy@localservicemarket.com" className="text-primary hover:underline">
                  privacy@localservicemarket.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
