import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Crown,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  PlayCircle,
  Shield,
  Target,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { createEnquiry } from "@/lib/auth";
import { normalizePhoneNumberInput } from "@/lib/phone";

const ADMIN_WHATSAPP_NUMBER = "917709901518";

const features = [
  {
    icon: Trophy,
    title: "Championship Training",
    description: "Elite-level preparation with active FIDE-titled mentors and tournament-first planning.",
  },
  {
    icon: Users,
    title: "Private Coaching",
    description: "Focused one-on-one sessions that target weaknesses, habits, and confidence under pressure.",
  },
  {
    icon: BookOpen,
    title: "Curated Curriculum",
    description: "Structured lessons for openings, middlegames, tactics, and endgames that actually connect.",
  },
  {
    icon: Zap,
    title: "Interactive Analysis",
    description: "Post-game reviews with clear engine-backed insights and practical next steps after every match.",
  },
  {
    icon: Target,
    title: "Tournament Prep",
    description: "Mental conditioning, time-control strategy, and competitive routines for serious events.",
  },
  {
    icon: Shield,
    title: "Premium Experience",
    description: "A polished academy environment with disciplined systems, strong mentors, and personal guidance.",
  },
];

const founderStats = [
  { value: "10+", label: "Years Experience" },
  { value: "500+", label: "Students Mentored" },
  { value: "50+", label: "Titles & Wins" },
];

const contactCards = [
  {
    icon: Mail,
    title: "Email Admissions",
    detail: "hello@gambitchessacademy.com",
  },
  {
    icon: Phone,
    title: "Direct Contact",
    detail: "+91 9766370977",
  },
];

const navItems = [
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

export default function Index() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [enquiry, setEnquiry] = useState({
    studentName: "",
    whatsappNumber: "",
    age: "",
    address: "",
    message: "",
  });

  async function handleEnquirySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = [
      "Chess Academy Enquiry",
      `Student name: ${enquiry.studentName}`,
      `WhatsApp number: ${enquiry.whatsappNumber}`,
      `Age: ${enquiry.age}`,
      `Address: ${enquiry.address}`,
      `Enquiry: ${enquiry.message}`,
    ].join("\n");
    const whatsappUrl = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    try {
      await createEnquiry({
        studentName: enquiry.studentName.trim(),
        whatsappNumber: enquiry.whatsappNumber.trim(),
        age: Number(enquiry.age),
        address: enquiry.address.trim(),
        message: enquiry.message.trim(),
      });
      setEnquiry({ studentName: "", whatsappNumber: "", age: "", address: "", message: "" });
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      toast.success("Enquiry submitted successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to submit enquiry.";
      toast.error(message);
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050505] text-white">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-amber-400/10 bg-black/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/gambit-chess-icon.png"
              alt="Gambit Chess Academy logo"
              className="h-10 w-10 rounded-xl object-contain"
            />
            <span className="font-['Playfair_Display'] text-xl font-bold tracking-tight md:text-2xl">
              Gambit Chess <span className="text-amber-400">Academy</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-bold uppercase tracking-[0.28em] text-white/75 transition hover:text-amber-400"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Button
              asChild
              variant="outline"
              className="rounded-xl border-white/15 bg-white/5 px-5 text-xs font-black uppercase tracking-[0.2em] text-white hover:border-amber-400 hover:bg-white hover:text-black"
            >
              <Link to="/login">Login</Link>
            </Button>
            <Button
              asChild
              className="rounded-xl bg-amber-400 px-6 text-xs font-black uppercase tracking-[0.2em] text-black hover:bg-white"
            >
              <a href="#contact">
                <Calendar className="h-4 w-4" />
                Send an Enquiry
              </a>
            </Button>
          </div>

          <button
            type="button"
            className="rounded-xl border border-white/10 bg-white/10 p-2 text-white md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-white/10 bg-black px-6 py-8 md:hidden">
            <div className="flex flex-col items-center gap-6">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="font-['Playfair_Display'] text-2xl font-bold text-white transition hover:text-amber-400"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <Button
                asChild
                variant="outline"
                className="mt-2 w-full max-w-xs rounded-2xl border-white/15 bg-white/5 py-6 text-sm font-black uppercase tracking-[0.22em] text-white hover:bg-white hover:text-black"
              >
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button
                asChild
                className="w-full max-w-xs rounded-2xl bg-amber-400 py-6 text-sm font-black uppercase tracking-[0.22em] text-black hover:bg-white"
              >
                <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
                  Send an Enquiry
                </a>
              </Button>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section
          id="home"
          className="relative isolate flex min-h-screen items-center overflow-hidden bg-[#050505] pt-28"
        >
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.16),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.06),_transparent_24%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/40" />
            <img
              src="https://images.unsplash.com/photo-1528819622765-d6bcf132f793?q=80&w=2070&auto=format&fit=crop"
              alt="Chess pieces on a board"
              className="h-full w-full object-cover opacity-30 grayscale"
            />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-16 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="max-w-3xl">
              <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.35em] text-amber-300">
                <Award className="h-4 w-4" />
                Master Your Game
              </div>
              <h1 className="font-['Playfair_Display'] text-5xl font-bold leading-[1.02] tracking-tight text-white md:text-7xl xl:text-8xl">
                Elevate Your
                <br />
                <span className="italic text-amber-400">Chess Journey</span>
              </h1>
              <p className="mt-8 max-w-xl text-base font-medium leading-8 text-slate-300 md:text-lg">
                Premium coaching, a world-class curriculum, and a serious community for players who want to
                think deeper, calculate cleaner, and compete better.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="rounded-xl bg-amber-400 px-8 text-base font-black text-black hover:bg-white"
                >
                  <a href="#contact">
                    Send an Enquiry
                    <ChevronRight className="h-5 w-5" />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-xl border-white/15 bg-white/5 px-8 text-base font-black text-white hover:bg-white/10 hover:text-white"
                >
                  <Link to="/login">
                    Login
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="rounded-xl border border-white/10 bg-white/5 px-8 text-base font-black text-white hover:bg-white/10 hover:text-white"
                >
                  <a href="#about">
                    <PlayCircle className="h-5 w-5" />
                    Watch Demo
                  </a>
                </Button>
              </div>

              <div className="mt-16 grid max-w-2xl grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
                {[
                  { value: "10K+", label: "Active Students" },
                  { value: "50+", label: "Expert Coaches" },
                  { value: "98%", label: "Success Rate" },
                ].map((stat) => (
                  <div key={stat.label} className="sm:border-l sm:border-white/10 sm:pl-6 first:sm:border-l-0 first:sm:pl-0">
                    <div className="font-['Playfair_Display'] text-3xl font-bold text-white">{stat.value}</div>
                    <div className="mt-1 text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  "Tournament-caliber mentors",
                  "Structured opening labs",
                  "Personal feedback loops",
                  "Performance-first training plans",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-black/40 p-5">
                    <CheckCircle2 className="h-5 w-5 text-amber-400" />
                    <p className="mt-4 text-sm font-medium leading-6 text-slate-200">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="bg-[#fcfcfc] py-24 text-slate-950">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-16 text-center">
              <p className="mb-4 text-[10px] font-black uppercase tracking-[0.4em] text-amber-600">
                Our Curriculum
              </p>
              <h2 className="font-['Playfair_Display'] text-4xl font-bold md:text-5xl">
                Everything You Need to <span className="italic text-amber-500">Excel</span>
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="group rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-amber-400 transition group-hover:bg-amber-400 group-hover:text-black">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="font-['Playfair_Display'] text-2xl font-bold">{feature.title}</h3>
                    <p className="mt-4 text-sm leading-7 text-slate-600">{feature.description}</p>
                    <div className="mt-8 flex items-center gap-2 border-t border-slate-100 pt-6 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 transition group-hover:text-amber-500">
                      Learn More
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="about" className="bg-white py-24 text-slate-950">
          <div className="mx-auto max-w-7xl space-y-24 px-6">
            <div className="grid items-center gap-16 lg:grid-cols-2">
              <div className="relative overflow-hidden rounded-[2rem] bg-black shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1586165368502-1bad197a6461?q=80&w=2000&auto=format&fit=crop"
                  alt="Gold chess piece"
                  className="aspect-[4/3] h-full w-full object-cover grayscale brightness-75"
                />
                <div className="absolute bottom-6 right-6 rounded-2xl bg-amber-400 p-5 text-black shadow-xl">
                  <div className="font-['Playfair_Display'] text-2xl font-bold">Est. 2015</div>
                </div>
              </div>

              <div>
                <p className="mb-4 text-[10px] font-black uppercase tracking-[0.4em] text-amber-600">
                  Where Passion Meets Excellence
                </p>
                <h2 className="font-['Playfair_Display'] text-4xl font-bold leading-tight md:text-5xl">
                  The home of serious players since <span className="italic text-amber-500">2015</span>.
                </h2>
                <p className="mt-8 max-w-xl text-base leading-8 text-slate-600">
                  We combine timeless chess wisdom with modern training systems to help students build sharp
                  calculation, disciplined habits, and real tournament confidence.
                </p>
                <Button
                  asChild
                  size="lg"
                  className="mt-8 rounded-xl bg-slate-950 px-8 text-white hover:bg-amber-500 hover:text-black"
                >
                  <a href="#contact">
                    Start Training
                    <ArrowRight className="h-5 w-5" />
                  </a>
                </Button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0a0a0a] px-8 py-10 text-white md:px-14 md:py-16">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(245,158,11,0.08)_1px,transparent_1px)] bg-[size:48px_48px] opacity-20" />
              <div className="relative grid items-center gap-12 lg:grid-cols-2">
                <div>
                  <p className="mb-4 text-[10px] font-black uppercase tracking-[0.4em] text-amber-400">
                    Founder&apos;s Vision
                  </p>
                  <h2 className="font-['Playfair_Display'] text-4xl font-bold italic md:text-5xl">
                    The Mindset Behind the Moves
                  </h2>
                  <p className="mt-8 border-l-4 border-amber-400/40 pl-6 text-lg font-medium italic leading-8 text-slate-300">
                    Chess is a journey of self-discovery. Gambit Chess Academy exists to give ambitious players the map,
                    structure, and resilience needed to reach their next level.
                  </p>

                  <div className="mt-10 grid grid-cols-3 gap-6">
                    {founderStats.map((item) => (
                      <div key={item.label}>
                        <div className="font-['Playfair_Display'] text-3xl font-bold text-amber-400">
                          {item.value}
                        </div>
                        <div className="mt-1 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1974&auto=format&fit=crop"
                    alt="Founder portrait"
                    className="w-full rounded-[2rem] border border-white/10 object-cover grayscale"
                  />
                  <div className="absolute left-4 top-4 rounded-2xl bg-amber-400 p-4 text-black shadow-2xl">
                    <Crown className="h-7 w-7" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="bg-[#fcfcfc] py-24 text-slate-950">
          <div className="mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-2">
            <div>
              <p className="mb-4 text-[10px] font-black uppercase tracking-[0.4em] text-amber-600">Contact Us</p>
              <h2 className="font-['Playfair_Display'] text-4xl font-bold leading-tight md:text-6xl">
                Secure Your
                <br />
                <span className="italic text-amber-500 underline decoration-amber-200 underline-offset-8">
                  Demo Slot
                </span>
              </h2>

              <div className="mt-10 space-y-5">
                {contactCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="flex items-center gap-5 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{card.title}</h3>
                        <p className="text-sm text-slate-500">{card.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[2.5rem] bg-[#111] p-6 text-white shadow-2xl md:p-8">
              <h3 className="font-['Playfair_Display'] text-3xl font-bold">Send an Enquiry</h3>
              <form className="mt-6 space-y-4" onSubmit={handleEnquirySubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                  <label
                    htmlFor="studentName"
                    className="ml-1 text-[10px] font-black uppercase tracking-[0.24em] text-amber-300/70"
                  >
                    Student Name
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    required
                    value={enquiry.studentName}
                    onChange={(event) =>
                      setEnquiry((current) => ({
                        ...current,
                        studentName: event.target.value,
                      }))
                    }
                    placeholder="Your Name"
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-amber-400"
                  />
                  </div>

                  <div className="space-y-2">
                  <label
                    htmlFor="whatsappNumber"
                    className="ml-1 text-[10px] font-black uppercase tracking-[0.24em] text-amber-300/70"
                  >
                    WhatsApp Number
                  </label>
                  <input
                    id="whatsappNumber"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                    value={enquiry.whatsappNumber}
                    onChange={(event) =>
                      setEnquiry((current) => ({
                        ...current,
                        whatsappNumber: normalizePhoneNumberInput(event.target.value),
                      }))
                    }
                    placeholder="+91..."
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-amber-400"
                  />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="age"
                      className="ml-1 text-[10px] font-black uppercase tracking-[0.24em] text-amber-300/70"
                    >
                      Age
                    </label>
                    <input
                      id="age"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={120}
                      required
                      value={enquiry.age}
                      onChange={(event) =>
                        setEnquiry((current) => ({
                          ...current,
                          age: event.target.value,
                        }))
                      }
                      placeholder="Age"
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="address"
                      className="ml-1 text-[10px] font-black uppercase tracking-[0.24em] text-amber-300/70"
                    >
                      Address
                    </label>
                    <input
                      id="address"
                      type="text"
                      required
                      maxLength={500}
                      value={enquiry.address}
                      onChange={(event) =>
                        setEnquiry((current) => ({
                          ...current,
                          address: event.target.value,
                        }))
                      }
                      placeholder="Your address"
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="enquiryMessage"
                    className="ml-1 text-[10px] font-black uppercase tracking-[0.24em] text-amber-300/70"
                  >
                    How can we help?
                  </label>
                  <textarea
                    id="enquiryMessage"
                    required
                    rows={2}
                    value={enquiry.message}
                    onChange={(event) =>
                      setEnquiry((current) => ({
                        ...current,
                        message: event.target.value,
                      }))
                    }
                    placeholder="Tell us what you’re looking for..."
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition focus:border-amber-400"
                  />
                </div>

                <Button
                  type="submit"
                  className="h-14 w-full rounded-xl bg-amber-400 text-base font-black text-black hover:bg-white"
                >
                  Send Enquiry on WhatsApp
                </Button>
              </form>
            </div>
          </div>
        </section>

        <section id="testimonials" className="bg-[#050505] px-6 pb-24 pt-20 text-center text-white">
          <div className="mx-auto max-w-3xl rounded-[2.5rem] border border-white/10 bg-white/5 px-8 py-14">
            <h2 className="font-['Playfair_Display'] text-5xl font-bold text-amber-400">Alumni Success</h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-slate-400">
              We&apos;re gathering the latest success stories from our tournament winners and academy standouts.
            </p>
            <Button
              asChild
              className="mt-10 rounded-xl bg-white px-8 font-black uppercase tracking-[0.2em] text-black hover:bg-amber-400"
            >
              <a href="#home">Back to Academy</a>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-[#050505] px-6 pb-10 pt-20 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 md:grid-cols-4">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <img
                  src="/gambit-chess-icon.png"
                  alt="Gambit Chess Academy logo"
                  className="h-10 w-10 rounded-lg object-contain"
                />
                <span className="font-['Playfair_Display'] text-xl font-bold">Gambit Chess Academy</span>
              </div>
              <p className="max-w-xs text-sm leading-7 text-slate-400">
                Precision in every move. Excellence in every student. Join a disciplined academy for ambitious
                players.
              </p>
            </div>

            <div>
              <h3 className="mb-6 border-l-4 border-amber-400 pl-3 font-['Playfair_Display'] text-lg font-bold">
                Explore
              </h3>
              <div className="space-y-3 text-sm text-slate-500">
                <a href="#home" className="block transition hover:text-amber-400">
                  Home
                </a>
                <a href="#features" className="block transition hover:text-amber-400">
                  Features
                </a>
                <a href="#about" className="block transition hover:text-amber-400">
                  Our Vision
                </a>
              </div>
            </div>

            <div>
              <h3 className="mb-6 border-l-4 border-amber-400 pl-3 font-['Playfair_Display'] text-lg font-bold">
                Academy
              </h3>
              <div className="space-y-3 text-sm text-slate-500">
                <p>Tutorials</p>
                <p>Blog</p>
                <p>Discord Community</p>
              </div>
            </div>

            <div>
              <h3 className="mb-6 border-l-4 border-amber-400 pl-3 font-['Playfair_Display'] text-lg font-bold">
                Quick Access
              </h3>
              <Button
                asChild
                className="rounded-xl bg-amber-400 text-sm font-black uppercase tracking-[0.2em] text-black hover:bg-white"
              >
                <Link to="/login">Login</Link>
              </Button>
            </div>
          </div>

          <div className="mt-14 border-t border-white/5 pt-8 text-center text-[10px] font-black uppercase tracking-[0.4em] text-slate-700">
            © 2026 Gambit Chess Academy. Registered Trademark.
          </div>
        </div>
      </footer>

      <a
        href="https://wa.me/917709901518"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-2xl transition hover:scale-110"
        aria-label="Open WhatsApp chat"
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    </div>
  );
}
