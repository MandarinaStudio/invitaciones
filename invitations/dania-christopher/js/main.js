let invitation = null;
let gallerySwiper = null;

const asset = (path) => new URL(path, window.location.href).href;

function setText(id, value = "") {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function hideSection(id) {
  document.getElementById(id)?.remove();
}

function sectionEnabled(name) {
  return invitation?.[name]?.enabled !== false;
}

function setSectionBackgrounds() {
  const backgrounds = invitation.sectionBackgrounds || {};

  document
    .querySelectorAll(
      "#welcome, #hero, #story, #image1, #details, #dressCode, #schedules, #activities, #rsvp, #image2, #gallery, #gift, #eventFooter",
    )
    .forEach((section) => {
      const image = backgrounds[section.id] || invitation.background;
      const background = `url("${asset(`img/${image}`)}")`;

      section.style.setProperty("--section-background", background);

      if (section.id === "welcome" || section.id === "hero") {
        section.style.backgroundImage = background;
      }
    });
}

function renderActivities() {
  if (!sectionEnabled("activities")) {
    hideSection("activities");
    return;
  }

  setText("activitiesTitle", invitation.activities.sectionTitle);
  const grid = document.getElementById("activitiesGrid");
  if (!grid) return;

  const icons = {
    Inflable: "🏰",
    Pintacaritas: "🎨",
    Pizza: "🍕",
    Piñata: "🪅",
    Pastel: "🎂",
  };

  grid.replaceChildren();
  (invitation.activities.items || []).forEach((activity) => {
    const card = document.createElement("div");
    card.className = "activity-card";
    card.innerHTML = `<span>${icons[activity] || "🎉"}</span><h3>${activity}</h3>`;
    grid.appendChild(card);
  });
}

function renderVenues() {
  const grid = document.getElementById("venuesGrid");
  if (!grid) return;

  const locations = invitation.venue.locations?.length
    ? invitation.venue.locations
    : [{
        title: invitation.venue.name,
        address: invitation.venue.address,
        maps: invitation.venue.maps,
        buttonText: "Cómo llegar",
      }];

  grid.replaceChildren();
  locations.forEach((location) => {
    const card = document.createElement("article");
    card.className = "detail-card mie-card venue-card";

    const title = document.createElement("h3");
    title.textContent = location.title;
    const address = document.createElement("p");
    address.textContent = location.address;
    const link = document.createElement("a");
    link.className = "primary-button";
    link.href = location.maps;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = location.buttonText || "Cómo llegar";

    card.append(title, address, link);
    grid.appendChild(card);
  });
}

function renderGallery() {
  const section = document.getElementById("gallery");
  const gallery = invitation.gallery;

  if (!section || !sectionEnabled("gallery") || !gallery.images?.length) {
    hideSection("gallery");
    return;
  }

  setText("galleryTitle", gallery.sectionTitle);
  setText("gallerySubtitle", gallery.subtitle);

  const wrapper = document.getElementById("galleryWrapper");
  wrapper.replaceChildren();
  wrapper.className = `swiper-wrapper gallery-${gallery.layout || "portrait"}`;

  gallery.images.forEach((image) => {
    const slide = document.createElement("div");
    slide.className = "swiper-slide";
    const picture = document.createElement("img");
    picture.src = asset(`img/gallery/${image}`);
    picture.loading = "lazy";
    picture.alt = "Galería";
    slide.appendChild(picture);
    wrapper.appendChild(slide);
  });

  if (gallerySwiper) gallerySwiper.destroy(true, true);
  if (typeof Swiper !== "undefined") {
    gallerySwiper = new Swiper(".gallerySwiper", {
      loop: Boolean(gallery.loop && gallery.images.length >= 3),
      autoplay: gallery.autoplay ? { delay: gallery.delay || 3500 } : false,
      centeredSlides: true,
      spaceBetween: 20,
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
        enabled: gallery.images.length > 1,
      },
    });
  }
}

function formatCalendarDate(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function downloadCalendar(event) {
  event.preventDefault();
  const start = new Date(invitation.eventDate);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const location = `${invitation.venue?.name || ""}, ${invitation.venue?.address || ""}`;
  const escape = (value) => String(value).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Mandarina Design//Invitaciones//ES\nBEGIN:VEVENT\nUID:${Date.now()}@mandarinadesign.cr\nDTSTAMP:${formatCalendarDate(new Date())}\nDTSTART:${formatCalendarDate(start)}\nDTEND:${formatCalendarDate(end)}\nSUMMARY:${escape(invitation.title)}\nLOCATION:${escape(location)}\nDESCRIPTION:${escape(invitation.subtitle)}\nEND:VEVENT\nEND:VCALENDAR`;
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  link.href = url;
  link.download = "evento.ics";
  link.click();
  URL.revokeObjectURL(url);
}

function renderEventFooter() {
  if (!sectionEnabled("eventFooter")) {
    hideSection("eventFooter");
    return;
  }

  setText("eventFooterTitle", invitation.eventFooter.sectionTitle);
  setText("eventFooterSubtitle", invitation.eventFooter.subtitle);

  const eventDate = new Date(invitation.eventDate);
  setText(
    "eventFooterDate",
    eventDate.toLocaleDateString("es-CR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  );
  setText(
    "eventFooterTime",
    eventDate.toLocaleTimeString("es-CR", { hour: "numeric", minute: "2-digit" }),
  );

  document.getElementById("calendarButton")?.addEventListener("click", downloadCalendar);
  const mandarinaLink = document.getElementById("mandarinaLink");
  if (mandarinaLink) mandarinaLink.href = "https://wa.me/50687051571";
}

function startCountdown(eventDate) {
  const elements = ["days", "hours", "minutes", "seconds"].map((id) => document.getElementById(id));

  const update = () => {
    const difference = new Date(eventDate).getTime() - Date.now();
    const values = difference > 0
      ? [
          Math.floor(difference / 86400000),
          Math.floor((difference % 86400000) / 3600000),
          Math.floor((difference % 3600000) / 60000),
          Math.floor((difference % 60000) / 1000),
        ]
      : [0, 0, 0, 0];

    elements.forEach((element, index) => {
      element.textContent = String(values[index]).padStart(2, "0");
    });

    if (difference <= 0) clearInterval(interval);
  };

  update();
  const interval = setInterval(update, 1000);
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("show");
    });
  }, { threshold: 0.05 });

  document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
}

function initDecorations() {
  const container = document.getElementById("decorations");
  if (!container) return;
  const items = ["♠", "♥", "♦", "♣"];

  setInterval(() => {
    const decoration = document.createElement("div");
    decoration.className = "decoration";
    decoration.textContent = items[Math.floor(Math.random() * items.length)];
    decoration.style.left = `${Math.random() * 100}vw`;
    decoration.style.fontSize = `${18 + Math.random() * 15}px`;
    decoration.style.animation = `floatUp ${10 + Math.random() * 8}s linear forwards`;
    container.appendChild(decoration);
    setTimeout(() => decoration.remove(), 18000);
  }, 2500);
}

function enterInvitation() {
  document.getElementById("hero").classList.add("active");
  document.getElementById("welcome").classList.add("fade-out");

  setTimeout(() => {
    document.getElementById("welcome").style.display = "none";
    document.body.classList.remove("lock");

    ["story", "image1", "details",  "dressCode", "schedules", "activities", "rsvp", "image2", "gallery", "gift", "eventFooter"].forEach((id) => {
      const section = document.getElementById(id);
      if (section) section.style.display = "block";
    });

    document.querySelector("footer")?.classList.add("visible");
    initReveal();
    initDecorations();
    const music = document.getElementById("bgMusic");
    music.volume = 0.35;
    music.play().catch(() => {});
  }, 400);
}

async function init() {
  document.body.classList.add("lock");

  try {
    const response = await fetch("config/invitation.json");
    if (!response.ok) throw new Error("No se encontró la invitación.");
    invitation = await response.json();
  } catch (error) {
    console.error(error);
    document.body.classList.remove("lock");
    return;
  }

  document.body.dataset.theme = invitation.theme || "classic";
  document.body.dataset.titleFont = invitation.titleFont || "";
  document.title = invitation.title || document.title;
  setSectionBackgrounds();
  document.getElementById("pageBackground").style.backgroundImage = `url("${asset(`img/${invitation.background}`)}")`;
  setText("eventTitle", invitation.welcomeTitle || invitation.title);
  setText("heroTitle", invitation.heroTitle || invitation.title);
  setText("heroDate", invitation.subtitle);

  const envelope = document.getElementById("welcomeEnvelopeImage");
  if (envelope && invitation.envelope) envelope.src = asset(`img/${invitation.envelope}`);

  if (sectionEnabled("story")) {
    setText("storySubtitle", invitation.story.subtitle);
    setText("storyTitle", invitation.story.title);
    setText("storyText", invitation.story.text);
  } else {
    hideSection("story");
  }

  if (invitation.imageSections?.image1) document.getElementById("imageSection1").src = asset(`img/${invitation.imageSections.image1}`);
  else hideSection("image1");
  if (invitation.imageSections?.image2) document.getElementById("imageSection2").src = asset(`img/${invitation.imageSections.image2}`);
  else hideSection("image2");

  if (sectionEnabled("venue")) {
    setText("detailsTitle", invitation.venue.sectionTitle);
    renderVenues();
  } else hideSection("details");

   if (sectionEnabled("schedules")) {
    setText("schedulesTitle", invitation.schedules.sectionTitle);
    setText("schedulesSubtitle", invitation.schedules.title);
    setText("schedulesDescription", invitation.schedules.description);
  } else hideSection("schedules");

  if (sectionEnabled("dressCode")) {
    setText("dressCodeTitle", invitation.dressCode.sectionTitle);
    setText("dressTitle", invitation.dressCode.title);
    setText("dressDescription", invitation.dressCode.description);
  } else hideSection("dressCode");

  if (sectionEnabled("rsvp")) setText("rsvpTitle", invitation.rsvp.sectionTitle);
  else hideSection("rsvp");

  if (sectionEnabled("gift")) {
    setText("giftTitle", invitation.gift.sectionTitle);
    setText("giftHead", invitation.gift.sectionHead);
    setText("giftSubtitle", invitation.gift.subtitle);
    const button = document.getElementById("giftButton");
    if (invitation.gift.buttonText && invitation.gift.url) {
      button.textContent = invitation.gift.buttonText;
      button.href = invitation.gift.url;
    } else button.remove();
  } else hideSection("gift");

  renderActivities();
  renderGallery();
  renderEventFooter();
  document.getElementById("bgMusic").src = asset(`audio/${invitation.music}`);
  startCountdown(invitation.eventDate);
}

document.getElementById("enterButton").addEventListener("click", enterInvitation);
document.getElementById("musicButton").addEventListener("click", () => {
  const music = document.getElementById("bgMusic");
  music.paused ? music.play() : music.pause();
  document.getElementById("musicButton").textContent = music.paused ? "🔇" : "🔊";
});
document.getElementById("rsvpButton").addEventListener("click", () => {
  const guest = document.getElementById("guestName").value.trim();
  if (!guest) return alert("Escribe tu nombre.");
  const text = `${invitation.rsvp.message}\n\nNombre: ${guest}`;
  window.open(`https://wa.me/${invitation.rsvp.phone}?text=${encodeURIComponent(text)}`, "_blank");
});

init();
