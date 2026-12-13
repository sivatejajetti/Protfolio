import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { PROFILE } from "@/data/portfolio";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      toast.success("Email copied to clipboard.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = { name: "", email: "", subject: "", message: "" };
    let hasError = false;

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
      hasError = true;
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
      hasError = true;
    }
    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
      hasError = true;
    }
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      toast.error("Please check the highlighted fields.");
      return;
    }

    if (PROFILE.web3formsKey) {
      setIsSubmitting(true);
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: PROFILE.web3formsKey,
            name: formData.name,
            email: formData.email,
            subject: formData.subject,
            message: formData.message,
          }),
        });
        const data = await res.json();
        if (data.success) {
          toast.success("Message sent! Teja will get back to you shortly.");
          setFormData({ name: "", email: "", subject: "", message: "" });
        } else {
          toast.error(data.message || "Unable to send message right now.");
        }
      } catch {
        toast.error("Network error sending message. Please use email directly.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const mailtoSubject = encodeURIComponent(formData.subject);
    const mailtoBody = encodeURIComponent(
      `Hi Teja,\n\n${formData.message}\n\n— ${formData.name} (${formData.email})`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${mailtoSubject}&body=${mailtoBody}`;
    toast.success("Opening your email app with your drafted message.");
  };

  return (
    <section id="contact" className="py-24 sm:py-36 border-t border-border/80">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Editorial Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-9"
          >
            <div className="space-y-4">
              <p className="editorial-kicker">06 / Contact</p>
              <h2 className="text-5xl sm:text-7xl md:text-8xl font-semibold tracking-[-0.04em] leading-[0.98]">
                Let's build
                <br />
                something sharp.
              </h2>
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-md pt-1">
                Open to AI engineering internships, full-stack collaborations, and ambitious web
                builds. Reach out directly or drop a note here.
              </p>
            </div>

            {/* One-Click Copy Email */}
            <div className="space-y-3 pt-2">
              <span className="editorial-kicker block">Direct Email</span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full border border-border bg-card hover:border-foreground/40 transition-colors text-base sm:text-lg font-medium"
                >
                  <span>{PROFILE.email}</span>
                  {copied ? (
                    <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
                <a
                  href={`mailto:${PROFILE.email}`}
                  aria-label="Open mail client"
                  className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-85 transition-opacity"
                >
                  <ArrowUpRight className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-3 pt-2">
              <span className="editorial-kicker block">Elsewhere</span>
              <div className="flex flex-wrap gap-2.5">
                {PROFILE.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-card hover:bg-primary hover:text-primary-foreground text-sm sm:text-base font-medium transition-colors"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Form Surface */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="lg:col-span-7 editorial-surface rounded-2xl p-7 sm:p-10 space-y-6"
            noValidate
          >
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="editorial-kicker block">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className={`w-full px-4 py-4 rounded-xl bg-background border text-base sm:text-lg focus:outline-none focus:ring-1 focus:ring-foreground transition-colors ${
                    errors.name ? "border-destructive" : "border-border"
                  }`}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-email" className="editorial-kicker block">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@domain.com"
                  className={`w-full px-4 py-4 rounded-xl bg-background border text-base sm:text-lg focus:outline-none focus:ring-1 focus:ring-foreground transition-colors ${
                    errors.email ? "border-destructive" : "border-border"
                  }`}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-subject" className="editorial-kicker block">
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Project collaboration, internship, or inquiry"
                className={`w-full px-4 py-4 rounded-xl bg-background border text-base sm:text-lg focus:outline-none focus:ring-1 focus:ring-foreground transition-colors ${
                  errors.subject ? "border-destructive" : "border-border"
                }`}
              />
              {errors.subject && (
                <p className="text-sm text-destructive">{errors.subject}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="editorial-kicker block">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me a bit about what you're building..."
                className={`w-full px-4 py-4 rounded-xl bg-background border text-base sm:text-lg resize-none focus:outline-none focus:ring-1 focus:ring-foreground transition-colors ${
                  errors.message ? "border-destructive" : "border-border"
                }`}
              />
              {errors.message && (
                <p className="text-sm text-destructive">{errors.message}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="font-mono text-sm text-muted-foreground">
                {PROFILE.web3formsKey
                  ? "Direct encrypted delivery enabled."
                  : "Drafts directly to your email client."}
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-primary text-primary-foreground text-base sm:text-lg font-medium hover:opacity-85 transition-opacity disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
