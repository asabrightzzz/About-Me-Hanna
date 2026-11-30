import React, { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaInstagram, FaEnvelope } from "react-icons/fa";
import { Slide, RevealTitle } from "./ui";

const socialLinks = [
  { name: "Email", icon: <FaEnvelope />, link: "mailto:hannamarialim1@gmail.com" },
  { name: "LinkedIn", icon: <FaLinkedin />, link: "https://www.linkedin.com/in/hanna-maria-lim" },
  { name: "GitHub", icon: <FaGithub />, link: "https://www.github.com/asabrightzzz" },
  { name: "Instagram", icon: <FaInstagram />, link: "https://www.instagram.com/auken.env" },
];

const field =
  "w-full rounded-lg bg-[var(--c-base)] px-4 py-3 text-[14px] text-white outline-none ring-1 ring-white/5 transition-shadow placeholder:text-white/25 focus:ring-[var(--accent)]";

const Footer = () => {
  const formRef = useRef();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const f = () => setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }));
    f();
    const t = setInterval(f, 20000);
    return () => clearInterval(t);
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    emailjs
      .send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name,
          to_name: "Hanna Maria",
          from_email: form.email,
          to_email: "hannamarialim1@gmail.com",
          message: form.message,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          setLoading(false);
          setStatus({ ok: true, text: "Thank you! I will get back to you as soon as possible." });
          setForm({ name: "", email: "", message: "" });
        },
        (error) => {
          setLoading(false);
          console.error(error);
          setStatus({ ok: false, text: "Ahh, something went wrong. Please try again." });
        }
      );
  };

  return (
    <Slide id="contact" tone="blue">
      <footer className="mx-auto max-w-[1100px] px-5 pb-10 pt-24 sm:px-10 sm:pt-32">
        <div className="flex flex-col items-start gap-12 lg:flex-row">
          <motion.form
            ref={formRef}
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-full flex-[1.1] rounded-2xl border border-[var(--line)] form-surface p-7 backdrop-blur transition-colors duration-300 focus-within:border-[var(--accent)] focus-within:border-2 sm:p-9"
          >
            <h3 className="font-head mb-7 text-[26px] text-white">Drop a message</h3>
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-5 md:flex-row">
                <label className="flex flex-1 flex-col gap-2 text-[13px] text-white/90">
                  Name
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="what's your name?" className={field} required />
                </label>
                <label className="flex flex-1 flex-col gap-2 text-[13px] text-white/90">
                  Email
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="what's your email?" className={field} required />
                </label>
              </div>
              <label className="flex flex-col gap-2 text-[13px] text-white/90">
                Message
                <textarea rows={4} name="message" value={form.message} onChange={handleChange} placeholder="say something" className={`${field} resize-none`} required />
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  data-cursor="link"
                  disabled={loading}
                  className="rounded-lg bg-[linear-gradient(90deg,var(--btn-a),var(--btn-b))] px-8 py-3 text-[13px] font-extrabold uppercase tracking-wide text-white transition-all hover:brightness-110 disabled:opacity-60"
                >
                  {loading ? "Sending..." : "Send message"}
                </button>
                {status && <p className={`text-[12px] ${status.ok ? "text-[#7cff9b]" : "text-[#ff6b4a]"}`}>{status.text}</p>}
              </div>
            </div>
          </motion.form>

          <div className="w-full lg:w-[320px]">
            <RevealTitle className="text-[clamp(40px,5.4vw,64px)] text-white">Get in touch.</RevealTitle>
            <p className="mt-4 text-[13px] leading-relaxed text-white/85">
              Interested in collaborating or just want to say hi? My inbox is always open for new opportunities.
            </p>

            <p className="mb-3 mt-8 text-[12px] font-bold text-white">Find me on:</p>
            <div className="flex gap-3">
              {socialLinks.map((s) => (
                <motion.a
                  key={s.name}
                  href={s.link}
                  target="_blank"
                  rel="noreferrer"
                  title={s.name}
                  data-cursor="link"
                  whileHover={{ y: -5, rotate: -4 }}
                  className="grid h-[52px] w-[52px] place-items-center rounded-xl border border-[var(--line-strong)] form-surface text-[18px] text-white/70 transition-colors hover:border-[var(--accent)] hover:text-white"
                >
                  {s.icon}
                </motion.a>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-[var(--line)] bg-[linear-gradient(90deg,var(--c-form),var(--c-form-2))] p-4">
              <p className="text-[11px] text-white/60">Currently based in</p>
              <p className="mt-1 text-[13px] font-extrabold uppercase text-white">Bogor, Indonesia ID</p>
              <p className="mt-1 font-mono text-[10px] text-white/60">local time · {clock} WIB</p>
            </div>
          </div>
        </div>

        <div className="mt-20 border-t border-[var(--line)] pt-6 text-[12px] text-white/60">© 2025 Hanna. All rights reserved.</div>
      </footer>
    </Slide>
  );
};

export default Footer;
