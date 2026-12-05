const { useEffect, useMemo, useState } = React;
const pageNames = ["home", "menu", "reservations", "about", "gallery"];
const menuSections = [
  {
    title: "To begin",
    category: "Starters",
    items: [
      { name: "Bruschetta", description: "Fresh tomatoes, basil, olive oil, and toasted baguette slices", price: "$8.50" },
      { name: "Caesar Salad", description: "Crisp romaine with homemade Caesar dressing", price: "$9.00" }
    ]
  },
  {
    title: "From the kitchen",
    category: "Main courses",
    items: [
      { name: "Grilled Salmon", description: "Lemon butter sauce and seasonal vegetables", price: "$22.00" },
      { name: "Ribeye Steak", description: "12 oz prime cut with garlic mashed potatoes", price: "$28.00" },
      { name: "Vegetable Risotto", description: "Creamy Arborio rice with wild mushrooms", price: "$18.00" }
    ]
  },
  {
    title: "A little something sweet",
    category: "Desserts",
    items: [
      { name: "Tiramisu", description: "Classic Italian dessert with mascarpone", price: "$7.50" },
      { name: "Cheesecake", description: "Creamy cheesecake with berry compote", price: "$7.00" }
    ]
  },
  {
    title: "At the bar",
    category: "Beverages",
    items: [
      { name: "Red Wine (Glass)", description: "A selection of Italian reds", price: "$10.00" },
      { name: "White Wine (Glass)", description: "Crisp and refreshing", price: "$9.00" },
      { name: "Craft Beer", description: "Local artisan brews", price: "$6.00" },
      { name: "Espresso", description: "Strong and aromatic", price: "$3.00" }
    ]
  }
];
const galleryImages = [
  { src: "/assets/gallery-cafe-interior.webp", alt: "The warm, candlelit dining room at Caf\xE9 Fausse", label: "A table waiting" },
  { src: "/assets/gallery-ribeye-steak.webp", alt: "Caf\xE9 Fausse's signature ribeye steak", label: "From the kitchen" },
  { src: "/assets/gallery-special-event.webp", alt: "A special evening at Caf\xE9 Fausse", label: "A night to remember" },
  { src: "/assets/home-cafe-fausse.webp", alt: "An intimate view inside Caf\xE9 Fausse", label: "Come on in" }
];
function currentPage() {
  const candidate = window.location.hash.replace("#", "");
  return pageNames.includes(candidate) ? candidate : "home";
}
function App() {
  const [page, setPage] = useState(currentPage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  useEffect(() => {
    const syncPage = () => {
      setPage(currentPage());
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("hashchange", syncPage);
    return () => window.removeEventListener("hashchange", syncPage);
  }, []);
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);
  const nav = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("a", { href: "#menu", "aria-current": page === "menu" ? "page" : void 0 }, "Menu"), /* @__PURE__ */ React.createElement("a", { href: "#about", "aria-current": page === "about" ? "page" : void 0 }, "Our story"), /* @__PURE__ */ React.createElement("a", { href: "#gallery", "aria-current": page === "gallery" ? "page" : void 0 }, "Journal"));
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("header", { className: "site-header" }, /* @__PURE__ */ React.createElement("a", { className: "wordmark", href: "#home", "aria-label": "Caf\xE9 Fausse home" }, /* @__PURE__ */ React.createElement("span", { className: "wordmark-name" }, "Caf\xE9 Fausse"), /* @__PURE__ */ React.createElement("span", { className: "wordmark-tag" }, "WASHINGTON, D.C.")), /* @__PURE__ */ React.createElement("nav", { className: `main-nav ${mobileMenuOpen ? "is-open" : ""}`, "aria-label": "Main navigation" }, nav, /* @__PURE__ */ React.createElement("a", { className: "nav-reserve", href: "#reservations" }, "Reserve a table ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197"))), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "menu-toggle",
      type: "button",
      "aria-expanded": mobileMenuOpen,
      "aria-label": mobileMenuOpen ? "Close navigation" : "Open navigation",
      onClick: () => setMobileMenuOpen(!mobileMenuOpen)
    },
    /* @__PURE__ */ React.createElement("span", null),
    /* @__PURE__ */ React.createElement("span", null)
  )), /* @__PURE__ */ React.createElement("main", null, page === "home" && /* @__PURE__ */ React.createElement(HomePage, null), page === "menu" && /* @__PURE__ */ React.createElement(MenuPage, null), page === "reservations" && /* @__PURE__ */ React.createElement(ReservationsPage, null), page === "about" && /* @__PURE__ */ React.createElement(AboutPage, null), page === "gallery" && /* @__PURE__ */ React.createElement(GalleryPage, { onOpenImage: setLightboxIndex })), /* @__PURE__ */ React.createElement(Footer, null), lightboxIndex !== null && /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "lightbox",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": galleryImages[lightboxIndex].alt,
      onClick: () => setLightboxIndex(null)
    },
    /* @__PURE__ */ React.createElement("button", { className: "lightbox-close", onClick: () => setLightboxIndex(null), "aria-label": "Close image" }, "\xD7"),
    /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "lightbox-arrow lightbox-prev",
        "aria-label": "Previous image",
        onClick: (event) => {
          event.stopPropagation();
          setLightboxIndex((lightboxIndex + galleryImages.length - 1) % galleryImages.length);
        }
      },
      "\u2190"
    ),
    /* @__PURE__ */ React.createElement("img", { src: galleryImages[lightboxIndex].src, alt: galleryImages[lightboxIndex].alt, onClick: (event) => event.stopPropagation() }),
    /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "lightbox-arrow lightbox-next",
        "aria-label": "Next image",
        onClick: (event) => {
          event.stopPropagation();
          setLightboxIndex((lightboxIndex + 1) % galleryImages.length);
        }
      },
      "\u2192"
    ),
    /* @__PURE__ */ React.createElement("p", null, galleryImages[lightboxIndex].label)
  ));
}
function HomePage() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("section", { className: "hero" }, /* @__PURE__ */ React.createElement("div", { className: "hero-image", role: "img", "aria-label": "The intimate dining room at Caf\xE9 Fausse" }), /* @__PURE__ */ React.createElement("div", { className: "hero-shade" }), /* @__PURE__ */ React.createElement("div", { className: "hero-copy" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow eyebrow-light" }, "A little Italian, a little unexpected"), /* @__PURE__ */ React.createElement("h1", null, "Come for dinner.", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "Stay for the feeling.")), /* @__PURE__ */ React.createElement("p", { className: "hero-intro" }, "An intimate neighborhood table where Italian tradition meets the pleasure of trying something new."), /* @__PURE__ */ React.createElement("a", { className: "button button-light", href: "#reservations" }, "Find your table ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197"))), /* @__PURE__ */ React.createElement("div", { className: "hero-caption" }, "A good evening starts here ", /* @__PURE__ */ React.createElement("span", null, "\u2014 EST. 2010"))), /* @__PURE__ */ React.createElement("section", { className: "welcome section-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "welcome-index" }, "01 ", /* @__PURE__ */ React.createElement("span", null, "\u2014 A place to gather")), /* @__PURE__ */ React.createElement("div", { className: "welcome-copy" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow" }, "The art of a good evening"), /* @__PURE__ */ React.createElement("h2", null, "Made with care.", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "Meant to be shared.")), /* @__PURE__ */ React.createElement("p", null, "At Caf\xE9 Fausse, the best things happen around the table. Come as you are; we\u2019ll take care of the rest with seasonal ingredients, generous hospitality, and a glass poured just right."), /* @__PURE__ */ React.createElement("a", { className: "text-link", href: "#about" }, "A little about us ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197"))), /* @__PURE__ */ React.createElement("div", { className: "welcome-image" }, /* @__PURE__ */ React.createElement("img", { src: "/assets/gallery-ribeye-steak.webp", alt: "A beautifully prepared Caf\xE9 Fausse ribeye" }), /* @__PURE__ */ React.createElement("span", null, "Good things, made slowly"))), /* @__PURE__ */ React.createElement("section", { className: "home-menu" }, /* @__PURE__ */ React.createElement("div", { className: "home-menu-inner" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow eyebrow-light" }, "From our kitchen"), /* @__PURE__ */ React.createElement("h2", null, "A few favorites.", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "Many more reasons.")), /* @__PURE__ */ React.createElement("div", { className: "favorite-list" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", null, "Grilled salmon"), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("b", null, "$22")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", null, "Vegetable risotto"), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("b", null, "$18")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", null, "Classic tiramisu"), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("b", null, "$7.50"))), /* @__PURE__ */ React.createElement("a", { className: "button button-outline-light", href: "#menu" }, "Explore the menu ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197"))), /* @__PURE__ */ React.createElement("div", { className: "home-menu-photo", role: "img", "aria-label": "A dinner shared at Caf\xE9 Fausse" })), /* @__PURE__ */ React.createElement("section", { className: "quote-band" }, /* @__PURE__ */ React.createElement("span", { className: "quote-mark" }, "\u201C"), /* @__PURE__ */ React.createElement("blockquote", null, "Exceptional ambiance and unforgettable flavors."), /* @__PURE__ */ React.createElement("p", null, "\u2014 Gourmet Review")), /* @__PURE__ */ React.createElement(VisitStrip, null));
}
function PageIntro({ number, eyebrow, title, italic, description }) {
  return /* @__PURE__ */ React.createElement("section", { className: "page-intro" }, /* @__PURE__ */ React.createElement("div", { className: "section-wrap" }, /* @__PURE__ */ React.createElement("span", { className: "page-number" }, number, " ", /* @__PURE__ */ React.createElement("i", null, "\u2014"), " ", eyebrow), /* @__PURE__ */ React.createElement("h1", null, title, /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, italic)), description && /* @__PURE__ */ React.createElement("p", null, description)));
}
function MenuPage() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(PageIntro, { number: "02", eyebrow: "At the table", title: "A menu for", italic: "the moment.", description: "Rooted in Italian tradition, made with what\u2019s good right now. Please let us know about any dietary needs; we\u2019re happy to help." }), /* @__PURE__ */ React.createElement("section", { className: "menu-content section-wrap" }, menuSections.map((section, index) => /* @__PURE__ */ React.createElement("div", { className: "menu-category", key: section.category }, /* @__PURE__ */ React.createElement("div", { className: "menu-category-heading" }, /* @__PURE__ */ React.createElement("span", null, "0", index + 1), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "eyebrow" }, section.category), /* @__PURE__ */ React.createElement("h2", null, section.title))), /* @__PURE__ */ React.createElement("div", { className: "menu-items" }, section.items.map((item) => /* @__PURE__ */ React.createElement("article", { className: "menu-item", key: item.name }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, item.name), /* @__PURE__ */ React.createElement("p", null, item.description)), /* @__PURE__ */ React.createElement("span", null, item.price)))))), /* @__PURE__ */ React.createElement("p", { className: "menu-note" }, "A note: our menu changes with the seasons. Prices are listed in USD.")), /* @__PURE__ */ React.createElement(VisitStrip, null));
}
function ReservationsPage() {
  const today = useMemo(() => {
    const localDate = /* @__PURE__ */ new Date();
    return `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, "0")}-${String(localDate.getDate()).padStart(2, "0")}`;
  }, []);
  const [form, setForm] = useState({ date: today, time: "", guests: "2", name: "", email: "", phone: "" });
  const [slots, setSlots] = useState([]);
  const [status, setStatus] = useState({ kind: "", text: "" });
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    CafeApi.availability(form.date).then((result) => {
      if (!active) return;
      setSlots(result.slots);
      setForm((previous) => ({
        ...previous,
        time: result.slots.some((slot) => slot.time === previous.time && slot.remaining > 0) ? previous.time : ""
      }));
    }).catch((error) => {
      if (active) {
        setSlots([]);
        setStatus({ kind: "error", text: error.message });
      }
    }).finally(() => {
      if (active) setLoadingSlots(false);
    });
    return () => {
      active = false;
    };
  }, [form.date]);
  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setStatus({ kind: "", text: "" });
  }
  async function submitReservation(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ kind: "", text: "" });
    try {
      const result = await CafeApi.reserve(form);
      setStatus({ kind: "success", text: `${result.message} Your table number is ${result.reservation.table}.` });
      setForm({ ...form, name: "", email: "", phone: "" });
      const availability = await CafeApi.availability(form.date);
      setSlots(availability.slots);
      setForm((previous) => ({ ...previous, time: "" }));
    } catch (error) {
      setStatus({ kind: "error", text: error.message });
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(PageIntro, { number: "03", eyebrow: "Save a seat", title: "There\u2019s a place", italic: "for you.", description: "A good evening is worth planning. Pick a date and time and we\u2019ll take care of the rest." }), /* @__PURE__ */ React.createElement("section", { className: "reservation-layout section-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "reservation-aside" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow" }, "A few helpful things"), /* @__PURE__ */ React.createElement("h2", null, "Make it", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "a night.")), /* @__PURE__ */ React.createElement("p", null, "We welcome reservations every day from 5 pm. For parties larger than 8, please give us a call and we\u2019ll find the right table."), /* @__PURE__ */ React.createElement("a", { className: "text-link", href: "tel:+12025554567" }, "(202) 555-4567 ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197")), /* @__PURE__ */ React.createElement("div", { className: "reservation-note" }, /* @__PURE__ */ React.createElement("span", null, "\u2733"), " Plans change. Please let us know if you can\u2019t make it.")), /* @__PURE__ */ React.createElement("form", { className: "reservation-form", onSubmit: submitReservation }, /* @__PURE__ */ React.createElement("div", { className: "form-heading" }, /* @__PURE__ */ React.createElement("span", null, "01"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, "Make a reservation"), /* @__PURE__ */ React.createElement("p", null, "We\u2019ll save you a table."))), /* @__PURE__ */ React.createElement("div", { className: "form-grid" }, /* @__PURE__ */ React.createElement("label", null, "Date", /* @__PURE__ */ React.createElement("input", { type: "date", name: "date", value: form.date, min: today, onChange: updateField, required: true })), /* @__PURE__ */ React.createElement("label", null, "Time", /* @__PURE__ */ React.createElement("select", { name: "time", value: form.time, onChange: updateField, required: true, disabled: loadingSlots || slots.length === 0 }, /* @__PURE__ */ React.createElement("option", { value: "" }, loadingSlots ? "Checking times\u2026" : "Choose a time"), slots.map((slot) => /* @__PURE__ */ React.createElement("option", { key: slot.time, value: slot.time, disabled: slot.remaining === 0 }, (/* @__PURE__ */ new Date(`2000-01-01T${slot.time}`)).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), slot.remaining === 0 ? " \u2014 Fully booked" : "")))), /* @__PURE__ */ React.createElement("label", null, "Number of guests", /* @__PURE__ */ React.createElement("select", { name: "guests", value: form.guests, onChange: updateField, required: true }, [1, 2, 3, 4, 5, 6, 7, 8].map((number) => /* @__PURE__ */ React.createElement("option", { key: number, value: number }, number, " ", number === 1 ? "guest" : "guests")))), /* @__PURE__ */ React.createElement("label", null, "Your name", /* @__PURE__ */ React.createElement("input", { type: "text", name: "name", value: form.name, onChange: updateField, autoComplete: "name", maxLength: "160", placeholder: "First and last name", required: true })), /* @__PURE__ */ React.createElement("label", null, "Email address", /* @__PURE__ */ React.createElement("input", { type: "email", name: "email", value: form.email, onChange: updateField, autoComplete: "email", maxLength: "254", placeholder: "you@example.com", required: true })), /* @__PURE__ */ React.createElement("label", null, "Phone ", /* @__PURE__ */ React.createElement("span", { className: "optional" }, "(optional)"), /* @__PURE__ */ React.createElement("input", { type: "tel", name: "phone", value: form.phone, onChange: updateField, autoComplete: "tel", maxLength: "40", placeholder: "(202) 555-0000" }))), /* @__PURE__ */ React.createElement("button", { className: "button button-dark", type: "submit", disabled: submitting || loadingSlots }, submitting ? "Saving your table\u2026" : "Confirm reservation", " ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197")), status.text && /* @__PURE__ */ React.createElement("p", { className: `form-message ${status.kind}`, role: "status" }, status.text), /* @__PURE__ */ React.createElement("p", { className: "form-footnote" }, "We\u2019ll only use your details to look after your reservation."))), /* @__PURE__ */ React.createElement(VisitStrip, null));
}
function AboutPage() {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(PageIntro, { number: "04", eyebrow: "A seat at our table", title: "A little history.", italic: "A lot of heart.", description: "Some things are best made the old way. Others are better when you make them your own." }), /* @__PURE__ */ React.createElement("section", { className: "about-story section-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "about-photo" }, /* @__PURE__ */ React.createElement("img", { src: "/assets/gallery-cafe-interior.webp", alt: "Caf\xE9 Fausse's inviting dining room" }), /* @__PURE__ */ React.createElement("span", null, "Washington, D.C. \xB7 Since 2010")), /* @__PURE__ */ React.createElement("div", { className: "about-copy" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow" }, "About Caf\xE9 Fausse"), /* @__PURE__ */ React.createElement("h2", null, "Italian roots.", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "Our own point of view.")), /* @__PURE__ */ React.createElement("p", null, "Founded in 2010 by Chef Antonio Rossi and restaurateur Maria Lopez, Caf\xE9 Fausse blends traditional Italian flavors with modern culinary innovation. What began as a shared idea\u2014to make a neighborhood restaurant feel like an invitation\u2014has grown into a place for long dinners, first dates, and familiar faces."), /* @__PURE__ */ React.createElement("p", null, "Our mission is to make every visit unforgettable: thoughtful cooking, genuinely warm hospitality, and excellent ingredients sourced as close to home as the seasons allow."))), /* @__PURE__ */ React.createElement("section", { className: "founders" }, /* @__PURE__ */ React.createElement("div", { className: "section-wrap founders-inner" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow eyebrow-light" }, "The people behind the table"), /* @__PURE__ */ React.createElement("h2", null, "Good food is personal."), /* @__PURE__ */ React.createElement("div", { className: "founder-grid" }, /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("span", null, "01 / THE KITCHEN"), /* @__PURE__ */ React.createElement("h3", null, "Antonio Rossi"), /* @__PURE__ */ React.createElement("p", null, "Chef and co-founder Antonio grew up around a family kitchen in northern Italy. His cooking honors the recipes he learned there, then follows his curiosity toward the next great ingredient.")), /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("span", null, "02 / THE WELCOME"), /* @__PURE__ */ React.createElement("h3", null, "Maria Lopez"), /* @__PURE__ */ React.createElement("p", null, "Restaurateur and co-founder Maria believes hospitality is in the details: a warm hello, a well-set table, and the feeling that you can stay a little longer."))))), /* @__PURE__ */ React.createElement(VisitStrip, null));
}
function GalleryPage({ onOpenImage }) {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(PageIntro, { number: "05", eyebrow: "Notes from the table", title: "A little look", italic: "around.", description: "The room, the cooking, and the moments in between. Select a photograph to take a closer look." }), /* @__PURE__ */ React.createElement("section", { className: "gallery-section section-wrap" }, /* @__PURE__ */ React.createElement("div", { className: "gallery-grid" }, galleryImages.map((image, index) => /* @__PURE__ */ React.createElement("button", { className: `gallery-card gallery-card-${index + 1}`, key: image.src, onClick: () => onOpenImage(index), "aria-label": `Enlarge: ${image.alt}` }, /* @__PURE__ */ React.createElement("img", { src: image.src, alt: image.alt, loading: "lazy" }), /* @__PURE__ */ React.createElement("span", null, image.label, " ", /* @__PURE__ */ React.createElement("b", { "aria-hidden": "true" }, "\u2197")))))), /* @__PURE__ */ React.createElement("section", { className: "accolades section-wrap" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "eyebrow" }, "Kind words & good company"), /* @__PURE__ */ React.createElement("h2", null, "We\u2019re in good", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "company."))), /* @__PURE__ */ React.createElement("div", { className: "awards-list" }, /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("span", null, "2022"), /* @__PURE__ */ React.createElement("h3", null, "Culinary Excellence Award"), /* @__PURE__ */ React.createElement("p", null, "Celebrating care in every course")), /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("span", null, "2023"), /* @__PURE__ */ React.createElement("h3", null, "Restaurant of the Year"), /* @__PURE__ */ React.createElement("p", null, "Recognized by our community")), /* @__PURE__ */ React.createElement("article", null, /* @__PURE__ */ React.createElement("span", null, "2023"), /* @__PURE__ */ React.createElement("h3", null, "Best Fine Dining Experience"), /* @__PURE__ */ React.createElement("p", null, "Foodie Magazine")))), /* @__PURE__ */ React.createElement("section", { className: "review-grid section-wrap" }, /* @__PURE__ */ React.createElement("blockquote", null, /* @__PURE__ */ React.createElement("span", null, "\u201C"), /* @__PURE__ */ React.createElement("p", null, "Exceptional ambiance and unforgettable flavors."), /* @__PURE__ */ React.createElement("cite", null, "Gourmet Review")), /* @__PURE__ */ React.createElement("blockquote", null, /* @__PURE__ */ React.createElement("span", null, "\u201C"), /* @__PURE__ */ React.createElement("p", null, "A must-visit restaurant for food enthusiasts."), /* @__PURE__ */ React.createElement("cite", null, "The Daily Bite"))), /* @__PURE__ */ React.createElement(VisitStrip, null));
}
function VisitStrip() {
  return /* @__PURE__ */ React.createElement("section", { className: "visit-strip" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "eyebrow" }, "Come find us"), /* @__PURE__ */ React.createElement("h2", null, "Your table", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("em", null, "is waiting."))), /* @__PURE__ */ React.createElement("div", { className: "visit-details" }, /* @__PURE__ */ React.createElement("p", null, "1234 Culinary Ave, Suite 100", /* @__PURE__ */ React.createElement("br", null), "Washington, DC 20002"), /* @__PURE__ */ React.createElement("a", { href: "tel:+12025554567" }, "(202) 555-4567"), /* @__PURE__ */ React.createElement("p", null, "Monday\u2013Saturday\xA0 5\u201311 pm", /* @__PURE__ */ React.createElement("br", null), "Sunday\xA0 5\u20139 pm")), /* @__PURE__ */ React.createElement("a", { className: "button button-dark", href: "#reservations" }, "Make it a date ", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "\u2197")));
}
function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function subscribe(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      const result = await CafeApi.subscribe(email);
      setMessage(result.message);
      setEmail("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ React.createElement("footer", { className: "site-footer" }, /* @__PURE__ */ React.createElement("div", { className: "footer-main" }, /* @__PURE__ */ React.createElement("div", { className: "footer-brand" }, /* @__PURE__ */ React.createElement("a", { className: "wordmark", href: "#home" }, /* @__PURE__ */ React.createElement("span", { className: "wordmark-name" }, "Caf\xE9 Fausse"), /* @__PURE__ */ React.createElement("span", { className: "wordmark-tag" }, "WASHINGTON, D.C.")), /* @__PURE__ */ React.createElement("p", null, "A neighborhood table", /* @__PURE__ */ React.createElement("br", null), "with an Italian point of view.")), /* @__PURE__ */ React.createElement("div", { className: "footer-links" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow eyebrow-light" }, "Explore"), /* @__PURE__ */ React.createElement("a", { href: "#menu" }, "The menu"), /* @__PURE__ */ React.createElement("a", { href: "#reservations" }, "Reservations"), /* @__PURE__ */ React.createElement("a", { href: "#about" }, "Our story"), /* @__PURE__ */ React.createElement("a", { href: "#gallery" }, "Journal & accolades")), /* @__PURE__ */ React.createElement("div", { className: "footer-newsletter" }, /* @__PURE__ */ React.createElement("p", { className: "eyebrow eyebrow-light" }, "A note from us"), /* @__PURE__ */ React.createElement("h3", null, "Good things in your inbox."), /* @__PURE__ */ React.createElement("p", null, "Seasonal menus, the occasional invitation, and other things worth opening."), /* @__PURE__ */ React.createElement("form", { onSubmit: subscribe }, /* @__PURE__ */ React.createElement("label", { className: "sr-only", htmlFor: "newsletter-email" }, "Your email address"), /* @__PURE__ */ React.createElement("input", { id: "newsletter-email", type: "email", value: email, onChange: (event) => setEmail(event.target.value), placeholder: "Your email address", autoComplete: "email", maxLength: "254", required: true }), /* @__PURE__ */ React.createElement("button", { type: "submit", "aria-label": "Subscribe to newsletter", disabled: submitting }, "\u2197")), message && /* @__PURE__ */ React.createElement("p", { className: "newsletter-message", role: "status" }, message))), /* @__PURE__ */ React.createElement("div", { className: "footer-bottom" }, /* @__PURE__ */ React.createElement("span", null, "\xA9 ", (/* @__PURE__ */ new Date()).getFullYear(), " Caf\xE9 Fausse"), /* @__PURE__ */ React.createElement("span", null, "1234 Culinary Ave, Washington, D.C."), /* @__PURE__ */ React.createElement("a", { href: "tel:+12025554567" }, "(202) 555-4567"), /* @__PURE__ */ React.createElement("span", null, "Made for lingering.")));
}
ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App, null));
