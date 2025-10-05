// Helper to escape HTML for safe insertion into generated file
function esc(str){
  if (!str && str !== 0) return '';
  return String(str)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#39;');
}

/* ---------- Dynamic form area helpers ---------- */
const eduList = document.getElementById('eduList');
const certList = document.getElementById('certList');
const skillCatList = document.getElementById('skillCatList');
const projectList = document.getElementById('projectList');
const addEduBtn = document.getElementById('addEdu');
const addCertBtn = document.getElementById('addCert');
const addSkillCatBtn = document.getElementById('addSkillCat');
const addProjectBtn = document.getElementById('addProject');
const downloadBtn = document.getElementById('downloadBtn');

function makeNode(html){
  const tmp = document.createElement('div');
  tmp.innerHTML = html.trim();
  return tmp.firstElementChild;
}

function addEducation(prefill = {}) {
  const node = makeNode(`
    <div class="item-row">
      <div class="fields">
        <input class="edu-degree" placeholder="Degree (e.g. B.E. CSE)" value="${esc(prefill.degree||'')}"/>
        <input class="edu-institute" placeholder="Institute (e.g. VTU)" value="${esc(prefill.institute||'')}"/>
        <input class="edu-years" placeholder="Years or Year (e.g. 2022 - 2026)" value="${esc(prefill.years||'')}"/>
      </div>
      <div>
        <button class="remove-btn" title="Remove">✕</button>
      </div>
    </div>
  `);
  node.querySelector('.remove-btn').addEventListener('click', ()=> node.remove());
  eduList.appendChild(node);
}

function addCertification(prefill = {}) {
  const node = makeNode(`
    <div class="item-row">
      <div class="fields">
        <input class="cert-title" placeholder="Certification / Training (e.g. Frontend Development)" value="${esc(prefill.title||'')}"/>
        <input class="cert-issuer" placeholder="Issuer & date (e.g. IBM | Aug - Sep 2025)" value="${esc(prefill.issuer||'')}"/>
      </div>
      <div>
        <button class="remove-btn" title="Remove">✕</button>
      </div>
    </div>
  `);
  node.querySelector('.remove-btn').addEventListener('click', ()=> node.remove());
  certList.appendChild(node);
}

function addSkillCategory(prefill = {}) {
  const node = makeNode(`
    <div class="item-row">
      <div class="fields">
        <input class="skill-cat-name" placeholder="Category name (e.g. Frontend)" value="${esc(prefill.name||'')}"/>
        <input class="skill-cat-list" placeholder="Skills (comma separated)" value="${esc(prefill.skills||'')}"/>
      </div>
      <div>
        <button class="remove-btn" title="Remove">✕</button>
      </div>
    </div>
  `);
  node.querySelector('.remove-btn').addEventListener('click', ()=> node.remove());
  skillCatList.appendChild(node);
}

function addProject(prefill = {}) {
  const node = makeNode(`
    <div class="item-row">
      <div class="fields">
        <input class="proj-title" placeholder="Project title (e.g. Voice Controlled To-do List)" value="${esc(prefill.title||'')}"/>
        <input class="proj-dates" placeholder="Date range (e.g. Nov 2024 - Feb 2025)" value="${esc(prefill.dates||'')}"/>
        <input class="proj-skills" placeholder="Skills (comma separated)" value="${esc(prefill.skills||'')}"/>
        <textarea class="proj-bullets" rows="3" placeholder="Bullet points (one per line)">${esc(prefill.bullets || '')}</textarea>
      </div>
      <div>
        <button class="remove-btn" title="Remove">✕</button>
      </div>
    </div>
  `);
  node.querySelector('.remove-btn').addEventListener('click', ()=> node.remove());
  projectList.appendChild(node);
}

/* initial sample rows so user sees structure */
addEducation({degree:'B.E. CSE', institute:'VTU', years:'2022 - 2026'});
addCertification({title:'Frontend Development', issuer:'IBM | Aug - Sep 2025'});
addSkillCategory({name:'Frontend', skills:'HTML, CSS (Tailwind), JavaScript, React'});
addSkillCategory({name:'Core Programming', skills:'Java, Python, DSA, SQL'});
addProject({
  title:'Voice Controlled To-do List',
  dates:'Nov 2024 - Feb 2025',
  skills:'HTML5, CSS3, JavaScript',
  bullets:'Voice-based task management using Web Speech API\nResponsive design for mobile and desktop\nCRUD operations with natural language commands'
});

addEduBtn.addEventListener('click', ()=> addEducation());
addCertBtn.addEventListener('click', ()=> addCertification());
addSkillCatBtn.addEventListener('click', ()=> addSkillCategory());
addProjectBtn.addEventListener('click', ()=> addProject());

/* ---------- Gather data from form ---------- */
function gatherData(){
  const data = {};
  data.name = document.getElementById('name').value.trim() || 'Your Name';
  data.role = document.getElementById('role').value.trim() || '';
  data.rolesArr = document.getElementById('roles').value.split(',').map(s=>s.trim()).filter(Boolean);
  data.about = document.getElementById('about').value.trim() || '';
  data.email = document.getElementById('email').value.trim() || '';
  data.linkedin = document.getElementById('linkedin').value.trim() || '';

  data.education = Array.from(document.querySelectorAll('#eduList .item-row')).map(row=>{
    return {
      degree: row.querySelector('.edu-degree').value.trim(),
      institute: row.querySelector('.edu-institute').value.trim(),
      years: row.querySelector('.edu-years').value.trim()
    };
  }).filter(e => e.degree || e.institute);

  data.certs = Array.from(document.querySelectorAll('#certList .item-row')).map(row=>{
    return {
      title: row.querySelector('.cert-title').value.trim(),
      issuer: row.querySelector('.cert-issuer').value.trim()
    };
  }).filter(c => c.title);

  data.skillCats = Array.from(document.querySelectorAll('#skillCatList .item-row')).map(row=>{
    return {
      name: row.querySelector('.skill-cat-name').value.trim(),
      skills: row.querySelector('.skill-cat-list').value.split(',').map(s=>s.trim()).filter(Boolean)
    };
  }).filter(s => s.name);

  data.projects = Array.from(document.querySelectorAll('#projectList .item-row')).map(row=>{
    return {
      title: row.querySelector('.proj-title').value.trim(),
      dates: row.querySelector('.proj-dates').value.trim(),
      skills: row.querySelector('.proj-skills').value.split(',').map(s=>s.trim()).filter(Boolean),
      bullets: row.querySelector('.proj-bullets').value.split('\n').map(l=>l.trim()).filter(Boolean)
    };
  }).filter(p => p.title);

  return data;
}

/* ---------- Preview generation (mirrors downloadable file) ---------- */
const previewContent = document.getElementById('previewContent');
document.getElementById('generatorForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const data = gatherData();
  renderPreview(data);
  downloadBtn.disabled = false;
});

function renderPreview(d){
  const rolesHTML = (d.rolesArr && d.rolesArr.length) ? `<span id="typed-text" class="typewriter"></span>` : '';
  let eduHTML = '';
  if (d.education && d.education.length){
    eduHTML = `<div class="grid md:grid-cols-2 gap-6 text-sm">` + d.education.map(ed=>`
      <div class="card">
        <p class="font-semibold text-white">${esc(ed.degree)}</p>
        <p class="text-gray-400">${esc(ed.institute)}</p>
        <p class="text-xs text-gray-500">${esc(ed.years)}</p>
      </div>
    `).join('') + `</div>`;
  }
  let certHTML = '';
  if (d.certs && d.certs.length){
    certHTML = `<div class="grid md:grid-cols-2 gap-6 text-sm">` + d.certs.map(c=>`
      <div class="card">
        <p class="font-semibold text-white">${esc(c.title)}</p>
        <p class="text-gray-400">${esc(c.issuer)}</p>
      </div>
    `).join('') + `</div>`;
  }

  const skillsHTML = d.skillCats.map(cat=>`
    <div class="card">
      <h4 class="font-bold text-white mb-2">${esc(cat.name)}</h4>
      <ul class="space-y-1 text-gray-400">${cat.skills.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>
    </div>
  `).join('');

  const projectsHTML = d.projects.map(proj=>`
    <div class="card">
      <h3 class="text-xl sm:text-2xl font-bold text-[#38bdf8] mb-1">${esc(proj.title)}</h3>
      <p class="text-xs sm:text-sm text-gray-500 mb-2">${esc(proj.dates)}</p>
      <div class="flex flex-wrap gap-1 sm:gap-2 mb-3">
        ${proj.skills.map(s=>`<span class="px-2 py-0.5 bg-cyan-900/50 text-[#38bdf8] rounded-full text-xs sm:text-sm">${esc(s)}</span>`).join('')}
      </div>
      <ul class="list-disc list-inside text-gray-400 space-y-1 text-xs sm:text-sm">
        ${proj.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  const html = `
    <div id="gen-root">
      <header class="sticky top-0 z-50 bg-[#0d1117]/95 backdrop-blur-sm shadow-md">
        <nav class="container mx-auto px-4 sm:px-6 lg:px-8 py-2 flex justify-between items-center">
          <a href="#home" class="text-lg font-bold text-[#38bdf8] hover:text-white">${esc(d.name)}</a>
          <div class="hidden md:flex space-x-6 text-sm">
            <a href="#about" class="hover:underline">About</a>
            <a href="#skills" class="hover:underline">Skills</a>
            <a href="#projects" class="hover:underline">Projects</a>
            <a href="#contact" class="hover:underline">Contact</a>
          </div>
          <button id="mobile-menu-button" class="md:hidden text-gray-300">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/>
            </svg>
          </button>
        </nav>
      </header>

      <main>
        <section id="home" class="container mx-auto px-4 sm:px-6 lg:px-8 min-h-[50vh] flex items-center justify-center text-center">
          <div class="max-w-3xl py-10">
            <p class="text-base text-[#38bdf8] mb-2">Hello, I'm ${esc(d.name)}</p>
            <h1 class="text-3xl sm:text-5xl font-extrabold text-white mb-3">
              ${esc(d.role || '')} ${rolesHTML}
            </h1>
            <p class="text-base text-gray-400 max-w-2xl mx-auto mb-6">
              ${esc(d.about)}
            </p>
            <a href="#projects" class="btn">View My Work</a>
          </div>
        </section>

        <section id="about" class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 class="section-header mb-8 text-white">About Me</h2>
          <div class="grid md:grid-cols-2 gap-6 text-sm">
            ${eduHTML}
            ${certHTML}
          </div>
        </section>

        <section id="skills" class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 class="section-header mb-8 text-white">Technical Skills</h2>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            ${skillsHTML}
          </div>
        </section>

        <section id="projects" class="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 class="section-header text-3xl sm:text-4xl font-bold mb-12 text-white">Featured Projects</h2>
          <div class="grid md:grid-cols-2 gap-6">
            ${projectsHTML}
          </div>
        </section>

        <section id="contact" class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 class="section-header mb-8 text-white">Get In Touch</h2>
          <div class="card max-w-lg mx-auto text-center p-6">
            <p class="text-sm text-gray-300 mb-4">Let's connect — I'm open to opportunities.</p>
            <div class="space-y-3">
              <a href="mailto:${esc(d.email)}" class="btn block">Send Email</a>
              <a href="${esc(d.linkedin)}" target="_blank" class="btn block bg-gray-700 hover:bg-gray-600 text-white">LinkedIn</a>
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  previewContent.classList.remove('empty');
  previewContent.innerHTML = `
    <div style="height:100%;overflow:auto;padding:8px;background:#0d1117;color:#c9d1d9;border-radius:8px;">
      <div style="max-width:1100px;margin:0 auto;padding:12px;">
        <div style="background:transparent;">
          <!-- place the tailwind-rendered markup inside an iframe-like container by directly injecting the final downloadable HTML's BODY content -->
          <div id="generatedPreview">${html}</div>
        </div>
      </div>
    </div>
  `;

  // Initialize simple typewriter in preview if roles present
  if (d.rolesArr && d.rolesArr.length){
    const typedEl = document.getElementById('typed-text');
    if (typedEl) startTypewriter(typedEl, d.rolesArr);
  }
}

/* ---------- Typewriter for preview ---------- */
function startTypewriter(el, roles){
  el.textContent = '';
  let roleIndex = 0, charIndex = 0, typing = true;
  function tick(){
    if (typing){
      if (charIndex < roles[roleIndex].length){
        el.textContent += roles[roleIndex][charIndex++];
        setTimeout(tick, 80);
      } else {
        typing = false;
        setTimeout(tick, 900);
      }
    } else {
      if (charIndex > 0){
        el.textContent = roles[roleIndex].substring(0, --charIndex);
        setTimeout(tick, 40);
      } else {
        typing = true;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 200);
      }
    }
  }
  tick();
}

/* ---------- Download - produce full .html file ---------- */
downloadBtn.addEventListener('click', ()=>{
  const d = gatherData();
  const fullHTML = buildDownloadHTML(d);
  const blob = new Blob([fullHTML], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(d.name||'Portfolio').replace(/\s+/g,'_')}_Portfolio.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

function buildDownloadHTML(d){
  // Create education HTML
  const eduHTML = (d.education.length) ? d.education.map(ed=>`
    <div><p class="font-semibold text-white">${esc(ed.degree)}</p><p class="text-gray-400">${esc(ed.institute)}</p><p class="text-xs text-gray-500">${esc(ed.years)}</p></div>
  `).join('') : '';

  const certHTML = (d.certs.length) ? d.certs.map(c=>`
    <div><p class="font-semibold text-white">${esc(c.title)}</p><p class="text-gray-400">${esc(c.issuer)}</p></div>
  `).join('') : '';

  const skillsHTML = d.skillCats.map(cat=>`
    <div class="card"><h4 class="font-bold text-white mb-2">${esc(cat.name)}</h4><ul class="space-y-1 text-gray-400">${cat.skills.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>
  `).join('');

  const projectsHTML = d.projects.map(proj=>`
    <div class="card">
      <h3 class="text-xl sm:text-2xl font-bold text-[#38bdf8] mb-1">${esc(proj.title)}</h3>
      <p class="text-xs sm:text-sm text-gray-500 mb-2">${esc(proj.dates)}</p>
      <div class="flex flex-wrap gap-1 sm:gap-2 mb-3">
        ${proj.skills.map(s=>`<span class="px-2 py-0.5 bg-cyan-900/50 text-[#38bdf8] rounded-full text-xs sm:text-sm">${esc(s)}</span>`).join('')}
      </div>
      <ul class="list-disc list-inside text-gray-400 space-y-1 text-xs sm:text-sm">
        ${proj.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  // Roles array string for typewriter
  const rolesJSON = JSON.stringify(d.rolesArr || []);

  // Final HTML with Tailwind CDN and custom CSS (matches your example)
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="description" content="${esc(d.name)} - Portfolio">
  <title>${esc(d.name)} - Portfolio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap" rel="stylesheet">
  <style>
    html { scroll-behavior: smooth; }
    body { font-family: 'Inter', sans-serif; background:#0d1117; color:#c9d1d9; overflow-x:hidden; }
    header nav a { transition: all 0.3s; }
    header nav a:hover { color:#38bdf8; text-decoration:underline; text-shadow:0 0 8px #38bdf8; }
    .section-header { position:relative; display:inline-block; padding-bottom:0.3rem; font-size:1.5rem; }
    .section-header::after { content:''; position:absolute; width:0; height:3px; bottom:0; left:0; background:#38bdf8; border-radius:9999px; transition: width 0.4s ease; }
    .section-header:hover::after { width:40%; }
    .btn { display:inline-block; padding:10px 22px; border-radius:30px; font-weight:600; text-align:center; transition: all 0.3s; background: linear-gradient(90deg, #06b6d4, #3b82f6); background-size:200%; color:#0d1117; }
    .btn:hover { background-position:right; transform:translateY(-3px); color:#fff; box-shadow:0 0 10px rgba(56,189,248,0.4); }
    .card { background: rgba(30,41,59,0.7); backdrop-filter:blur(10px); padding:1.5rem; border-radius:15px; border:1px solid transparent; transition: all 0.4s ease; }
    .card:hover { transform: translateY(-8px) scale(1.02); border:1px solid #38bdf8; box-shadow:0 0 20px rgba(56,189,248,0.3); }
    .highlight-link { text-decoration:underline; color:#38bdf8; font-weight:600; transition: all 0.3s; }
    .highlight-link:hover { color:#0ea5e9; text-shadow:0 0 5px #38bdf8; }
    .typewriter { display:inline-block; border-right: 2px solid #38bdf8; animation: blink 0.7s infinite; white-space: nowrap; overflow: hidden; }
    @keyframes blink { 0%,100% { border-color:#38bdf8; } 50% { border-color:transparent; } }
    @keyframes fillSkill { from{width:0;} to{width:var(--skill-level);} }
    .skill-bar-fill { animation: fillSkill 1s ease-out forwards; height:10px; background:#38bdf8; border-radius:30px; display:block; }
    footer { text-align:center; padding:2rem; background:#161b22; color:#94a3b8; margin-top:4rem; }
    * { transition: all 0.3s ease; }
  </style>
</head>
<body class="antialiased">
  <!-- Navbar -->
  <header class="sticky top-0 z-50 bg-[#0d1117]/95 backdrop-blur-sm shadow-md">
    <nav class="container mx-auto px-4 sm:px-6 lg:px-8 py-2 flex justify-between items-center">
      <a href="#home" class="text-lg font-bold text-[#38bdf8] hover:text-white">${esc(d.name)}</a>
      <div class="hidden md:flex space-x-6 text-sm">
        <a href="#about" class="hover:underline">About</a>
        <a href="#skills" class="hover:underline">Skills</a>
        <a href="#projects" class="hover:underline">Projects</a>
        <a href="#contact" class="hover:underline">Contact</a>
      </div>
      <button id="mobile-menu-button" class="md:hidden text-gray-300">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/>
        </svg>
      </button>
    </nav>
    <div id="mobile-menu" class="hidden md:hidden bg-[#0d1117] px-2 pt-2 pb-3">
      <a href="#about" class="block px-3 py-1 text-sm hover:underline">About</a>
      <a href="#skills" class="block px-3 py-1 text-sm hover:underline">Skills</a>
      <a href="#projects" class="block px-3 py-1 text-sm hover:underline">Projects</a>
      <a href="#contact" class="block px-3 py-1 text-sm hover:underline">Contact</a>
    </div>
  </header>

  <main>
    <!-- Home -->
    <section id="home" class="container mx-auto px-4 sm:px-6 lg:px-8 min-h-[70vh] flex items-center justify-center text-center">
      <div class="max-w-3xl py-10">
        <p class="text-base text-[#38bdf8] mb-2">Hello, I'm ${esc(d.name)}</p>
        <h1 class="text-3xl sm:text-5xl font-extrabold text-white mb-3">
          ${esc(d.role)} <span class="text-[#38bdf8]"><span id="typed-text" class="typewriter"></span></span>
        </h1>
        <p class="text-base text-gray-400 max-w-2xl mx-auto mb-6">
          ${esc(d.about)}
        </p>
        <a href="#projects" class="btn">View My Work</a>
      </div>
    </section>

    <!-- About -->
    <section id="about" class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 class="section-header mb-8 text-white">Education --- & --- Certifications</h2>
      <div class="grid md:grid-cols-2 gap-6 text-sm">
        <!-- Education -->
        <div>
          ${eduHTML}
        </div>

        <!-- Certifications -->
        <div>
          ${certHTML}
        </div>
      </div>
    </section>

    <!-- Skills -->
    <section id="skills" class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 class="section-header mb-8 text-white">Technical Skills</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        ${skillsHTML}
      </div>
    </section>

    <!-- Projects -->
    <section id="projects" class="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h2 class="section-header text-3xl sm:text-4xl font-bold mb-12 text-white">Featured Projects</h2>
      <div class="grid md:grid-cols-2 gap-6">
        ${projectsHTML}
      </div>
    </section>

    <!-- Contact -->
    <section id="contact" class="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 class="section-header mb-8 text-white">Get In Touch</h2>
      <div class="card max-w-lg mx-auto text-center p-6">
        <p class="text-sm text-gray-300 mb-4">Seeking opportunities. Let's build something scalable!</p>
        <div class="space-y-3">
          <a href="mailto:${esc(d.email)}" class="btn block">Send Email</a>
          <a href="${esc(d.linkedin)}" target="_blank" class="btn block bg-gray-700 hover:bg-gray-600 text-white">LinkedIn</a>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <p>&copy; ${new Date().getFullYear()}. ${esc(d.name)}. Built with HTML, CSS & JavaScript.</p>
  </footer>

  <script>
    // Mobile menu toggle
    const menuBtn = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    menuBtn && menuBtn.addEventListener('click', ()=> mobileMenu.classList.toggle('hidden'));

    // Typewriter
    const roles = ${rolesJSON};
    (function typewriter(){
      const el = document.getElementById('typed-text');
      if (!el || !roles || roles.length===0) return;
      let roleIndex=0,charIndex=0,typing=true;
      function tick(){
        if (typing){
          if (charIndex < roles[roleIndex].length){
            el.textContent += roles[roleIndex][charIndex++];
            setTimeout(tick,80);
          } else {
            typing=false; setTimeout(tick,900);
          }
        } else {
          if (charIndex>0){
            el.textContent = roles[roleIndex].substring(0,--charIndex);
            setTimeout(tick,40);
          } else {
            typing=true; roleIndex=(roleIndex+1)%roles.length;
            setTimeout(tick,200);
          }
        }
      }
      tick();
    })();
  </script>
</body>
</html>`;
}

/* END */
