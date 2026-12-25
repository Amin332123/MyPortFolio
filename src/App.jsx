import { useEffect, useRef, useState } from "react";
import {
  motion, AnimatePresence, useScroll, useTransform, useInView,
  useMotionValue, useSpring,
} from "framer-motion";
import {
  ArrowDown, ArrowUp, ArrowUpRight, BrainCircuit, Check, Code2, Copy,
  Download, FolderGit2, Mail, MapPin, Menu, Moon, Phone, Send, Server,
  Sparkles, Sun, Wrench, X,
} from "lucide-react";
import { profile, copy, projects, skillGroups, journey, certifications, languages } from "./data.js";
import { SHARDS } from "./shards.js";
import { race } from "./raceData.js";

const ICONS = { BrainCircuit, Code2, Server, Wrench };
const EASE = [0.22, 1, 0.36, 1];



function Preloader({ done }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1100);
      setN(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(done, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);
  return (
    <motion.div className="preloader" exit={{ y: "-100%" }} transition={{ duration: 0.7, ease: EASE }}>
      <div className="preloader-inner">
        <span className="preloader-name">MOHAMED AMINE RAHMANI</span>
        <span className="preloader-role">AI × FULL-STACK — PORTFOLIO ©2026</span>
        <div className="preloader-bar"><div style={{ width: `${n}%` }} /></div>
        <span className="preloader-count">{n}%</span>
      </div>
    </motion.div>
  );
}

function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 400, damping: 35 });
  const sy = useSpring(y, { stiffness: 400, damping: 35 });
  const [hot, setHot] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const move = (e) => {
      x.set(e.clientX); y.set(e.clientY);
      setHot(!!e.target.closest("a,button,[data-hot]"));
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);
  return <motion.div className={`cursor ${hot ? "cursor-hot" : ""}`} style={{ x: sx, y: sy }} aria-hidden />;
}

function NeuralCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w, h, raf, nodes = [];
    const mouse = { x: -9999, y: -9999 };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const r = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(90, Math.floor((w * h) / 16000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.8,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const ink = document.documentElement.dataset.theme === "dark" ? "244,242,236" : "14,14,14";
      for (const p of nodes) {
        p.x += p.vx; p.y += p.vy;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        if (dx * dx + dy * dy < 16000) { p.x += dx * 0.012; p.y += dy * 0.012; }
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        p.x = Math.max(0, Math.min(w, p.x)); p.y = Math.max(0, Math.min(h, p.y));
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = dx * dx + dy * dy;
          if (d < 15000) {
            ctx.strokeStyle = `rgba(${ink},${0.16 * (1 - d / 15000)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of nodes) {
        ctx.fillStyle = `rgba(${ink},0.55)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    resize(); draw();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);
  return <canvas ref={ref} className="neural" aria-hidden />;
}

function Reveal({ children, delay = 0, className = "", as = "div" }) {
  const M = motion[as] || motion.div;
  return (
    <M className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}>
      {children}
    </M>
  );
}

function MaskedLine({ children, delay = 0, className = "" }) {
  return (
    <span className="line-mask">
      <motion.span className={className}
        initial={{ y: "112%" }} whileInView={{ y: 0 }} viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: EASE }}>{children}</motion.span>
    </span>
  );
}

function SectionHead({ label, titleA, titleB }) {
  return (
    <div className="section-head">
      <Reveal><span className="section-label">{label}</span></Reveal>
      <motion.h2 className="section-title"
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.75, ease: EASE }}>
        {titleA} <span className="serif-accent">{titleB}</span>
      </motion.h2>
    </div>
  );
}

function Counter({ value, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1200);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function Magnetic({ children, className = "", ...props }) {
  const ref = useRef(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 16 });
  const sy = useSpring(y, { stiffness: 200, damping: 16 });
  return (
    <motion.a ref={ref} className={className} style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.25);
        y.set((e.clientY - r.top - r.height / 2) * 0.25);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      {...props}>
      {children}
    </motion.a>
  );
}

function ProjectVisual({ type, accent }) {
  const common = { fill: "none", stroke: accent, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  return (
    <svg viewBox="0 0 400 240" className="project-svg" aria-hidden>
      <defs>
        <pattern id={`grid-${type}`} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="currentColor" strokeOpacity="0.08" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#grid-${type})`} />
      {type === "bank" && (
        <g {...common}>
          <path d="M200 34 L292 74 V128 C292 172 252 198 200 212 C148 198 108 172 108 128 V74 Z" />
          <path d="M200 58 V188 M168 92 H224 a18 18 0 0 1 0 36 H176 a18 18 0 0 0 0 36 H232" strokeWidth="7" />
          <circle cx="108" cy="74" r="5" fill={accent} stroke="none" />
          <circle cx="292" cy="74" r="5" fill={accent} stroke="none" />
        </g>
      )}
      {type === "clusters" && (
        <g>
          {[[110,70],[140,95],[95,110],[160,60],[130,130],[275,150],[305,120],[250,180],[320,175],[285,95],[205,120]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i === 10 ? 7 : 5}
              fill={i < 5 ? accent : "currentColor"} fillOpacity={i < 5 ? 1 : 0.6}
              className="pulse-dot" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
          <ellipse cx="128" cy="96" rx="62" ry="48" {...common} strokeDasharray="5 6" />
          <ellipse cx="288" cy="148" rx="62" ry="52" {...common} stroke="currentColor" strokeOpacity="0.4" strokeDasharray="5 6" />
        </g>
      )}
      {type === "chart" && (
        <g {...common}>
          <path d="M56 196 H352 M56 196 V44" stroke="currentColor" strokeOpacity="0.35" />
          <path d="M66 196 L126 172 L176 182 L236 140 L292 150 L344 104 L344 196 Z" fill={accent} fillOpacity="0.16" stroke="none" />
          <path d="M66 172 L126 138 L176 150 L236 96 L292 108 L344 52" strokeWidth="4" />
          {[[126,138],[236,96],[344,52]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="6" fill={accent} stroke="none" />
          ))}
        </g>
      )}
      {type === "car" && (
        <g {...common} strokeWidth="3">
          <path d="M52 158 L74 112 Q80 98 98 96 L138 92 L172 58 Q180 50 196 50 L258 50 Q272 50 282 62 L312 94 L338 100 Q352 104 352 120 L352 158" />
          <path d="M52 158 H96 M140 158 H262 M306 158 H352" />
          <circle cx="118" cy="158" r="22" /><circle cx="284" cy="158" r="22" />
          <circle cx="118" cy="158" r="7" fill={accent} stroke="none" />
          <circle cx="284" cy="158" r="7" fill={accent} stroke="none" />
          <path d="M176 92 L200 60 H250 L276 92 Z" strokeOpacity="0.6" />
          <path d="M40 196 H360" strokeDasharray="14 12" stroke="currentColor" strokeOpacity="0.35" />
        </g>
      )}
      {type === "chat" && (
        <g {...common}>
          <rect x="66" y="52" width="196" height="66" rx="18" />
          <path d="M104 118 L96 146 L132 118" />
          <rect x="150" y="128" width="196" height="66" rx="18" stroke="currentColor" strokeOpacity="0.45" />
          <path d="M306 194 L316 220 L282 194" stroke="currentColor" strokeOpacity="0.45" />
          {[98, 130, 162].map((cx, i) => (
            <circle key={cx} cx={cx} cy="85" r="7" fill={accent} stroke="none"
              className="pulse-dot" style={{ animationDelay: `${i * 0.22}s` }} />
          ))}
          <path d="M182 152 H318 M182 172 H272" stroke="currentColor" strokeOpacity="0.45" strokeWidth="5" />
        </g>
      )}
      {type === "cards" && (
        <g {...common}>
          <rect x="118" y="42" width="118" height="162" rx="14" transform="rotate(-10 177 123)" />
          <rect x="178" y="42" width="118" height="162" rx="14" transform="rotate(9 237 123)" stroke="currentColor" strokeOpacity="0.5" />
          <text x="152" y="108" fontSize="44" fontWeight="800" fill={accent} stroke="none" transform="rotate(-10 177 123)">A</text>
          <text x="218" y="108" fontSize="44" fontWeight="800" fill="currentColor" fillOpacity="0.75" stroke="none" transform="rotate(9 237 123)">K</text>
          <path d="M322 58 l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5 Z" fill={accent} stroke="none" className="pulse-dot" />
        </g>
      )}
    </svg>
  );
}

function Nav({ t, lang, setLang, theme, setTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [["#work", t.nav.work], ["#about", t.nav.about], ["#skills", t.nav.skills], ["#journey", t.nav.journey], ["#contact", t.nav.contact]];
  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <a href="#top" className="logo" aria-label="Home">
        <span className="logo-mark">MAR</span><span className="logo-dot">.</span>
      </a>
      <nav className={`nav-links ${open ? "open" : ""}`}>
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="nav-actions">
        <button className="pill-btn" onClick={() => setLang(lang === "en" ? "fr" : "en")} aria-label="Switch language">
          {lang === "en" ? "FR" : "EN"}
        </button>
        <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Switch theme">
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <a className="nav-cta" href="#contact">{t.nav.contact} <ArrowUpRight size={15} /></a>
        <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
    </header>
  );
}

function HeroPortrait({ t, started }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 16 });
  const sy = useSpring(my, { stiffness: 55, damping: 16 });
  // Depth: the middle shard (software — Mohamad himself) is in FRONT and
  // moves most with the mouse; AI and cyber sit behind it, moving less.
  const aiX = useTransform(sx, (v) => v * 12);
  const aiY = useTransform(sy, (v) => v * 8);
  const swX = useTransform(sx, (v) => v * 28);
  const swY = useTransform(sy, (v) => v * 17);
  const cyX = useTransform(sx, (v) => v * 12);
  const cyY = useTransform(sy, (v) => v * 8);
  const rotY = useTransform(sx, (v) => v * 7);
  const rotX = useTransform(sy, (v) => v * -5);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const layers = [
    { id: "ai", x: aiX, y: aiY, delay: 0.55, num: "01" },
    { id: "cyber", x: cyX, y: cyY, delay: 0.7, num: "03" },
    { id: "software", x: swX, y: swY, delay: 0.85, num: "02" },
  ];
  return (
    <div className="hero-portrait-wrap">
      <motion.div className="hero-portrait" onMouseMove={onMove}
        onMouseLeave={() => { mx.set(0); my.set(0); }}
        style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1200 }}>
        <div className="portrait-glow" aria-hidden />
        {layers.map((layer) => (
          <motion.figure key={layer.id} className={`shard shard-${layer.id}`}
            style={{ x: layer.x, y: layer.y }}
            initial={{ opacity: 0, y: 90, rotate: layer.id === "ai" ? -5 : layer.id === "cyber" ? 5 : 0 }}
            animate={started ? { opacity: 1, y: 0, rotate: 0 } : {}}
            transition={{ duration: 1.15, delay: layer.delay, ease: EASE }}>
            <img src={SHARDS[layer.id]} alt={`${t.heroShards[layer.id]} — Mohamed Amine Rahmani`} draggable="false" />
            <figcaption className="shard-chip">
              <span className="shard-num">{layer.num}</span>{t.heroShards[layer.id]}
            </figcaption>
          </motion.figure>
        ))}
      </motion.div>
      <motion.p className="portrait-caption"
        initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : {}}
        transition={{ delay: 1.25, duration: 0.8 }}>
        {t.heroCaption}
      </motion.p>
    </div>
  );
}

function Hero({ t, started }) {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setRole((r) => (r + 1) % t.roles.length), 2200);
    return () => clearInterval(id);
  }, [t.roles.length]);
  const line = (text, delay, cls = "") => (
    <span className="line-mask">
      <motion.span className={cls} initial={{ y: "112%" }}
        animate={started ? { y: 0 } : {}} transition={{ duration: 1, delay, ease: EASE }}>
        {text}
      </motion.span>
    </span>
  );
  return (
    <section className="hero" id="top">
      <NeuralCanvas />
      <div className="hero-glow" aria-hidden />
      <div className="hero-content">
        <motion.div className="hero-top"
          initial={{ opacity: 0, y: 16 }} animate={started ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.15, duration: 0.7, ease: EASE }}>
          <span className="badge"><span className="badge-dot" />{t.available}</span>
          <span className="mono-label hero-kicker">{t.heroKicker}</span>
        </motion.div>
        <div className="hero-main">
          <h1 className="hero-title">
            {line(t.heroLine1, 0.25)}
            {line(t.heroLine2, 0.37, "hero-outline")}
            <span className="line-mask">
              <motion.span initial={{ y: "112%" }} animate={started ? { y: 0 } : {}}
                transition={{ duration: 1, delay: 0.49, ease: EASE }}>
                {t.heroLine3}<span className="hero-reg">®</span>
              </motion.span>
            </span>
          </h1>
          <HeroPortrait t={t} started={started} />
        </div>
        <div className="hero-bottom">
          <motion.div className="hero-serif-block"
            initial={{ opacity: 0, y: 24 }} animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.75, duration: 0.8, ease: EASE }}>
            <p className="hero-serif">{t.heroSerif}<br /><em>{t.heroSerif2}</em></p>
            <p className="hero-role">
              <Sparkles size={16} />
              <AnimatePresence mode="wait">
                <motion.span key={role} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.35 }}>
                  {t.roles[role]}
                </motion.span>
              </AnimatePresence>
            </p>
          </motion.div>
          <motion.div className="hero-side"
            initial={{ opacity: 0, y: 24 }} animate={started ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.9, duration: 0.8, ease: EASE }}>
            <p className="hero-sub">{t.heroSub}</p>
            <div className="hero-ctas">
              <Magnetic href="#work" className="btn btn-dark">{t.viewWork} <ArrowDown size={16} /></Magnetic>
              <Magnetic href={profile.cv} download className="btn btn-ghost"><Download size={16} /> {t.downloadCv}</Magnetic>
            </div>
            <p className="hero-based"><MapPin size={15} /> <strong>{t.based}</strong> — {t.basedSub}</p>
          </motion.div>
        </div>
        <motion.a href="#work" className="scroll-cue"
          initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : {}} transition={{ delay: 1.3 }}>
          <span>{t.scroll}</span>
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
            <ArrowDown size={15} />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}

function Marquee({ t }) {
  const row = [...t.marquee, ...t.marquee];
  return (
    <div className="marquee-wrap" aria-hidden>
      <div className="marquee">
        {[0, 1].map((half) => (
          <div className="marquee-half" key={half}>
            {row.map((item, i) => (
              <span key={i} className="marquee-item">{item}<span className="marquee-star">✦</span></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity }} className="manifesto-word">{children} </motion.span>;
}

function Manifesto({ t }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = t.manifesto.split(" ");
  return (
    <section className="section manifesto-section">
      <Reveal><span className="section-label">{t.manifestoLabel}</span></Reveal>
      <p className="manifesto" ref={ref}>
        {words.map((word, i) => (
          <Word key={i} progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}>{word}</Word>
        ))}
      </p>
      <div className="stats">
        {t.stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} className="stat">
            <span className="stat-value"><Counter value={s.value} suffix={s.suffix} /></span>
            <span className="stat-label">{s.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Work({ t, lang, onOpen }) {
  const [filter, setFilter] = useState("all");
  const shown = projects.filter((p) => filter === "all" || p.category === filter);
  return (
    <section className="section" id="work">
      <SectionHead label={t.workLabel} titleA={t.workTitleA} titleB={t.workTitleB} />
      <div className="work-bar">
        <Reveal as="p" className="work-sub">{t.workSub}</Reveal>
        <Reveal className="filters">
          {Object.entries(t.filters).map(([key, label]) => (
            <button key={key} className={`filter-btn ${filter === key ? "active" : ""}`}
              onClick={() => setFilter(key)}>{label}</button>
          ))}
        </Reveal>
      </div>
      <motion.div layout className="projects">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.article key={p.id} layout
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.55, delay: i * 0.06, ease: EASE }}
              className={`project-card ${i % 3 === 0 ? "project-wide" : ""}`}
              onClick={() => onOpen(p)} data-hot role="button" tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && onOpen(p)}
              aria-label={p[lang].title}>
              <div className="project-visual" style={{ "--accent": p.accent }}>
                <ProjectVisual type={p.visual} accent={p.accent} />
                <span className="project-index">{p.index}</span>
                <span className="project-year">{p.year}</span>
                <span className="project-open"><ArrowUpRight size={18} /></span>
              </div>
              <div className="project-meta">
                <span className="mono-label" style={{ color: p.accent }}>{p[lang].tag}</span>
                <h3>{p[lang].title}</h3>
                <p>{p[lang].desc}</p>
                <div className="tag-row">
                  {p.stack.slice(0, 5).map((s) => <span key={s} className="tag">{s}</span>)}
                  {p.stack.length > 5 && <span className="tag">+{p.stack.length - 5}</span>}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function ProjectModal({ project, t, lang, onClose }) {
  const scrollRef = useRef(null);
  const [openStep, setOpenStep] = useState(0);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const carX = useTransform(scrollYProgress, [0, 1], ["0%", "calc(100vw - 90px)"]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = project ? "hidden" : "";
    if (project) setOpenStep(0);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);
  const L = lang === "fr"
    ? { mission: "La mission", race: "La course — clique chaque checkpoint", plain: "En mots simples", tech: "Côté technique", code: "Exemple de code", finish: "Podium", checkpoint: "Checkpoint" }
    : { mission: "The mission", race: "The race — click each checkpoint", plain: "In plain words", tech: "Under the hood", code: "Code example", finish: "The podium", checkpoint: "Checkpoint" };
  const data = project ? race[project.id] : null;
  return (
    <AnimatePresence>
      {project && data && (
        <motion.div className="race-sheet" role="dialog" aria-modal="true"
          initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
          transition={{ duration: 0.65, ease: EASE }}
          style={{ "--accent": project.accent }}>
          <div className="race-progress">
            <motion.div className="race-progress-bar" style={{ scaleX: scrollYProgress }} />
            <motion.span className="race-car" style={{ x: carX }}>🏎️</motion.span>
          </div>
          <button className="race-close" onClick={onClose} aria-label={t.close}><X size={20} /></button>
          <div className="race-scroll" ref={scrollRef}>
            <header className="race-hero">
              <div className="checkered" aria-hidden />
              <span className="section-label">🏁 {t.caseStudy} · {project.year}</span>
              <h3>{project[lang].title}</h3>
              <p className="race-tag">{project[lang].tag}</p>
              <div className="race-mission">
                <span>🎯 {L.mission}</span>
                <p>{data.mission[lang]}</p>
              </div>
              <div className="tag-row race-stack">
                {project.stack.map((s) => <span key={s} className="tag">{s}</span>)}
              </div>
            </header>

            <p className="race-hint">🚦 {L.race}</p>

            <div className="race-track">
              <div className="road" aria-hidden>
                <motion.div className="road-fill" style={{ scaleY: scrollYProgress }} />
              </div>
              {data.steps.map((step, i) => {
                const c = step[lang];
                const open = openStep === i;
                return (
                  <motion.div key={i}
                    className={`race-step ${i % 2 ? "right" : "left"} ${open ? "open" : ""}`}
                    initial={{ opacity: 0, y: 44 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.6, ease: EASE }}>
                    <button className="race-node" onClick={() => setOpenStep(open ? -1 : i)}
                      aria-expanded={open} aria-label={`${L.checkpoint} ${i + 1}: ${c.t}`}>
                      <span className="race-node-icon">{step.icon}</span>
                      <span className="race-node-num">{i + 1}</span>
                    </button>
                    <article className="race-card" onClick={() => setOpenStep(open ? -1 : i)}>
                      <span className="race-checkpoint">{L.checkpoint} {i + 1}/{data.steps.length}</span>
                      <h4>{step.icon} {c.t}</h4>
                      <p className="race-plain"><strong>{L.plain}:</strong> {c.plain}</p>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div className="race-detail"
                            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                            <p className="race-tech"><strong>⚙️ {L.tech}:</strong> {c.tech}</p>
                            <span className="race-code-label">💻 {L.code}</span>
                            <pre className="race-code"><code>{c.code}</code></pre>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <span className="race-toggle">{open ? "−" : "+"}</span>
                    </article>
                  </motion.div>
                );
              })}
            </div>

            <section className="race-finish">
              <div className="checkered" aria-hidden />
              <h4>🏆 {L.finish}</h4>
              <ul className="highlight-list">
                {project[lang].highlights.map((h) => <li key={h}><Check size={15} />{h}</li>)}
              </ul>
              {project.link && (
                <a className="btn btn-dark modal-link" href={project.link} target="_blank" rel="noreferrer">
                  <FolderGit2 size={16} /> {t.viewGithub} <ArrowUpRight size={15} />
                </a>
              )}
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function About({ t }) {
  return (
    <section className="section" id="about">
      <SectionHead label={t.aboutLabel} titleA={t.aboutTitleA} titleB={t.aboutTitleB} />
      <div className="about-grid">
        <div className="about-copy">
          <Reveal as="p">{t.aboutP1}</Reveal>
          <Reveal as="p" delay={0.08}>{t.aboutP2}</Reveal>
          <Reveal as="p" delay={0.16}>{t.aboutP3}</Reveal>
        </div>
        <Reveal className="currently-card" delay={0.1}>
          <span className="mono-label">{t.currently}</span>
          <ul>
            {t.currentlyItems.map((item) => (
              <li key={item}><span className="badge-dot" />{item}</li>
            ))}
          </ul>
          <a className="btn btn-lime" href={profile.cv} download><Download size={16} /> {t.downloadCv}</a>
        </Reveal>
      </div>
      <Reveal><h3 className="services-title">{t.servicesTitle}</h3></Reveal>
      <div className="services">
        {t.services.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1} className="service-card">
            <span className="service-num">0{i + 1}</span>
            <h4>{s.title}</h4>
            <p>{s.desc}</p>
            <div className="tag-row">{s.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Skills({ t, lang }) {
  return (
    <section className="section" id="skills">
      <SectionHead label={t.skillsLabel} titleA={t.skillsTitleA} titleB={t.skillsTitleB} />
      <div className="skills-grid">
        {skillGroups.map((g, i) => {
          const Icon = ICONS[g.icon];
          return (
            <Reveal key={g.id} delay={i * 0.08} className={`skill-card skill-${g.id}`}>
              <div className="skill-head">
                <span className="skill-icon"><Icon size={20} /></span>
                <h3>{g[lang]}</h3>
                <span className="skill-pct">{g.level}%</span>
              </div>
              <div className="skill-bar">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${g.level}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: EASE }} />
              </div>
              <div className="tag-row skill-tags">
                {g.skills.map((s) => <span key={s} className="tag">{s}</span>)}
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Journey({ t, lang }) {
  return (
    <section className="section" id="journey">
      <SectionHead label={t.journeyLabel} titleA={t.journeyTitleA} titleB={t.journeyTitleB} />
      <div className="timeline">
        {journey.map((j, i) => (
          <Reveal key={j.period} delay={i * 0.08} className="timeline-item">
            <span className="timeline-period">{lang === "fr" ? j.periodFr : j.period}</span>
            <div className="timeline-body">
              <h3>{j[lang].title}</h3>
              <p>{j[lang].desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="journey-bottom">
        <Reveal className="cert-card">
          <span className="mono-label">{t.certsTitle}</span>
          {certifications.map((c) => (
            <div key={c.name} className="cert-row">
              <span>{c.name}</span><span className="cert-issuer">{c.issuer}</span>
            </div>
          ))}
        </Reveal>
        <Reveal className="cert-card" delay={0.1}>
          <span className="mono-label">{t.languagesTitle}</span>
          {languages.map((l) => (
            <div key={l.en} className="lang-row">
              <div className="lang-head">
                <span>{l[lang]}</span>
                <span>{lang === "fr" ? l.levelFr : l.levelEn}</span>
              </div>
              <div className="skill-bar">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${l.pct}%` }}
                  viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE }} />
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Contact({ t }) {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", msg: "", company: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(profile.email); } catch { /* clipboard unavailable */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    // Deployed Apps Script endpoint (public by design — it ships in the
    // bundle either way). VITE_CONTACT_ENDPOINT can override it per env.
    const endpoint =
      import.meta.env.VITE_CONTACT_ENDPOINT ||
      "https://script.google.com/macros/s/AKfycbwSiDYbmuuAblI_qo1rnReiJKpgbDSkQSVHAqE7b8WCG_WahYFpKeuVz1BuizkwiBkT/exec";
    // Safety fallback if the endpoint is ever unset: open the
    // visitor's mail client so no message is ever lost.
    if (!endpoint) {
      const subject = encodeURIComponent(`Portfolio contact — ${form.name || "Hello"}`);
      const body = encodeURIComponent(`${form.msg}\n\n— ${form.name} (${form.email})`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      return;
    }
    setStatus("sending");
    try {
      // text/plain keeps this a "simple" request (no CORS preflight),
      // which is what Google Apps Script web apps accept.
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.msg.trim(),
          company: form.company, // honeypot — humans never fill this
          source: "portfolio-contact-form",
          sentAt: new Date().toISOString(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error("contact endpoint failed");
      setStatus("success");
      setForm({ name: "", email: "", msg: "", company: "" });
    } catch {
      setStatus("error");
    }
  };
  return (
    <section className="section contact" id="contact">
      <Reveal><span className="section-label">{t.contactLabel}</span></Reveal>
      <h2 className="contact-title">
        <MaskedLine>{t.contactTitleA}</MaskedLine>
        <MaskedLine delay={0.08} className="hero-outline">{t.contactTitleB}</MaskedLine>
        <MaskedLine delay={0.16} className="serif-accent">{t.contactTitleC}</MaskedLine>
      </h2>
      <div className="contact-grid">
        <Reveal className="contact-left">
          <p className="contact-sub">{t.contactSub}</p>
          <a className="contact-email" href={`mailto:${profile.email}`}>
            <Mail size={20} /> {profile.email}
          </a>
          <div className="contact-actions">
            <button className="btn btn-ghost" onClick={copyEmail}>
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? t.copied : t.copyEmail}
            </button>
            <a className="btn btn-ghost" href={profile.github} target="_blank" rel="noreferrer">
              <FolderGit2 size={16} /> GitHub · {profile.githubHandle}
            </a>
            <a className="btn btn-ghost" href={profile.phoneHref}><Phone size={16} /> {profile.phone}</a>
            <a className="btn btn-dark" href={profile.cv} download><Download size={16} /> {t.downloadCv}</a>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <form className="contact-form" onSubmit={submit}>
            <input required maxLength={100} placeholder={t.formName} value={form.name}
              autoComplete="name"
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required maxLength={150} type="email" placeholder={t.formEmail} value={form.email}
              autoComplete="email"
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <textarea required maxLength={4000} rows={5} placeholder={t.formMsg} value={form.msg}
              onChange={(e) => setForm({ ...form, msg: e.target.value })} />
            {/* Honeypot: hidden from humans, bots fill it and get silently dropped */}
            <input className="honeypot" type="text" name="company" tabIndex={-1}
              autoComplete="off" aria-hidden="true" value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <button type="submit" className="btn btn-lime form-submit" disabled={status === "sending"}>
              {status === "sending" ? t.formSending : t.formSend} <Send size={16} />
            </button>
            {status === "success" && (
              <p className="form-status form-success" role="status"><Check size={16} /> {t.formSuccess}</p>
            )}
            {status === "error" && (
              <p className="form-status form-error" role="alert">{t.formError}</p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Footer({ t }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("en-GB", {
      timeZone: "Africa/Casablanca", hour: "2-digit", minute: "2-digit", second: "2-digit",
    }));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer className="footer">
      <span className="footer-name">MOHAMED AMINE RAHMANI © 2026</span>
      <span className="footer-note">{t.footerNote}</span>
      <span className="footer-time">{t.localTime} — {time}</span>
      <a href="#top" className="back-top" aria-label={t.backTop}><ArrowUp size={16} /></a>
    </footer>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState(() => localStorage.getItem("mar-lang") || "en");
  const [theme, setTheme] = useState(() => localStorage.getItem("mar-theme") || "light");
  const [openProject, setOpenProject] = useState(null);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("mar-theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("mar-lang", lang);
  }, [lang]);

  return (
    <>
      <AnimatePresence>{loading && <Preloader done={() => setLoading(false)} />}</AnimatePresence>
      <Cursor />
      <div className="grain" aria-hidden />
      <Nav t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
      <main>
        <Hero t={t} started={!loading} />
        <Marquee t={t} />
        <Manifesto t={t} />
        <Work t={t} lang={lang} onOpen={setOpenProject} />
        <About t={t} />
        <Skills t={t} lang={lang} />
        <Journey t={t} lang={lang} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
      <ProjectModal project={openProject} t={t} lang={lang} onClose={() => setOpenProject(null)} />
    </>
  );
}
