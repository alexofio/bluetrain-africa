import { useEffect, useState } from "react";
import { config } from "../../content/site";
import { redesign } from "../../content/redesign";
import { useLang } from "../../lib/i18n";
import { track } from "../../lib/track";

/* Share an article or case study: the phone's own share sheet where there is one, plus
   WhatsApp, LinkedIn, Facebook, X, email and copy link. Shared links carry utm tags so the
   Portal's reading statistics can tell shares apart. */
const ICONS = {
  whatsapp: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.1z",
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z",
  facebook: "M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z",
  x: "M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.4 4.7H5.6z",
  email: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.6L20 7H4zM4 9.2V17h16V9.2l-8 5.6z",
  link: "M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 1 1 4.2 4.2l-2 2a1 1 0 1 1-1.4-1.4l2-2a1 1 0 0 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0zm2.8-2.8a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 1 1-4.2-4.2l2-2a1 1 0 0 1 1.4 1.4l-2 2a1 1 0 1 0 1.4 1.4l3.5-3.5a1 1 0 0 1 1.4 0z",
  share: "M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z",
};
const Icon = ({ d }) => <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d={d} /></svg>;

export default function ShareBar({ title, path, type, slug, className = "" }) {
  const { lang } = useLang();
  const s = redesign[lang].share;
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator !== "undefined" && !!navigator.share && matchMedia("(pointer: coarse)").matches), []);

  const url = (source) => `${config.siteUrl}${path}?utm_source=${source}&utm_medium=share&utm_campaign=${type}`;
  const enc = encodeURIComponent;
  const done = (method) => track("share", { method, content_type: type, item_id: slug });

  const links = [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url("whatsapp")}`)}` },
    { id: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url("linkedin"))}` },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url("facebook"))}` },
    { id: "x", label: "X", href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url("x"))}` },
    { id: "email", label: s.email, href: `mailto:?subject=${enc(title)}&body=${enc(`${title}\n\n${url("email")}`)}` },
  ];

  const copy = async () => {
    try { await navigator.clipboard.writeText(url("copy")); } catch {
      const t = document.createElement("textarea"); t.value = url("copy"); document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setCopied(true); done("copy"); setTimeout(() => setCopied(false), 2000);
  };
  const shareNative = async () => {
    try { await navigator.share({ title, url: url("native") }); done("native"); } catch { /* closed */ }
  };

  const btn = "grid h-10 w-10 place-items-center rounded-full border border-white/15 text-silver transition-colors hover:border-brand-bright hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-bright";
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} role="group" aria-label={s.label}>
      <span className="mr-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-steel">{s.label}</span>
      {native && (
        <button type="button" onClick={shareNative} className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-bright px-4 font-display text-sm font-semibold text-[#fff]">
          <Icon d={ICONS.share} /> {s.label}
        </button>
      )}
      {links.map((l) => (
        <a key={l.id} href={l.href} target={l.id === "email" ? undefined : "_blank"} rel="noopener noreferrer" onClick={() => done(l.id)} className={btn} aria-label={`${s.on} ${l.label}`} title={l.label}>
          <Icon d={ICONS[l.id]} />
        </a>
      ))}
      <button type="button" onClick={copy} className={`${btn} ${copied ? "!border-teal !text-teal" : ""}`} aria-label={s.copy} title={s.copy}>
        <Icon d={ICONS.link} />
      </button>
      <span role="status" aria-live="polite" className="text-sm text-teal">{copied ? s.copied : ""}</span>
    </div>
  );
}
