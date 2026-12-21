/* Default site content — mirrors the original static export exactly.
   Used by `prisma db seed` and by the admin "Reset to default" action. */
import type { Block, BandBlock, UspBlock, LeadFormBlock, WorldMapBlock, CoursesBlock, TestimonialsBlock, StatsBlock, CountriesBlock, OfferBlock, CampusBlock, WebinarBlock, EventsBlock, VisionBlock, VideosBlock, LifeBlock} from "./blocks";

const IMG = "/assets/img";
const C = "/contact-us";

/* The three client clips (public/tw/voices). The middle one is the founder (About page); the first and last are
   students (home page). */
const VOICE = (n: number) => ({ src: `/tw/voices/voice-${n}.mp4`, poster: `/tw/voices/thumb-${n}.jpg` });
export const aboutVideos: VideosBlock = {
  type: "videos", kicker: "Founder\u2019s Desk", title: "A word from our Founder.",
  lead: "“Because choosing the right path for your future is a journey we believe in supporting”", leadBy: "Mrs. Melissa Antony",
  ctaLabel: "Get free counselling", ctaHref: C, items: [VOICE(2)],
};
/* The globe home page's "What life actually looks like" section (read by TrinityWorldHost → the engine; see LifeBlock). These are the photos and captions the
   engine used before this block existed, so adding the block changes nothing until the owner edits it. */
export const homeLife: LifeBlock = {
  type: "life",
  heading: "What life actually<br>looks like.",
  note: "Rules change — we confirm the latest before you apply.",
  cards: [
    { img: "/tw/stu/1531545514256-b1400bc00f31.jpg", caption: "Campus life · {country}" },
    { img: "/tw/life/classes-campus-community.webp", caption: "Study groups" },
    { img: "/tw/life/work-and-studies.webp", caption: "Work while you study" },
    { img: "/tw/life/your-next-step.webp", caption: "Graduation day" },
  ],
};

export const homeVideos: VideosBlock = {
  type: "videos", kicker: "Student stories", title: "Hear it from our students.",
  lead: "Students share their journey with Trinity Study Abroad. Tap a video to watch.",
  /* The home page's button goes to the Success Stories page (client request); the copy on that page overrides this to the contact page. */
  ctaLabel: "Explore More", ctaHref: "/success-stories",
  /* Third card: Kamran's testimonial (25/11, client's HD file "kamran video.mp4", 1440x2560 VP9 20 MB → re-encoded to 720x1280 H.264 7.6 MB like the other three). */
  items: [VOICE(1), VOICE(3), VOICE(4)],
};

export const band: BandBlock = {
  type: "band",
  items: [
    { text: "Dream Big. Make It Happen.", strong: true }, { text: "39+ Countries" }, { text: "1200 Universities" },
    { text: "1 lakh+ Courses" }, { text: "Free Counselling" }, { text: "Visa Support" },
  ],
};

/* Client's USP list, in their order. `center` is pinned over the middle of the rail. */
export const usp: UspBlock = {
  type: "usp",
  center: "One Stop Solution",
  /* The brief lists the services twice — a bold arrow flow and a highlighted numbered list — and
     its editorial note [e] says "do not use the highlighted content, use the content in Bold".
     So this is the bold flow, in its order. The numbered list's extras are deliberately gone. */
  items: [
    "Personalized Guidance", "Profile Evaluation", "Test Preps", "University Shortlisting",
    "SOP & LOR Assistance", "University Application Support", "Scholarship Assistance",
    "Education Loan Guidance", "Student Visa Assistance", "Accommodation Assistance",
    "Pre-Departure Support",
  ],
};

/* Client's sample enquiry card (feedback 23/09/2026 item 6), beside the picture + tagline. */
export const leadForm: LeadFormBlock = {
  type: "leadForm",
  kicker: "Talk to a counsellor",
  tagline: "Every Dream Needs [a Direction]",
  text: "Tell us where you want to study and a Trinity counsellor will call you back — no cost, no obligation.",
  image: `${IMG}/home/home-page-2.png`,
  imageAlt: "Student ready to study abroad",
  formTitle: "Get in touch with us",
  submitLabel: "Contact me",
  okMsg: "Thank you — a counsellor will call you within one working day.",
  cities: ["Mumbai", "Navi Mumbai", "Thane", "Pune", "Other"],
  /* Keep in step with the destinations table — scripts/sync-form-destinations-2026-10-16.ts
     rebuilds this from it on a live database. */
  destinations: ["USA", "UK", "Canada", "Ireland", "Germany", "Australia", "New Zealand", "France", "Italy", "Sweden", "Denmark", "Dubai", "Singapore", "Not decided yet"],
};

/* Study destinations on a world map (client brief 29/09). The pins themselves are generated —
   see scripts/build-world-map.mjs. */
export const campus: CampusBlock = {
  type: "campus",
  kicker: "What we offer",
  title: "Find your [Campus]",
  lead: "Our counsellors help students look beyond rankings to understand academic fit, location, employability, affordability and student experience.",
  prompt: "Select one of the two below",
  options: [
    {
      id: "public", label: "Public Universities", sub: "State-funded, and the entry bar is fixed",
      img: `${IMG}/campus/public.webp`, imgAlt: "A public university quadrangle",
      criteriaTitle: "Criteria to apply",
      criteria: [
        "CGPA of more than 75%",
        "No academic backlogs or failed subjects",
        "No education gaps",
        "Past research, internships or work experience",
      ],
      logosTitle: "Public universities we place students in",
      logosNote: "", logos: [],
      href: "/contact-us", linkLabel: "Check if you qualify",
    },
    {
      id: "private", label: "Private Universities", sub: "Wider intake, and more courses to choose from",
      img: `${IMG}/campus/private.webp`, imgAlt: "Students walking through a private university campus",
      criteriaTitle: "", criteria: [],
      logosTitle: "Private universities we place students in",
      logosNote: "", logos: [],
      href: "/why-study-abroad", linkLabel: "See study destinations",
    },
  ],
};

/* The five concluded webinars behind the recap posters (recap-1 … recap-5), newest first. Shown under each poster on the Webinars & Events page. */
const RECAPS = [
  { title: "Study Abroad After 12th – Pathway for Indian Students", when: "21 November 2026", text: "" },
  { title: "Missed 2026? Prepare for 2027", when: "24 October 2026", text: "Your step-by-step guide to planning for 2027." },
  { title: "Test Prep for Studying Abroad", when: "26 September 2026", text: "Which test is right for you? IELTS, TOEFL, PTE, GRE, SAT, GMAT." },
  { title: "Unlock Your Future in New Zealand", when: "22 August 2026", text: "Study, work and settle — your complete guide to studying in New Zealand." },
  { title: "Study in Europe on a Budget", when: "24 July 2026", text: "Affordable tuition, quality education and global careers." },
];

export const webinar: WebinarBlock = {
  type: "webinar",
  kicker: "Be updated",
  title: "Knowledge [Hub]",
  lead: "Live sessions with our counsellors on countries, courses, visas and funding \u2014 free to attend, and open to parents too.",
  currentTitle: "Coming up",
  /* Empty until the client sends the dates. Saying so beats inventing a webinar. */
  currentNote: "The next session will be announced here. Register your interest and we will email you the date.",
  ctaLabel: "Register now",
  ctaHref: "/contact-us",
  current: [],
  pastTitle: "Snippets of our recently concluded webinar: 2026",
  pastNote: "Snippets from recent sessions are on their way.",
  /* The client's own photographs from their most recent webinar. They came without captions, so
     the strip shows the pictures alone until someone adds a title or a date in the editor. */
  /* 25/11: the five recap posters the client sent (After 12th, 2027 readiness, test prep, New Zealand, Affordable Europe), newest first; they replace the three earlier photographs. */
  past: RECAPS.map((r, i) => ({ ...r, mode: "Online webinar", img: `${IMG}/webinar/recap-${i + 1}.webp`, href: "" })),
};

/* Home page webinar slider (client list, 2026-11-18). The first three have posters; 4–6 are waiting for the client's images, so
   the slider draws a branded placeholder for them. The 6th has a date but no topic yet. This is the starting content: scripts/add-home-webinars.ts copies it into the `webinar` block of the stored "home" page,
   which is what the site draws and what /admin edits; this constant is only the fallback when that block is missing. */
export const homeWebinars: WebinarBlock = {
  ...webinar,
  layout: "carousel",
  kicker: "Free webinars", title: "Learn live from our TSA [Counsellors]",
  lead: "Free sessions on countries, tests and planning — open to students and parents.",
  ctaLabel: "Register now", ctaHref: "/contact-us", moreHref: "/webinars-events", moreLabel: "All webinars",
  current: [
    { badge: "", title: "From Applications to Visas", when: "19 December 2026", date: "2026-12-19", text: "", img: "" },
    { badge: "", title: "Study Abroad After 12th – Pathway for Indian Students", when: "21 November 2026", date: "2026-11-21", text: "", img: `${IMG}/webinar/after-12th.webp` },
    { badge: "", title: "Missed 2026? Prepare for 2027", when: "24 October 2026", date: "2026-10-24", text: "Your step-by-step guide to planning for 2027.", img: `${IMG}/webinar/prepare-2027.webp` },
    { badge: "", title: "Test Prep for Studying Abroad", when: "26 September 2026", date: "2026-09-26", text: "Which test is right for you? IELTS, TOEFL, PTE, GRE, SAT, GMAT.", img: `${IMG}/webinar/snippet-2.webp` },
    { badge: "", title: "Unlock Your Future in New Zealand", when: "22 August 2026", date: "2026-08-22", text: "Study, work and settle — your complete guide to studying in New Zealand.", img: `${IMG}/webinar/snippet-4.webp` },
    { badge: "", title: "Study in Europe on a Budget", when: "24 July 2026", date: "2026-07-24", text: "Affordable tuition, quality education and global careers.", img: `${IMG}/webinar/snippet-3.webp` },
  ],
};

/* Events page photo gallery (client's event photos, 2026-11-18): web-sized copies live in public/assets/img/events/<event>/NN.webp with a
   small NN-t.webp for the viewer's strip. The first photo is each card's cover. Names come from the client's folder names; only
   dates and places that the files themselves show are filled in (Nagindas: the photos are dated 6 Aug 2025) — the rest are for the
   owner to add in /admin. Receipts, taxi-meter shots and photos carrying a GPS-camera overlay were left out. */
const evPhotos = (slug: string, n: number) =>
  Array.from({ length: n }, (_, i) => { const k = String(i + 1).padStart(2, "0"); return { img: `${IMG}/events/${slug}/${k}.webp`, thumb: `${IMG}/events/${slug}/${k}-t.webp`, alt: "" }; });
export const eventGallery: EventsBlock = {
  type: "events", kicker: "What We Run", title: "The Events We [Hold]",
  lead: "Dates change with the intake calendar, so register your interest and we will write to you when one is confirmed.",
  events: [
    { name: "TOI Expo – Dadar", place: "Dadar, Mumbai", date: "", text: "Trinity stand at the TOI education expo.", photos: evPhotos("toi-expo-dadar", 15) },
    { name: "Nagindas College seminar – Malad", place: "Malad, Mumbai", date: "6 August 2025", text: "A study-abroad seminar for the college's students.", photos: evPhotos("nagindas-malad", 11) },
    { name: "Mithibai College", place: "Mumbai", date: "", text: "Trinity stand at the college's education fair.", photos: evPhotos("mithibai", 12) },
    { name: "St Francis", place: "Mumbai", date: "", text: "A guest lecture and counselling session on campus.", photos: evPhotos("st-francis", 12) },
    { name: "St. John", place: "", date: "", text: "Trinity stand at a college event.", photos: evPhotos("st-john", 9) },
    /* Added 2026-11-18 from the client's mail ("college seminar of Pillai College of Engineering and Pillai College of Arts, Commerce and
       Science" and "K J Somaiya seminar pics"). Dates are not in the mail or the files, so they are left for the owner. Sion is on the
       K J Somaiya building's own sign. */
    { name: "Pillai College of Engineering & Pillai College of Arts, Commerce and Science", place: "", date: "", text: "College seminar on studying abroad.", photos: evPhotos("pillai-colleges", 4) },
    { name: "K J Somaiya Institute of Technology", place: "Sion, Mumbai", date: "", text: "College seminar on studying abroad.", photos: evPhotos("kj-somaiya", 2) },
  ],
};

export const vision: VisionBlock = {
  type: "vision",
  kicker: "In their words",
  title: "Our Vision to [their Journey]",
  lead: "Our counsellors, and the students who went through it \u2014 in their own words rather than ours.",
  videos: [
    { title: "Management speaks", name: "Trinity Study Abroad", youtube: "", poster: `${IMG}/unversity/z6.jpg`, note: "" },
    { title: "A student's journey", name: "Sushant", youtube: "https://youtube.com/shorts/LwHzS7EqjhA", poster: `${IMG}/campus/private.webp`, note: "" },
    { title: "Getting the visa", name: "Vaibhavi", youtube: "", poster: `${IMG}/unversity/z8.jpg`, note: "" },
  ],
  href: "/success-stories", linkLabel: "Know more",
};

export const worldMap: WorldMapBlock = {
  type: "worldMap",
  kicker: "Explore · Learn · Grow",
  title: "Study Abroad, [Across the World]",
  lead: "Fourteen destinations, one counsellor who knows all of them. Follow the cap to see where Trinity places students.",
  note: "Your global future awaits.",
};

/* The fields Indian students actually apply for, in rough order of volume. Durations are the
   common range across our destinations; fees are left out on purpose — they vary too much by
   country and university for a single figure on a card to be honest. */
export const courses: CoursesBlock = {
  type: "courses",
  kicker: "What you can study",
  /* Section 5 of the brief: "add the above tagline instead of Courses". */
  title: "Choose a [Course]",
  lead: "Whatever you want to study, there is a route to it. These are the fields our students apply for most — tell us yours and we will shortlist the universities that fit.",
  items: [
    { icon: "fas fa-briefcase", name: "MBA & Management", text: "General and specialised MBAs, plus one-year management master's for students with work experience.", duration: "1 – 2 years", where: "UK, USA, Ireland" },
    { icon: "fas fa-laptop-code", name: "Computer Science & IT", text: "Software engineering, cybersecurity, cloud and networks — the largest intake across every destination we cover.", duration: "1 – 2 years", where: "USA, Canada, Germany" },
    { icon: "fas fa-chart-line", name: "Data Science & AI", text: "Machine learning, analytics and applied statistics, with strong post-study work demand.", duration: "1 – 2 years", where: "USA, UK, Canada" },
    { icon: "fas fa-cogs", name: "Engineering", text: "Mechanical, civil, electrical and automotive, including Germany's low-tuition public universities.", duration: "1.5 – 2 years", where: "Germany, Canada, Australia" },
    { icon: "fas fa-chart-pie", name: "Business Analytics", text: "A business degree with a quantitative core — popular with commerce and engineering graduates alike.", duration: "1 – 2 years", where: "UK, USA, Ireland" },
    { icon: "fas fa-heartbeat", name: "Nursing & Healthcare", text: "Nursing, public health and allied health, with registration pathways in the destination country.", duration: "2 – 4 years", where: "Australia, UK, New Zealand" },
    { icon: "fas fa-concierge-bell", name: "Hospitality & Tourism", text: "Hotel and tourism management with paid internships built into the course.", duration: "1 – 3 years", where: "Switzerland, Australia, UAE" },
    { icon: "fas fa-coins", name: "Finance & Accounting", text: "Finance, accounting and fintech, including courses aligned to ACCA and CFA.", duration: "1 – 2 years", where: "UK, Ireland, Canada" },
  ],
};

/* The two genuine student quotes we have. The client has asked for three more on the home
   page — a management message and two named students — but has not sent the words yet, and
   testimonials are not something to write on their behalf. They add them in the editor. */
export const testimonials: TestimonialsBlock = {
  type: "testimonials", kicker: "Testimonials", title: "Stories of [Success]",
  lead: "Real students. Real admits. Hear from those who made it.",
  items: [
    { img: `${IMG}/home/client-2.png`, name: "Rohan Nair – Mumbai", course: "Master's in IT · Arizona State University", text: "I am extremely grateful to Trinity Study Abroad for their invaluable support during my journey to pursue my Master's degree in IT at Arizona State University, from which I graduated in December 2023. They were instrumental in helping me decide on the right university, taking into consideration the curriculum that best suited my academic and career goals. Their guidance throughout the application process, the documentation preparation, and the overall journey was exceptional. I would highly recommend Trinity Study Abroad if you are planning to pursue overseas education." },
    { img: `${IMG}/home/client-1.png`, name: "Sharanya Santosh – Mumbai", course: "Master's · Maynooth University, Ireland", text: "I am thankful to Trinity Study Abroad in helping me with the admission and visa process for pursuing my Master's degree in Ireland. Trinity assisted me in choosing the best college for the subject of my choice. They guided me with the application process, the documentation required and coached and prepped me for the visa interview process. I am joining Maynooth University in Ireland for the Fall 2024 intake. Thank you Trinity Study Abroad for making this possible." },
  ],
};

export const stats: StatsBlock = {
  type: "stats",
  items: [
    { count: 42, suffix: "+", label: "Years of Legacy" }, { count: 39, suffix: "+", label: "Countries" },
    /* The hero strip and the honeycomb both say "1200+"; this one said a flat "1200", so the
       same claim appeared on one page two different ways. */
    { count: 1200, suffix: "+", label: "Universities" }, { count: 100000, suffix: "+", label: "Courses" },
  ],
};

/* The client's agreed order: UK, Ireland, France, Germany, New Zealand, UAE, Singapore, Australia,
   Japan, South Korea, USA, Canada, Netherlands, Sweden, Malaysia, other European countries. Japan,
   South Korea, the Netherlands and Malaysia now have their own pages (2026-11-17); "other European
   countries" has none and opens the home globe. A database that still holds the old `/#c=…` links
   is brought up to date by scripts/link-country-pages.ts. */
const countryItems: CountriesBlock["items"] = [
  { flag: "gb", name: "UK", tag: "1-year master’s", href: "/destinations/uk" },
  { flag: "ie", name: "Ireland", tag: "Tech & pharma hub", href: "/destinations/ireland" },
  { flag: "fr", name: "France", tag: "Business & fashion", href: "/destinations/france" },
  { flag: "de", name: "Germany", tag: "Low-tuition engineering", href: "/destinations/germany" },
  { flag: "nz", name: "New Zealand", tag: "Safe & scenic study", href: "/destinations/new-zealand" },
  { flag: "ae", name: "UAE", tag: "Global campuses, close to home", href: "/destinations/uae" },
  { flag: "sg", name: "Singapore", tag: "Business & technology hub", href: "/destinations/singapore" },
  { flag: "au", name: "Australia", tag: "Post-study work visa", href: "/destinations/australia" },
  { flag: "jp", name: "Japan", tag: "Research & technology leaders", href: "/destinations/japan" },
  { flag: "kr", name: "South Korea", tag: "Innovation & tech campuses", href: "/destinations/south-korea" },
  { flag: "us", name: "USA", tag: "Top-ranked universities", href: "/destinations/usa" },
  { flag: "ca", name: "Canada", tag: "PR-friendly pathways", href: "/destinations/canada" },
  { flag: "nl", name: "Netherlands", tag: "English-taught degrees", href: "/destinations/netherlands" },
  { flag: "it", name: "Italy", tag: "Arts, design & architecture", href: "/destinations/italy" },
  { flag: "my", name: "Malaysia", tag: "Affordable international campuses", href: "/destinations/malaysia" },
  { flag: "eu", name: "Other European countries", tag: "More options across Europe", href: "/#c=europe" },
  { flag: "dk", name: "Denmark", tag: "Innovation & design", href: "/destinations/denmark" },
];
/* The card's markup already appends the "+", so `num` is the bare figure — putting it here too
   printed "50++". */
const darkCountry = { num: "39", text: "& counting", small: "Ask us about yours", href: C };

export const offer: OfferBlock = {
  type: "offer", kicker: "What We Offer", title: "Discover Our Comprehensive [Study Abroad] Solutions",
  cards: [
    { img: `${IMG}/unversity/z2.jpg`, icon: `${IMG}/icons/h2_features_icon01.svg`, metric: "1200+", metricLabel: "Universities", title: "Expert Universities", text: "Access top-ranked global universities tailored to your goals.", href: C },
    { img: `${IMG}/unversity/z5.jpg`, icon: `${IMG}/icons/h2_features_icon02.svg`, metric: "1 lakh+", metricLabel: "Courses", title: "Effective Courses", text: "Choose from a wide range of courses designed to enhance your skills.", href: C },
    { img: `${IMG}/unversity/z9.jpg`, icon: `${IMG}/icons/h2_features_icon03.svg`, metric: "50+", metricLabel: "Countries", title: "Certificates", text: "Gain valuable certifications to boost your career prospects.", href: C },
  ],
};

const homeBlocks: Block[] = [
  {
    type: "hero",
    sideText: "Est. 1982 · Mumbai · Trinity Group",
    /* `br` after "Dream" rather than letting it wrap: `.hero__title` is `white-space:nowrap` on
       desktop, so the two lines have to be set explicitly or the headline runs off the page. */
    words: [{ t: "Because" }, { t: "Every" }, { t: "Dream", s: "gold", br: true }, { t: "Needs" }, { t: "a" }, { t: "Direction", s: "grad" }],
    text: "Let Trinity Study Abroad help you find yours.",
    primary: { label: "Learn More", href: C }, ghost: { label: "Chat with us", href: "whatsapp" },
    stats: [{ value: "50+", label: "Countries" }, { value: "1200+", label: "Universities" }, { value: "1 lakh+", label: "Courses" }],
    photo: `${IMG}/home/hero-student.webp`,
    /* Second row of the hero. The fields and their options are the ones the standalone
       `leadForm` section used to carry, which is why they read the same. */
    form: {
      title: leadForm.formTitle, submitLabel: "Apply Now", okMsg: leadForm.okMsg,
      cities: leadForm.cities, destinations: leadForm.destinations,
      /* The three reassurances under the button in the client's design. They have to be here,
         not only in the database: "Add a section" clones this block, and Reset restores it. */
      trust: [
        { icon: "fas fa-user-shield", text: "100% Genuine Guidance" },
        { icon: "fas fa-user-friends", text: "Expert Counsellors" },
        { icon: "fas fa-star", text: "Personalized Support" },
      ],
    },
    chipCText: "Trusted by students",
    /* The client supplied a photograph for every cell, so all five carry one now. They are
       resized to 312x360 WebP in `public/assets/img/hive` — the originals were ~330KB PNGs for a
       104px tile. Each sits under a navy scrim, so the label still clears 4.5:1. */
    hive: [
      { value: "42+", label: "Years of Legacy", img: `${IMG}/hive/years.webp`, icon: "fas fa-user-graduate" },
      { value: "50+", label: "Countries", img: `${IMG}/hive/countries.webp`, icon: "fas fa-globe" },
      { value: "1200+", label: "Universities", img: `${IMG}/hive/universities.webp`, icon: "fas fa-university" },
      { value: "1 lakh+", label: "Courses", img: `${IMG}/hive/courses.webp`, icon: "fas fa-book-open" },
      { value: "1", label: "Stop Solution", img: `${IMG}/hive/solution.webp`, icon: "fas fa-shield-alt" },
    ],
  },
  usp,
  {
    type: "countries", kicker: "Shape your direction", title: "Choose your [Country]",
    lead: "We connect students with world-class education in 39+ countries, giving you access to some of the best universities and courses internationally.",
    layout: "split", marquee: true, items: countryItems, dark: darkCountry,
  },
  worldMap,
  campus,
  {
    type: "about",
    mainImg: `${IMG}/home/inner_about_img-1.jpg`, mainAlt: "Trinity Study Abroad team", capSmall: "Since 1982", capStrong: "A unit of Trinity Air Travel & Tours Pvt. Ltd.",
    sideImg: `${IMG}/unversity/z8.jpg`, sideAlt: "University campus", statNum: "42", statText: "Years of legacy in travel, visas & global education",
    chip: { strong: "Trusted Consultants", small: "Mumbai · Est. 1982" },
    kicker: "About Trinity", title: "Four Decades of [Guiding Students]",
    paragraphs: [
      "Looking to study abroad? Studying abroad is a transformative journey that opens doors to world-class education, new skills, and a global mindset. It's your chance to enhance your employability and explore the world through an international lens.",
      "We're a solution-oriented company dedicated to crafting personalized career paths that fit your unique educational, financial, and personal needs. Let us help you navigate your overseas education journey with tailored solutions just for you!",
    ],
    tags: [
      { icon: "fas fa-globe-europe", text: "Your Global Education, Our Expertise." },
      { icon: "fas fa-rocket", text: "Study Globally, Succeed Anywhere." },
      { icon: "fas fa-heart", text: "Your Future, Our Priority." },
    ],
    primary: { label: "Learn More", href: C }, showPhone: true,
  },
  offer,
  {
    /* Section 6 of the client's brief: their seven steps, their wording. The block keeps the
       existing "how it works" design, which is what the brief asks for. */
    type: "steps", kicker: "How It Works", title: "How Your Journey [Works]",
    steps: [
      { icon: "fas fa-compass", title: "Tell us your goals", text: "Course, career plans, budget and preferred destinations \u2014 we start by understanding where you want this to take you.", checks: ["Course", "Career plans", "Budget", "Destinations"], img: `${IMG}/home/inner_about_img-1.jpg`, chipIcon: "fas fa-user-graduate", chipStrong: "1:1", chipSmall: "Personal counsellor", live: "Free first consultation", href: C },
      { icon: "fas fa-clipboard-check", title: "Evaluate your profile", text: "Academics, experience, tests and eligibility, read honestly \u2014 so the options we put in front of you are ones you can actually get.", checks: ["Academics", "Experience", "Test scores", "Eligibility"], img: `${IMG}/unversity/z7.jpg`, chipIcon: "fas fa-chart-line", chipStrong: "42+", chipSmall: "Years reading profiles", live: "Profile review", href: C },
      { icon: "fas fa-tasks", title: "Build your shortlist", text: "Countries, courses and universities that fit the profile \u2014 not the ones that merely rank highest.", checks: ["Countries", "Courses", "Universities", "Intakes"], img: `${IMG}/unversity/z1.jpg`, chipIcon: "fas fa-university", chipStrong: "1200", chipSmall: "Partner universities", live: "Shortlists built weekly", href: C },
      { icon: "fas fa-file-signature", title: "Prepare and apply", text: "Documents, SOP and LOR, and the university applications themselves \u2014 prepared, checked and submitted on time.", checks: ["Documents", "SOP & LOR", "Applications", "Deadlines"], img: `${IMG}/unversity/z6.jpg`, chipIcon: "fas fa-file-alt", chipStrong: "100%", chipSmall: "Documents checked", live: "Applications in progress", href: C },
      { icon: "fas fa-coins", title: "Plan your finances and visa", text: "Scholarships, education loans, proof of funds and visa preparation \u2014 the part that most often decides the outcome.", checks: ["Scholarships", "Loans", "Proof of funds", "Visa prep"], img: `${IMG}/unversity/z8.jpg`, chipIcon: "fas fa-passport", chipStrong: "50+", chipSmall: "Countries covered", live: "Mock interviews weekly", href: C },
      { icon: "fas fa-plane-departure", title: "Get departure ready", text: "Accommodation, insurance, forex, flights and a pre-departure briefing, so the first week is not spent guessing.", checks: ["Accommodation", "Insurance", "Forex & flights", "Pre-departure"], img: `${IMG}/unversity/z4.jpg`, chipIcon: "fas fa-plane", chipStrong: "42+", chipSmall: "Years in travel", live: "Briefings before each intake", href: C },
      { icon: "fas fa-hands-helping", title: "Stay supported", text: "Practical post-arrival guidance once you land \u2014 bank account, SIM, registration, part-time work rules and settling in.", checks: ["Bank & SIM", "Registration", "Work rules", "Settling in"], img: `${IMG}/unversity/z9.jpg`, chipIcon: "fas fa-headset", chipStrong: "24/7", chipSmall: "Reachable from abroad", live: "Support after you land", href: C },
    ],
  },
  {
    type: "universities", kicker: "1200 Partner Institutions", title: "Universities", ghost: "UNIVERSITIES · WORLDWIDE · 1200+",
    lead: "Choose from over 1,200 renowned universities worldwide, ranging from Ivy League institutions to globally recognized universities in every field of study.",
    items: [
      { img: `${IMG}/unversity/z1.jpg`, name: "University College London", flag: "gb", city: "London", rating: "4.8", href: C },
      { img: `${IMG}/unversity/z2.jpg`, name: "University of Warwick", flag: "gb", city: "Warwick", rating: "4.5", href: C },
      { img: `${IMG}/unversity/z3.jpg`, name: "University of Edinburgh", flag: "gb", city: "Edinburgh", rating: "4.3", href: C },
      { img: `${IMG}/unversity/z4.jpg`, name: "University of Dayton", flag: "us", city: "Dayton", rating: "4.8", href: C },
      { img: `${IMG}/unversity/z5.jpg`, name: "Florida International University", flag: "us", city: "Florida", rating: "4.5", href: C },
      { img: `${IMG}/unversity/z6.jpg`, name: "University of Alberta", flag: "ca", city: "Edmonton", rating: "4.7", href: C },
      { img: `${IMG}/unversity/z7.jpg`, name: "University of Waterloo", flag: "ca", city: "Waterloo", rating: "4.7", href: C },
      { img: `${IMG}/unversity/z8.jpg`, name: "University College Dublin", flag: "ie", city: "Dublin", rating: "4.7", href: C },
      { img: `${IMG}/unversity/z9.jpg`, name: "University of Galway, Ireland", flag: "ie", city: "Galway", rating: "4.7", href: C },
      { img: `${IMG}/unversity/z10.jpg`, name: "Berlin School of Business and Innovation", flag: "de", city: "Berlin", rating: "4.7", href: C },
    ],
  },
  courses,
  homeLife,
  webinar,
  testimonials,
  vision,
  stats,
  {
    type: "cta", layout: "split", badgeIcon: "fas fa-star", badge: "Dream Big. Make It Happen.", title: "Start Your Learning Journey {Today!}",
    text: "Take the first step toward global education with Trinity Study Abroad. We'll guide you through every stage to make your international study dreams come true!",
    checks: ["Free first consultation", "End-to-end visa support", "1200+ universities"],
    primary: { label: "Register Now", href: C }, secondary: { label: "Call us now", href: "phone" }, secondaryKind: "phone",
    img: `${IMG}/home/home-page-2.png`,
    chipA: { icon: "fas fa-envelope-open-text", strong: "Offer Letter", small: "Received · Fall intake" },
    chipB: { icon: "fas fa-passport", strong: "Visa Approved", small: "Ready to fly" },
  },
  {
    type: "faq", kicker: "FAQ'S", title: "Frequently Asked [Questions]", lead: "Find concise answers to common questions about our services and study abroad process.",
    chat: {
      name: "Trinity Counsellor", status: "Online · replies within minutes",
      msgs: [
        { dir: "in", text: "Hi! Planning to study abroad? Which country are you considering?" },
        { dir: "out", text: "UK or Ireland — Master's in IT. Confused about visa & loans." },
        { dir: "in", text: "We handle both — shortlist, SOP, visa interview prep and education loan support. Free counselling call?" },
        { dir: "out", text: "Yes, book it!", gold: true },
      ],
      btn: "Ask your question on WhatsApp",
    },
    items: [
      { q: "What services do you offer?", a: "We provide guidance on country and course selection, admission assistance, documentation support, language coaching, visa preparation, Entrance Exam Coaching, Education Loan Assistance, Accommodation Assistance." },
      { q: "How do you help with choosing a country?", a: "We offer personalized advice based on your preferences and goals to help you select the best country for your studies." },
      { q: "What assistance do you provide for courses and universities?", a: "We guide you through course and university options and help you make informed decisions." },
      { q: "How do you assist with admission and documentation?", a: "We help with university applications and ensure all documentation is correctly completed." },
    ],
  },
];

const aboutBlocks: Block[] = [
  {
    type: "about",
    mainImg: "/assets/img/services/guidance.webp", mainAlt: "Trinity Study Abroad counsellor with a student", capSmall: "", capStrong: "", capSpan: "",
    sideImg: "", sideAlt: "", statNum: "", statText: "", chip: null,
    kicker: "Our Story", title: "About [Trinity Study Abroad]",
    paragraphs: [
      "Trinity Study Abroad is the overseas education division of Trinity Air Travel & Tours Pvt. Ltd., a travel group established in 1982. We help students and families make informed international education decisions with clear guidance at every stage.",
      "We believe there is no single “best” country, university or course for every student. We look beyond rankings and popular destinations to help students identify options that balance quality.",
      "The [right direction] depends on academic background, interests, financial comfort, career goals, and long-term plans. Our role is to understand the student first and then build a pathway around that individual profile.",
    ],
    tags: [
      { icon: "fas fa-globe-europe", text: "Your Global Education, Our Expertise." },
      { icon: "fas fa-rocket", text: "Learn Globally, Succeed Confidently." },
      { icon: "fas fa-heart", text: "Your Future, Our Priority." },
    ],
    primary: { label: "Learn More", href: C }, showPhone: false,
  },
  /* Mission, vision and the sister companies (client brief, "OUR Business Segments"). It has to
     live here rather than only in the database: the "Add a section" menu clones the first
     occurrence of each type in this file, and About Us is a system page whose Reset restores
     this list — a block that exists only in the database would be unaddable, and one Reset
     would delete it for good. */
  {
    type: "segments",
    kicker: "What we stand for",
    title: "Our Mission & [Vision]",
    lead: "",
    pillars: [
      { icon: "fas fa-compass", title: "Our Mission", text: "To make international education simpler, more informed, and more accessible through personalized guidance." },
      { icon: "fas fa-eye", title: "Our Vision", text: "To be a trusted global education partner for students and families." },
    ],
    logosTitle: "", logos: [],
    ctaLabel: "", ctaHref: "",
  },
  /* The Founder's video sits right under Mission & Vision and above the Business Segments. */
  aboutVideos,
  /* "Personalized Guidance" — the ten-step roadmap — comes right after the Founder's video, above the Business Segments (client request).
     scripts/add-about-roadmap.ts puts it there in a database, moving it if it is somewhere else. */
  {
    type: "roadmap", kicker: "How we help", title: "Our [Process]",
    lead: "Because Every Dream Needs a Direction",
    /* The client's sixteen steps (2026-12-21; was ten, 2026-11-17), from profile evaluation to pre-departure, under the heading "Our Process" (the client's wording for the section), each with an
       illustration (public/assets/img/process/); drawn as two rows of eight. */
    steps: [
      { title: "Personalised Guidance", icon: "/assets/img/process/personalised-guidance.svg" },
      { title: "Profile Evaluation", icon: "/assets/img/process/profile-evaluation.svg" },
      { title: "University Shortlisting", icon: "/assets/img/process/university-shortlisting.svg" },
      { title: "Entrance Exam", icon: "/assets/img/process/test-preps.svg" },
      { title: "English Language", icon: "/assets/img/process/english-language.svg" },
      { title: "German / French Language", icon: "/assets/img/process/german-french-language.svg" },
      { title: "SOP, LOR", icon: "/assets/img/process/sop-lor.svg" },
      { title: "University Application Support", icon: "/assets/img/process/application-support.svg" },
      { title: "Scholarship Assistance", icon: "/assets/img/process/scholarship.svg" },
      { title: "Education Loan", icon: "/assets/img/process/education-loan.svg" },
      { title: "Student Visa Assistance", icon: "/assets/img/process/student-visa.svg" },
      { title: "Accommodation Assistance", icon: "/assets/img/process/accommodation.svg" },
      { title: "Pre-Departure Support", icon: "/assets/img/process/pre-departure.svg" },
      { title: "Flight Tickets", icon: "/assets/img/process/flight-tickets.svg" },
      { title: "Insurance", icon: "/assets/img/process/insurance.svg" },
      { title: "Forex Services", icon: "/assets/img/process/forex.svg" },
    ],
  },
  /* Track record (client request, 2026-11-17): the About page's figures, above the Business Segments, in the reference layout (a heading over one row of plain figures).
     Replaces "What We Offer" and "Start Today", which the client asked to remove. */
  {
    type: "stats", kicker: "Track record", title: "Numbers that landed.",
    items: [
      { count: 42, suffix: "+", label: "Years of Legacy", icon: "fas fa-award" },
      { count: 50, suffix: "+", label: "Countries", icon: "fas fa-globe-americas" },
      { count: 1200, suffix: "+", label: "Universities", icon: "fas fa-university" },
      { count: 1, suffix: " lakh+", label: "Courses", icon: "fas fa-book-reader" },
      { count: 1, suffix: "", label: "Stop solution", icon: "fas fa-handshake" },
    ],
  },
  /* The sister companies (client brief, "OUR Business Segments"): the same block type as Mission & Vision, with no heading of its own. */
  {
    type: "segments",
    kicker: "", title: "", lead: "",
    pillars: [],
    logosTitle: "Our Group Companies",
    logos: [
      { name: "Trinity Air Travel and Tours Pvt. Ltd.", img: `${IMG}/sister/air.webp`, href: "https://www.trinityairtravelandtours.com" },
      { name: "Trinity World Holidays", img: `${IMG}/sister/holidays.webp`, href: "https://www.trinityworldholidays.com" },
      { name: "Trinity Car Rental", img: `${IMG}/sister/car.webp`, href: "http://www.trinityairtravel.com/services/car-rental/" },
    ],
    ctaLabel: "Talk to our Counsellor", ctaHref: C,
  },

];

const whyBlocks: Block[] = [
  {
    type: "pageHero", ghost: "WHY STUDY ABROAD", crumb: "Why Study Abroad",
    words: [{ t: "Your" }, { t: "Global", br: true }, { t: "Education", s: "gold" }, { t: "Partner" }],
    sub: "Top-ranking universities, 3–5 year stay-back options and a single-window team that walks with you from counselling to arrival.",
    aside: { kind: "visual", img: `${IMG}/home/banner-1.png`, chipA: { big: "3–5 Yrs", small: "Stay-back options" }, chipB: { icon: "fas fa-briefcase", strong: "Work Globally", small: "International experience" } },
  },
  {
    type: "intro", kicker: "One-Stop Solution", title: "TRINITY Study Abroad — Your [Global Education Partner]",
    paragraph: "At TRINITY Study Abroad, we are more than just an overseas education consultancy, we are your trusted advisors on the path to international success. With deep expertise in global admissions and student support, we empower aspiring students from India to confidently pursue their academic dreams in top universities around the world.",
    noteIcon: "fas fa-lightbulb", noteStrong: "Trinity Study Abroad is a one-stop solution for all your study abroad needs.",
    noteText: "Studying abroad gives you the chance to attend top-ranking global universities, enhancing your skills and broadening your horizons. With stay-back options ranging from 3 to 5 years, you can gain valuable work experience at international companies, boosting your career prospects on a global scale.",
    wideImg: `${IMG}/unversity/z6.jpg`, wideAlt: "University of Alberta", sqImg: `${IMG}/unversity/z7.jpg`, sqAlt: "University of Waterloo", statNum: "1 lakh", statText: "Courses across every field of study",
  },
  {
    type: "featureCards", kicker: "Why Choose Us", title: "Why Choose [TRINITY Study Abroad?]",
    lead: "We combine personalized guidance with global insights to make your study abroad journey smooth and successful. Our experienced team works closely with you, understanding your strengths, ambitions, and unique academic profile to craft a clear, strategic roadmap for your higher education goals.",
    cards: [
      { icon: "fas fa-compass", title: "Personalized Roadmap", text: "A clear, strategic plan built around your strengths, ambitions and academic profile." },
      { icon: "fas fa-university", title: "Top-Ranking Universities", text: "Access to 1200+ institutions across the UK, Ireland, France, Germany, Dubai, USA, Australia, Canada & Europe." },
      { icon: "fas fa-briefcase", title: "3–5 Year Stay-back", text: "Gain valuable work experience at international companies after graduation." },
      { icon: "fas fa-hands-helping", title: "Single-Window Support", text: "Admissions, documentation, visa, loans, forex, travel and accommodation — all under one roof." },
    ],
  },
  stats,
  {
    type: "countries", kicker: "Study Worldwide", title: "Our Global [Destinations]",
    lead: "We assist you in choosing the most suitable destination based on academic goals, career prospects, scholarships, and lifestyle preferences.",
    layout: "center", marquee: false, items: countryItems, dark: darkCountry,
  },
];

const serviceBlocks: Block[] = [
  {
    type: "services", kicker: "What We Do", title: "Our [Services]", lead: "",
    items: [
      { id: "personalised-guidance", icon: "fas fa-user-graduate", title: "Personalised Guidance", text: "We help you explore suitable countries, courses and universities based on your individual requirements rather than following a one-size-fits-all approach. Our counsellors explain the advantages, admission requirements, costs, career and other relevant considerations associated with different study destinations.\n\nOur objective is to help students and parents make informed decisions and choose a study abroad pathway that is both ambitious and realistic.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/hive/years.webp`, imgAlt: "Personalised Guidance" },
      { id: "profile-evaluation", icon: "fas fa-clipboard-check", title: "Profile Evaluation", text: "Our study abroad profile evaluation assesses your academic qualifications, grades, backlogs, work experience, English language proficiency, entrance test scores and other relevant factors.\n\nBased on your profile, we help identify suitable courses, universities and countries where you have realistic admission prospects. We also highlight areas that may need improvement and suggest ways to strengthen your overall application.\n\nThis process helps students develop a clear university application strategy instead of applying randomly to institutions.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/hive/courses.webp`, imgAlt: "Profile Evaluation" },
      { id: "english-language-test-preparation", icon: "fas fa-pen-alt", title: "English Language Test Preparation", text: "English language proficiency is an important requirement for admission to many international universities. We provide IELTS, TOEFL and PTE preparation to help students work towards the scores required by their chosen universities and destinations.\n\nOur preparation focuses on developing the skills required for the respective tests, including reading, writing, listening and speaking.\n\nStudents receive structured preparation, practice and guidance on test strategies and performance improvement. Starting test preparation early can also help students plan their university applications more effectively.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/english-tests.webp`, imgAlt: "English Language Test Preparation" },
      { id: "german-french-language-coaching", icon: "fas fa-language", title: "German & French Language Coaching", text: "For students planning to study, work or build a career in German- or French-speaking environments, we offer German and French language coaching from A1 to B2 levels.\n\nThe training provides progressive language development from beginner to upper-intermediate proficiency levels. Our language training can support students who require German or French for their academic plans, everyday communication or future career objectives, depending on the requirements of their chosen destination and programme.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/language-coaching.webp`, imgAlt: "German & French Language Coaching" },
      { id: "entrance-exam-preparation", icon: "fas fa-file-signature", title: "Entrance Exam Preparation", text: "Some universities and programmes require students to submit entrance or aptitude test scores as part of their admission process.\n\nOur entrance exam preparation support helps students prepare for tests such as GRE, GMAT and other country- or university-specific examinations depending on the student's chosen programme.\n\nWe help students understand the examination requirements, prepare systematically and work towards achieving competitive scores for their target universities.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/entrance-tests.webp`, imgAlt: "Entrance Exam Preparation" },
      { id: "university-selection", icon: "fas fa-university", title: "University Selection", text: "Choosing the right course and university is one of the most important decisions when planning to study abroad.\n\nWe help students compare universities based on factors such as programme structure, tuition fees, location, entry requirements, career opportunities and overall suitability.\n\nWhere appropriate, we create a balanced university shortlist covering ambitious, target and safer options, helping students build a more strategic application portfolio.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/campus/public.webp`, imgAlt: "University Selection" },
      { id: "sop-lor-assistance", icon: "fas fa-file-alt", title: "SOP & LOR Assistance", text: "A strong Statement of Purpose (SOP) and well-prepared Letters of Recommendation (LORs) can play an important role in a university application. Your application should communicate more than your academic scores. A well-prepared SOP can help universities understand your academic journey, motivation, career goals and reasons for choosing a particular programme.\n\nOur SOP and LOR assistance provides structured guidance to help students present their experiences, achievements and aspirations clearly and authentically. We also guide students on preparing appropriate Letters of Recommendation that support their academic and professional profile.\n\nThe objective is to ensure that these documents are relevant to the selected course and university and meet international application expectations.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/sop-lor.webp`, imgAlt: "SOP & LOR Assistance" },
      { id: "university-application-support", icon: "fas fa-paper-plane", title: "University Application Support", text: "Preparing university applications requires attention to detail. Missing information, incorrect documentation or missed deadlines can affect the application process.\n\nOur university application assistance covers the preparation and submission of applications to selected institutions. We help students organise academic records and supporting documents, complete application forms, review information and submit applications according to university requirements.\n\nOur team helps students navigate different application systems and ensures that important application deadlines and requirements are properly tracked.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/application.webp`, imgAlt: "University Application Support" },
      { id: "scholarship-assistance", icon: "fas fa-award", title: "Scholarship Assistance", text: "Studying abroad can involve significant tuition and living expenses. The cost of international education can be a major consideration for students and parents. Scholarships and financial aid can help reduce the overall cost of studying abroad.\n\nOur study abroad scholarship assistance helps students identify scholarships, grants, tuition fee waivers and other financial support opportunities that may be available based on their academic profile, destination, university or course.\n\nWe guide students on eligibility criteria, documentation, application requirements and timelines so that they can explore relevant funding opportunities alongside their university applications.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/scholarship.webp`, imgAlt: "Scholarship Assistance" },
      { id: "education-loan-guidance", icon: "fas fa-coins", title: "Education Loan Guidance", text: "Education loans can help students manage the cost of tuition fees and other study abroad expenses.\n\nOur education loan guidance for international education helps students and parents understand available financing options and the general documentation and eligibility requirements involved. We provide guidance on preparing financial documents, understanding the loan process and exploring education financing options through trusted financial partners, where applicable.\n\nOur aim is to make the financial planning process clearer and help families make informed decisions about funding an overseas education.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/loan.webp`, imgAlt: "Education Loan Guidance" },
      { id: "student-visa-assistance", icon: "fas fa-passport", title: "Student Visa Assistance", text: "Obtaining a student visa is a crucial stage of the study abroad process. Visa requirements can vary significantly depending on the destination, course, university and student's circumstances.\n\nOur student visa assistance provides guidance on visa documentation, financial requirements, application procedures and interview preparation.\n\nOur visa guidance focuses on preparing complete and consistent documentation and helping students understand the requirements applicable to their individual application.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/visa.webp`, imgAlt: "Student Visa Assistance" },
      { id: "accommodation-assistance", icon: "fas fa-home", title: "Accommodation Assistance", text: "Finding suitable accommodation is an important part of preparing to study abroad. Our student accommodation assistance helps students explore suitable on-campus and off-campus housing options based on their university location, budget and preferences.\n\nWe guide students on accommodation considerations such as location, accessibility, facilities, rental costs and proximity to the university. This helps students make more informed accommodation decisions before travelling to their destination.", checks: [], wide: false, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/services/accommodation.webp`, imgAlt: "Accommodation Assistance" },
      { id: "pre-departure-guidance", icon: "fas fa-plane-departure", title: "Pre-Departure Guidance", text: "Moving to another country for education is a significant transition. Our pre-departure guidance for international students helps students prepare for the practical aspects of living and studying overseas.\n\nOur goal is to help students feel better prepared and more confident as they begin their international education journey.", checks: ["Travel and airport procedures", "Packing and baggage planning", "Accommodation and essential arrangements", "Banking and financial planning", "Local transportation", "Cultural awareness", "Important documents", "Communication and practical preparations", "Initial settling-in considerations"], wide: true, href: C, linkLabel: "Talk to our Counsellor", img: `${IMG}/hive/solution.webp`, imgAlt: "Pre-Departure Guidance" },
    ],
  },
  {
    type: "cta", layout: "center", badgeIcon: "fas fa-star", badge: "Free Consultation", title: "Start Your Global Education Journey {Today}",
    text: "Get expert guidance for admissions, visas, scholarships, and documentation. TRINITY Study Abroad helps you reach top universities across the world.",
    checks: [], primary: { label: "Book Free Consultation", href: C }, secondary: { label: "Call with Us", href: "whatsapp" }, secondaryKind: "whatsapp",
    img: "", chipA: { strong: "", small: "" }, chipB: { strong: "", small: "" },
  },
];

const contactBlocks: Block[] = [
  {
    type: "pageHero", ghost: "CONTACT US", crumb: "Contact Us",
    words: [{ t: "Let's" }, { t: "Plan" }, { t: "Your", br: true }, { t: "Future", s: "gold" }, { t: "Together" }],
    sub: "We're here to help you every step of the way on your study abroad journey. Whether you have questions about countries, universities, or our services, feel free to reach out!",
    aside: { kind: "quick" },
  },
  {
    type: "contact", kicker: "Enquire Now", title: "Want to Know [More Details?]", lead: "Talk to our experts — we'll get back to you quickly.",
    okMsg: "Message received! Our team will confirm your slot shortly.",
    mapChipStrong: "Kumar Plaza, Kalina", mapChipSmall: "Santacruz (E), Mumbai",
    joinStrong: "Join students who made it", joinSmall: "Free first consultation · Reply within minutes",
  },
];

const blogBlocks: Block[] = [
  {
    type: "pageHero", ghost: "BLOG", crumb: "Blog", short: true,
    words: [{ t: "Study Abroad", br: true }, { t: "Insights", s: "gold" }, { t: "& Guides" }],
    sub: "Practical advice from our counsellors on countries, visas, applications and life abroad — written for Indian students and parents.",
    aside: { kind: "none" },
  },
  { type: "blogList", tags: ["Country Guide", "Visa", "Applications", "Scholarships", "Test Prep"] },
  {
    type: "cta", layout: "center", badgeIcon: "fas fa-envelope", badge: "Have a question?", title: "Get personalised answers, {not generic advice}",
    text: "Every profile is different. Book a free counselling session and get a roadmap built for yours.",
    checks: [], primary: { label: "Book Free Consultation", href: C }, secondary: { label: "WhatsApp", href: "whatsapp" }, secondaryKind: "whatsapp",
    img: "", chipA: { strong: "", small: "" }, chipB: { strong: "", small: "" },
  },
];

/* The student and parent testimonials the client sent for the Success Stories page (2026-11-17), in the order given and in their own words (only stray spaces
   trimmed). None came with a photo, so they render with initials. The `course` line is the context each story states about itself — the visa or country it
   mentions, or that the writer is a parent — nothing added; the client can change it in /admin. scripts/add-success-stories.ts adds them to a database. */
export const clientStories: TestimonialsBlock["items"] = [
  { img: "", name: "Shonel D’souza", course: "UK student visa", text: "I’m extremely grateful to Shraddha and the Trinity Study Abroad team for making my UK student visa process smooth and stress-free. Their proactive support, timely follow-ups, and guidance made the entire process seamless. Highly recommended!" },
  { img: "", name: "Atulya Shitole", course: "UK student visa", text: "TSA made my UK student visa process smooth and stress-free. Their clear guidance and constant support made every step easy and well-managed. Special thanks to Shraddha for her personal attention. Highly recommended." },
  { img: "", name: "Lynstel Fernandes", course: "Irish student visa", text: "Highly recommend TSA for their personalised and professional support. Shraddha and her team are reliable, proactive, and thorough, making the entire visa process simple and stress-free. Their attention to detail and genuine care helped me secure my Irish student visa on time. Excellent service!" },
  { img: "", name: "AC Santosh", course: "Parent", text: "Grateful to Trinity Study Abroad for their excellent guidance and personalised support throughout my child’s study-abroad journey. They made the entire process smooth and stress-free. Highly recommended!" },
  { img: "", name: "Jai Baloda", course: "Study in the UK", text: "My experience with Trinity Study Abroad has been exceptional. From the beginning of my UK education journey, they took the time to understand my goals and guided me in choosing the right university and course.\n\nHer support throughout the application, scholarship, fee payment, medical, and visa process was clear and consistent. The entire team was approachable, supportive, and genuinely committed to making my journey smooth and stress-free.\n\nI’m truly grateful to Shraddha and the Trinity Study Abroad team for their guidance and support. I highly recommend them to anyone planning to study in the UK or abroad." },
  { img: "", name: "Sandesh Chandrashekaran", course: "Parent · MS in Australia", text: "We are very grateful to Trinity Study Abroad for their excellent guidance in helping our son pursue his MS in Australia. From university selection to visa processing, their support was professional and seamless. Their expertise made the entire process smooth, and our son is now successfully studying in Australia. Highly recommended!" },
  { img: "", name: "Charu Mangal", course: "Study in the UK", text: "I had a great experience with Shraddha and Trinity Study Abroad during my UK study journey. From university selection to visa processing, Shraddha provided clear guidance and constant support. Her expertise and personalised approach made the entire process smooth and stress-free. I’m truly grateful for her support and highly recommend Trinity Study Abroad." },
  { img: "", name: "Betsy John", course: "Study abroad", text: "Trinity Study Abroad is a one-stop solution for all study-abroad needs. Their team provides clear guidance on choosing the right country, university, and course, along with visa, travel, and other requirements. I highly recommend Trinity Study Abroad to students and parents planning to study abroad." },
];

const SUCCESS_SPLIT = 3;
const successBlocks: Block[] = [
  /* The student-video section sits inside the stories, in the second row's place (after the first three stories — the grid is three across): the
     stories continue below it in a heading-less block. Same videos as the home page, in the light look. */
  { ...testimonials, kicker: "In Their Words", title: "Stories of [Success]", lead: "Every one of these started with a free counselling session. Yours can too.", items: [...testimonials.items, ...clientStories].slice(0, SUCCESS_SPLIT) },
  { ...homeVideos, light: true, ctaLabel: "Get free counselling", ctaHref: C },
  { ...testimonials, kicker: "", title: "", lead: "", items: [...testimonials.items, ...clientStories].slice(SUCCESS_SPLIT) },
  /* 25/11: the "What a Trinity Journey Looks Like" section was removed from this page at the client's request. */
  {
    type: "cta", layout: "center", badgeIcon: "fas fa-star", badge: "Your story next", title: "Start the story {you will tell}",
    text: "Book a free counselling session. No fee, no obligation \u2014 just a clear reading of where your profile can take you.",
    checks: [], primary: { label: "Book Free Consultation", href: C }, secondary: { label: "WhatsApp", href: "whatsapp" }, secondaryKind: "whatsapp",
    img: "", chipA: { strong: "", small: "" }, chipB: { strong: "", small: "" },
  },
];

/* Webinars and events share one page (Resources > Webinars & Events): the hero, the webinar gallery, then what the events are, the
   register-interest form and the closing call to action. (The standalone Resources, Events, Webinars and Brochure pages are gone.) */
const webinarsEventsBlocks: Block[] = [
  {
    type: "pageHero", ghost: "WEBINARS & EVENTS", crumb: "Webinars & Events",
    words: [{ t: "Learn" }, { t: "Before", br: true }, { t: "You Go", s: "gold" }],
    sub: "Free live webinars and events on countries, courses, tests, visas and funding \u2014 run by the counsellors who handle the applications. Parents are welcome, and every session ends with questions.",
    aside: { kind: "visual", img: "/assets/img/hero-light/desk.jpg", chipA: { big: "Free", small: "No charge to attend" }, chipB: { icon: "fas fa-video", strong: "Online & in person", small: "Join from anywhere" } },
  },
  { ...webinar, layout: "gallery" },
  eventGallery,
  { ...leadForm, kicker: "", tagline: "Get notified about events", text: "Choose your country or course. We’ll notify you about the next event.", image: `${IMG}/home/hero-student.webp`, imageAlt: "Smiling student with a bag, ready to study abroad", formTitle: "Register your interest", submitLabel: "Notify me", okMsg: "Registered. We will email you as soon as the next relevant event is confirmed." },
  {
    type: "cta", layout: "center", badgeIcon: "fas fa-calendar-check", badge: "Cannot wait for the next one?", title: "Book a session {this week}",
    text: "Our counsellors meet students at the Mumbai office six days a week, and online whenever you are.",
    checks: [], primary: { label: "Book Free Consultation", href: C }, secondary: { label: "WhatsApp", href: "whatsapp" }, secondaryKind: "whatsapp",
    img: "", chipA: { strong: "", small: "" }, chipB: { strong: "", small: "" },
  },
];

/* MBBS: a counselling-led page. It states no fees, rules or recognition claims (those differ by country and university and change),
   only how the Trinity team helps; the register-interest form and the counsellor call do the rest. Edit freely in /admin. */
export const mbbsBlocks: Block[] = [
  {
    type: "pageHero", ghost: "MBBS", crumb: "MBBS",
    words: [{ t: "Study" }, { t: "MBBS", s: "gold", br: true }, { t: "Abroad" }],
    sub: "Thinking about a medical degree in Europe or beyond? Get an honest, profile-based reading of the options before you commit to a country, a university or a deposit.",
    aside: { kind: "visual", img: "/assets/img/hero-light/desk.jpg", chipA: { big: "Free", small: "First counselling session" }, chipB: { icon: "fas fa-user-md", strong: "MBBS", small: "Guided end to end" } },
  },
  {
    type: "featureCards", kicker: "How We Help", title: "MBBS Abroad, [Step by Step]",
    lead: "Eligibility, fees, language of instruction and recognition rules differ by country and university, so we check each one against your profile before you apply.",
    cards: [
      { icon: "fas fa-clipboard-check", title: "Profile & eligibility check", text: "Your marks, subjects and exam status read against what each destination and university asks for." },
      { icon: "fas fa-university", title: "Country & university shortlist", text: "A shortlist you can compare on cost, language of instruction, location and what the degree lets you do afterwards." },
      { icon: "fas fa-file-signature", title: "Application & documents", text: "Forms, certificates and statements prepared and submitted by the team that files them every week." },
      { icon: "fas fa-passport", title: "Visa & funding", text: "Financial documents, the visa file and interview preparation, step by step." },
      { icon: "fas fa-plane-departure", title: "Pre-departure & settling in", text: "Accommodation, insurance, forex and a briefing before you fly, so the first week is not spent guessing." },
    ],
  },
  { ...leadForm, kicker: "Talk to us", tagline: "Tell us about your [MBBS plans]", text: "Share where you are in the process and we will call you back with options matched to your profile. No charge and no obligation.", formTitle: "Ask about MBBS", submitLabel: "Request a call back", okMsg: "Thank you. A counsellor will contact you about MBBS options shortly." },
  {
    type: "cta", layout: "center", badgeIcon: "fas fa-user-md", badge: "Not sure where to start?", title: "Book a free {MBBS counselling} session",
    text: "One conversation to see which options fit your profile, before you spend anything.",
    checks: [], primary: { label: "Book Free Consultation", href: C }, secondary: { label: "WhatsApp", href: "whatsapp" }, secondaryKind: "whatsapp",
    img: "", chipA: { strong: "", small: "" }, chipB: { strong: "", small: "" },
  },
];

export const seedPages = [
  { slug: "home", title: "Trinity Study Abroad — Every Dream Needs a Direction", navLabel: "Home", seoDesc: "Welcome to Trinity Study Abroad, your trusted partner in unlocking global opportunities for higher education. Tailored guidance and complete support for students aiming to study in 39+ countries, including the USA, UK, Canada, and Australia.", blocks: homeBlocks, isSystem: true },
  { slug: "about-us", title: "About Us - Trinity Study Abroad", navLabel: "About Us", seoDesc: "Trinity Study Abroad is a unit of Trinity Air Travel & Tours Pvt. Ltd., a 42-year-old Mumbai company guiding students to 1200+ universities in 39+ countries.", blocks: aboutBlocks, isSystem: true },
  { slug: "why-study-abroad", title: "Why Study Abroad - Trinity Study Abroad", navLabel: "Why Study Abroad", seoDesc: "Top-ranking universities, 3–5 year stay-back options and single-window support — why Indian students choose Trinity Study Abroad.", blocks: whyBlocks, isSystem: true },
  { slug: "our-service", title: "Our Services - Trinity Study Abroad", navLabel: "Our Services", seoDesc: "Eight comprehensive services covering everything from career counselling to post-study work visas — all under one roof.", blocks: serviceBlocks, isSystem: true },
  { slug: "contact-us", title: "Contact Us - Trinity Study Abroad", navLabel: "Contact Us", seoDesc: "Get in touch with Trinity Study Abroad in Mumbai for free study abroad counselling. Call +91-8453045304 or email helpdesk@trinitystudyabroad.com.", blocks: contactBlocks, isSystem: true },
  { slug: "success-stories", title: "Success Stories - Trinity Study Abroad", navLabel: "Success Stories", seoDesc: "Students placed by Trinity Study Abroad \u2014 their admits, their universities and the journey in their own words.", blocks: successBlocks, isSystem: true },
  { slug: "webinars-events", title: "Webinars & Events - Trinity Study Abroad", navLabel: "Webinars & Events", seoDesc: "Free live webinars, university fairs, spot-admission days, visa workshops and pre-departure briefings from Trinity Study Abroad \u2014 open to students and parents.", blocks: webinarsEventsBlocks, isSystem: true },
  { slug: "mbbs", title: "MBBS Abroad - Trinity Study Abroad", navLabel: "MBBS", seoDesc: "Guidance for studying MBBS abroad: eligibility check, university shortlist, application, visa and pre-departure support from Trinity Study Abroad.", blocks: mbbsBlocks, isSystem: false },
  { slug: "blog", title: "Study Abroad Blog - Guides, Visa Tips & University Advice | Trinity Study Abroad", navLabel: "Blog", seoDesc: "Practical advice from our counsellors on countries, visas, applications and life abroad — written for Indian students and parents.", blocks: blogBlocks, isSystem: true },
];

export const seedPosts = [
  {
    slug: "how-to-choose-the-right-country-to-study-abroad", title: "How to Choose the Right Country to Study Abroad in 2026", category: "Country Guide", readMins: 8,
    coverImage: `${IMG}/unversity/z1.jpg`, publishedAt: new Date("2026-08-12"), authorName: "Trinity Counselling Team",
    excerpt: "A practical framework for Indian students to compare the USA, UK, Canada, Australia, Ireland and Germany on cost, stay-back visas, intake timelines and career outcomes.",
    body: `<p class="post__intro">Choosing where to study is the single biggest decision in your study-abroad journey — it decides your budget, your visa route and the job market you graduate into. Here is the framework our counsellors use in every first consultation.</p>
<h2 id="budget">1. Start with your total budget</h2>
<p>Tuition is only part of the picture. Add living costs, health insurance, visa fees, flights and a safety buffer for one full year. As a rough guide for Indian students:</p>
<ul><li><strong>USA</strong> – highest tuition band, strong scholarships and assistantships for master's students.</li><li><strong>UK &amp; Ireland</strong> – one-year master's programmes reduce total living cost significantly.</li><li><strong>Germany</strong> – many public universities charge no or very low tuition; you fund living costs via a blocked account.</li><li><strong>Canada &amp; Australia</strong> – mid-to-high tuition, balanced by generous part-time work allowances.</li></ul>
<h2 id="stayback">2. Compare post-study work (stay-back) rules</h2>
<p>Stay-back options range from <strong>2 to 5 years</strong> depending on country and qualification level. If working abroad after graduation matters to you, weigh this as heavily as university rank. Rules change often — always confirm the current policy before applying.</p>
<blockquote>“Rank the country first, the university second. A great university in a country with no work route rarely delivers the career outcome students expect.” — Trinity Counsellor</blockquote>
<h2 id="courses">3. Match the course to the country</h2>
<p>Every destination has strengths: Germany for engineering, Ireland for technology and pharma, the UK for business and law, Canada for healthcare and IT, Australia for hospitality and nursing, the USA for research-heavy STEM. Shortlist the country where your field has the deepest employer base.</p>
<h2 id="intakes">4. Understand intake timelines</h2>
<p>Most countries run a major <strong>Fall (September)</strong> intake and a smaller <strong>Spring (January)</strong> intake. Work backwards 10–12 months: tests, SOP and LORs, applications, offer, finances, visa. Starting late is the most common reason students defer a year.</p>
<h2 id="checklist">5. Quick decision checklist</h2>
<ol><li>Can I fund year one fully, including a buffer?</li><li>Does the country offer a stay-back route for my degree level?</li><li>Is my field hiring strongly there?</li><li>Do I meet the language / test requirements in time for the intake?</li><li>Do I have a realistic backup country?</li></ol>
<p>Still unsure? Book a free counselling session and we will map all five points to your profile in under an hour.</p>`,
    faqs: [
      { q: "Which country is cheapest for Indian students?", a: "Germany is typically the lowest-cost option because most public universities charge little or no tuition; Ireland and the UK reduce total cost through one-year master’s programmes." },
      { q: "How early should I start planning?", a: "Ideally 10–12 months before the intake to leave time for tests, documentation and visa processing." },
    ],
  },
  {
    slug: "student-visa-interview-tips-for-indian-students", title: "Student Visa Interview: 12 Questions You Must Prepare For", category: "Visa", readMins: 6,
    coverImage: `${IMG}/unversity/z8.jpg`, publishedAt: new Date("2026-07-28"), authorName: "Trinity Visa Desk",
    excerpt: "The most common student visa interview questions for the USA, UK, Canada and Ireland — with the answers visa officers actually want to hear, from Trinity’s visa counsellors.",
    body: `<p class="post__intro">A visa interview is less about your grades and more about three things: genuine intent to study, ability to pay, and intent to comply with visa rules. Every question below tests one of those.</p>
<h2 id="why">Why the interview matters</h2>
<p>Officers spend only a few minutes per applicant. Clear, consistent, confident answers backed by documents win; memorised speeches and vague finances lose.</p>
<h2 id="questions">The 12 questions</h2>
<ol><li>Why did you choose this university?</li><li>Why this course, and how does it connect to your background?</li><li>Why not study this course in India?</li><li>Who is sponsoring your education?</li><li>What is your sponsor’s annual income and occupation?</li><li>Have you taken an education loan? From which bank?</li><li>What are your plans after graduation?</li><li>Do you have relatives in the destination country?</li><li>What was your test score (IELTS / TOEFL / GRE)?</li><li>How many universities did you apply to, and where else were you accepted?</li><li>Where will you stay?</li><li>What do you know about the city / campus?</li></ol>
<h2 id="documents">Documents to carry</h2>
<ul><li>Offer / acceptance letter and fee receipts</li><li>Passport and appointment confirmation</li><li>Financial proof: bank statements, loan sanction letter, sponsor ITRs</li><li>Academic transcripts and test score reports</li><li>Statement of Purpose copy</li></ul>
<h2 id="mistakes">Mistakes that cause refusals</h2>
<p>Inconsistent finances, unclear course-to-career logic, over-rehearsed answers and hinting at permanent settlement are the top four. Our mock interviews target exactly these gaps before the real appointment.</p>`,
    faqs: [
      { q: "How long is a student visa interview?", a: "Usually 3–5 minutes for the USA; UK, Canada and Ireland decisions are largely document-based with interviews only in specific cases." },
      { q: "Can Trinity help with mock interviews?", a: "Yes — visa counselling includes document review and mock interviews as part of our services." },
    ],
  },
  {
    slug: "how-to-write-a-statement-of-purpose-sop", title: "How to Write a Statement of Purpose (SOP) That Gets Admits", category: "Applications", readMins: 7,
    coverImage: `${IMG}/unversity/z2.jpg`, publishedAt: new Date("2026-07-10"), authorName: "Trinity Documentation Team",
    excerpt: "A step-by-step SOP structure used by Trinity Study Abroad documentation experts — with paragraph-by-paragraph guidance, word counts and common mistakes to avoid.",
    body: `<p class="post__intro">Admissions committees read hundreds of SOPs. Yours needs a clear story: where you come from, what you want to study, why here, and where it leads. Here is the structure we refine with every student.</p>
<h2 id="structure">The 5-paragraph structure (800–1000 words)</h2>
<ol><li><strong>Hook &amp; motivation</strong> – a specific moment that sparked your interest (120 words)</li><li><strong>Academic background</strong> – relevant courses, projects, results (200 words)</li><li><strong>Professional / project experience</strong> – what you built, learned, led (200 words)</li><li><strong>Why this programme &amp; university</strong> – modules, labs, professors, industry links (250 words)</li><li><strong>Career goals &amp; closing</strong> – short and long-term plan, contribution back home (150 words)</li></ol>
<h2 id="hook">Opening: a specific hook</h2>
<p>Avoid “Since childhood I have been fascinated by…”. Start with a concrete problem you tried to solve, a dataset you analysed or a product you shipped. Specific beats poetic.</p>
<h2 id="fit">Proving university fit</h2>
<p>Name two or three modules, a research group or a placement programme and say exactly how each connects to your goal. This paragraph is where most SOPs are generic — and where yours can stand out.</p>
<h2 id="mistakes">Common mistakes</h2>
<ul><li>Repeating your CV line by line</li><li>Copying templates found online (universities run plagiarism checks)</li><li>Exceeding the word limit</li><li>No mention of career plans after the degree</li></ul>
<h2 id="checklist">Final checklist</h2>
<p>Read it aloud, ask a mentor to review it, tailor the fit paragraph for every university, and keep a master version. Our team reviews SOPs, LORs and resumes as part of documentation support.</p>`,
    faqs: [
      { q: "How long should an SOP be?", a: "Most universities expect 800–1000 words unless they specify otherwise; always follow the university’s stated limit." },
      { q: "Should I use the same SOP for every university?", a: "Keep the core story but rewrite the “why this university” paragraph for each application." },
    ],
  },
];

export const seedKnowledge = [
  { question: "What services does Trinity Study Abroad offer?", answer: "Career counselling, university admissions (UG/PG), SOP/LOR/resume documentation, test prep guidance (IELTS, TOEFL, GMAT, GRE, SAT), student visa counselling and mock interviews, scholarships and education loan assistance, pre-departure (accommodation, forex, insurance, travel checklist) and post-arrival support, plus post-study work visa and PR guidance.", tags: "services", keywords: "services, what do you offer, help with", category: "General" },
  { question: "Which countries do you cover?", answer: "39+ countries worldwide. We have detailed guides for USA, UK, Canada, Ireland, Germany, Australia, New Zealand, France, Italy, Sweden and Denmark, and place students well beyond those — ask us about any destination. 1200+ partner universities.", tags: "countries", keywords: "countries, destinations, where can I study", category: "General" },
  { question: "Is the first consultation free?", answer: "Yes. The first counselling session is free. Book via the contact form, call +91-8453045304 or WhatsApp the same number.", tags: "pricing,consultation", keywords: "free consultation, pricing, cost of counselling", category: "Fees" },
  { question: "Where is your office?", answer: "301, 3rd Floor, Kumar Plaza, Kalina-Kurla Road, Kalina, Santacruz (East), Mumbai 400029. Landline +91-22-69655855.", tags: "contact,office", keywords: "office, address, location", category: "General" },
  { question: "How early should I start planning?", answer: "Ideally 10–12 months before the intake. Major intake is Fall (September); a smaller Spring (January) intake exists in most countries.", tags: "timeline,intake", keywords: "admission last date, apply, application deadline, when to start, intake", category: "Admissions" },
  { question: "What stay-back / post-study work options exist?", answer: "Depending on country and degree level, stay-back ranges from 2 to 5 years. Rules change often — our counsellors confirm the current policy for your target country.", tags: "visa,stayback", keywords: "stay back, post study work, PR", category: "Visa" },
  { question: "Do you help with education loans?", answer: "Yes. We assist with identifying scholarships and arranging education loans, including financial proof documentation for visas.", tags: "loans,finance", keywords: "education loan, scholarship, finance, fees", category: "Fees" },
  { question: "Who founded Trinity Study Abroad?", answer: "Trinity Study Abroad is a unit of Trinity Air Travel & Tours Pvt. Ltd. (est. 1982), founded by Mr Baby John, an industry veteran with 42+ years in travel and visas.", tags: "about", keywords: "founder, history, about us", category: "General" },
  { question: "What documents are required for admission?", answer: "Academic transcripts and certificates, passport, English test scores (IELTS/TOEFL), SOP, LORs, updated resume/CV, and financial proof for the visa stage. Exact requirements vary by university and country — your counsellor gives you a checklist for your specific applications.", tags: "documents", keywords: "documents required, admission documents, certificates, what documents", category: "Admissions" },
  { question: "How much does studying abroad typically cost?", answer: "Tuition and living costs vary widely by country and course — typically ₹15–40 lakh per year all-in. Book a free consultation and we'll estimate the cost for your shortlisted countries and courses.", tags: "fees", keywords: "fee, cost, tuition, admission fee, how much", category: "Fees" },
];
