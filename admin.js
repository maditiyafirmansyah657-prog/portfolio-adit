let data = null;
let currentTab = "profile";
const defaultUi = {
  navHome:"Beranda", navAbout:"Tentang Saya", navSkills:"Keahlian", navProjects:"Portofolio", navEducation:"Pendidikan", navContact:"Kontak",
  menuOpen:"Buka menu", menuClose:"Tutup menu", heroPortfolio:"Lihat Portofolio", heroContact:"Hubungi Saya", scrollDown:"Gulir ke bawah",
  contactNameLabel:"Nama", contactNamePlaceholder:"Nama kamu", contactMessageLabel:"Pesan", contactMessagePlaceholder:"Tulis pesanmu di sini",
  contactSubmit:"Kirim lewat WhatsApp", contactError:"Isi nama dan pesan terlebih dahulu.", whatsappChat:"Chat via WhatsApp",
  whatsappIntro:"Halo {name}, saya", whatsappView:"melihat portofolio Anda.", projectDetail:"Lihat detail", projectEnlarge:"Perbesar", projectPhoto:"foto",
  modalClose:"Tutup", toTop:"Kembali ke atas", loader:"Memuat portofolio…", loadError:"Portfolio belum dapat dimuat.",
  adminSmall:"Area Pemilik", adminButton:"Masuk Panel Admin"
};

const loginView = document.querySelector("#loginView");
const adminView = document.querySelector("#adminView");
const editor = document.querySelector("#editor");
const status = document.querySelector("#status");

document.querySelector("#loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = new FormData(event.target);
  const response = await fetch("admin.php?action=login", { method: "POST", body: form });
  const result = await response.json();
  if (!result.ok) {
    document.querySelector("#loginError").textContent = result.message || "Gagal masuk";
    return;
  }
  location.reload();
});

async function init() {
  if (adminView.hidden) return;
  const response = await fetch("admin.php?action=data");
  if (!response.ok) { location.href = "admin.php?action=logout"; return; }
  const result = await response.json();
  data = result.data;
  data.ui = { ...defaultUi, ...(data.ui || {}) };
  renderTab();
}

function field(label, value, key, type = "text", full = false) {
  const tag = type === "textarea" ? `<textarea data-key="${key}">${escapeHtml(value)}</textarea>` :
    `<input type="${type}" data-key="${key}" value="${escapeHtml(value)}">`;
  return `<div class="field${full ? " full" : ""}"><label>${escapeHtml(label)}</label>${tag}</div>`;
}

function imageField(label, value, key) {
  const projectMatch = key.match(/^projects\.items\.(\d+)/);
  const project = projectMatch ? data.projects.items[Number(projectMatch[1])] : null;
  let previewClass = "preview-default";
  if (key === "profile.heroImage") previewClass = "preview-hero";
  else if (key === "about.image") previewClass = "preview-about";
  else if (project && key.includes(".gallery.")) previewClass = "preview-gallery" + (project.wide ? " preview-wide" : "");
  else if (project) previewClass = "preview-project" + (project.wide ? " preview-wide" : "");
  return `<div class="field full"><label>${escapeHtml(label)}</label><div class="image-row"><input type="text" data-key="${key}" value="${escapeHtml(value)}"><button type="button" class="upload-button" data-upload="${key}"><i class="fa-solid fa-upload"></i> Upload</button></div><div class="image-preview ${previewClass}"><img data-preview="${key}" src="${escapeHtml(value)}" alt="Pratinjau ${escapeHtml(label)}"><span data-preview-fallback="${key}" hidden>Foto tidak dapat dimuat</span></div></div>`;
}

function booleanField(label, value, key) {
  return `<div class="field"><label>${escapeHtml(label)}</label><select data-key="${key}"><option value="1"${value ? " selected" : ""}>Lebar / Tampil besar</option><option value="0"${!value ? " selected" : ""}>Standar</option></select></div>`;
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value == null ? "" : String(value);
  return element.innerHTML;
}

function setByPath(path, value) {
  const keys = path.split(".");
  let target = data;
  keys.slice(0, -1).forEach(key => target = target[key]);
  target[keys[keys.length - 1]] = value;
}

function bindEditor() {
  function updatePreview(key, value) {
    const preview = editor.querySelector(`[data-preview="${key}"]`);
    const fallback = editor.querySelector(`[data-preview-fallback="${key}"]`);
    if (!preview || !fallback) return;
    if (!value) {
      preview.hidden = true;
      fallback.hidden = false;
      fallback.textContent = "Belum ada foto";
      return;
    }
    preview.hidden = false;
    fallback.hidden = true;
    preview.src = value;
  }
  editor.querySelectorAll("[data-key]").forEach(input => {
    input.addEventListener("input", () => {
      let value = input.value;
      if (input.type === "number") value = Number(value);
      if (input.dataset.key.includes(".wide")) value = value === "1" || value === true;
      setByPath(input.dataset.key, value);
      if (input.type === "text" && input.dataset.key.match(/(^|\.)(heroImage|image|gallery)(\.|$)/)) {
        updatePreview(input.dataset.key, value);
      }
    });
  });
  editor.querySelectorAll("[data-upload]").forEach(button => {
    button.addEventListener("click", () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/jpeg,image/png,image/webp,image/gif";
      input.onchange = async () => {
        if (!input.files[0]) return;
        button.disabled = true;
        button.textContent = "Mengupload...";
        const form = new FormData();
        form.append("image", input.files[0]);
        const response = await fetch("admin.php?action=upload", { method: "POST", body: form });
        const result = await response.json();
        if (result.ok) {
          const key = button.dataset.upload;
          const textInput = button.previousElementSibling;
          textInput.value = result.path;
          setByPath(key, result.path);
          updatePreview(key, result.path);
          showStatus("Gambar berhasil diupload.");
        } else showStatus(result.message || "Upload gagal.", true);
        button.disabled = false;
        button.innerHTML = '<i class="fa-solid fa-upload"></i> Upload';
      };
      input.click();
    });
  });
  editor.querySelectorAll("[data-preview]").forEach(preview => {
    const fallback = editor.querySelector(`[data-preview-fallback="${preview.dataset.preview}"]`);
    preview.addEventListener("error", () => {
      preview.hidden = true;
      if (fallback) {
        fallback.hidden = false;
        fallback.textContent = "Foto tidak dapat dimuat";
      }
    });
    preview.addEventListener("load", () => {
      preview.hidden = false;
      if (fallback) fallback.hidden = true;
    });
  });
  editor.querySelectorAll("[data-remove-array]").forEach(button => button.onclick = () => {
    const [section, index] = button.dataset.removeArray.split(":");
    const i = Number(index);
    if (section === "about") data.about.paragraphs.splice(i, 1);
    else if (section === "cards") data.about.cards.splice(i, 1);
    else if (section === "skills") data.skills.items.splice(i, 1);
    else if (section === "projects") data.projects.items.splice(i, 1);
    else if (section === "education") data.education.items.splice(i, 1);
    renderTab();
  });
  editor.querySelectorAll("[data-array-add]").forEach(button => button.onclick = () => {
    const section = button.dataset.arrayAdd;
    if (section === "skills") data.skills.items.push({ icon: "fa-solid fa-star", title: "Keahlian Baru", level: 50 });
    if (section === "projects") data.projects.items.push({ title: "Proyek Baru", description: "Deskripsi singkat", detail: "Detail proyek", image: "assets/images/hero.jpg", wide: false, gallery: ["assets/images/hero.jpg"] });
    if (section === "aboutCards") data.about.cards.push({ icon: "fa-solid fa-star", title: "Judul Baru", text: "Deskripsi baru" });
    if (section === "education") data.education.items.push({ label: "Label", value: "Nilai" });
    if (section === "aboutParagraphs") data.about.paragraphs.push("Paragraf baru");
    renderTab();
  });
}

function renderTab() {
  const titles = { profile: "Profil", about: "Tentang Saya", skills: "Keahlian", projects: "Portofolio", media: "Semua Foto", education: "Pendidikan", contact: "Kontak", ui: "Tampilan" };
  document.querySelector("#tabTitle").textContent = titles[currentTab];

  if (currentTab === "profile") {
    editor.innerHTML = `<div class="panel"><h2>Informasi Utama</h2><div class="grid">
      ${field("Logo / Nama Pendek", data.profile.logo, "profile.logo")}
      ${field("Nama Lengkap", data.profile.name, "profile.name")}
      ${field("Sapaan", data.profile.hello, "profile.hello")}
      ${field("Peran", data.profile.role, "profile.role", "text", true)}
      ${field("Tagline", data.profile.tagline, "profile.tagline", "textarea", true)}
      ${imageField("Foto Hero", data.profile.heroImage, "profile.heroImage")}
      ${field("Teks Footer", data.footer, "footer", "text", true)}
    </div></div>`;
  }
  if (currentTab === "about") {
    editor.innerHTML = `<div class="panel"><h2>Tentang Saya</h2><div class="grid">
      ${field("Judul", data.about.title, "about.title")}
      ${imageField("Foto Profil", data.about.image, "about.image")}
    </div></div>
    <div class="panel"><div class="repeat-header"><h2>Paragraf</h2><button type="button" class="add-button" data-array-add="aboutParagraphs">+ Tambah</button></div>${data.about.paragraphs.map((p, i) => `<div class="item-card"><button type="button" class="remove-button" data-remove-array="about:${i}" title="Hapus"><i class="fa-solid fa-xmark"></i></button>${field("Paragraf " + (i + 1), p, "about.paragraphs." + i, "textarea", true)}</div>`).join("")}</div>
    <div class="panel"><div class="repeat-header"><h2>Kartu Ringkasan</h2><button type="button" class="add-button" data-array-add="aboutCards">+ Tambah</button></div>${data.about.cards.map((card, i) => `<div class="item-card"><button type="button" class="remove-button" data-remove-array="cards:${i}" title="Hapus"><i class="fa-solid fa-xmark"></i></button>${field("Ikon Font Awesome", card.icon, "about.cards." + i + ".icon")}${field("Judul", card.title, "about.cards." + i + ".title")}${field("Deskripsi", card.text, "about.cards." + i + ".text", "textarea", true)}</div>`).join("")}</div>`;
  }
  if (currentTab === "skills") {
    editor.innerHTML = `<div class="panel"><h2>Bagian Keahlian</h2><div class="grid">${field("Judul", data.skills.title, "skills.title")}${field("Keterangan", data.skills.subtitle, "skills.subtitle", "textarea", true)}</div></div>
    <div class="panel"><div class="repeat-header"><h2>Daftar Keahlian</h2><button type="button" class="add-button" data-array-add="skills">+ Tambah</button></div>${data.skills.items.map((item, i) => `<div class="item-card"><button type="button" class="remove-button" data-remove-array="skills:${i}" title="Hapus"><i class="fa-solid fa-xmark"></i></button>${field("Ikon", item.icon, "skills.items." + i + ".icon")}${field("Nama", item.title, "skills.items." + i + ".title")}${field("Tingkat (%)", item.level, "skills.items." + i + ".level", "number")}</div>`).join("")}</div>`;
  }
  if (currentTab === "projects") {
    editor.innerHTML = `<div class="panel"><h2>Bagian Portofolio</h2>${field("Judul", data.projects.title, "projects.title")}</div>
    <div class="panel"><div class="repeat-header"><h2>Daftar Proyek</h2><button type="button" class="add-button" data-array-add="projects">+ Tambah</button></div>${data.projects.items.map((item, i) => {
      const gallery = Array.isArray(item.gallery) ? item.gallery : [item.image];
      const galleryFields = gallery.map((image, g) => imageField("Foto Galeri " + (g + 1), image, "projects.items." + i + ".gallery." + g)).join("");
      return `<div class="item-card wide"><button type="button" class="remove-button" data-remove-array="projects:${i}" title="Hapus"><i class="fa-solid fa-xmark"></i></button>${field("Judul", item.title, "projects.items." + i + ".title")}${imageField("Foto Utama", item.image, "projects.items." + i + ".image")}${field("Deskripsi", item.description, "projects.items." + i + ".description", "textarea")}${field("Detail Modal", item.detail, "projects.items." + i + ".detail", "textarea")}${booleanField("Tampilan Kartu", item.wide, "projects.items." + i + ".wide")}${galleryFields}</div>`;
    }).join("")}</div>`;
  }
  if (currentTab === "media") {
    const media = [
      { label: "Foto Hero / Beranda", key: "profile.heroImage", value: data.profile.heroImage },
      { label: "Foto Tentang Saya", key: "about.image", value: data.about.image }
    ];
    data.projects.items.forEach((project, i) => {
      media.push({ label: "Foto utama — " + project.title, key: "projects.items." + i + ".image", value: project.image });
      if (Array.isArray(project.gallery)) {
        project.gallery.forEach((image, g) => {
          media.push({ label: "Galeri " + (g + 1) + " — " + project.title, key: "projects.items." + i + ".gallery." + g, value: image });
        });
      }
    });
    editor.innerHTML = `<div class="panel"><div class="repeat-header"><h2>Kelola Semua Foto</h2></div><p style="color:#9da9bf;margin:0 0 14px">Upload foto baru untuk setiap posisi. Semua perubahan akan tampil di portfolio setelah disimpan.</p>${media.map(item => `<div class="item-card">${imageField(item.label, item.value, item.key)}</div>`).join("")}</div>`;
  }
  if (currentTab === "education") {
    editor.innerHTML = `<div class="panel"><h2>Pendidikan</h2><div class="grid">${field("Judul", data.education.title, "education.title")}${field("Ikon", data.education.icon, "education.icon")}</div></div>
    <div class="panel"><div class="repeat-header"><h2>Informasi</h2><button type="button" class="add-button" data-array-add="education">+ Tambah</button></div>${data.education.items.map((item, i) => `<div class="item-card"><button type="button" class="remove-button" data-remove-array="education:${i}" title="Hapus"><i class="fa-solid fa-xmark"></i></button>${field("Label", item.label, "education.items." + i + ".label")}${field("Nilai", item.value, "education.items." + i + ".value")}</div>`).join("")}</div>`;
  }
  if (currentTab === "contact") {
    editor.innerHTML = `<div class="panel"><h2>Kontak</h2><div class="grid">${field("Judul", data.contact.title, "contact.title")}${field("Deskripsi", data.contact.description, "contact.description", "textarea", true)}${field("Nomor WhatsApp (62...)", data.contact.whatsapp, "contact.whatsapp")}${field("Email", data.contact.email, "contact.email")}${field("Instagram (tanpa @)", data.contact.instagram, "contact.instagram")}${field("TikTok (tanpa @)", data.contact.tiktok, "contact.tiktok")}</div></div>`;
  }
  if (currentTab === "ui") {
    editor.innerHTML = `<div class="panel"><h2>Menu dan Hero</h2><div class="grid">
      ${field("Menu Beranda", data.ui.navHome, "ui.navHome")}${field("Menu Tentang", data.ui.navAbout, "ui.navAbout")}
      ${field("Menu Keahlian", data.ui.navSkills, "ui.navSkills")}${field("Menu Portofolio", data.ui.navProjects, "ui.navProjects")}
      ${field("Menu Pendidikan", data.ui.navEducation, "ui.navEducation")}${field("Menu Kontak", data.ui.navContact, "ui.navContact")}
      ${field("Tombol Hero Portofolio", data.ui.heroPortfolio, "ui.heroPortfolio")}${field("Tombol Hero Kontak", data.ui.heroContact, "ui.heroContact")}
      ${field("Aria Buka Menu", data.ui.menuOpen, "ui.menuOpen")}${field("Aria Tutup Menu", data.ui.menuClose, "ui.menuClose")}
      ${field("Aria Gulir ke Bawah", data.ui.scrollDown, "ui.scrollDown")}
    </div></div>
    <div class="panel"><h2>Form Kontak dan WhatsApp</h2><div class="grid">
      ${field("Label Nama", data.ui.contactNameLabel, "ui.contactNameLabel")}${field("Placeholder Nama", data.ui.contactNamePlaceholder, "ui.contactNamePlaceholder")}
      ${field("Label Pesan", data.ui.contactMessageLabel, "ui.contactMessageLabel")}${field("Placeholder Pesan", data.ui.contactMessagePlaceholder, "ui.contactMessagePlaceholder")}
      ${field("Tombol Kirim", data.ui.contactSubmit, "ui.contactSubmit")}${field("Pesan Validasi", data.ui.contactError, "ui.contactError", "text", true)}
      ${field("Tombol Chat WhatsApp", data.ui.whatsappChat, "ui.whatsappChat")}${field("Awalan Pesan WhatsApp", data.ui.whatsappIntro, "ui.whatsappIntro", "text", true)}
      ${field("Lanjutan Pesan WhatsApp", data.ui.whatsappView, "ui.whatsappView", "text", true)}
    </div></div>
    <div class="panel"><h2>Detail, Aksesibilitas, dan Admin</h2><div class="grid">
      ${field("Tombol Detail Proyek", data.ui.projectDetail, "ui.projectDetail")}${field("Aria Perbesar", data.ui.projectEnlarge, "ui.projectEnlarge")}
      ${field("Aria Foto", data.ui.projectPhoto, "ui.projectPhoto")}${field("Aria Tutup Modal", data.ui.modalClose, "ui.modalClose")}
      ${field("Aria Kembali ke Atas", data.ui.toTop, "ui.toTop")}${field("Teks Memuat", data.ui.loader, "ui.loader")}
      ${field("Teks Gagal Memuat", data.ui.loadError, "ui.loadError")}${field("Label Kecil Admin", data.ui.adminSmall, "ui.adminSmall")}
      ${field("Tombol Masuk Admin", data.ui.adminButton, "ui.adminButton", "text", true)}
    </div></div>`;
  }
  bindEditor();
}

document.querySelectorAll("#adminNav button").forEach(button => button.onclick = () => {
  document.querySelectorAll("#adminNav button").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  currentTab = button.dataset.tab;
  renderTab();
});

function showStatus(message, error = false) {
  status.textContent = message;
  status.className = "status" + (error ? " error" : "");
  setTimeout(() => { if (status.textContent === message) status.textContent = ""; }, 4000);
}

document.querySelector("#saveButton").addEventListener("click", async () => {
  const saveButton = document.querySelector("#saveButton");
  saveButton.disabled = true;
  try {
    const response = await fetch("admin.php?action=save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    showStatus(result.ok ? "Perubahan berhasil disimpan." : (result.message || "Gagal menyimpan."), !result.ok);
  } catch (error) {
    showStatus("Gagal menyimpan perubahan.", true);
  }
  saveButton.disabled = false;
});

init();
