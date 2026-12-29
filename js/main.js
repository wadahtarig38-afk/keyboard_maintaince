/* Keyboard Maintenance - standalone copy of this section of the Virtual Medical Imaging Lab. */
const DATA = {
  ultrasound: {
    name: "Ultrasound",
    groups: [
      { label: "Practical Groups", items: [
        { id: 24, title: "Keyboard Maintenance", model: "steps3dKeyboard", content: maintContent("keyboard") }
      ] }
    ]
  }
};

const FIELDS = [
  ["definition", "Definition"],
  ["function", "Function"],
  ["principle", "Working Principle"],
  ["components", "Internal Components"],
  ["relations", "Relation to Other Parts"],
  ["faults", "Faults & Maintenance"],
  ["images", "Images"]
];

const state = { device: "ultrasound", comp: null, field: "definition", query: "" };
const $ = (id) => document.getElementById(id);

/* ---------- اختيار الجهاز ---------- */
function renderDevices() {
  const box = $("deviceTabs");
  box.textContent = "";
  Object.keys(DATA).forEach((key) => {
    const b = document.createElement("button");
    b.textContent = key === "ultrasound" ? "Ultrasound" : "MRI";
    b.className = key === state.device ? "active" : "";
    b.onclick = () => {
      state.device = key;
      state.comp = null;
      unmountModel();
      document.body.dataset.device = key;
      renderDevices(); renderList(); renderInfo();
    };
    box.appendChild(b);
  });
}

/* ---------- قائمة الأجزاء ---------- */
function renderList() {
  const box = $("componentList");
  box.textContent = "";
  const q = state.query.trim().toLowerCase();
  const flat = [].concat(...DATA[state.device].groups.map((g) => g.items));
  const numOf = (c) => (state.device === "ultrasound" ? flat.indexOf(c) + 1 : c.id);   /* ultrasound topics are numbered 1.. in menu order */
  DATA[state.device].groups.forEach((g) => {
    const items = g.items.filter((c) => !q || c.title.toLowerCase().includes(q) || String(c.id) === q || String(numOf(c)) === q);
    if (!items.length) return;
    const h = document.createElement("div");
    h.className = "group-title";
    h.textContent = g.label;
    box.appendChild(h);
    items.forEach((c) => {
      const b = document.createElement("button");
      b.className = "comp-btn" + (state.comp === c ? " active" : "");
      b.innerHTML = '<span class="g"></span><span class="t"></span>';
      b.querySelector(".g").textContent = numOf(c);
      b.querySelector(".t").textContent = c.title;
      if (c.confirmed === false) {
        const w = document.createElement("span");
        w.className = "warn";
        w.textContent = "?";
        w.title = "This topic needs confirmation";
        b.appendChild(w);
      }
      b.onclick = () => selectComp(c);
      box.appendChild(b);
    });
  });
}

function selectComp(c) {
  state.comp = c;
  state.field = ((c.content && c.content.tabs) || FIELDS)[0][0];
  renderList(); renderInfo(); loadVideo(c);
  unmountModel();
  mountSteps("keyboard");
}

function unmountModel() {
  if (stepsModule) stepsModule.detach();
}

/* ---------- Keyboard (24) / Trackball (25) Maintenance: 3D interactive simulation above the educational content ---------- */
let stepsModule = null;
async function mountSteps(kind) {
  const comp = state.comp;
  try {
    stepsModule = stepsModule || await import("./steps3d.js");
    if (state.comp === comp) { stepsModule.attach($("viewer3d"), kind); $("viewer3d").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
  } catch (err) {
    console.error(err);
    $("viewerHint").textContent = "Could not load the 3D steps (check the internet connection and use Live Server).";
  }
}
/* ---------- Keyboard Maintenance: educational content shown under the 3D simulation ----------
   Text follows the original Keyboard & Control Panel Maintenance guide and the Trackball Maintenance material.
   Each menu item is a { html } value rendered by renderInfo(). Function declarations are hoisted, so DATA can call them. */
function maintContent(kind) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const kick = (t) => `<p class="edu-kicker">${esc(t)}</p>`;
  const head = (t, sub) => `<h4 class="edu-h">${esc(t)}</h4>` + (sub ? `<p class="edu-sub">${esc(sub)}</p>` : "");
  const ul = (a) => `<ul class="edu-list">${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const ol = (a) => `<ol class="edu-list">${a.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  const pair = (t, d) => `<b>${esc(t)}:</b> ${esc(d)}`;
  const cards = (a) => `<div class="edu-grid">${a.map((c) => `<div class="edu-card">${c.tag ? `<span class="edu-tag">${esc(c.tag)}</span>` : ""}<b>${esc(c.t)}</b><p>${esc(c.d)}</p></div>`).join("")}</div>`;
  const warn = (t) => `<p class="edu-warn">⚠ ${t}</p>`;
  const note = (t) => `<p class="edu-note">${esc(t)}</p>`;
  const para = (t) => `<p>${esc(t)}</p>`;
  const page = (s) => ({ html: `<div class="edu">${s}</div>` });

  if (kind === "keyboard") {
    const SAFETY = [["Power off and unplug", "Shut down the system and disconnect AC power to prevent electric shock."],
      ["Disconnect transducers", "Remove probes so console disinfectants never contact delicate probe lenses."],
      ["Wear medical gloves", "Protect skin from chemical disinfectants and residual bio-contaminants."],
      ["Use screen lock if supported", "Mindray TE, ME, and Hepatus units offer a 10-second power-on lock for wiping."]];
    const CLEAN = [["Clear gel first", "Wipe residual coupling gel with a dry or mildly soapy gauze pad."],
      ["Lightly dampened cloth", "Wring out excess liquid before touching keys."],
      ["Detail tight seams", "Wipe carefully around soft keys, rotary knobs, and TGC slots."],
      ["Brush I/O ports dry", "Use a soft dry brush for dust in probe sockets."],
      ["Dry thoroughly", "Observe contact time, then wipe off residue."]];
    const TRACK = [["Power Off", "Shut down the system before opening the trackball."],
      ["Unlock Ring", "Twist the retaining ring counterclockwise to lift it out."],
      ["Clean Ball & Rim", "Wipe oil, dust, and gel from ball and inner ring."],
      ["Swab Sensors", "Gently swab the two optical lenses without pressing hard."],
      ["Lock Clockwise", "Reseat ball and ring, then turn clockwise until locked."]];
    const SCHED = [["Between Patients", "Touched keys & trackball", "Remove gel; apply OEM LLD wipe", "Prevent cross-contamination"],
      ["Daily", "Keyboard, display & cables", "Full surface wipe-down; coil cables", "Remove residue & inspect wear"],
      ["Weekly", "Trackball, knobs & sliders", "Clean trackball ring; check loose knobs", "Maintain smooth tactile control"],
      ["Monthly", "Filters & electrical safety", "Clean air filters; verify safety & temp", "Prevent overheating & faults"]];
    const COVERS = [["Custom-fit silicone covers", "Block dust, oil, and gel from entering alphanumeric key gaps."],
      ["Wash covers mildly", "Clean medical-grade silicone with lukewarm water and mild soap; air dry fully."],
      ["Avoid harsh alcohol on covers", "High-concentration alcohol degrades silicone elasticity and causes brittleness."],
      ["Inspect TGC sliders & knobs", "Check for bent stems, stiff travel, or dried gel packed inside slider tracks."]];
    const REFS = [
      ["AIUM (2025). Guidelines for Cleaning and Preparing External- and Internal-Use Ultrasound Transducers and Equipment Between Patients.", "https://www.aium.org/resources/official-statements/view/guidelines-for-cleaning-and-preparing-external--and-internal-use-ultrasound-transducers-and-equipment-between-patients-as-well-as-safe-handling-and-use-of-ultrasound-coupling-gel"],
      ["Philips Healthcare. Care and Cleaning of Ultrasound Systems and Transducers (4535 619 08041_A/795).", "https://www.philips.com/c-dam/b2bhc/master/whitepapers/ultrasound-care-and-cleaning/care-and-cleaning-manuals/CC-US.pdf"],
      ["Siemens Healthineers (2020). Cleaning and Disinfecting the Ultrasound System Quick Reference Guide v4.", "https://cdn0.scrvt.com/39b415fb07de4d9656c7b516d8e2d907/1800000007337935/cc921b85ed96/cleaning_and_disinfecting_the_ultrasound_system_quick_reference_guide_v4_hood05162003098798-07337935_1800000007337935.pdf"],
      ["Mindray. Ultrasound System Cleaning, Disinfection & Sterilization Guide (H-046-013806-00).", "https://www.mindray.com/content/dam/xpace/en/documents/mis-guide-manual/cleaning-and-disinfection-guide/system/H-046-013806-00-system-cleaning-disinfection-guide-35.0-en_ce.pdf"],
      ["GE HealthCare LOGIQ Club / MyTrainer. Trackball Cleaning Procedure.", "https://www.logiqclub.net/korea/mytrainer/en/s8/128"],
      ["NSI Keyboards. Servicing and Cleaning Procedure for X-Range Trackballs.", "https://www.nsi-be.com/media/get/original/1017/cleaning-procedure-laser-trackballs.pdf"],
      ["BluWater Imaging (2024). Best Practices for Operating and Maintaining Ultrasound Machines.", "https://bluwaterimaging.com/best-practices-for-operating-and-maintaining-ultrasound-machines/"],
      ["Advanced Ultrasound (2026). How to Repair an Ultrasound Machine: Basics.", "https://advancedultrasound.com/how-to-repair-an-ultrasound-machine-basics/"]];
    return {
      dir: "ltr",
      tabs: [["rationale", "1. Maintenance Rationale"], ["safety", "2. Pre-cleaning Safety Protocol"], ["chemical", "3. Chemical Compatibility"],
        ["surface", "4. Console Surface & Keycap Cleaning"], ["trackball", "5. Trackball Disassembly & Sensor Care"],
        ["schedule", "6. Preventive Maintenance Schedule"], ["covers", "7. Protective Keyboard Covers & TGC Slider Care"],
        ["trouble", "8. Troubleshooting Common Console Issues"], ["summary", "9. Maintenance Summary"], ["refs", "10. References & Manufacturer Guidelines"]],
      rationale: page(head("Ultrasound Keyboard & Control Panel Maintenance", "Infection control, safe cleaning protocols, trackball care, and preventive troubleshooting")
        + note("Clinical Equipment Care · Sonography & Biomedical Guide") + kick("01 · RATIONALE")
        + head("Why console keyboard maintenance matters", "Four clinical and technical risks of neglected control panels")
        + cards([{ tag: "Safety", t: "Infection Control", d: "Low-level disinfection of touched console surfaces interrupts cross-contamination between patients." },
          { tag: "Hardware", t: "Fluid Ingress Prevention", d: "Excess gel or sprayed cleaner seeps under keys and into circuit boards, causing short circuits." },
          { tag: "Workflow", t: "Tactile Reliability", d: "Buildup around keys, trackballs, and sliders causes sticky controls, cursor drift, and stuck-key alarms." },
          { tag: "Compliance", t: "Warranty Protection", d: "Unapproved chemicals or liquid pooling inside housings can permanently damage plastics and void OEM warranties." }])),
      safety: page(kick("02 · PREPARATION") + head("Pre-cleaning safety protocol", "Four mandatory steps before applying any cleaner")
        + ol(SAFETY.map((s) => pair(s[0], s[1])))
        + warn("<b>Never clean live:</b> Energized unsealed panels risk electric shock.")
        + note("Practise steps 1–3 (power off and unplug, disconnect transducers, wear gloves) in the 3D simulation above.")),
      chemical: page(kick("03 · CHEMICAL COMPATIBILITY") + head("Approved cleaners vs. prohibited solvents", "Wrong chemicals cloud displays, crack plastics, and fade key legends")
        + `<div class="edu-two"><div class="edu-ok"><b>Approved Agents</b>` + ul(["Mild detergent on a lightly dampened microfiber cloth", "OEM-approved LLD wipes listed in your Instructions for Use",
          "Isopropyl alcohol (≤70%) where permitted by vendor", "Immediate dry wipe to remove cleaner residue"])
        + `</div><div class="edu-bad"><b>Prohibited Chemicals</b>` + ul(["Strong solvents: acetone, MEK, paint thinner, chlorinated cleaners", "High-strength alcohol (>70% IPA) or hand sanitizers",
          "Aerosol sprays directed onto keys or monitor screens", "Bleach, ammonia, or paper towels on display screens"]).replace(/>70%/g, "&gt;70%")
        + `</div></div>` + warn("Always verify exact wipe compatibility in your OEM Instructions for Use (IFU)")),
      surface: page(kick("04 · CONSOLE TECHNIQUE") + head("Surface and keycap cleaning steps", "Control moisture so fluids never enter seams or housings")
        + ul(CLEAN.map((s) => pair(s[0], s[1]))) + note("Practise these steps (clear gel, dampened cloth, seams, ports, dry) in the 3D simulation above: steps 4–8.")),
      trackball: page(kick("05 · TRACKBALL MAINTENANCE") + head("Trackball disassembly and sensor care", "Five steps to restore smooth tracking without damaging lenses")
        + cards(TRACK.map((s, i) => ({ tag: "STEP " + (i + 1), t: s[0], d: s[1] })))
        + warn("Never spray cleaner into the cavity; hard pressure can shift or scratch optical lenses.")
        + note("Practise these five steps in the Trackball Maintenance simulation (group 25).")),
      schedule: page(kick("06 · PREVENTIVE CADENCE") + head("Recommended maintenance schedule", "Consistent intervals prevent gel hardening and costly control panel replacements")
        + `<div class="edu-table"><table><thead><tr><th>Interval</th><th>Target Area</th><th>Key Maintenance Action</th><th>Primary Purpose</th></tr></thead><tbody>`
        + SCHED.map((r) => `<tr>${r.map((c, k) => `<${k ? "td" : "th scope=\"row\""}>${esc(c)}</${k ? "td" : "th"}>`).join("")}</tr>`).join("") + `</tbody></table></div>`
        + note("Maintain imaging rooms at 68–75°F (20–24°C) and 30–60% relative humidity to protect electronics.")),
      covers: page(kick("07 · BARRIER PROTECTION") + head("Protective keyboard covers and TGC slider care", "Physical shields extend keycap life while slider slots demand careful wiping")
        + ul(COVERS.map((s) => pair(s[0], s[1])))),
      trouble: page(kick("08 · DIAGNOSTICS") + head("Troubleshooting common console issues", "Recognize early warning signs and escalate internal faults")
        + cards([{ tag: "Keys", t: "Stuck Keys & Alarms", d: "Dried gel jams switches, triggering continuous buzzer dings and unresponsive keys." },
          { tag: "Cursor", t: "Erratic Trackball", d: "Lint or residue on the retaining ring or optical lens blocks tracking." },
          { tag: "Hardware", t: "Intermittent Controls", d: "Fluid seepage beneath the panel requires trained biomedical board inspection." },
          { tag: "Display", t: "Cloudy Touchscreens", d: "Caused by unapproved glass cleaners, bleach, or dried disinfectant residue." }])),
      summary: page(kick("SUMMARY") + head("Four habits for lasting consoles")
        + ol(["<b>Power off and unplug</b> before deep cleaning, and disconnect transducers first.", "<b>Wipe, never spray</b> using OEM-approved LLD wipes or lightly dampened microfiber cloths.",
          "<b>Clean the trackball</b> gently by unlocking the ring counterclockwise and swabbing sensors lightly.", "<b>Protect and escalate</b> with custom keyboard covers and prompt biomedical service for fluid ingress."])
        + warn("<b>Follow Your OEM IFU:</b> Always check your specific ultrasound model's Instructions for Use before introducing any new disinfectant.")
        + note("CLINICAL ULTRASOUND MAINTENANCE PROTOCOL")),
      refs: page(kick("REFERENCES") + head("Sources & Manufacturer References")
        + ul(REFS.map((r) => `${esc(r[0])} <a href="${r[1]}" target="_blank" rel="noopener">${esc(r[1])}</a>`)))
    };
  }
}


/* ---------- لوحة المعلومات ---------- */
function renderInfo() {
  const c = state.comp;
  $("viewerTitle").textContent = c ? c.title : "Select a part from the list";
  if (!(c && c.model)) $("viewerHint").textContent = c ? "3D model (Three.js) placeholder for this part" : "The 3D model will appear here";
  $("compTitle").textContent = c ? c.title : "Part Information";
  $("compStatus").textContent = c && c.confirmed === false ? "Note: this topic needs confirmation from the original groups list." : "";

  const tabs = $("infoTabs");
  tabs.textContent = "";
  const body = $("infoBody");
  body.textContent = "";

  if (!c) {
    body.innerHTML = '<p class="empty">Select a part from the list to view its definition, function, and working principle.</p>';
    return;
  }
  ((c.content && c.content.tabs) || FIELDS).forEach(([key, label]) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = key === state.field ? "active" : "";
    b.onclick = () => { state.field = key; renderInfo(); };
    tabs.appendChild(b);
  });

  const value = c.content && c.content[state.field];
  if (state.field === "images" && value && value.length) {
    value.forEach((src) => { const i = document.createElement("img"); i.src = src; i.alt = c.title; body.appendChild(i); });
  } else if (value && typeof value === "object" && typeof value.html === "string") {
    const d = document.createElement("div");
    d.innerHTML = value.html;
    if (c.content.dir) { d.dir = c.content.dir; d.style.textAlign = "left"; }
    body.appendChild(d);
  } else if (value && typeof value === "string") {
    const p = document.createElement("p");
    p.textContent = value;
    if (c.content.dir) { p.dir = c.content.dir; p.style.textAlign = "left"; }
    if (c.content.bidi) p.className = "bidi";
    body.appendChild(p);
  } else {
    body.innerHTML = '<p class="empty">Content is being prepared by the responsible group.</p>';
  }
  if (c.content && c.content.onRender) c.content.onRender(body, state.field);
}

/* ---------- الفيديو ---------- */
function loadVideo(c) {
  const player = $("player"), msg = $("videoMsg");
  if (!c.video) {
    player.removeAttribute("src");
    player.load();
    msg.textContent = "No video for this part yet.";
    return;
  }
  msg.textContent = "";
  player.onerror = () => { msg.textContent = "File videos/" + c.video + ".mp4 was not found — place it inside the videos folder."; };
  player.src = "videos/" + c.video + ".mp4";
  player.load();
}

/* ---------- تشغيل ---------- */
$("search").addEventListener("input", (e) => { state.query = e.target.value; renderList(); });
renderDevices();
renderList();
renderInfo();

/* standalone project: open the section directly */
selectComp(DATA.ultrasound.groups[0].items[0]);
