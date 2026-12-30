let portfolio = null;
const defaultUi = {
  navHome:"Beranda", navAbout:"Tentang Saya", navSkills:"Keahlian", navProjects:"Portofolio", navEducation:"Pendidikan", navContact:"Kontak",
  menuOpen:"Buka menu", menuClose:"Tutup menu", heroPortfolio:"Lihat Portofolio", heroContact:"Hubungi Saya", scrollDown:"Gulir ke bawah",
  contactNameLabel:"Nama", contactNamePlaceholder:"Nama kamu", contactMessageLabel:"Pesan", contactMessagePlaceholder:"Tulis pesanmu di sini",
  contactSubmit:"Kirim lewat WhatsApp", contactError:"Isi nama dan pesan terlebih dahulu.", whatsappChat:"Chat via WhatsApp",
  whatsappIntro:"Halo {name}, saya", whatsappView:"melihat portofolio Anda.", projectDetail:"Lihat detail", projectEnlarge:"Perbesar", projectPhoto:"foto",
  modalClose:"Tutup", toTop:"Kembali ke atas", loader:"Memuat portofolio…", loadError:"Portfolio belum dapat dimuat.",
  adminSmall:"Area Pemilik", adminButton:"Masuk Panel Admin"
};

async function loadPortfolio() {
  try {
    let data = null;
    const isGitHubPages = location.hostname.endsWith("github.io");

    if (!isGitHubPages) {
      try {
        const response = await fetch("portfolio.php?v=" + Date.now());
        if (response.ok) {
          const payload = await response.json();
          if (payload.ok) data = payload.data;
        }
      } catch (error) {
        data = null;
      }
    }

    if (!data) {
      const response = await fetch("data.json?v=" + Date.now());
      if (!response.ok) throw new Error("Gagal memuat data portfolio");
      data = await response.json();
    }

    portfolio = data;
    renderPortfolio(portfolio);
  } catch (error) {
    document.querySelector("#loader p").textContent = defaultUi.loadError;
    document.querySelector("#loader").classList.add("hide");
  }
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value == null ? "" : String(value);
  return element.innerHTML;
}

function typeText(element, text) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = '"' + text + '"';
    return;
  }
  element.textContent = "";
  element.classList.add("typing-caret");
  let index = 0;
  const full = '"' + text + '"';
  const timer = setInterval(() => {
    index += 1;
    element.textContent = full.slice(0, index);
    if (index >= full.length) {
      clearInterval(timer);
      setTimeout(() => element.classList.remove("typing-caret"), 700);
    }
  }, 24);
}

function initExperience() {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer:fine)").matches;

  if (!reduceMotion) {
    const particleLayer = document.createElement("div");
    particleLayer.className = "particles";
    particleLayer.setAttribute("aria-hidden", "true");
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 34; i += 1) {
      const particle = document.createElement("i");
      particle.className = "particle";
      particle.style.left = (Math.random() * 100).toFixed(2) + "%";
      particle.style.setProperty("--x", (Math.random() * 80 - 40).toFixed(0) + "px");
      particle.style.setProperty("--sway", (Math.random() * 130 - 65).toFixed(0) + "px");
      particle.style.setProperty("--duration", (12 + Math.random() * 17).toFixed(1) + "s");
      particle.style.setProperty("--delay", (-Math.random() * 22).toFixed(1) + "s");
      fragment.appendChild(particle);
    }
    particleLayer.appendChild(fragment);
    document.body.prepend(particleLayer);
  }

  if (finePointer && !reduceMotion) {
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    document.body.append(dot, ring);
    let mouseX = innerWidth / 2;
    let mouseY = innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    document.addEventListener("mousemove", event => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });
    function follow() {
      ringX += (mouseX - ringX) * .14;
      ringY += (mouseY - ringY) * .14;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    }
    follow();
    document.querySelectorAll("a, button, input, textarea, .project-card, .info-card, .skill-card").forEach(element => {
      element.addEventListener("mouseenter", () => ring.classList.add("hover"));
      element.addEventListener("mouseleave", () => ring.classList.remove("hover"));
      element.addEventListener("mousedown", () => ring.classList.add("press"));
      element.addEventListener("mouseup", () => ring.classList.remove("press"));
    });
  }

  document.querySelectorAll(".btn,.admin-entry,.to-top").forEach(button => {
    button.addEventListener("click", event => {
      button.classList.remove("ripple");
      void button.offsetWidth;
      button.classList.add("ripple");
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--ripple-x", event.clientX - rect.left + "px");
      button.style.setProperty("--ripple-y", event.clientY - rect.top + "px");
    });
    if (finePointer && !reduceMotion) {
      button.addEventListener("mousemove", event => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate(${x * .08}px, ${y * .08}px)`;
      });
      button.addEventListener("mouseleave", () => { button.style.transform = ""; });
    }
  });

  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".project-card").forEach(card => {
      card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 6}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }
}

function renderPortfolio(data) {
  const ui = { ...defaultUi, ...(data.ui || {}) };
  document.title = data.profile.name + " | Portofolio";
  document.querySelector("#logo").innerHTML = escapeHtml(data.profile.logo) + "<span>.</span>";
  document.querySelector("#heroHello").textContent = data.profile.hello;
  const nameParts = data.profile.name.trim().split(/\s+/);
  const splitAt = nameParts.length > 1 ? Math.ceil(nameParts.length / 2) : nameParts.length;
  const nameLines = [nameParts.slice(0, splitAt).join(" "), nameParts.slice(splitAt).join(" ")].filter(Boolean);
  document.querySelector("#heroName").innerHTML = nameLines.map(line => '<span class="name-line"><span>' + escapeHtml(line.toUpperCase()) + '</span></span>').join("");
  document.querySelector("#heroRole").textContent = data.profile.role;
  document.querySelector("#heroHello").classList.add("hero-entrance");
  document.querySelector("#heroName").classList.add("hero-entrance", "delay");
  document.querySelector("#heroRole").classList.add("hero-entrance", "delay");
  document.querySelector("#heroTagline").classList.add("hero-entrance", "delay2");
  document.querySelector(".hero-actions").classList.add("hero-entrance", "delay2");
  document.querySelector(".hero-photo").classList.add("hero-entrance", "delay2");
  typeText(document.querySelector("#heroTagline"), data.profile.tagline);
  document.querySelector("#footerName").textContent = data.profile.name;
  document.querySelector("#heroImage").src = data.profile.heroImage;
  document.querySelector("#heroImage").alt = "Foto profil " + data.profile.name;

  document.querySelector("#aboutTitle").textContent = data.about.title;
  document.querySelector("#aboutImage").src = data.about.image;
  document.querySelector("#aboutImage").alt = data.profile.name;
  document.querySelector("#aboutParagraphs").innerHTML = data.about.paragraphs.map(p => "<p>" + escapeHtml(p) + "</p>").join("");
  document.querySelector("#aboutCards").innerHTML = data.about.cards.map(card =>
    '<div class="info-card"><i class="' + escapeHtml(card.icon) + '"></i><h3>' + escapeHtml(card.title) + '</h3><p>' + escapeHtml(card.text) + '</p></div>'
  ).join("");

  document.querySelector("#skillsTitle").textContent = data.skills.title;
  document.querySelector("#skillsSubtitle").textContent = data.skills.subtitle;
  document.querySelector("#skillsGrid").innerHTML = data.skills.items.map(skill =>
    '<article class="skill-card reveal"><i class="' + escapeHtml(skill.icon) + '"></i><h3>' + escapeHtml(skill.title) + '</h3><div class="bar"><span data-level="' + Number(skill.level) + '"></span></div><small>' + Number(skill.level) + '%</small></article>'
  ).join("");

  document.querySelector("#projectsTitle").textContent = data.projects.title;
  document.querySelector("#projectsGrid").innerHTML = data.projects.items.map(project => {
    const gallery = Array.isArray(project.gallery) && project.gallery.length ? project.gallery : [project.image];
    const type = project.type || (project.title.includes("Ayam") ? "chicken" : project.title.includes("CCTV") ? "cctv" : project.title.includes("Sanggar") ? "sanggar" : "");
    const galleryClass = type ? " " + type + "-gallery" : "";
    let imageContent;
    if (gallery.length > 1 && project.wide) {
      if (type === "sanggar") {
        imageContent = '<div class="sanggar-logo-badge"><img src="' + escapeHtml(gallery[0]) + '" alt="Logo ' + escapeHtml(project.title) + '"></div><button type="button" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(gallery[1]) + '" aria-label="' + escapeHtml(ui.projectEnlarge + " " + project.title) + '"><img src="' + escapeHtml(gallery[1]) + '" alt="' + escapeHtml(project.title) + '" loading="lazy"></button>';
      } else {
        imageContent = gallery.map((image, index) =>
          '<button type="button" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(image) + '" aria-label="' + escapeHtml(ui.projectEnlarge + " " + ui.projectPhoto + " " + project.title + " " + (index + 1)) + '"><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(project.title) + ' ' + (index + 1) + '" loading="lazy"></button>'
        ).join("");
      }
    } else {
      imageContent = '<button type="button" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(project.image) + '" aria-label="' + escapeHtml(ui.projectEnlarge + " " + project.title) + '"><img src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.title) + '" loading="lazy"></button>';
    }
    return '<article class="project-card reveal' + (project.wide ? ' project-card-wide' : '') + '"><div class="project-img' + galleryClass + '">' + imageContent + '</div><div class="project-body"><h3>' + escapeHtml(project.title) + '</h3><p>' + escapeHtml(project.description) + '</p><button class="btn-link" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(project.image) + '">' + escapeHtml(ui.projectDetail) + ' <i class="fa-solid fa-arrow-right"></i></button></div></article>';
  }).join("");

  document.querySelector("#educationTitle").textContent = data.education.title;
  document.querySelector("#educationIcon").className = data.education.icon;
  document.querySelector("#educationItems").innerHTML = data.education.items.map(item =>
    "<li><span>" + escapeHtml(item.label) + "</span> " + escapeHtml(item.value) + "</li>"
  ).join("");

  document.querySelector("#contactTitle").textContent = data.contact.title;
  document.querySelector("#contactDescription").textContent = data.contact.description;
  const wa = "https://wa.me/" + data.contact.whatsapp;
  const waIntro = ui.whatsappIntro.replace("{name}", data.profile.name);
  document.querySelector("#waButton").href = wa + "?text=" + encodeURIComponent(waIntro + " " + ui.whatsappView);
  document.querySelector("#contactList").innerHTML =
    '<li><i class="fa-solid fa-user"></i> ' + escapeHtml(data.profile.name) + '</li>' +
    '<li><i class="fa-brands fa-whatsapp"></i> <a href="' + wa + '" target="_blank" rel="noopener">+' + escapeHtml(data.contact.whatsapp) + '</a></li>' +
    '<li><i class="fa-solid fa-envelope"></i> <a href="mailto:' + escapeHtml(data.contact.email) + '">' + escapeHtml(data.contact.email) + '</a></li>' +
    '<li><i class="fa-brands fa-instagram"></i> <a href="https://instagram.com/' + escapeHtml(data.contact.instagram) + '" target="_blank" rel="noopener">@' + escapeHtml(data.contact.instagram) + '</a></li>' +
    '<li><i class="fa-brands fa-tiktok"></i> <a href="https://www.tiktok.com/@' + escapeHtml(data.contact.tiktok) + '" target="_blank" rel="noopener">@' + escapeHtml(data.contact.tiktok) + '</a></li>';
  document.querySelector("#footerText").textContent = data.footer;
  document.querySelector("#footerSocial").innerHTML =
    '<a href="mailto:' + escapeHtml(data.contact.email) + '" aria-label="Email"><i class="fa-solid fa-envelope"></i></a>' +
    '<a href="https://instagram.com/' + escapeHtml(data.contact.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>' +
    '<a href="https://www.tiktok.com/@' + escapeHtml(data.contact.tiktok) + '" target="_blank" rel="noopener" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>' +
    '<a href="https://wa.me/' + escapeHtml(data.contact.whatsapp) + '" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>';
  document.querySelector("#navHome").textContent = ui.navHome;
  document.querySelector("#navAbout").textContent = ui.navAbout;
  document.querySelector("#navSkills").textContent = ui.navSkills;
  document.querySelector("#navProjects").textContent = ui.navProjects;
  document.querySelector("#navEducation").textContent = ui.navEducation;
  document.querySelector("#navContact").textContent = ui.navContact;
  document.querySelector("#heroPortfolioButton").textContent = ui.heroPortfolio;
  document.querySelector("#heroContactButton").textContent = ui.heroContact;
  document.querySelector("#scrollHint").setAttribute("aria-label", ui.scrollDown);
  document.querySelector("#contactNameLabel").textContent = ui.contactNameLabel;
  document.querySelector("#fName").placeholder = ui.contactNamePlaceholder;
  document.querySelector("#contactMessageLabel").textContent = ui.contactMessageLabel;
  document.querySelector("#fMsg").placeholder = ui.contactMessagePlaceholder;
  document.querySelector("#contactSubmitText").textContent = ui.contactSubmit;
  document.querySelector("#waButtonText").textContent = ui.whatsappChat;
  document.querySelector("#modalClose").setAttribute("aria-label", ui.modalClose);
  document.querySelector("#toTop").setAttribute("aria-label", ui.toTop);
  document.querySelector("#navToggle").setAttribute("aria-label", ui.menuOpen);
  document.querySelector("#loader p").textContent = ui.loader;
  document.querySelector("#adminEntrySmall").textContent = ui.adminSmall;
  document.querySelector("#adminEntryText").textContent = ui.adminButton;

  setupDynamicInteractions(ui);
  initExperience();
  window.dispatchEvent(new Event("portfolio:ready"));
  setTimeout(() => document.querySelector("#loader").classList.add("hide"), 350);
}

function setupDynamicInteractions(ui) {
  const adminEntry = document.querySelector("#adminEntry");
  if (location.hostname.endsWith("github.io")) adminEntry.hidden = true;
  else adminEntry.hidden = false;

  const navbar = document.querySelector("#navbar");
  const navMenu = document.querySelector("#navMenu");
  const navToggle = document.querySelector("#navToggle");
  const toTop = document.querySelector("#toTop");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const mobile = matchMedia("(max-width:820px)").matches;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  navToggle.onclick = () => {
    const open = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open);
    navToggle.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    navToggle.setAttribute("aria-label", open ? ui.menuClose : ui.menuOpen);
  };
  navLinks.forEach(link => link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.querySelector("i").className = "fa-solid fa-bars";
    navToggle.setAttribute("aria-label", ui.menuOpen);
  }));
  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
    toTop.classList.toggle("show", window.scrollY > 500);
    let current = "beranda";
    sections.forEach(sec => { if (window.scrollY >= sec.offsetTop - 120) current = sec.id; });
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (mobile && !reduceMotion) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const heroPhoto = document.querySelector(".hero-photo");
        const hero = document.querySelector(".hero");
        const amount = Math.min(window.scrollY, hero.offsetHeight);
        if (heroPhoto && amount < hero.offsetHeight) {
          heroPhoto.style.setProperty("--parallax", `${amount * .045}px`);
        }
        ticking = false;
      });
    }, { passive:true });
  }
  toTop.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    const bar = entry.target.querySelector(".bar span");
    if (bar) bar.style.width = bar.dataset.level + "%";
    observer.unobserve(entry.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

  const modal = document.querySelector("#modal");
  const modalImg = document.querySelector("#modalImg");
  const modalTitle = document.querySelector("#modalTitle");
  const modalDesc = document.querySelector("#modalDesc");
  let lastFocus = null;
  function openModal(button) {
    lastFocus = button;
    modalImg.src = button.dataset.img;
    modalImg.alt = button.dataset.open;
    modalTitle.textContent = button.dataset.open;
    modalDesc.textContent = button.dataset.desc;
    modalDesc.parentElement.classList.toggle("empty", !button.dataset.desc);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.querySelector("#modalClose").focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => openModal(button)));
  document.querySelector("#modalClose").onclick = closeModal;
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

  if (mobile) {
    document.querySelectorAll(".project-card,.info-card,.skill-card,.btn").forEach(element => {
      element.addEventListener("touchstart", () => element.classList.add("touch-active"), { passive:true });
      element.addEventListener("touchend", () => setTimeout(() => element.classList.remove("touch-active"), 120), { passive:true });
      element.addEventListener("touchcancel", () => element.classList.remove("touch-active"), { passive:true });
    });
  }

  document.querySelector("#contactForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.querySelector("#fName").value.trim();
    const message = document.querySelector("#fMsg").value.trim();
    const error = document.querySelector("#formError");
    if (!name || !message) { error.textContent = ui.contactError; return; }
    error.textContent = "";
    const intro = ui.whatsappIntro.replace("{name}", portfolio.profile.name);
    const text = intro + " " + name + ". " + message;
    window.open("https://wa.me/" + portfolio.contact.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    event.target.reset();
  });
}

loadPortfolio();
