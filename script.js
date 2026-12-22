let portfolio = null;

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
    document.querySelector("#loader p").textContent = "Portfolio belum dapat dimuat.";
    document.querySelector("#loader").classList.add("hide");
  }
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value == null ? "" : String(value);
  return element.innerHTML;
}

function renderPortfolio(data) {
  document.title = data.profile.name + " | Portofolio";
  document.querySelector("#logo").innerHTML = escapeHtml(data.profile.logo) + "<span>.</span>";
  document.querySelector("#heroHello").textContent = data.profile.hello;
  document.querySelector("#heroName").textContent = data.profile.name.toUpperCase();
  document.querySelector("#heroRole").textContent = data.profile.role;
  document.querySelector("#heroTagline").textContent = '"' + data.profile.tagline + '"';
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
        imageContent = '<div class="sanggar-logo-badge"><img src="' + escapeHtml(gallery[0]) + '" alt="Logo ' + escapeHtml(project.title) + '"></div><button type="button" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(gallery[1]) + '" aria-label="Perbesar ' + escapeHtml(project.title) + '"><img src="' + escapeHtml(gallery[1]) + '" alt="' + escapeHtml(project.title) + '" loading="lazy"></button>';
      } else {
        imageContent = gallery.map((image, index) =>
          '<button type="button" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(image) + '" aria-label="Perbesar foto ' + escapeHtml(project.title) + ' ' + (index + 1) + '"><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(project.title) + ' ' + (index + 1) + '" loading="lazy"></button>'
        ).join("");
      }
    } else {
      imageContent = '<button type="button" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(project.image) + '" aria-label="Perbesar ' + escapeHtml(project.title) + '"><img src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.title) + '" loading="lazy"></button>';
    }
    return '<article class="project-card reveal' + (project.wide ? ' project-card-wide' : '') + '"><div class="project-img' + galleryClass + '">' + imageContent + '</div><div class="project-body"><h3>' + escapeHtml(project.title) + '</h3><p>' + escapeHtml(project.description) + '</p><button class="btn-link" data-open="' + escapeHtml(project.title) + '" data-desc="' + escapeHtml(project.detail) + '" data-img="' + escapeHtml(project.image) + '">Lihat detail <i class="fa-solid fa-arrow-right"></i></button></div></article>';
  }).join("");

  document.querySelector("#educationTitle").textContent = data.education.title;
  document.querySelector("#educationIcon").className = data.education.icon;
  document.querySelector("#educationItems").innerHTML = data.education.items.map(item =>
    "<li><span>" + escapeHtml(item.label) + "</span> " + escapeHtml(item.value) + "</li>"
  ).join("");

  document.querySelector("#contactTitle").textContent = data.contact.title;
  document.querySelector("#contactDescription").textContent = data.contact.description;
  const wa = "https://wa.me/" + data.contact.whatsapp;
  document.querySelector("#waButton").href = wa + "?text=" + encodeURIComponent("Halo " + data.profile.name + ", saya melihat portofolio Anda.");
  document.querySelector("#contactList").innerHTML =
    '<li><i class="fa-solid fa-user"></i> ' + escapeHtml(data.profile.name) + '</li>' +
    '<li><i class="fa-brands fa-whatsapp"></i> <a href="' + wa + '" target="_blank" rel="noopener">+' + escapeHtml(data.contact.whatsapp) + '</a></li>' +
    '<li><i class="fa-solid fa-envelope"></i> <a href="mailto:' + escapeHtml(data.contact.email) + '">' + escapeHtml(data.contact.email) + '</a></li>' +
    '<li><i class="fa-brands fa-instagram"></i> <a href="https://instagram.com/' + escapeHtml(data.contact.instagram) + '" target="_blank" rel="noopener">@' + escapeHtml(data.contact.instagram) + '</a></li>' +
    '<li><i class="fa-brands fa-tiktok"></i> <a href="https://www.tiktok.com/@' + escapeHtml(data.contact.tiktok) + '" target="_blank" rel="noopener">@' + escapeHtml(data.contact.tiktok) + '</a></li>';
  document.querySelector("#footerText").textContent = data.footer;

  setupDynamicInteractions();
  window.dispatchEvent(new Event("portfolio:ready"));
  setTimeout(() => document.querySelector("#loader").classList.add("hide"), 350);
}

function setupDynamicInteractions() {
  const adminEntry = document.querySelector(".admin-entry");
  if (!adminEntry && !location.hostname.endsWith("github.io")) {
    const footerInner = document.querySelector(".footer-inner");
    const link = document.createElement("a");
    link.href = "admin.php";
    link.className = "admin-entry";
    link.innerHTML = '<i class="fa-solid fa-lock"></i><span><small>Area Pemilik</small>Masuk Panel Admin</span><i class="fa-solid fa-arrow-right"></i>';
    footerInner.appendChild(link);
  }

  const navbar = document.querySelector("#navbar");
  const navMenu = document.querySelector("#navMenu");
  const navToggle = document.querySelector("#navToggle");
  const toTop = document.querySelector("#toTop");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  navToggle.onclick = () => {
    const open = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open);
    navToggle.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
  };
  navLinks.forEach(link => link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.querySelector("i").className = "fa-solid fa-bars";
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

  document.querySelector("#contactForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.querySelector("#fName").value.trim();
    const message = document.querySelector("#fMsg").value.trim();
    const error = document.querySelector("#formError");
    if (!name || !message) { error.textContent = "Isi nama dan pesan terlebih dahulu."; return; }
    error.textContent = "";
    const text = "Halo " + portfolio.profile.name + ", saya " + name + ". " + message;
    window.open("https://wa.me/" + portfolio.contact.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    event.target.reset();
  });
}

loadPortfolio();
