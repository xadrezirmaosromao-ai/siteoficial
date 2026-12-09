/* ═════════════════════════════════════════════════════════════
   VAGAS DAS AULAS: atualize aqui
   ─────────────────────────────────────────────────────────────
   Número de alunos em cada horário (de 0 a 5).
   O quadro da página Aulas mostra sozinho:
     0, 1 ou 2 alunos  → "Vagas abertas"
     3 ou 4 alunos     → "Últimas vagas"
     5 alunos          → "Esgotado"
   PARTICULAR_ESGOTADO: true mostra o plano Particular como esgotado,
   com o botão de lista de espera. Troque para false quando abrir vagas.
   ═════════════════════════════════════════════════════════════ */
var ALUNOS_POR_HORARIO = {
  terca:  { "18h30": 0, "19h30": 0, "20h30": 0 },
  quinta: { "18h30": 0, "19h30": 0, "20h30": 0 },
  sexta:  { "18h30": 0, "19h30": 0, "20h30": 0 },
};
var VAGAS_POR_HORARIO = 5;
var PARTICULAR_ESGOTADO = true;

(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ───────── Utilidades ───────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;
  const isMobile = () => matchMedia("(max-width: 767px)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0, minimumFractionDigits: 0 });
  const money = (v) => brl2.format(v).replace(/\u00a0/g, " ");
  const money0 = (v) => brl0.format(v).replace(/\u00a0/g, " ");
  const hojeLocal = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const fmtData = (s) => { const [y, m, d] = s.split("-"); return d + "/" + m + "/" + y; };
  const fmtDM = (s) => { const [, m, d] = s.split("-"); return d + "/" + m; };
  const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const DIAS_CURTO = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const diaSemana = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  const onVisible = (el, cb, opts) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { cb(); io.disconnect(); } }), opts || { threshold: 0.25 });
    io.observe(el);
  };

  /* ───────── Ícones inline ───────── */
  const ICON = {
    check: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    trophy: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    wa: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>',
    google: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392a5.5 5.5 0 1 0 2.119 6.605h-4.125v-3h7.945z"/></svg>',
  };

  /* ───────── Contato ───────── */
  const WA_NUM = "5535920010728";
  const MSG = {
    geral: "Olá! Vim pelo site da Academia de Xadrez Irmãos Romão e gostaria de mais informações.",
    aulaExperimental: "Olá! Vim pelo site e quero agendar uma aula experimental (sábado, às 15h30).",
    indicacao: "Olá! Sou aluno da academia e quero indicar um amigo.",
    campeonatos: "Olá! Quero ser avisado quando abrirem as inscrições do Caxambu Chess Open 2027.",
    planoAnual: "Olá! Tenho interesse no plano anual 2027 do Caxambu Chess Open (4 edições com 10% de desconto).",
    inaugural: "Olá! Tenho uma dúvida sobre o Caxambu Chess Open de 5 de dezembro.",
    plano: (nome, periodo) => "Olá! Vim pelo site e quero garantir minha vaga no plano " + nome + " (" + periodo + ") para as aulas de fevereiro.",
    inscricao: "Olá! Vim pelo site e quero me inscrever nas aulas de xadrez que começam em fevereiro de 2027.",
    patrocinio: "Olá! Vim pelo site e tenho interesse em patrocinar o Caxambu Chess Open. Gostaria de conhecer as oportunidades de patrocínio.",
    listaEspera: "Olá! Vim pelo site e quero entrar na lista de espera do plano Particular.",
    horario: (dia, hora) => "Olá! Vim pelo site e quero reservar o horário de " + dia + ", às " + hora + ", nas aulas que começam em fevereiro de 2027.",
    horarioEspera: (dia, hora) => "Olá! Vim pelo site e quero entrar na lista de espera do horário de " + dia + ", às " + hora + ".",
  };
  const linkWA = (m) => "https://wa.me/" + WA_NUM + (m ? "?text=" + encodeURIComponent(m) : "");
  const LINKS = {
    instagram: "https://www.instagram.com/xadrezirmaosromao/",
    youtube: "https://www.youtube.com/@XadrezIrm%C3%A3osRom%C3%A3o",
    youtubeSub: "https://www.youtube.com/@XadrezIrm%C3%A3osRom%C3%A3o?sub_confirmation=1",
    google: "https://maps.app.goo.gl/GxZbDHAhUqFVFSRv6",
    biblioteca: "https://drive.google.com/drive/folders/12pyRmcZJxTuOllHGYCyGIGVICS8_la6z?usp=drive_link",
  };
  $$("[data-wa]").forEach((a) => (a.href = linkWA(MSG[a.dataset.wa])));
  $$("[data-href]").forEach((a) => (a.href = LINKS[a.dataset.href]));
  $$("[data-icon]").forEach((s) => (s.outerHTML = ICON[s.dataset.icon]));
  $$("[data-stars]").forEach((s) => (s.innerHTML = ICON.star.repeat(5)));
  $("#year").textContent = new Date().getFullYear();

  /* ───────── Dados ───────── */
  const LOTE_VAL = [40, 50, 60];
  const L27 = (p) => p.map(([a, b], i) => ({ a: a, b: b, v: LOTE_VAL[i] }));
  const FORM_URL = "https://forms.gle/2MthJgvoeAySeCqv5";
  const MAP_URL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ginásio Poliesportivo Jorge Curi, Av. Barão do Rio Branco, Caxambu MG");
  const ETAPAS = [
    { ano: 2026, inaugural: true, mes: "Dezembro", data: "2026-12-05", hora: "08:00", edicao: "Edição Inaugural", glyph: "\u265C", art: "linear-gradient(160deg,#009bff 0%,#004aad 42%,#07182f 100%)", gc: "#ffffff",
      lotes: [{ a: "2026-10-01", b: "2026-11-18", v: 35 }, { a: "2026-11-19", b: "2026-12-03", v: 45 }] },
    { ano: 2027, mes: "Março", data: "2027-03-13", edicao: "Edição Dom Pedro", glyph: "\u265A", art: "linear-gradient(160deg,#0b3a82 0%,#07182f 72%)", gc: "#ffffff",
      lotes: L27([["2027-01-01", "2027-01-31"], ["2027-02-01", "2027-02-28"], ["2027-03-01", "2027-03-11"]]) },
    { ano: 2027, mes: "Junho", data: "2027-06-12", edicao: "Edição Dona Leopoldina", glyph: "\u265B", art: "linear-gradient(160deg,#004aad 0%,#000 78%)", gc: "#009bff",
      lotes: L27([["2027-04-01", "2027-04-30"], ["2027-05-01", "2027-05-31"], ["2027-06-01", "2027-06-10"]]) },
    { ano: 2027, mes: "Setembro", data: "2027-09-11", edicao: "Edição Princesa Isabel", glyph: "\u265D", art: "linear-gradient(160deg,#0a5fcf 0%,#07182f 75%)", gc: "#ffffff",
      lotes: L27([["2027-07-01", "2027-07-31"], ["2027-08-01", "2027-08-31"], ["2027-09-01", "2027-09-09"]]) },
    { ano: 2027, mes: "Dezembro", data: "2027-12-11", edicao: "Edição Duque de Saxe", glyph: "\u265E", art: "linear-gradient(160deg,#1b2f52 0%,#000 75%)", gc: "#009bff",
      lotes: L27([["2027-10-01", "2027-10-31"], ["2027-11-01", "2027-11-30"], ["2027-12-01", "2027-12-09"]]) },
  ];
  const ETAPAS27 = ETAPAS.filter((e) => e.ano === 2027);
  const getLoteVigente = (et, h) => { for (let i = 0; i < et.lotes.length; i++) { const l = et.lotes[i]; if (h >= l.a && h <= l.b) return { n: i + 1, val: l.v, ate: l.b }; } return null; };
  const getStatus = (et, h) => {
    if (h < et.lotes[0].a) return { t: "Inscrições abrem em " + fmtData(et.lotes[0].a) };
    const l = getLoteVigente(et, h);
    if (l) return { t: l.n + "º lote, " + money(l.val), live: true };
    if (h < et.data) return { t: "Inscrições encerradas" };
    if (h === et.data) return { t: "É hoje!", live: true };
    return { t: "Edição realizada" };
  };
  const getProximaEtapa = (h, list) => (list || ETAPAS).find((e) => e.data >= h) || null;
  const inicioMs = (et) => new Date(et.data + "T" + (et.hora || "00:00") + ":00-03:00").getTime();
  $$("[data-form]").forEach((a) => (a.href = FORM_URL));
  $$("[data-map]").forEach((a) => (a.href = MAP_URL));
  const dataLonga = (s) => DIAS[diaSemana(s)] + ", " + fmtData(s);

  const VIDEOS = [
    { id: "Nsl4Ym172pw", t: "Aprenda tudo sobre a defesa Índia do Rei (Aula #079)", img: "/assets/img/video-1.webp" },
    { id: "NVRxGoIp3XQ", t: "Aprenda a abertura Ruy Lopez completa: variante fechada (Aula #001)", img: "/assets/img/video-2.webp" },
    { id: "hlTniN2MGtA", t: "Início da defesa da Índia do Rei (Aula #080)", img: "/assets/img/video-3.webp" },
    { id: "2F9Ak6JgSDY", t: "Quando devemos atacar na ala do rei (Aula #081)", img: "/assets/img/video-4.webp" },
    { id: "2snH2_9iR5U", t: "O Gambito do Rei que chocou o mundo", img: "/assets/img/video-5.webp" },
    { id: "LCwL_9C7h2s", t: "Como atacar seu adversário na Índia do Rei (Aula #082)", img: "/assets/img/video-6.webp" },
  ];
  const watch = (id) => "https://www.youtube.com/watch?v=" + id;

  /* ───────── Rotas ───────── */
  const MODE = document.documentElement.dataset.mode === "pages" ? "pages" : "spa";
  const PATHS = { inicio: "/", campeonatos: "/campeonatos/", aulas: "/aulas/", "conteudo-gratuito": "/conteudo-gratuito/", privacidade: "/privacidade/", termos: "/termos/" };
  const ROUTES = Object.keys(PATHS);
  const pathKey = (href) => { for (const k of ROUTES) if (href === PATHS[k]) return k; return null; };
  const linkTo = (k) => (MODE === "spa" ? "#" + k : PATHS[k]);
  const TITLES = { inicio: "Academia de Xadrez Irmãos Romão", campeonatos: "Caxambu Chess Open | Irmãos Romão", aulas: "Aulas de xadrez online | Irmãos Romão", "conteudo-gratuito": "Conteúdo gratuito | Irmãos Romão", privacidade: "Política de privacidade | Irmãos Romão", termos: "Termos de uso | Irmãos Romão" };
  const hooks = {};
  let current = MODE === "pages" ? document.body.dataset.page : null, pendingAnchor = null, booted = false;
  if (MODE === "spa") $$("a[href]").forEach((a) => { const k = pathKey(a.getAttribute("href")); if (k) a.setAttribute("href", "#" + k); });
  const lamp = $("#lamp");
  function moveLamp() {
    const a = $('.nav-item[data-route="' + current + '"]');
    if (!a) { lamp.style.opacity = "0"; return; }
    lamp.style.opacity = "1";
    lamp.style.width = a.offsetWidth + "px";
    lamp.style.transform = "translateX(" + (a.offsetLeft) + "px)";
  }
  function markNav() {
    $$(".nav-item").forEach((a) => { const on = a.dataset.route === current; a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    moveLamp();
  }
  function show(route) {
    if (!ROUTES.includes(route)) route = "inicio";
    const changed = route !== current;
    current = route;
    $$(".view").forEach((v) => { const on = v.dataset.view === route; v.classList.toggle("active", on); v.hidden = !on; });
    document.title = TITLES[route];
    markNav();
    if (changed && booted) {
      $("#route-live").textContent = "Página " + TITLES[route];
      const h1 = $('.view[data-view="' + route + '"] h1');
      if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    }
    if (hooks[route]) hooks[route]();
    if (pendingAnchor) { const el = document.getElementById(pendingAnchor); pendingAnchor = null; if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })); }
    else if (changed) window.scrollTo({ top: 0, behavior: "auto" });
  }
  if (MODE === "spa") window.addEventListener("hashchange", () => show(location.hash.slice(1)));
  window.addEventListener("resize", moveLamp);
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (g) {
      const [r, anchor] = g.dataset.goto.split(":");
      if (r === current) { const el = document.getElementById(anchor); if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }
      else if (MODE === "spa") { pendingAnchor = anchor; location.hash = r; }
      else location.href = PATHS[r] + (anchor ? "#" + anchor : "");
    }
    const s = e.target.closest("[data-scroll]");
    if (s) { const el = document.getElementById(s.dataset.scroll); if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }
  });

  /* ───────── Hero ───────── */
  (function hero() {
    if (!$("#hero-title")) return;
    const h1 = $("#hero-title");
    h1.setAttribute("aria-label", $$(".line", h1).map((l) => l.textContent.trim()).join(" "));
    let wi = 0;
    $$(".line", h1).forEach((line, li) => {
      const words = line.textContent.trim().split(/\s+/);
      line.setAttribute("aria-hidden", "true");
      line.innerHTML = words.map((w) => {
        const letters = Array.from(w.normalize("NFC"));
        const html = letters.map((ch, ci) => '<span class="l" style="animation-delay:' + (0.15 + wi * 0.1 + ci * 0.03 + li * 0.12).toFixed(2) + 's">' + ch + "</span>").join("");
        wi++;
        return '<span class="w">' + html + "</span>";
      }).join(" ");
    });

    const heroEl = h1.closest(".hero"), t0 = performance.now();
    const fontsOk = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    fontsOk.then(() => setTimeout(() => heroEl.classList.add("go"), Math.max(0, 500 - (performance.now() - t0))));
    const box = $("#hero-paths");
    const svgFor = (p) => {
      let paths = "";
      for (let i = 0; i < 36; i++) {
        const d = "M-" + (380 - i * 5 * p) + " -" + (189 + i * 6) + "C-" + (380 - i * 5 * p) + " -" + (189 + i * 6) + " -" + (312 - i * 5 * p) + " " + (216 - i * 6) + " " + (152 - i * 5 * p) + " " + (343 - i * 6) + "C" + (616 - i * 5 * p) + " " + (470 - i * 6) + " " + (684 - i * 5 * p) + " " + (875 - i * 6) + " " + (684 - i * 5 * p) + " " + (875 - i * 6);
        paths += '<path d="' + d + '" fill="none" stroke="#1d63c9" stroke-width="' + (0.5 + i * 0.03).toFixed(2) + '" stroke-opacity="' + Math.min(0.9, 0.08 + i * 0.024).toFixed(3) + '"/>';
      }
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 696 316" preserveAspectRatio="xMidYMid slice">' + paths + "</svg>");
    };
    box.innerHTML = '<img class="hp hp-a" alt="" src="' + svgFor(1) + '"><img class="hp hp-b" alt="" src="' + svgFor(-1) + '">';
  })();

  /* ───────── Números ───────── */
  (function stats() {
    const els = $$("[data-count]");
    if (!els.length) return;
    onVisible($(".stats"), () => {
      els.forEach((el) => {
        const to = Number(el.dataset.count), dec = Number(el.dataset.decimals || 0);
        const fmt = (v) => v.toFixed(dec).replace(".", ",");
        if (reduced) { el.textContent = fmt(to); return; }
        const t0 = performance.now(), dur = 1300;
        const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); };
        el.textContent = fmt(0);
        requestAnimationFrame(step);
      });
    });
  })();

  /* ───────── Linha do tempo ───────── */
  $$(".reveal-seq").forEach((el) => {
    $$(".tl-item", el).forEach((it, i) => (it.style.transitionDelay = i * 0.08 + "s"));
    onVisible(el, () => el.classList.add("in"), { threshold: 0.15 });
  });

  /* ───────── Tabuleiro animado: Ruy Lopez, Ataque Marshall ───────── */
  (function board() {
    if (!$("#board-sqs")) return;
    const sqs = $("#board-sqs"), layer = $("#board-pcs");
    const G = { k: "\u265A", q: "\u265B", r: "\u265C", b: "\u265D", n: "\u265E", p: "\u265F" };
    const START = ["rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR"];
    // 1.e4 e5 2.Cf3 Cc6 3.Bb5 a6 4.Ba4 Cf6 5.O-O Be7 6.Te1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Cxd5 10.Cxe5 Cxe5 11.Txe5 c6
    const MOVES = [["e2", "e4"], ["e7", "e5"], ["g1", "f3"], ["b8", "c6"], ["f1", "b5"], ["a7", "a6"], ["b5", "a4"], ["g8", "f6"],
      ["e1", "g1", "h1", "f1"], ["f8", "e7"], ["f1", "e1"], ["b7", "b5"], ["a4", "b3"], ["e8", "g8", "h8", "f8"],
      ["c2", "c3"], ["d7", "d5"], ["e4", "d5"], ["f6", "d5"], ["f3", "e5"], ["c6", "e5"], ["e1", "e5"], ["c7", "c6"]];
    let html = "";
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) html += '<div class="sq ' + ((r + f) % 2 === 0 ? "l" : "d") + '" data-s="' + "abcdefgh"[f] + (8 - r) + '"></div>';
    sqs.innerHTML = html;
    const at = {};
    const pos = (el, s) => { el.style.left = (s.charCodeAt(0) - 97) * 12.5 + "%"; el.style.top = (8 - Number(s[1])) * 12.5 + "%"; };
    function setup() {
      layer.innerHTML = "";
      for (const k in at) delete at[k];
      START.forEach((row, r) => Array.from(row).forEach((c, f) => {
        if (c === ".") return;
        const el = document.createElement("span");
        const white = c === c.toUpperCase();
        el.className = "pc " + (white ? "w" : "b");
        el.textContent = G[c.toLowerCase()] + "\uFE0E";
        const s = "abcdefgh"[f] + (8 - r);
        pos(el, s); layer.appendChild(el); at[s] = el;
      }));
      $$(".sq.hl", sqs).forEach((q) => q.classList.remove("hl"));
    }
    function slide(from, to) {
      const el = at[from]; if (!el) return;
      const cap = at[to];
      if (cap) { cap.classList.add("gone"); setTimeout(() => cap.remove(), 400); }
      delete at[from]; at[to] = el;
      el.classList.add("moving"); pos(el, to);
      setTimeout(() => el.classList.remove("moving"), 520);
    }
    function play(m) {
      $$(".sq.hl", sqs).forEach((q) => q.classList.remove("hl"));
      slide(m[0], m[1]);
      if (m[2]) slide(m[2], m[3]);
      [m[0], m[1]].forEach((s) => { const q = $('.sq[data-s="' + s + '"]', sqs); if (q) q.classList.add("hl"); });
    }
    setup();
    if (reduced) { MOVES.forEach((m) => { slide(m[0], m[1]); if (m[2]) slide(m[2], m[3]); }); $$(".pc", layer).forEach((p) => p.classList.remove("moving")); return; }
    let i = 0, seen = false, timer = null;
    function tick() {
      if (!seen) { timer = setTimeout(tick, 400); return; }
      if (i < MOVES.length) { play(MOVES[i++]); timer = setTimeout(tick, 1100); return; }
      timer = setTimeout(() => {
        layer.style.opacity = "0";
        setTimeout(() => { setup(); i = 0; layer.style.opacity = "1"; timer = setTimeout(tick, 900); }, 550);
      }, 2800);
    }
    new IntersectionObserver((es) => es.forEach((e) => (seen = e.isIntersecting)), { threshold: 0.35 }).observe($("#board"));
    timer = setTimeout(tick, 600);
  })();

  /* ───────── Carrossel dos irmãos ───────── */
  (function people() {
    if (!$("#people")) return;
    const wrap = $("#people");
    const slides = $$(".person-slide", wrap);
    let cur = 0, sx = null;
    function go(dir) {
      const next = (cur + dir + slides.length) % slides.length;
      if (next === cur) return;
      const out = slides[cur], inn = slides[next];
      out.style.setProperty("--dx", -28 * dir + "px");
      inn.style.transition = "none"; inn.style.setProperty("--dx", 28 * dir + "px"); void inn.offsetWidth; inn.style.transition = "";
      out.classList.remove("on"); out.setAttribute("aria-hidden", "true");
      inn.classList.add("on"); inn.removeAttribute("aria-hidden");
      cur = next;
    }
    wrap.addEventListener("click", (e) => { const b = e.target.closest("[data-pdir]"); if (b) { go(Number(b.dataset.pdir)); const nb = $('.person-slide.on [data-pdir="' + b.dataset.pdir + '"]', wrap); if (nb && document.activeElement === b) nb.focus(); } });
    wrap.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); } if (e.key === "ArrowRight") { go(1); e.preventDefault(); } });
    wrap.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    wrap.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
  })();

  /* ───────── Vídeos ───────── */
  (function videos() {
    if ($("#thumb-fan")) $("#thumb-fan").innerHTML = VIDEOS.slice(0, 3).map((v) => '<a href="' + watch(v.id) + '" target="_blank" rel="noopener noreferrer" aria-label="' + v.t + '"><img src="' + v.img + '" alt="" loading="lazy"></a>').join("");
    if (!$("#vgrid")) return;
    const fv = VIDEOS[0];
    const fvEl = $("#fv");
    fvEl.href = watch(fv.id);
    fvEl.setAttribute("aria-label", "Assistir no YouTube: " + fv.t);
    fvEl.innerHTML = '<img src="' + fv.img + '" alt=""><span class="play">' + ICON.play + "</span>";
    $("#fv-title").textContent = fv.t;
    $("#fv-link").href = watch(fv.id);
    $("#vgrid").innerHTML = VIDEOS.map((v) => '<a class="vcard" href="' + watch(v.id) + '" target="_blank" rel="noopener noreferrer"><div class="vthumb"><img src="' + v.img + '" alt="" loading="lazy"><span class="mini-play">' + ICON.play + '</span></div><div class="vtitle">' + v.t + "</div></a>").join("");
    const hoje = new Date().getDay();
    $$("#wk .wk-d").forEach((d) => {
      if (Number(d.dataset.dow) !== hoje) return;
      d.classList.add("today");
      d.insertAdjacentHTML("afterbegin", '<span class="wk-today">Hoje</span>');
    });
  })();

  /* ───────── Próxima edição (Início) ───────── */
  (function nextCard() {
    if (!$("#next-card")) return;
    const h = hojeLocal();
    const et = getProximaEtapa(h);
    const el = $("#next-card");
    if (!et) { el.innerHTML = '<div class="ev">Caxambu Chess Open</div><div class="ed">Temporada 2027 encerrada</div>'; return; }
    const ms = inicioMs(et) - Date.now();
    const dias = Math.max(0, Math.floor(ms / 86400000));
    el.innerHTML = '<div class="ev">Próxima edição do Caxambu Chess Open</div><div class="ed">' + et.edicao + '</div><div class="dt">' + dataLonga(et.data) + "</div>" +
      (et.data === h ? '<div class="next-days"><b>É hoje!</b></div>' : '<div class="next-days"><b>' + dias + "</b><span>" + (dias === 1 ? "dia" : "dias") + "</span></div>");
  })();

  /* ───────── Contagem regressiva ───────── */
  (function countdown() {
    if (!$("#cd-label")) return;
    const label = "A PRÓXIMA EDIÇÃO COMEÇA EM";
    const lab = $("#cd-label");
    lab.innerHTML = Array.from(label).map((c) => (c === " " ? "<span> </span>" : "<span>" + c + "</span>")).join("");
    const letters = $$("span", lab).filter((s) => s.textContent.trim());
    if (!reduced) setInterval(() => {
      if (current !== "campeonatos") return;
      letters.forEach((s) => s.classList.remove("on"));
      const n = 2 + Math.round(Math.random());
      for (let i = 0; i < n; i++) letters[Math.floor(Math.random() * letters.length)].classList.add("on");
    }, 2500);

    const body = $("#cd-body"), edEl = $("#cd-ed"), sr = $("#cd-sr");
    const UNITS = [["DIAS", ""], ["HORAS", "alt"], ["MINUTOS", ""], ["SEGUNDOS", "alt"]];
    const targetsCache = {};
    let PCOLOR = (getComputedStyle(document.documentElement).getPropertyValue("--particle") || "#e9eef5").trim();
    document.addEventListener("themechange", () => {
      PCOLOR = (getComputedStyle(document.documentElement).getPropertyValue("--particle") || "#e9eef5").trim();
      digits.forEach((d) => (d.dirty = true));
      if (visible) { rafOn = false; kick(); }
    });
    let cfg = null, groups = [], visible = false, timer = null, rafOn = false, mode = null, lastMobile = null;
    const digits = [];

    function config() { return isMobile() ? { w: 44, h: 66, step: 3, ps: 2 } : { w: 72, h: 108, step: 4, ps: 2.2 }; }
    function targetsFor(c) {
      const key = c.w + "x" + c.h;
      if (targetsCache[key]) return targetsCache[key];
      const cv = document.createElement("canvas"); cv.width = c.w; cv.height = c.h;
      const x = cv.getContext("2d");
      const out = {};
      for (let d = 0; d < 10; d++) {
        x.clearRect(0, 0, c.w, c.h);
        x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
        x.font = '700 ' + Math.round(c.h * 1.02) + 'px "JetBrains Mono", ui-monospace, monospace';
        x.fillText(String(d), c.w / 2, c.h * 0.54);
        const img = x.getImageData(0, 0, c.w, c.h).data, pts = [];
        for (let yy = c.step / 2; yy < c.h; yy += c.step) for (let xx = c.step / 2; xx < c.w; xx += c.step) {
          if (img[(Math.floor(yy) * c.w + Math.floor(xx)) * 4 + 3] > 120) pts.push({ x: xx, y: yy });
        }
        out[d] = pts;
      }
      return (targetsCache[key] = out);
    }
    function Digit(canvas, c, T) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = c.w * dpr; canvas.height = c.h * dpr; canvas.style.width = c.w + "px"; canvas.style.height = c.h + "px";
      const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
      this.ctx = ctx; this.c = c; this.T = T; this.d = null; this.p = []; this.phase = "idle"; this.dirty = true;
    }
    Digit.prototype.set = function (d, instant) {
      if (d === this.d) return;
      const tgt = this.T[d];
      this.d = d;
      if (instant || reduced || !this.p.length) {
        this.p = tgt.map((q) => { const a0 = 0.45 + Math.random() * 0.45; return { x: q.x, y: q.y, a0: a0, a: a0 }; });
        this.phase = "idle"; this.dirty = true; return;
      }
      this.p.forEach((q) => { q.vx = Math.random() * 3 - 1.5; q.vy = Math.random() * 2.5 - 2; q.as = q.a; });
      this.phase = "sub"; this.t0 = performance.now(); this.next = tgt;
    };
    Digit.prototype.update = function (now, k) {
      if (this.phase === "sub") {
        const t = Math.min(1, (now - this.t0) / 350);
        this.p.forEach((q) => { q.x += q.vx * k + (Math.random() - 0.5) * 0.6; q.y += q.vy * k + (Math.random() - 0.5) * 0.6; q.a = q.as * (1 - 0.78 * t); });
        if (t >= 1) {
          const tg = this.next.slice();
          for (let i = tg.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const tmp = tg[i]; tg[i] = tg[j]; tg[j] = tmp; }
          while (this.p.length < tg.length) { const src = this.p[Math.floor(Math.random() * this.p.length)] || { x: this.c.w / 2, y: this.c.h / 2 }; this.p.push({ x: src.x + (Math.random() - 0.5) * 8, y: src.y + (Math.random() - 0.5) * 8, a: 0, a0: 0.45 + Math.random() * 0.45 }); }
          this.p.forEach((q, i) => {
            q.sx = q.x; q.sy = q.y; q.as = q.a;
            if (i < tg.length) { q.tx = tg[i].x; q.ty = tg[i].y; q.die = false; } else { q.tx = q.x; q.ty = q.y; q.die = true; }
          });
          this.phase = "con"; this.t1 = now;
        }
      } else if (this.phase === "con") {
        const t = Math.min(1, (now - this.t1) / 500), e = 1 - Math.pow(1 - t, 3);
        this.p.forEach((q) => { q.x = q.sx + (q.tx - q.sx) * e; q.y = q.sy + (q.ty - q.sy) * e; q.a = q.die ? q.as * (1 - e) : q.as + (q.a0 - q.as) * e; });
        if (t >= 1) { this.p = this.p.filter((q) => !q.die); this.p.forEach((q) => { q.x = q.tx; q.y = q.ty; q.a = q.a0; }); this.phase = "idle"; }
      }
      if (this.phase !== "idle" || this.dirty) { this.draw(); this.dirty = false; }
      return this.phase !== "idle";
    };
    Digit.prototype.draw = function () {
      const ctx = this.ctx, c = this.c, s = c.ps;
      ctx.clearRect(0, 0, c.w, c.h);
      ctx.fillStyle = PCOLOR;
      this.p.forEach((q) => { ctx.globalAlpha = Math.max(0, Math.min(1, q.a)); ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s); });
      ctx.globalAlpha = 1;
    };
    let lastT = 0;
    function loop(now) {
      const k = lastT ? Math.min(3, (now - lastT) / 16.67) : 1; lastT = now;
      let busy = false;
      digits.forEach((d) => { if (d.update(now, k)) busy = true; });
      if (busy && visible) requestAnimationFrame(loop); else { rafOn = false; lastT = 0; }
    }
    function kick() { if (!rafOn && visible) { rafOn = true; requestAnimationFrame(loop); } }

    function build(n) {
      body.innerHTML = "";
      digits.length = 0; groups = [];
      lastMobile = isMobile();
      if (mode === "text") {
        const wrap = document.createElement("div"); wrap.className = "cd-groups";
        UNITS.forEach((u) => { const g = document.createElement("div"); g.className = "cd-group"; g.innerHTML = '<div class="cd-text" aria-hidden="true">00</div><div class="cd-unit ' + u[1] + '">' + u[0] + "</div>"; wrap.appendChild(g); groups.push({ el: g, text: g.firstChild }); });
        body.appendChild(wrap); return;
      }
      cfg = config();
      const T = targetsFor(cfg);
      const wrap = document.createElement("div"); wrap.className = "cd-groups";
      UNITS.forEach((u, gi) => {
        const g = document.createElement("div"); g.className = "cd-group";
        const ds = document.createElement("div"); ds.className = "cd-digits"; ds.setAttribute("aria-hidden", "true");
        const count = gi === 0 ? Math.max(2, String(n.d).length) : 2;
        const list = [];
        for (let i = 0; i < count; i++) { const cv = document.createElement("canvas"); ds.appendChild(cv); const dg = new Digit(cv, cfg, T); list.push(dg); digits.push(dg); }
        g.appendChild(ds);
        const un = document.createElement("div"); un.className = "cd-unit " + u[1]; un.textContent = u[0]; g.appendChild(un);
        wrap.appendChild(g); groups.push({ el: g, digits: list });
      });
      body.appendChild(wrap);
    }
    function parts() {
      const h = hojeLocal();
      const et = getProximaEtapa(h);
      if (!et) return { end: true };
      if (et.data === h) return { today: true, et: et };
      let ms = inicioMs(et) - Date.now();
      if (ms < 0) ms = 0;
      const s = Math.floor(ms / 1000);
      return { et: et, d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    }
    function render(instant) {
      const n = parts();
      if (n.end || n.today) {
        mode = "msg";
        body.innerHTML = n.end ? '<div class="cd-today">Temporada 2027 encerrada.</div>' : '<div class="cd-today">É hoje!</div>';
        lab.style.visibility = n.end ? "hidden" : "visible";
        edEl.innerHTML = n.today ? "<b>" + n.et.edicao + "</b>, Caxambu Chess Open" : "";
        sr.textContent = n.end ? "Temporada 2027 encerrada." : "A " + n.et.edicao + " é hoje.";
        return;
      }
      if (mode === "msg" || mode === null) { mode = reduced ? "text" : "canvas"; build(n); instant = true; }
      const vals = [n.d, n.h, n.m, n.s];
      if (mode === "text") {
        groups.forEach((g, i) => (g.text.textContent = pad(vals[i])));
      } else {
        const dStr = String(n.d).padStart(2, "0");
        if (groups[0].digits.length !== dStr.length || lastMobile !== isMobile()) { build(n); instant = true; }
        vals.forEach((v, gi) => {
          const str = gi === 0 ? String(v).padStart(groups[0].digits.length, "0") : pad(v);
          Array.from(str).forEach((ch, i) => groups[gi].digits[i].set(Number(ch), instant));
        });
        kick();
      }
      edEl.innerHTML = "<b>" + n.et.edicao + "</b>, " + dataLonga(n.et.data) + (n.et.hora ? ", credenciamento às " + Number(n.et.hora.slice(0, 2)) + "h" : "");
      sr.textContent = "Faltam " + n.d + " dias, " + n.h + " horas e " + n.m + " minutos para a " + n.et.edicao + ", em " + dataLonga(n.et.data) + ".";
    }
    function tick() {
      clearTimeout(timer);
      if (!visible) return;
      render(false);
      timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 8);
    }
    const ready = (document.fonts && document.fonts.load) ? Promise.race([document.fonts.load('700 100px "JetBrains Mono"'), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    ready.then(() => {
      render(true);
      new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting && !document.hidden; if (visible) { render(true); tick(); } })).observe($("#countdown"));
      document.addEventListener("visibilitychange", () => { visible = !document.hidden && current === "campeonatos"; if (visible) { render(true); tick(); } });
      let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (mode === "canvas" && lastMobile !== isMobile()) { mode = null; render(true); } }, 200); });
    });
  })();

  /* ───────── Painel da edição selecionada ───────── */
  const renderEdition = (function () {
    const box = $("#ed-panel");
    if (!box) return () => {};
    let curTab = "geral", shownIdx = null;
    const ico = (n) => '<i data-lucide="' + n + '"></i>';
    const tbc = '<span class="tbc">A confirmar</span>';
    const fact = (i, l, v, s) => '<div class="fact">' + ico(i) + '<span class="fl">' + l + "</span><b>" + v + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</div>";
    const waAviso = (et) => linkWA("Olá! Quero ser avisado quando abrirem as inscrições da " + et.edicao + " do Caxambu Chess Open 2027.");
    function head(et, h) {
      const st = getStatus(et, h), lv = getLoteVigente(et, h), first = et.lotes[0];
      let price = "", btns = "";
      if (lv) price = "<small>" + lv.n + "º lote, até " + fmtDM(lv.ate) + "</small><b>" + money(lv.val) + "</b>";
      else if (h < first.a) price = "<small>a partir de</small><b>" + money(first.v) + "</b>";
      if (et.inaugural) {
        if (lv) btns = '<a class="btn btn-primary" href="' + FORM_URL + '" target="_blank" rel="noopener noreferrer">Fazer inscrição</a>';
        if (h <= et.data) btns += '<a class="btn btn-outline" href="' + linkWA(MSG.inaugural) + '" target="_blank" rel="noopener noreferrer">' + ICON.wa + "Tirar dúvidas</a>";
        else btns = '<button class="btn btn-outline" data-scroll="galeria">Ver fotos da edição</button>';
      } else if (h <= et.data) {
        btns = '<a class="btn btn-primary" href="' + waAviso(et) + '" target="_blank" rel="noopener noreferrer">' + ICON.wa + "Quero ser avisado</a>";
      }
      return '<header class="ed-head"><div class="ed-id"><p class="ed-ev">Caxambu Chess Open</p><h2 class="ed-name">' + et.edicao + "</h2>" +
        '<p class="ed-meta">' + dataLonga(et.data) + (et.inaugural ? ", Ginásio Poliesportivo Jorge Curi" : "") + "</p>" +
        '<span class="status-pill' + (st.live ? " live" : "") + '">' + (lv ? "Inscrições abertas" : st.t) + "</span></div>" +
        '<div class="ed-cta">' + (price ? '<div class="ed-price">' + price + "</div>" : "") + (btns ? '<div class="ed-btns">' + btns + "</div>" : "") + "</div></header>";
    }
    function timeline(et, h) {
      const segs = et.lotes.map((l, i) => {
        const past = h > l.b, on = h >= l.a && h <= l.b;
        let fill = past ? 100 : 0;
        if (on) { const d0 = new Date(l.a + "T12:00:00"), d1 = new Date(l.b + "T12:00:00"), dh = new Date(h + "T12:00:00"); fill = Math.max(6, Math.round(((dh - d0) / Math.max(1, d1 - d0)) * 100)); }
        return '<div class="lt-seg' + (past ? " past" : on ? " on" : "") + '"><div class="lt-bar"><span style="width:' + fill + '%"></span></div>' +
          '<div class="lt-n">' + (i + 1) + 'º lote</div><div class="lt-v">' + money(l.v) + '</div><div class="lt-d">' + fmtDM(l.a) + " a " + fmtDM(l.b) + "</div>" +
          '<span class="lt-st">' + (on ? "Vigente" : past ? "Encerrado" : "Em breve") + "</span></div>";
      }).join("");
      return '<div class="lt">' + segs + '<div class="lt-seg lt-end' + (h >= et.data ? " past" : "") + '"><div class="lt-bar"><span style="width:' + (h >= et.data ? 100 : 0) + '%"></span></div>' +
        '<div class="lt-n">' + ICON.trophy + "Dia do evento</div><div class=\"lt-v\">" + fmtDM(et.data) + '</div><div class="lt-d">' + DIAS[diaSemana(et.data)] + "</div></div></div>";
    }
    const T = {
      geral(et, h) {
        if (et.inaugural) return '<p class="ed-lead">' + (h > et.data ? "Edição realizada em 5 de dezembro de 2026. " : "") + 'Torneio de xadrez rápido válido para rating FIDE e CBX, com premiação em dinheiro na categoria Geral e medalhas para Sub18, Sub14 e Sub10.</p><div class="facts-grid">' +
          fact("calendar-days", "Data", "Sábado, 05/12/2026", "Credenciamento às 8h") +
          fact("map-pin", "Local", "Ginásio Poliesportivo Jorge Curi", 'Av. Barão do Rio Branco, 2-470, Caxambu (MG). Estacionamento em frente. <a class="link" href="' + MAP_URL + '" target="_blank" rel="noopener noreferrer">Ver no mapa</a>') +
          fact("swords", "Formato", "Sistema Suíço, 6 rodadas", "Torneio único, todas as categorias jogando juntas") +
          fact("timer", "Ritmo de jogo", "10 min + 5 s por lance", "Xadrez rápido") +
          fact("chart-line", "Rating", "Válido para FIDE e CBX", "Ritmo rápido") +
          fact("users", "Vagas", "Limite de 100 atletas", "Valor único para todas as categorias") +
          fact("id-card", "Requisito", "Cadastro na CBX", "Não é exigida anuidade em dia") +
          fact("package", "Material", "Leve tabuleiro, peças e relógio", "Em bom estado; a organização não garante equipamento para todas as mesas") + "</div>";
        return '<p class="ed-lead">Os detalhes desta edição serão divulgados em breve. Por enquanto, estas são as informações confirmadas.</p><div class="facts-grid">' +
          fact("calendar-days", "Data", dataLonga(et.data).replace(/^./, (c) => c.toUpperCase()), "") +
          fact("ticket", "Inscrição", money(et.lotes[0].v) + " a " + money(et.lotes[et.lotes.length - 1].v), "Por lote, conforme a data da inscrição") +
          fact("users", "Vagas", "Sem limite de inscrições", "Em nenhum lote") +
          fact("map-pin", "Local", tbc, "") + fact("swords", "Formato e ritmo", tbc, "") +
          fact("medal", "Categorias e premiação", tbc, "") + fact("file-text", "Regulamento", tbc, "") +
          fact("clipboard-list", "Como se inscrever", tbc, "") + "</div>";
      },
      inscricao(et, h) {
        let html = '<h3 class="ed-sub">Lotes de inscrição</h3>' + timeline(et, h);
        if (et.inaugural) {
          html += '<h3 class="ed-sub">Como se inscrever</h3><ol class="steps3">' +
            '<li class="card"><span class="step-num">1</span><div><h4>Preencha o formulário</h4><p>Envie seus dados pelo formulário de inscrição.</p><a class="link small" href="' + FORM_URL + '" target="_blank" rel="noopener noreferrer">Abrir formulário</a></div></li>' +
            '<li class="card"><span class="step-num">2</span><div><h4>Confirme pelo WhatsApp</h4><p>Entramos em contato pelo WhatsApp para confirmar a sua inscrição.</p></div></li>' +
            '<li class="card"><span class="step-num">3</span><div><h4>Pague por Pix</h4><p>Enviamos a chave Pix pelo WhatsApp para você concluir a inscrição.</p></div></li></ol>' +
            '<p class="muted small" style="margin-top:14px">As inscrições encerram em 03/12/2026 ou quando o torneio atingir 100 atletas, o que ocorrer primeiro. Cadastro na CBX obrigatório.</p>';
        } else {
          const lv = getLoteVigente(et, h);
          html += '<div class="plan-hint">' + ICON.trophy + '<p><b>Vai jogar mais de uma edição?</b> Com o plano anual, as quatro edições de 2027 saem por R$ 36,00 cada, com 10% de desconto.</p><button class="btn btn-outline" data-scroll="plano-anual">Ver plano anual</button></div>' +
            '<p class="muted small" style="margin-top:16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">Como se inscrever ' + tbc + " Sem limite de vagas em nenhum lote.</p>";
        }
        return html;
      },
      programacao() {
        const P = [["08:00", "Credenciamento"], ["09:00", "1ª rodada"], ["10:00", "2ª rodada"], ["11:00", "3ª rodada"], ["12:00", "Pausa para o almoço, até 13h", "pause"], ["13:00", "4ª rodada"], ["14:00", "5ª rodada"], ["15:00", "6ª rodada"], ["16:00", "Cerimônia de premiação", "end"]];
        return '<ol class="sched sched-row">' + P.map((p) => '<li class="' + (p[2] || "") + '"><b>' + p[0] + "</b><span>" + p[1] + "</span></li>").join("") + "</ol>";
      },
      premiacao() {
        return '<div class="prize main on-dark"><div class="prize-head">' + ico("trophy") + '<b>Geral</b><small>todos os atletas</small></div><p>Troféu para o campeão e medalhas do 1º ao 10º lugar.</p>' +
          '<div class="money"><span><small>1º lugar</small>R$ 100,00</span><span><small>2º lugar</small>R$ 70,00</span><span><small>3º lugar</small>R$ 50,00</span></div></div>' +
          '<div class="prize-row">' + [["Sub18", "2008"], ["Sub14", "2012"], ["Sub10", "2016"]].map((c) => '<div class="prize"><div class="prize-head">' + ico("medal") + "<b>" + c[0] + "</b></div><p>Medalhas para 1º, 2º e 3º</p><small>Nascidos em " + c[1] + " ou depois</small></div>").join("") + "</div>" +
          '<p class="faint small" style="margin-top:12px">Todos disputam um único torneio suíço: as categorias de base apenas dividem a premiação, definida pela classificação final. A premiação é cumulativa, e a idade segue o modelo da CBX (ano de nascimento).</p>';
      },
      regras() {
        return '<div class="rules"><ul>' +
          "<li><b>W.O.:</b> 10 minutos, contados a partir do anúncio do início da rodada pela arbitragem.</li>" +
          "<li><b>Atraso:</b> quem faltar à 1ª rodada ou chegar atrasado pode jogar a partir da 2ª rodada.</li>" +
          "<li><b>Bye:</b> vale 1 ponto, solicitado ou não.</li>" +
          "<li><b>Aparelhos eletrônicos:</b> é proibido usar ou portar celular ou outro aparelho no salão de jogos, sob pena de perda da partida.</li>" +
          "<li><b>Salão de jogos:</b> depois do início da rodada, só permanecem no local os atletas que ainda estão jogando.</li>" +
          "<li><b>Desempate, nesta ordem:</b> confronto direto; Buchholz com corte do pior resultado; Buchholz sem corte; número de vitórias; partidas com as peças pretas; sorteio.</li></ul>" +
          '<p class="faint small" style="margin-top:14px">Valem as Leis do Xadrez da FIDE (xadrez rápido) e os regulamentos da CBX. Arbitragem principal: Toninho Martins, Árbitro Nacional.</p></div>';
      },
    };
    const TABS_INAUG = [["geral", "Visão geral"], ["inscricao", "Inscrição"], ["programacao", "Programação"], ["premiacao", "Premiação"], ["regras", "Regras"]];
    const TABS_27 = [["geral", "Visão geral"], ["inscricao", "Inscrição"]];
    let current = null;
    function icons() { if (window.lucide && window.lucide.createIcons) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } }); }
    function body() {
      const h = hojeLocal();
      const b = $("#ed-body", box);
      b.innerHTML = T[curTab](current, h);
      icons();
    }
    function draw(et) {
      const h = hojeLocal();
      const tabs = et.inaugural ? TABS_INAUG : TABS_27;
      if (!tabs.some((t) => t[0] === curTab)) curTab = "geral";
      box.innerHTML = head(et, h) +
        '<div class="ed-tabs" role="tablist" aria-label="Informações da edição">' + tabs.map((t) => '<button role="tab" id="tab-' + t[0] + '" aria-controls="ed-body" aria-selected="' + (t[0] === curTab) + '" tabindex="' + (t[0] === curTab ? 0 : -1) + '" data-tab="' + t[0] + '">' + t[1] + "</button>").join("") + "</div>" +
        '<div class="ed-body" id="ed-body" role="tabpanel" aria-labelledby="tab-' + curTab + '"></div>';
      body();
    }
    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-tab]");
      if (!t || t.dataset.tab === curTab) return;
      curTab = t.dataset.tab;
      if (t.scrollIntoView) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest", inline: "center" });
      $$("[data-tab]", box).forEach((x) => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
      const b = $("#ed-body", box);
      b.setAttribute("aria-labelledby", "tab-" + curTab);
      if (reduced) { body(); return; }
      b.style.opacity = "0";
      setTimeout(() => { body(); b.style.opacity = "1"; }, 160);
    });
    box.addEventListener("keydown", (e) => {
      const t = e.target.closest("[data-tab]");
      if (!t || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      const all = $$("[data-tab]", box), i = all.indexOf(t), n = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
      n.focus(); n.click(); e.preventDefault();
    });
    return function (i) {
      if (i === shownIdx) return;
      shownIdx = i; current = ETAPAS[i];
      if (reduced || !box.innerHTML) { draw(current); return; }
      box.style.opacity = "0"; box.style.transform = "translateY(8px)";
      setTimeout(() => { draw(current); box.style.opacity = "1"; box.style.transform = "none"; }, 180);
    };
  })();

  /* ───────── Carrossel em leque ───────── */
  (function fan() {
    if (!$("#fan")) return;
    const fanEl = $("#fan"), dotsEl = $("#fan-dots"), prev = $("#fan-prev"), next = $("#fan-next");
    const h = hojeLocal();
    const prox = getProximaEtapa(h);
    let active = prox ? ETAPAS.indexOf(prox) : ETAPAS.length - 1, hovered = null, entered = reduced, dragX = null, dragged = false;
    fanEl.innerHTML = ETAPAS.map((et, i) => {
      const st = getStatus(et, h);
      return '<button class="fan-card on-dark" data-i="' + i + '" aria-label="' + et.edicao + ", " + dataLonga(et.data) + '">' +
        '<span class="fan-art" style="background:' + et.art + '"><span class="fan-glyph" style="color:' + et.gc + '" aria-hidden="true">' + et.glyph + "\uFE0E</span></span>" +
        '<span class="fan-shade"></span><span class="fan-body"><span class="fan-ev" style="display:block">Caxambu Chess Open</span><span class="fan-ed" style="display:block">' + et.edicao + '</span><span class="fan-dt" style="display:block">' + dataLonga(et.data) + '</span><span class="status' + (st.live ? " live" : "") + '">' + st.t + "</span></span></button>";
    }).join("");
    dotsEl.innerHTML = ETAPAS.map((et, i) => '<button aria-label="Ir para a ' + et.edicao + '" data-i="' + i + '"></button>').join("");
    const cards = $$(".fan-card", fanEl);
    function layout() {
      const mob = isMobile();
      cards.forEach((c, i) => {
        const off = i - active, ab = Math.abs(off);
        let dx = off * (mob ? 120 : 150), rot = off * 8, y = ab * 18, sc = 1 - ab * 0.06, z = 100 - ab;
        if (off === 0) { rot = 0; sc = 1.05; y = -8; }
        if (hovered !== null && canHover && !mob) {
          if (i === hovered) { rot = 0; sc = 1.1; y = -18; z = 200; }
          else dx += i < hovered ? -70 : 70;
        }
        const hide = mob && ab > 1;
        c.style.zIndex = z;
        c.classList.toggle("hovered", i === hovered);
        if (!entered) { c.style.transform = "translateX(" + dx + "px) translateY(" + y + "px) rotate(" + rot + "deg) scale(1.35)"; c.style.opacity = "0"; c.style.filter = "blur(8px)"; return; }
        c.style.transform = "translateX(" + dx + "px) translateY(" + y + "px) rotate(" + rot + "deg) scale(" + sc + ")";
        c.style.opacity = hide ? "0" : "1";
        c.style.filter = "none";
        c.style.pointerEvents = hide ? "none" : "auto";
        c.tabIndex = hide ? -1 : 0;
      });
      $$("button", dotsEl).forEach((d, i) => { d.classList.toggle("on", i === active); d.setAttribute("aria-current", i === active ? "true" : "false"); });
      prev.disabled = active === 0; next.disabled = active === ETAPAS.length - 1;
    }
    function details() { renderEdition(active); }
    function go(i) { active = Math.max(0, Math.min(ETAPAS.length - 1, i)); hovered = null; layout(); details(); }
    cards.forEach((c, i) => {
      c.addEventListener("click", () => { if (dragged) { dragged = false; return; } if (i !== active) go(i); });
      if (canHover) { c.addEventListener("mouseenter", () => { hovered = i; layout(); }); c.addEventListener("mouseleave", () => { hovered = null; layout(); }); }
    });
    $$("button", dotsEl).forEach((d) => d.addEventListener("click", () => go(Number(d.dataset.i))));
    prev.addEventListener("click", () => go(active - 1));
    next.addEventListener("click", () => go(active + 1));
    fanEl.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { go(active - 1); e.preventDefault(); } if (e.key === "ArrowRight") { go(active + 1); e.preventDefault(); } });
    fanEl.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") dragX = e.clientX; });
    fanEl.addEventListener("pointerup", (e) => { if (dragX === null) return; const dx = e.clientX - dragX; dragX = null; if (Math.abs(dx) > 50) { dragged = true; go(active + (dx < 0 ? 1 : -1)); setTimeout(() => (dragged = false), 50); } });
    fanEl.addEventListener("pointercancel", () => (dragX = null));
    window.addEventListener("resize", layout);
    layout(); details();
    hooks.campeonatos = () => {
      if (!entered) {
        onVisible(fanEl, () => {
          cards.forEach((c, i) => (c.style.transitionDelay = Math.abs(i - active) * 0.08 + "s"));
          requestAnimationFrame(() => { entered = true; layout(); setTimeout(() => cards.forEach((c) => (c.style.transitionDelay = "")), 1200); });
        }, { threshold: 0.3 });
      }
    };
  })();

  /* ───────── Patrocinadores ───────── */
  (function patrocinadores() {
    if (!$("#marquee-track")) return;
    const SP = [
      { n: "ReTook Cosméticos", img: "/assets/img/sp-retook.webp", bg: "#241e20" },
      { n: "CCAA", img: "/assets/img/sp-ccaa.webp", bg: "#029cdc" },
      { n: "Educacional", img: "/assets/img/sp-educacional.webp", bg: "#ffffff" },
      { n: "ELO Acessórios", img: "/assets/img/sp-elo.webp", bg: "#ffffff" },
    ];
    const tile = (s, hidden) => '<div class="sp-tile" style="background:' + s.bg + '"' + (hidden ? ' aria-hidden="true"' : "") + '><img src="' + s.img + '" alt="' + (hidden ? "" : s.n) + '" loading="lazy"></div>';
    const track = $("#marquee-track"), mq = $("#marquee");
    if (reduced) { track.innerHTML = SP.map((s) => tile(s, false)).join(""); }
    else {
      let group = "";
      for (let r = 0; r < 3; r++) group += SP.map((s) => tile(s, r > 0)).join("");
      track.innerHTML = group + group.replace(/alt="[^"]*"/g, 'alt=""').replace(/<div class="sp-tile" style="([^"]*)">/g, '<div class="sp-tile" style="$1" aria-hidden="true">');
    }
    track.addEventListener("mouseover", (e) => { if (e.target.closest(".sp-tile")) mq.classList.add("paused"); });
    track.addEventListener("mouseout", (e) => { const t = e.target.closest(".sp-tile"); if (t && !t.contains(e.relatedTarget)) mq.classList.remove("paused"); });
    const title = $("#sp-title");
    title.setAttribute("aria-label", title.textContent);
    title.innerHTML = title.textContent.split(" ").map((w, i) => '<span class="bw" aria-hidden="true" style="transition-delay:' + i * 0.08 + 's">' + w + "</span>").join(" ");
    const sec = $("#patrocinadores");
    if (reduced) { title.classList.add("in"); sec.classList.add("in"); }
    else onVisible(sec, () => { title.classList.add("in"); sec.classList.add("in"); }, { threshold: 0.2 });
  })();

  /* ───────── Perguntas frequentes ───────── */
  $$(".faq-item").forEach((it) => {
    const q = $(".faq-q", it);
    q.addEventListener("click", () => {
      const open = !it.classList.contains("open");
      $$(".faq-item").forEach((o) => { o.classList.remove("open"); $(".faq-q", o).setAttribute("aria-expanded", "false"); });
      if (open) { it.classList.add("open"); q.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ───────── Planos das aulas ───────── */
  (function planos() {
    if (!$("#plans")) return;
    const P = {
      turma: { mensal: [120, 120, 0, 185, 125], trimestral: [114, 342, 18, 407, 347], anual: [108, 1296, 144, 1361, 1301] },
      particular: { mensal: [220, 220, 0, 285, 175], trimestral: [209, 627, 33, 692, 582], anual: [198, 2376, 264, 2441, 2331] },
    };
    const NOME_PER = { mensal: "mensal", trimestral: "trimestral", anual: "anual" };
    const wrap = $("#plans");
    const card = (key, nome, feat) =>
      '<article class="plan' + (feat ? " feat" : "") + '" data-plan="' + key + '">' +
      (feat ? '<span class="plan-badge">' + ICON.star + "Recomendado</span>" : key === "exp" ? '<span class="plan-badge opt">Opcional</span>' : key === "particular" && PARTICULAR_ESGOTADO ? '<span class="plan-badge sold">Esgotado</span>' : "") +
      '<div class="plan-name">' + nome + '</div><div class="plan-price"><span class="n" data-n></span><span class="p" data-p></span></div>' +
      '<div class="plan-sub" data-sub></div><ul data-list></ul><hr><a class="btn btn-block ' + (feat ? "btn-primary" : "btn-outline") + '" target="_blank" rel="noopener noreferrer" data-btn></a><p class="plan-foot" data-foot></p></article>';
    wrap.innerHTML = card("exp", "AULA EXPERIMENTAL", false) + card("turma", "TURMA", true) + card("particular", "PARTICULAR", false);
    const shown = {};
    function tween(el, key, to) {
      const from = shown[key] == null ? to : shown[key];
      shown[key] = to;
      if (reduced || from === to) { el.textContent = money0(to); return; }
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3); el.textContent = money0(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    const li = (t) => "<li>" + ICON.check + "<span>" + t + "</span></li>";
    function render(per) {
      $$(".plan", wrap).forEach((c) => {
        const key = c.dataset.plan;
        const n = $("[data-n]", c), p = $("[data-p]", c), sub = $("[data-sub]", c), list = $("[data-list]", c), btn = $("[data-btn]", c), foot = $("[data-foot]", c);
        if (key === "exp") {
          tween(n, key, 50); p.textContent = "/ aula"; sub.textContent = "pagamento único";
          list.innerHTML = ["Uma aula em grupo, aos sábados, às 15h30", "Conheça a metodologia antes de escolher um plano", "Totalmente opcional"].map(li).join("");
          btn.textContent = "Agendar aula experimental"; btn.href = linkWA(MSG.aulaExperimental); btn.dataset.insc = "experimental";
          foot.textContent = "A aula experimental é facultativa. Você pode começar direto por um dos planos.";
          return;
        }
        const d = P[key][per];
        tween(n, key, d[0]); p.textContent = "/ mês";
        sub.textContent = per === "mensal" ? "cobrado mensalmente" : per === "trimestral" ? money(d[1]) + " a cada 3 meses, economia de " + money(d[2]) : money(d[1]) + " por ano, economia de " + money(d[2]);
        const items = [key === "turma" ? "Aulas em grupo, com até 5 alunos" : "Aulas individuais", "Duas aulas por semana", "Grupo no WhatsApp", "Material de estudo", "Diagnóstico inicial", "Acompanhamento trimestral da evolução"];
        if (per !== "mensal") items.push("Plano de estudo em casa em janeiro, julho e dezembro");
        list.innerHTML = items.map(li).join("");
        const nome = key === "turma" ? "Turma" : "Particular";
        if (key === "particular" && PARTICULAR_ESGOTADO) {
          c.classList.add("soldout");
          btn.textContent = "Entrar na lista de espera"; btn.href = linkWA(MSG.listaEspera); btn.dataset.insc = "espera";
          foot.textContent = "Vagas esgotadas neste início. Entre na lista de espera e avisamos quando abrir um horário.";
          return;
        }
        btn.textContent = "Garantir minha vaga"; btn.href = linkWA(MSG.plano(nome, NOME_PER[per])); btn.dataset.insc = "plano:" + nome + ":" + NOME_PER[per];
        foot.textContent = "";
      });
    }
    const seg = $("#seg"), thumb = $("#seg-thumb");
    const btns = $$("button", seg);
    function moveThumb() { const b = $("button.on", seg); if (!b || !b.offsetWidth) return; thumb.style.width = b.offsetWidth + "px"; thumb.style.transform = "translateX(" + (b.offsetLeft - 4) + "px)"; thumb.style.left = "4px"; }
    btns.forEach((b) => b.addEventListener("click", () => {
      if (b.classList.contains("on")) return;
      btns.forEach((o) => { o.classList.toggle("on", o === b); o.setAttribute("aria-checked", o === b ? "true" : "false"); });
      moveThumb(); render(b.dataset.period);
      if (b.dataset.period !== "mensal" && !reduced && window.confetti) {
        const r = b.getBoundingClientRect();
        window.confetti({ particleCount: 50, spread: 60, origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }, colors: ["#009BFF", "#004AAD", "#FFFFFF"], ticks: 200, gravity: 1.2, decay: 0.94, startVelocity: 30, shapes: ["circle"] });
      }
    }));
    seg.addEventListener("keydown", (e) => {
      const i = btns.findIndex((b) => b.classList.contains("on"));
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const j = (i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length; btns[j].click(); btns[j].focus(); e.preventDefault(); }
    });
    render("mensal");
    window.addEventListener("resize", moveThumb);
    const prevHook = hooks.aulas;
    hooks.aulas = () => {
      if (prevHook) prevHook();
      requestAnimationFrame(moveThumb);
      onVisible(wrap, () => { wrap.classList.remove("pre-in"); wrap.classList.add("in"); }, { threshold: 0.2 });
    };
  })();

  /* ───────── Quadro de horários e vagas ───────── */
  const DIAS_Q = [["terca", "Terça", "terça-feira"], ["quinta", "Quinta", "quinta-feira"], ["sexta", "Sexta", "sexta-feira"]];
  const HORAS = [["18h30", "19h30"], ["19h30", "20h30"], ["20h30", "21h30"]];
  const livresEm = (dia, hora) => {
    const max = Number(VAGAS_POR_HORARIO) || 5;
    return max - Math.max(0, Math.min(max, Number((ALUNOS_POR_HORARIO[dia] || {})[hora]) || 0));
  };
  (function horarios() {
    const box = $("#tt");
    if (!box) return;
    const status = (dia, hora) => {
      const livres = livresEm(dia, hora);
      return livres === 0 ? ["full", "Esgotado", "Lista de espera"] : livres <= 2 ? ["last", "Últimas vagas", "Reservar"] : ["open", "Vagas abertas", "Reservar"];
    };
    let html = '<thead><tr><th scope="col">Horário</th>' + DIAS_Q.map((d) => '<th scope="col">' + d[1] + "</th>").join("") + "</tr></thead><tbody>";
    HORAS.forEach(([ini, fim]) => {
      html += '<tr><th scope="row" class="sc-time"><b>' + ini + "</b><small>às " + fim + "</small></th>";
      DIAS_Q.forEach(([key, , nome]) => {
        const [k, label, acao] = status(key, ini);
        const msg = k === "full" ? MSG.horarioEspera(nome, ini) : MSG.horario(nome, ini);
        html += '<td><a class="sc s-' + k + '" data-origem="horario-' + key + "-" + ini + '" data-insc="' + (k === "full" ? "esperaHorario" : "horario") + ":" + key + "-" + ini + '" target="_blank" rel="noopener noreferrer" href="' + linkWA(msg) +
          '" aria-label="' + nome + ", das " + ini + " às " + fim + ": " + label.toLowerCase() + (k === "full" ? ". Entrar na lista de espera pelo WhatsApp" : ". Reservar pelo WhatsApp") +
          '"><span class="sc-name">' + label + '</span><span class="sc-st">' + acao + "</span></a></td>";
      });
      html += "</tr>";
    });
    box.insertAdjacentHTML("beforeend", html + "</tbody>");
  })();

  /* ───────── Animação de envio: o botão vira peão e a carroça leva ao WhatsApp ─────────
     Uma linha de tempo, um rAF. Tudo é medido em "unidades da carroça" (viewBox 262 × 124)
     e convertido para pixels pela escala S, que acompanha a largura da tela.
     0–0,6 s     o botão encolhe e vira um peão azul
     0,55–1,85   a carroça entra pela esquerda e para logo atrás do peão
     1,9–2,5     o peão agacha e pula para dentro
     2,5–2,9     o rei aponta a espada para frente
     3,0–4,0     a carroça parte e sai inteira pela direita
     4,0–4,45    cartão "Mensagem pronta!" com barra; o WhatsApp abre em 4,45 s     */
  const PECA_BASE = '<rect class="snd-piece" x="-13" y="-6" width="26" height="6" rx="2"/>';
  const PECA = {
    pawn: PECA_BASE + '<path class="snd-piece" d="M-9 -6C-8 -14-4 -20-4 -24H4C4 -20 8 -14 9 -6Z"/><rect class="snd-piece" x="-7" y="-27" width="14" height="4" rx="2"/><circle class="snd-piece" cx="0" cy="-34" r="8"/>',
    rook: PECA_BASE + '<path class="snd-piece" d="M-10 -6L-8 -34H8L10 -6Z"/><path class="snd-piece" d="M-12 -34H12V-46H7V-41H2.5V-46H-2.5V-41H-7V-46H-12Z"/>',
    knight: PECA_BASE + '<path class="snd-piece" d="M-10 -6L-9 -20C-12 -28-10 -40-2 -46L1 -51L4 -45C10 -42 14 -34 15 -28L13 -24L6 -26C3 -24 3 -18 9 -6Z"/><circle cx="3" cy="-38" r="1.7" fill="#0b1530"/>',
    bishop: PECA_BASE + '<path class="snd-piece" d="M-8 -6C-7 -14-4 -20-4 -26H4C4 -20 7 -14 8 -6Z"/><rect class="snd-piece" x="-8" y="-29" width="16" height="4" rx="2"/><path class="snd-piece" d="M0 -50C9 -42 10 -34 0 -29C-10 -34-9 -42 0 -50Z"/><path class="snd-detail" d="M3.5 -44L-1.5 -37"/><circle class="snd-piece" cx="0" cy="-52.5" r="2.6"/>',
    queen: PECA_BASE + '<path class="snd-piece" d="M-9 -6C-8 -16-5 -26-5 -32H5C5 -26 8 -16 9 -6Z"/><rect class="snd-piece" x="-8" y="-35" width="16" height="4" rx="2"/><path class="snd-piece" d="M-10 -35L-12 -48L-6 -41L0 -51L6 -41L12 -48L10 -35Z"/><circle class="snd-piece" cx="-12" cy="-50" r="2.3"/><circle class="snd-piece" cx="0" cy="-53" r="2.3"/><circle class="snd-piece" cx="12" cy="-50" r="2.3"/>',
    king: PECA_BASE + '<path class="snd-piece" d="M-9 -6C-8 -16-5 -28-5 -34H5C5 -28 8 -16 9 -6Z"/><rect class="snd-piece" x="-9" y="-37" width="18" height="4" rx="2"/><path class="snd-piece" d="M-9 -37C-11 -44-7 -50 0 -50C7 -50 11 -44 9 -37Z"/><path class="snd-piece" d="M-1.6 -61H1.6V-57.5H5V-54.3H1.6V-50H-1.6V-54.3H-5V-57.5H-1.6Z"/>',
  };
  const RODA = (cx) => '<g class="snd-wheel" data-cx="' + cx + '"><circle class="tire" cx="' + cx + '" cy="106" r="15"/>' +
    [0, 45, 90, 135].map((a) => { const r = a * Math.PI / 180, dx = Math.cos(r) * 13, dy = Math.sin(r) * 13; return '<line x1="' + (cx - dx).toFixed(1) + '" y1="' + (106 - dy).toFixed(1) + '" x2="' + (cx + dx).toFixed(1) + '" y2="' + (106 + dy).toFixed(1) + '"/>'; }).join("") +
    '<circle class="hub" cx="' + cx + '" cy="106" r="4"/></g>';
  const CARROCA_SVG =
    '<line x1="9" y1="80" x2="9" y2="26" stroke="#e9eef5" stroke-width="2.4" stroke-linecap="round"/><path class="snd-flag" d="M10 27L32 33L10 39Z"/>' +
    [["rook", 30], ["knight", 66], ["bishop", 102], ["queen", 138], ["king", 174]].map(([k, x]) => '<g transform="translate(' + x + ' 80)">' + PECA[k] + "</g>").join("") +
    '<g class="snd-swordg"><g class="snd-sword"><circle class="snd-guard" cx="-7" cy="0" r="2.4"/><rect class="snd-guard" x="-6" y="-2" width="7" height="4" rx="1.5"/><rect class="snd-guard" x="1" y="-6.5" width="3" height="13" rx="1.2"/><path class="snd-blade" d="M4 -2.6H30L37 0L30 2.6H4Z"/></g></g>' +
    '<g class="snd-incart" transform="translate(214 80)" opacity="0">' + PECA.pawn.replace(/snd-piece/g, "snd-piece snd-blue") + "</g>" +
    '<rect class="snd-wood" x="4" y="80" width="234" height="22" rx="4"/><line class="snd-plank" x1="10" y1="87.5" x2="232" y2="87.5"/><line class="snd-plank" x1="10" y1="94.5" x2="232" y2="94.5"/>' +
    '<rect class="snd-rim" x="0" y="76" width="242" height="7" rx="3.5"/>' + RODA(52) + RODA(190);
  const PAWN_SVG = PECA.pawn.replace(/snd-piece/g, "snd-piece snd-blue");
  const lerp = (a, b, k) => a + (b - a) * k;
  const fase = (a, b, t) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const eOut = (k) => 1 - Math.pow(1 - k, 3), eIn = (k) => k * k * k, eInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const eBack = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  // tenta abrir a conversa numa aba nova; devolve false se o navegador bloquear
  function tentarAbrir(url) {
    let w = null;
    try { w = window.open(url, "_blank"); if (w) w.opener = null; } catch (e) { w = null; }
    return !!w;
  }
  // usado sem animação (movimento reduzido): abre na hora do clique
  function abrirWhatsApp(url) {
    if (tentarAbrir(url)) return;
    if (MODE === "pages") { location.href = url; return; }
    const old = $(".snd-toast"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", '<div class="snd-toast" role="status"><span>Sua mensagem está pronta.</span><a class="btn btn-primary" target="_blank" rel="noopener noreferrer" href="' + url + '">' + ICON.wa + "Abrir o WhatsApp</a></div>");
    const tst = $(".snd-toast");
    $("a", tst).addEventListener("click", () => setTimeout(() => tst.remove(), 200));
    setTimeout(() => { if (tst.isConnected) tst.remove(); }, 12000);
  }
  /* Linha do tempo (ms desde o clique). O WhatsApp abre em T.abre: os navegadores só
     permitem abrir uma aba nova até ~5 s depois do clique, então tudo cabe antes disso. */
  const T = {
    morph: [0, 600], texto: [0, 200], some: [450, 620],
    peao: [420, 760], entra: [550, 1850], agacha: [1900, 1990], pulo: [1990, 2500],
    espada: [2500, 2920], sai: [3000, 4000], chao: [3900, 4150],
    cartao: [3980, 4280], barra: [4120, 4450], abre: 4450, fim: [4950, 5300],
  };
  let enviando = false;
  function enviarComCarroca(btn, url, fecharForm) {
    if (enviando) return;
    if (reduced) { fecharForm(); abrirWhatsApp(url); return; }
    enviando = true;
    const r = btn.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    const cs = getComputedStyle(btn);
    const t0 = performance.now();
    fecharForm();
    const S = Math.min(1.6, Math.max(0.72, vw / 520));
    const groundY = Math.min(vh - 14, Math.max(124 * S + 90, r.top + r.height / 2 + 21 * S));
    const bcx = r.left + r.width / 2, bcy = r.top + r.height / 2;
    const SLOT = 214;
    // a carroça para com a frente logo atrás do peão; ele pula para a vaga da frente
    const pawnX = Math.min(vw - 24 * S, Math.max(bcx, 10 + 260 * S));
    const cartStop = pawnX - 260 * S, cartStart = -262 * S - 30, cartEnd = vw + 40;
    const slotX = cartStop + SLOT * S;
    const bedY = groundY - 42 * S;
    const ov = document.createElement("div");
    ov.className = "snd"; ov.setAttribute("aria-hidden", "true");
    ov.innerHTML = '<div class="snd-veil"></div><div class="snd-road"></div>' +
      '<div class="snd-btn"><span class="snd-btn-in">' + btn.innerHTML + "</span></div>" +
      '<svg class="snd-pawn" viewBox="-16 -46 32 48" width="' + 32 * S + '" height="' + 48 * S + '">' + PAWN_SVG + "</svg>" +
      '<svg class="snd-cart" viewBox="0 0 262 124" width="' + 262 * S + '" height="' + 124 * S + '">' + CARROCA_SVG + "</svg>" +
      '<div class="snd-card" role="dialog" aria-labelledby="snd-tit" aria-describedby="snd-sub">' +
      '<span class="snd-ico">' + ICON.wa + "</span>" +
      '<p class="snd-tit" id="snd-tit">Mensagem pronta!</p>' +
      '<p class="snd-sub" id="snd-sub">Abrindo o WhatsApp. Lá, é só tocar em enviar.</p>' +
      '<div class="snd-bar"><i></i></div>' +
      '<div class="snd-acts"><a class="btn btn-primary" target="_blank" rel="noopener noreferrer" href="' + url + '">' + ICON.wa + 'Abrir o WhatsApp</a><button type="button" class="snd-x">Fechar</button></div>' +
      "</div>";
    document.body.appendChild(ov);
    const veil = $(".snd-veil", ov), road = $(".snd-road", ov), clone = $(".snd-btn", ov), cloneIn = $(".snd-btn-in", ov);
    const pawn = $(".snd-pawn", ov), cart = $(".snd-cart", ov), card = $(".snd-card", ov), bar = $(".snd-bar i", ov);
    const sword = $(".snd-sword", ov), incart = $(".snd-incart", ov), wheels = $$(".snd-wheel", ov);
    clone.style.background = cs.backgroundColor; clone.style.color = cs.color; clone.style.font = cs.font;
    road.style.top = groundY + "px";
    pawn.style.transformOrigin = 16 * S + "px " + 46 * S + "px";
    let estado = "anima"; // anima → aberto | bloqueado
    const encerrar = () => {
      if (!ov.isConnected) return;
      ov.remove(); enviando = false;
      document.removeEventListener("keydown", tecla); document.removeEventListener("visibilitychange", oculto);
    };
    const tecla = (e) => { if (e.key === "Escape" && estado === "bloqueado") encerrar(); };
    const oculto = () => { if (document.hidden && estado === "aberto") encerrar(); };
    document.addEventListener("keydown", tecla); document.addEventListener("visibilitychange", oculto);
    $(".snd-acts a", ov).addEventListener("click", () => setTimeout(encerrar, 250));
    $(".snd-x", ov).addEventListener("click", encerrar);
    veil.addEventListener("click", () => { if (estado === "bloqueado") encerrar(); });
    // a abertura usa o relógio do clique, não os quadros, para não passar do limite do navegador
    setTimeout(() => {
      if (!ov.isConnected) return;
      if (tentarAbrir(url)) {
        estado = "aberto";
        $(".snd-sub", ov).textContent = "Conversa aberta no WhatsApp. É só tocar em enviar.";
        $("#route-live").textContent = "WhatsApp aberto.";
      } else {
        estado = "bloqueado";
        ov.classList.add("is-blocked"); ov.removeAttribute("aria-hidden");
        $(".snd-sub", ov).textContent = "Toque no botão para abrir a conversa no WhatsApp.";
        $("#route-live").textContent = "Mensagem pronta. Toque em Abrir o WhatsApp.";
        $(".snd-acts a", ov).focus({ preventScroll: true });
      }
    }, Math.max(0, T.abre - (performance.now() - t0)));
    function quadro(now) {
      if (!ov.isConnected) return;
      const t = now - t0;
      // 1. o botão encolhe até virar a cabeça do peão
      const km = eInOut(fase(T.morph[0], T.morph[1], t));
      const cw = lerp(r.width, 22 * S, km), ch = lerp(r.height, 22 * S, km);
      const cx = lerp(bcx, pawnX, km), cy = lerp(bcy, groundY - 34 * S, km);
      Object.assign(clone.style, { left: cx - cw / 2 + "px", top: cy - ch / 2 + "px", width: cw + "px", height: ch + "px", borderRadius: lerp(parseFloat(cs.borderRadius) || 14, ch / 2, km) + "px", opacity: String(1 - fase(T.some[0], T.some[1], t)) });
      cloneIn.style.opacity = String(1 - fase(T.texto[0], T.texto[1], t));
      // 2. a carroça entra, espera e parte até sair inteira da tela
      let cartX = lerp(cartStart, cartStop, eOut(fase(T.entra[0], T.entra[1], t)));
      if (t >= T.sai[0]) { const k = fase(T.sai[0], T.sai[1], t); cartX = lerp(cartStop, cartEnd, k * k); }
      cart.style.transform = "translate(" + cartX.toFixed(1) + "px," + (groundY - 122 * S).toFixed(1) + "px)";
      const giro = ((cartX - cartStart) / (15 * S)) * (180 / Math.PI);
      wheels.forEach((w) => w.setAttribute("transform", "rotate(" + giro.toFixed(1) + " " + w.dataset.cx + " 106)"));
      // 3. o peão aparece, agacha e pula para dentro
      const ka = fase(T.peao[0], T.peao[1], t), kh = fase(T.pulo[0], T.pulo[1], t);
      let sx = lerp(0.4, 1, eBack(ka)), sy = sx, py = groundY, px = pawnX;
      if (t > T.agacha[0] && t < T.agacha[1]) sy *= 1 - 0.14 * Math.sin(Math.PI * fase(T.agacha[0], T.agacha[1], t));
      if (kh > 0) { px = lerp(pawnX, slotX, eInOut(kh)); py = lerp(groundY, bedY, eOut(kh)) - Math.sin(Math.PI * kh) * 44 * S; sy *= 1 + 0.08 * Math.sin(Math.PI * kh); }
      pawn.style.opacity = t >= T.pulo[1] ? "0" : String(fase(T.peao[0], T.peao[0] + 100, t));
      pawn.style.transform = "translate(" + (px - 16 * S).toFixed(1) + "px," + (py - 46 * S).toFixed(1) + "px) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")";
      incart.setAttribute("opacity", t >= T.pulo[1] ? "1" : "0");
      // 4. o rei aponta a espada para frente
      const ang = lerp(-100, -40, eBack(fase(T.espada[0], T.espada[1], t)));
      sword.setAttribute("transform", "translate(183 56) rotate(" + ang.toFixed(1) + ")");
      // 5. a carroça já saiu: cartão final, barra e WhatsApp
      road.style.opacity = String(1 - fase(T.chao[0], T.chao[1], t));
      const kc = fase(T.cartao[0], T.cartao[1], t);
      card.style.opacity = String(kc);
      card.style.transform = "translate(-50%,-50%) scale(" + lerp(0.9, 1, eBack(kc)).toFixed(3) + ")";
      bar.style.transform = "scaleX(" + eInOut(fase(T.barra[0], T.barra[1], t)).toFixed(3) + ")";
      if (estado === "bloqueado") return; // fica parado com o botão até a pessoa tocar
      if (estado === "aberto") {
        const kf = fase(T.fim[0], T.fim[1], t);
        ov.style.opacity = String(1 - kf);
        if (kf >= 1) { encerrar(); return; }
      }
      requestAnimationFrame(quadro);
    }
    quadro(t0);
    requestAnimationFrame(quadro);
  }

  /* ───────── Formulário de inscrição (antes do WhatsApp) ───────── */
  (function inscricao() {
    const dlg = $("#insc");
    if (!dlg || typeof dlg.showModal !== "function") return; // sem suporte: os botões seguem direto para o WhatsApp
    const form = $("#insc-form"), send = $("#insc-send"), ctxEl = $("#insc-ctx"), errEl = $("#insc-err"), minor = $("#insc-minor");
    const nomeIn = $("#insc-nome"), idadeIn = $("#insc-idade"), slotsBox = $("#insc-slots"), slotsFld = $("#fld-slots");
    const DIA_CURTO = { terca: "Ter", quinta: "Qui", sexta: "Sex" };
    slotsBox.innerHTML = DIAS_Q.map(([k, , nome]) => HORAS.map(([h]) => {
      const off = livresEm(k, h) === 0;
      return '<label class="chip-opt' + (off ? " is-full" : "") + '"><input type="checkbox" name="slot" value="' + nome + " às " + h + '" data-k="' + k + "-" + h + '"' + (off ? " disabled data-full" : "") + "><span>" + DIA_CURTO[k] + " " + h + (off ? "<small>esgotado</small>" : "") + "</span></label>";
    }).join("")).join("");
    const slotIns = $$("input[name=slot]", slotsBox);
    let ctx = { tipo: "inscricao" }, tried = false;
    const INTRO = {
      inscricao: () => "quero me inscrever nas aulas de xadrez que começam em fevereiro de 2027.",
      horario: () => "quero me inscrever nas aulas de xadrez que começam em fevereiro de 2027.",
      plano: (c) => "quero garantir minha vaga no plano " + c.plano + " (" + c.periodo + "), nas aulas que começam em fevereiro de 2027.",
      experimental: () => "quero agendar uma aula experimental (sábado, às 15h30).",
      espera: () => "quero entrar na lista de espera do plano Particular.",
      esperaHorario: (c) => "quero entrar na lista de espera do horário de " + c.slotNome + ".",
    };
    const CTX_LABEL = {
      plano: (c) => "Plano " + c.plano + " · " + c.periodo,
      horario: (c) => "Horário: " + c.slotNome,
      experimental: () => "Aula experimental · sábado, às 15h30",
      espera: () => "Lista de espera · plano Particular",
      esperaHorario: (c) => "Lista de espera · " + c.slotNome,
    };
    const slotNome = (key) => { const [d, h] = key.split("-"); const r = DIAS_Q.find((x) => x[0] === d); return (r ? r[2] : d) + ", às " + h; };
    const needSlots = () => ctx.tipo !== "experimental";
    function data() {
      const f = new FormData(form);
      return { nome: String(f.get("nome") || "").trim().replace(/\s+/g, " "), idade: String(f.get("idade") || "").trim(), tempo: f.get("tempo"), camp: f.get("camp"), slots: f.getAll("slot") };
    }
    function problems(d) {
      const p = [];
      if (d.nome.length < 2) p.push(["fld-nome", "o nome do aluno"]);
      const n = Number(d.idade);
      if (!d.idade || !Number.isInteger(n) || n < 4 || n > 99) p.push(["fld-idade", "a idade (de 4 a 99 anos)"]);
      if (!d.tempo) p.push(["fld-tempo", "há quanto tempo joga"]);
      if (!d.camp) p.push(["fld-camp", "se já participou de campeonatos"]);
      if (needSlots() && !d.slots.length) p.push(["fld-slots", "pelo menos um horário"]);
      return p;
    }
    function message(d) {
      let m = "Olá! Vim pelo site e " + INTRO[ctx.tipo](ctx) + "\n\n";
      m += "Nome do aluno: " + d.nome + "\nIdade: " + d.idade + " anos\nTempo de xadrez: " + (d.tempo || "") + "\nJá participou de campeonatos: " + (d.camp || "");
      if (needSlots() && d.slots.length) m += "\nHorários de preferência: " + d.slots.join(" e ");
      return m;
    }
    function refresh() {
      const d = data(), p = problems(d);
      send.href = linkWA(message(d));
      const n = Number(d.idade);
      minor.hidden = !(d.idade && n >= 4 && n < 18);
      const full = d.slots.length >= 2;
      slotIns.forEach((i) => { if (!i.dataset.full) i.disabled = full && !i.checked; });
      $$(".fld", form).forEach((f) => { const bad = tried && p.some((x) => x[0] === f.id); f.classList.toggle("invalid", bad); const inp = $("input", f); if (inp) inp.setAttribute("aria-invalid", bad ? "true" : "false"); });
      if (tried) {
        errEl.hidden = !p.length;
        errEl.textContent = p.length ? "Falta preencher " + p.map((x) => x[1]).join(", ").replace(/, ([^,]*)$/, " e $1") + "." : "";
      }
      return p;
    }
    function open(spec) {
      const [tipo, a, b] = String(spec || "inscricao").split(":");
      ctx = { tipo: INTRO[tipo] ? tipo : "inscricao" };
      if (tipo === "plano") { ctx.plano = a; ctx.periodo = b; }
      if (tipo === "horario" || tipo === "esperaHorario") { ctx.slot = a; ctx.slotNome = slotNome(a); }
      if (tipo === "horario") slotIns.forEach((i) => { if (i.dataset.k === a && !i.dataset.full && !i.checked && slotIns.filter((x) => x.checked).length < 2) i.checked = true; });
      ctxEl.hidden = !CTX_LABEL[ctx.tipo];
      ctxEl.textContent = CTX_LABEL[ctx.tipo] ? CTX_LABEL[ctx.tipo](ctx) : "";
      slotsFld.hidden = !needSlots();
      tried = false; errEl.hidden = true;
      refresh();
      document.body.classList.add("dlg-open");
      dlg.showModal();
      if (!isMobile()) setTimeout(() => (nomeIn.value ? send : nomeIn).focus(), 30);
    }
    const close = () => dlg.close();
    dlg.addEventListener("close", () => document.body.classList.remove("dlg-open"));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    $("#insc-x").addEventListener("click", close);
    $$("a.link", dlg).forEach((a) => a.addEventListener("click", close));
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("submit", (e) => { e.preventDefault(); send.click(); });
    send.addEventListener("click", (e) => {
      tried = true;
      const p = refresh();
      if (p.length) {
        e.preventDefault();
        const first = $("#" + p[0][0]);
        first.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
        const inp = $("input:not(:disabled)", first); if (inp) inp.focus({ preventScroll: true });
        return;
      }
      if (window.va) window.va("event", { name: "Formulário de inscrição", data: { interesse: ctx.tipo } });
      e.preventDefault();
      enviarComCarroca(send, send.href, close);
    });
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-insc]");
      if (!a || dlg.contains(a) || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      open(a.dataset.insc);
    });
  })();

  /* ───────── Campeonatos: textos que mudam quando abrem as inscrições de 2027 ───────── */
  (function inscricoes2027() {
    const pa = $("#pa-date span");
    if (pa && hojeLocal() >= ETAPAS27[0].lotes[0].a) pa.textContent = "Inscrições abertas";
  })();

  /* ───────── Topo da aba Campeonatos: próxima edição ───────── */
  (function proximaEdicao() {
    const box = $("#ph-next");
    if (!box) return;
    const h = hojeLocal(), et = getProximaEtapa(h);
    if (!et) return;
    const extenso = (s) => { const [y, m, d] = s.split("-").map(Number); return (d === 1 ? "1º" : d) + " de " + MESES[m - 1].toLowerCase() + " de " + y; };
    const first = et.lotes[0], last = et.lotes[et.lotes.length - 1], lv = getLoteVigente(et, h);
    const quando = DIAS[diaSemana(et.data)] + ", " + extenso(et.data);
    $("#ph-ed").textContent = et.edicao;
    $("#ph-glyph").textContent = et.glyph || "\u265A";
    $("#ph-kicker").textContent = "Próxima edição · " + (et.inaugural ? "Edição inaugural" : "Circuito " + et.ano);
    $("#ph-date").textContent = quando.charAt(0).toUpperCase() + quando.slice(1);
    let st, price, cta, msg, live = false;
    if (h < first.a) {
      st = "Inscrições a partir de " + extenso(first.a); price = "A partir de " + money(first.v);
      cta = "Quero ser avisado"; msg = "Olá! Quero ser avisado quando abrirem as inscrições da " + et.edicao + " do Caxambu Chess Open " + et.ano + ".";
    } else if (lv) {
      st = "Inscrições abertas · " + lv.n + "º lote até " + fmtDM(lv.ate); price = money(lv.val) + " no " + lv.n + "º lote"; live = true;
      cta = "Quero me inscrever"; msg = "Olá! Quero me inscrever na " + et.edicao + " do Caxambu Chess Open (" + fmtData(et.data) + ").";
    } else if (h < et.data) {
      st = "Inscrições encerradas em " + fmtDM(last.b); price = "";
      cta = "Tirar dúvidas"; msg = "Olá! Tenho uma dúvida sobre a " + et.edicao + " do Caxambu Chess Open (" + fmtData(et.data) + ").";
    } else {
      st = "É hoje!"; price = ""; live = true;
      cta = "Tirar dúvidas"; msg = "Olá! Tenho uma dúvida sobre a " + et.edicao + " do Caxambu Chess Open de hoje.";
    }
    $("#ph-insc").textContent = st;
    $("#ph-price").textContent = price;
    $("#ph-price").parentElement.hidden = !price;
    $("#ph-status").classList.toggle("live", live);
    $("#ph-cta-t").textContent = cta;
    $("#ph-cta").href = linkWA(msg);
  })();

  /* ───────── Galeria da edição inaugural ───────── */
  (function galeria() {
    const gal = $("#gal"), lb = $("#lb");
    if (!gal || !lb) return;
    const items = $$(".gal-btn", gal), img = $("#lb-img"), cap = $("#lb-cap"), num = $("#lb-n");
    let i = 0, x0 = null, swiped = false;
    function show(k) {
      i = (k + items.length) % items.length;
      const b = items[i], im = $("img", b);
      img.src = im.currentSrc || im.src; img.alt = im.alt;
      cap.textContent = b.dataset.cap; num.textContent = i + 1 + " de " + items.length;
    }
    items.forEach((b, k) => b.addEventListener("click", () => {
      show(k);
      if (typeof lb.showModal !== "function") { window.open(img.src, "_blank"); return; }
      document.body.classList.add("dlg-open"); lb.showModal();
    }));
    $("#lb-prev").addEventListener("click", () => show(i - 1));
    $("#lb-next").addEventListener("click", () => show(i + 1));
    $("#lb-x").addEventListener("click", () => lb.close());
    lb.addEventListener("close", () => document.body.classList.remove("dlg-open"));
    lb.addEventListener("click", (e) => { if (swiped) { swiped = false; return; } if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { e.preventDefault(); show(i - 1); } if (e.key === "ArrowRight") { e.preventDefault(); show(i + 1); } });
    lb.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    lb.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { swiped = true; show(i + (dx < 0 ? 1 : -1)); }
    });
    const more = $("#gal-more");
    if (more) more.addEventListener("click", () => {
      gal.classList.add("all"); more.parentElement.hidden = true;
      const next = items[6]; if (next) next.focus({ preventScroll: true });
    });
  })();

  /* ───────── Depoimentos em carrossel 3D (coverflow) ───────── */
  (function depoimentos() {
    const root = $("#dep-cf");
    if (!root) return;
    const stage = $(".cf-stage", root), cards = $$(".cf-card", root), n = cards.length;
    const prev = $("#cf-prev"), next = $("#cf-next"), bar = $(".cf-bar i", root), glow = $(".cf-glow", root), status = $("#cf-status"), dotsBox = $(".cf-dots", root);
    const K = 140, C = 17; // mola: rigidez e amortecimento
    let w = 400, index = 0, pos = 0, target = 0, vel = 0, raf = 0, last = 0, drag = null;
    dotsBox.innerHTML = cards.map((c, i) => '<button type="button" class="cf-dot" aria-label="Mostrar depoimento ' + (i + 1) + " de " + n + '"><span></span></button>').join("");
    const dots = $$(".cf-dot", dotsBox);
    function layout() {
      cards.forEach((c, i) => {
        const d = i - pos, a = Math.abs(d), s = Math.sign(d);
        let x, rot = 0, sc = 1, z = 0, op, bl = 0;
        if (reduced) { x = d * (w + 16); op = Math.max(0, 1 - a); }
        else {
          x = s * Math.min(a, 1) * w * 0.62 + Math.max(0, a - 1) * w * 0.3 * s;
          rot = Math.max(-1.4, Math.min(1.4, d)) * -38; sc = 1 - Math.min(a, 2) * 0.12; z = -Math.min(a, 2) * 120;
          op = Math.max(0, 1 - a * 0.38); bl = Math.min(a, 2) * 1.6;
        }
        c.style.transform = "translateX(" + x.toFixed(2) + "px) translateZ(" + z.toFixed(1) + "px) rotateY(" + rot.toFixed(2) + "deg) scale(" + sc.toFixed(4) + ")";
        c.style.opacity = op.toFixed(3);
        c.style.zIndex = String(100 - Math.round(a * 10));
        c.style.filter = bl > 0.05 ? "blur(" + bl.toFixed(2) + "px)" : "none";
        c.style.visibility = op <= 0.01 ? "hidden" : "visible";
        c.style.setProperty("--p1", (reduced ? 0 : d * -26).toFixed(1) + "px");
        c.style.setProperty("--p2", (reduced ? 0 : d * -12).toFixed(1) + "px");
        c.style.setProperty("--p3", (reduced ? 0 : d * 18).toFixed(1) + "px");
      });
      const f = n > 1 ? Math.max(0, Math.min(1, pos / (n - 1))) : 0;
      bar.style.width = (f * 100).toFixed(2) + "%";
      glow.style.background = "radial-gradient(60% 60% at " + (20 + 60 * f).toFixed(1) + "% 40%, rgba(0, 155, 255, .2), transparent)";
    }
    function size() {
      const sw = stage.offsetWidth;
      if (!sw) return;
      w = Math.min(440, sw - (sw < 480 ? 24 : 40));
      cards.forEach((c) => { c.style.width = w + "px"; c.style.marginLeft = -w / 2 + "px"; });
      const hs = cards.map((c) => c.offsetHeight), H = Math.max.apply(null, hs);
      stage.style.height = H + 6 + "px";
      cards.forEach((c, i) => { c.style.top = Math.round((H - hs[i]) / 2) + "px"; });
      layout();
    }
    function ui() {
      prev.disabled = index === 0; next.disabled = index === n - 1;
      dots.forEach((d, i) => d.setAttribute("aria-current", i === index ? "true" : "false"));
      cards.forEach((c, i) => c.setAttribute("aria-hidden", i === index ? "false" : "true"));
      status.textContent = "Depoimento " + (index + 1) + " de " + n + ": " + $(".cf-who b", cards[index]).textContent;
    }
    function tick(now) {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      vel += (-K * (pos - target) - C * vel) * dt;
      pos += vel * dt;
      if (Math.abs(pos - target) < 0.0005 && Math.abs(vel) < 0.005) { pos = target; vel = 0; layout(); raf = 0; return; }
      layout(); raf = requestAnimationFrame(tick);
    }
    function goTo(t, v) {
      index = target = Math.max(0, Math.min(n - 1, t)); ui();
      if (reduced) { pos = target; vel = 0; layout(); return; }
      vel = v || 0; last = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    }
    prev.addEventListener("click", () => goTo(index - 1));
    next.addEventListener("click", () => goTo(index + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));
    stage.addEventListener("keydown", (e) => {
      const k = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); goTo(k);
    });
    // arrastar com impulso: os cards seguem o dedo e, ao soltar, param no card mais próximo
    stage.addEventListener("pointerdown", (e) => {
      if (reduced || (e.pointerType === "mouse" && e.button !== 0)) return;
      stage.setPointerCapture(e.pointerId);
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      drag = { x: e.clientX, p: pos, t: performance.now(), v: 0, moved: 0 };
      stage.classList.add("grabbing");
    });
    stage.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const nextPos = Math.max(-0.4, Math.min(n - 0.6, drag.p - (e.clientX - drag.x) / (w * 0.62)));
      const now = performance.now();
      drag.v = ((nextPos - pos) / Math.max(1, now - drag.t)) * 1000; drag.t = now;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x));
      pos = nextPos; layout();
    });
    function up(e) {
      if (!drag) return;
      const d = drag; drag = null; stage.classList.remove("grabbing");
      if (d.moved < 6 && e && e.type === "pointerup") {
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        const card = hit && hit.closest(".cf-card");
        const i = card ? cards.indexOf(card) : -1;
        if (i >= 0 && i !== index) { goTo(i); return; }
      }
      goTo(Math.round(pos + d.v * 0.12), d.v);
    }
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    new ResizeObserver(size).observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    ui(); size();
  })();

  /* ───────── Formulário de contato (todos os outros botões do WhatsApp) ───────── */
  (function contato() {
    const probe = document.createElement("dialog");
    if (typeof probe.showModal !== "function") return; // sem suporte: os botões seguem direto para o WhatsApp
    const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    const chip = (name, val, label) => '<label class="chip-opt"><input type="radio" name="' + name + '" value="' + val + '"><span>' + (label || val) + "</span></label>";
    document.body.insertAdjacentHTML("beforeend",
      '<dialog class="insc" id="lead" aria-labelledby="lead-title"><form id="lead-form" novalidate>' +
      '<header class="insc-head"><div><p class="kicker">Fale com a gente</p><h2 id="lead-title">Antes de abrir o WhatsApp</h2>' +
      '<p class="insc-sub">Leva menos de um minuto. As respostas vão prontas na mensagem, para a gente te atender melhor.</p>' +
      '<p class="insc-ctx" id="lead-ctx" hidden></p></div>' +
      '<button type="button" class="insc-x" id="lead-x" aria-label="Fechar formulário">' + X + "</button></header>" +
      '<div class="insc-body">' +
      '<div class="fld" id="lf-nome"><label for="lead-nome">Nome completo</label><input id="lead-nome" name="nome" type="text" autocomplete="name" maxlength="100"></div>' +
      '<div class="fld" id="lf-email"><label for="lead-email">E-mail</label><input id="lead-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120"></div>' +
      '<fieldset class="fld" id="lf-camp"><legend>Já participou de algum dos nossos campeonatos?</legend><div class="chips">' + chip("camp", "Sim") + chip("camp", "Não") + "</div></fieldset>" +
      '<fieldset class="fld" id="lf-aulas"><legend>Tem interesse em aulas de xadrez?</legend><div class="chips">' + chip("aulas", "Sim") + chip("aulas", "Talvez") + chip("aulas", "Não") + "</div></fieldset>" +
      "</div>" +
      '<footer class="insc-foot"><p class="insc-err" id="lead-err" role="alert" hidden></p>' +
      '<a class="btn btn-primary btn-block" id="lead-send" target="_blank" rel="noopener noreferrer" href="' + linkWA(MSG.geral) + '">' + ICON.wa + "Enviar pelo WhatsApp</a>" +
      '<p class="insc-priv">Seus dados não ficam salvos no site: eles vão apenas na mensagem do WhatsApp. <a class="link" href="' + linkTo("privacidade") + '">Política de privacidade</a></p>' +
      "</footer></form></dialog>");
    const dlg = $("#lead"), form = $("#lead-form"), send = $("#lead-send"), ctxEl = $("#lead-ctx"), errEl = $("#lead-err"), nomeIn = $("#lead-nome");
    const GENERIC = /^(falar no whatsapp|whatsapp|fale conosco no whatsapp|\(35\) 92001-0728)$/i;
    let base = MSG.geral, origem = "geral", tried = false;
    const data = () => { const f = new FormData(form); return { nome: String(f.get("nome") || "").trim().replace(/\s+/g, " "), email: String(f.get("email") || "").trim(), camp: f.get("camp"), aulas: f.get("aulas") }; };
    function problems(d) {
      const p = [];
      if (!/^\S{2,}(\s+\S+)+$/.test(d.nome)) p.push(["lf-nome", "o nome completo (nome e sobrenome)"]);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) p.push(["lf-email", "um e-mail válido"]);
      if (!d.camp) p.push(["lf-camp", "se já participou dos nossos campeonatos"]);
      if (!d.aulas) p.push(["lf-aulas", "se tem interesse em aulas"]);
      return p;
    }
    const message = (d) => base + "\n\nNome completo: " + d.nome + "\nE-mail: " + d.email + "\nJá participou dos nossos campeonatos: " + (d.camp || "") + "\nInteresse em aulas de xadrez: " + (d.aulas || "");
    function refresh() {
      const d = data(), p = problems(d);
      send.href = linkWA(message(d));
      $$(".fld", form).forEach((f) => { const bad = tried && p.some((x) => x[0] === f.id); f.classList.toggle("invalid", bad); const inp = $("input", f); if (inp) inp.setAttribute("aria-invalid", bad ? "true" : "false"); });
      if (tried) { errEl.hidden = !p.length; errEl.textContent = p.length ? "Falta preencher " + p.map((x) => x[1]).join(", ").replace(/, ([^,]*)$/, " e $1") + "." : ""; }
      return p;
    }
    function open(a) {
      let txt = "";
      try { txt = new URL(a.href).searchParams.get("text") || ""; } catch (e) {}
      base = txt || MSG.geral;
      origem = (a.dataset.wa || a.dataset.origem || a.id || "link") + "@" + current;
      const label = (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim();
      ctxEl.hidden = !label || GENERIC.test(label);
      ctxEl.textContent = ctxEl.hidden ? "" : "Assunto: " + label;
      tried = false; errEl.hidden = true;
      refresh();
      document.body.classList.add("dlg-open");
      dlg.showModal();
      if (!isMobile()) setTimeout(() => (nomeIn.value ? send : nomeIn).focus(), 30);
    }
    const close = () => dlg.close();
    dlg.addEventListener("close", () => document.body.classList.remove("dlg-open"));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    $("#lead-x").addEventListener("click", close);
    $("a.link", dlg).addEventListener("click", close);
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("submit", (e) => { e.preventDefault(); send.click(); });
    send.addEventListener("click", (e) => {
      tried = true;
      const p = refresh();
      if (p.length) {
        e.preventDefault();
        const first = $("#" + p[0][0]);
        first.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
        const inp = $("input", first); if (inp) inp.focus({ preventScroll: true });
        return;
      }
      if (window.va) window.va("event", { name: "Formulário de contato", data: { origem: origem } });
      e.preventDefault();
      enviarComCarroca(send, send.href, close);
    });
    // todo link para o WhatsApp abre o formulário antes, menos: os do formulário das aulas (têm o seu),
    // os que já estão dentro de um formulário e os contatos das páginas de privacidade e termos (pedidos sobre dados pessoais)
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="https://wa.me/"]');
      if (!a || a.closest("dialog, .snd, .snd-toast") || a.closest(".legal") || ("insc" in a.dataset && $("#insc")) || (a.dataset.wa === "patrocinio" && $("#spon"))) return;
      e.preventDefault();
      open(a);
    });
  })();

  /* ───────── Formulário de patrocínio (botão "Quero patrocinar") ───────── */
  (function patrocinio() {
    const probe = document.createElement("dialog");
    if (typeof probe.showModal !== "function") return; // sem suporte: o botão segue direto para o WhatsApp
    const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    const COTAS = [["Bronze", 200], ["Prata", 500], ["Ouro", 1000], ["Master", 2000], ["Saber mais", 0]];
    const chip = (c) => '<label class="chip-opt"><input type="radio" name="cota" value="' + c[0] + '"><span>' + c[0] + (c[1] ? "<small>" + money(c[1]) + "</small>" : "") + "</span></label>";
    document.body.insertAdjacentHTML("beforeend",
      '<dialog class="insc" id="spon" aria-labelledby="spon-title"><form id="spon-form" novalidate>' +
      '<header class="insc-head"><div><p class="kicker">Patrocínio</p><h2 id="spon-title">Patrocine o circuito 2027</h2>' +
      '<p class="insc-sub">Preencha os dados abaixo. As respostas vão prontas na mensagem do WhatsApp, e a gente retorna com os detalhes da cota.</p></div>' +
      '<button type="button" class="insc-x" id="spon-x" aria-label="Fechar formulário">' + X + "</button></header>" +
      '<div class="insc-body">' +
      '<div class="fld" id="sf-nome"><label for="spon-nome">Nome do responsável</label><input id="spon-nome" name="nome" type="text" autocomplete="name" maxlength="100"></div>' +
      '<div class="fld" id="sf-empresa"><label for="spon-empresa">Empresa / Cidade</label><input id="spon-empresa" name="empresa" type="text" autocomplete="organization" maxlength="120"></div>' +
      '<fieldset class="fld" id="sf-cota"><legend>Qual cota gostaria?</legend><div class="chips">' + COTAS.map(chip).join("") + "</div></fieldset>" +
      "</div>" +
      '<footer class="insc-foot"><p class="insc-err" id="spon-err" role="alert" hidden></p>' +
      '<a class="btn btn-primary btn-block" id="spon-send" target="_blank" rel="noopener noreferrer" href="' + linkWA(MSG.patrocinio) + '">' + ICON.wa + "Enviar pelo WhatsApp</a>" +
      '<p class="insc-priv">Seus dados não ficam salvos no site: eles vão apenas na mensagem do WhatsApp. <a class="link" href="' + linkTo("privacidade") + '">Política de privacidade</a></p>' +
      "</footer></form></dialog>");
    const dlg = $("#spon"), form = $("#spon-form"), send = $("#spon-send"), errEl = $("#spon-err"), nomeIn = $("#spon-nome");
    let tried = false;
    const data = () => { const f = new FormData(form); return { nome: String(f.get("nome") || "").trim().replace(/\s+/g, " "), empresa: String(f.get("empresa") || "").trim().replace(/\s+/g, " "), cota: f.get("cota") }; };
    function problems(d) {
      const p = [];
      if (d.nome.length < 2) p.push(["sf-nome", "o nome do responsável"]);
      if (d.empresa.length < 2) p.push(["sf-empresa", "a empresa / cidade"]);
      if (!d.cota) p.push(["sf-cota", "a cota"]);
      return p;
    }
    const cotaTxt = (n) => { const c = COTAS.find((x) => x[0] === n); return !c ? "" : c[1] ? c[0] + " (" + money(c[1]) + ")" : "Quero saber mais sobre as cotas"; };
    const message = (d) => "Olá! Vim pelo site e tenho interesse em patrocinar o Caxambu Chess Open 2027.\n\nNome do responsável: " + d.nome + "\nEmpresa / Cidade: " + d.empresa + "\nCota: " + cotaTxt(d.cota);
    function refresh() {
      const d = data(), p = problems(d);
      send.href = linkWA(message(d));
      $$(".fld", form).forEach((f) => { const bad = tried && p.some((x) => x[0] === f.id); f.classList.toggle("invalid", bad); const inp = $("input", f); if (inp) inp.setAttribute("aria-invalid", bad ? "true" : "false"); });
      if (tried) { errEl.hidden = !p.length; errEl.textContent = p.length ? "Falta preencher " + p.map((x) => x[1]).join(", ").replace(/, ([^,]*)$/, " e $1") + "." : ""; }
      return p;
    }
    function open() {
      tried = false; errEl.hidden = true;
      refresh();
      document.body.classList.add("dlg-open");
      dlg.showModal();
      if (!isMobile()) setTimeout(() => (nomeIn.value ? send : nomeIn).focus(), 30);
    }
    const close = () => dlg.close();
    dlg.addEventListener("close", () => document.body.classList.remove("dlg-open"));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    $("#spon-x").addEventListener("click", close);
    $("a.link", dlg).addEventListener("click", close);
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("submit", (e) => { e.preventDefault(); send.click(); });
    send.addEventListener("click", (e) => {
      tried = true;
      const p = refresh();
      e.preventDefault();
      if (p.length) {
        const first = $("#" + p[0][0]);
        first.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
        const inp = $("input", first); if (inp) inp.focus({ preventScroll: true });
        return;
      }
      if (window.va) window.va("event", { name: "Formulário de patrocínio", data: { cota: data().cota } });
      enviarComCarroca(send, send.href, close);
    });
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[data-wa="patrocinio"]');
      if (!a || a.closest("dialog")) return;
      e.preventDefault();
      open();
    });
  })();

  /* ───────── Calendário letivo ───────── */
  (function calendario() {
    if (!$("#cal-grid")) return;
    const ESP = {};
    [
      ["2027-02-08", "Carnaval (segunda-feira)", "fer"],
      ["2027-03-26", "Paixão de Cristo", "nac"], ["2027-04-21", "Tiradentes", "nac"],
      ["2027-05-27", "Corpus Christi", "mun"],
      ["2027-09-07", "Independência do Brasil", "nac"], ["2027-09-16", "Aniversário de Caxambu", "mun"],
      ["2027-10-12", "Nossa Senhora Aparecida", "nac"],
      ["2027-11-02", "Finados", "nac"], ["2027-11-15", "Proclamação da República", "nac"],
    ].forEach(([d, n, t]) => (ESP[d] = { nome: n, tipo: t }));
    ETAPAS27.forEach((e) => (ESP[e.data] = { nome: "Caxambu Chess Open, " + e.edicao, tipo: "camp", ed: e.edicao }));
    const KIND = { nac: ["Feriado nacional", "var(--blue)"], mun: ["Feriado municipal", "transparent;box-shadow:inset 0 0 0 2px var(--blue)"], fer: ["Feriado", "transparent;box-shadow:inset 0 0 0 2px var(--blue)"], camp: ["Campeonato", "var(--electric)"] };
    const REC = [0, 6, 11];
    const h = hojeLocal(), y = Number(h.slice(0, 4));
    let m = y === 2027 ? Number(h.slice(5, 7)) - 1 : y < 2027 ? 0 : 11;
    const grid = $("#cal-grid"), vp = $("#cal-viewport"), pop = $("#popover"), popBody = $("#pop-body"), arrow = $("#pop-arrow");
    const quick = $("#cal-quick");
    quick.innerHTML = MESES.map((mn, i) => {
      const has = ETAPAS27.some((e) => Number(e.data.slice(5, 7)) - 1 === i);
      return '<button data-m="' + i + '" aria-label="' + mn + '" class="' + (REC.includes(i) ? "rec " : "") + (has ? "has" : "") + '">' + mn[0] + "</button>";
    }).join("");
    function render(dir) {
      hide(true);
      const first = new Date(2027, m, 1).getDay(), nd = new Date(2027, m + 1, 0).getDate();
      const rec = REC.includes(m);
      let html = "";
      for (let c = 0; c < 42; c++) {
        const d = c - first + 1;
        if (d < 1 || d > nd) { html += '<div class="day empty"></div>'; continue; }
        const ds = "2027-" + pad(m + 1) + "-" + pad(d), sp = ESP[ds];
        const cls = "day" + (rec ? " rec" : "") + (sp ? " " + sp.tipo : "") + (ds === h ? " today" : "");
        if (sp) html += '<button class="' + cls + '" data-d="' + ds + '" aria-label="' + d + " de " + MESES[m].toLowerCase() + ": " + KIND[sp.tipo][0] + ", " + sp.nome + '">' + d + (sp.tipo === "camp" ? ICON.trophy : "") + "</button>";
        else html += '<div class="' + cls + '">' + d + "</div>";
      }
      grid.innerHTML = html;
      if (dir && grid.animate) grid.animate(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "translateX(" + dir * 40 + "px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 250, easing: "ease-out" });
      $("#cal-month").textContent = MESES[m] + " 2027";
      const st = $("#cal-status"); st.textContent = rec ? "Sem aulas (recesso)" : "Com aulas"; st.classList.toggle("rec", rec);
      $("#cal-prev").disabled = m === 0; $("#cal-next").disabled = m === 11;
      $$("button", quick).forEach((b, i) => b.classList.toggle("on", i === m));
      const ml = $("#month-list");
      const items = Object.keys(ESP).filter((k) => Number(k.slice(5, 7)) - 1 === m).sort();
      let lis = rec ? '<li><i class="sw rec"></i>Sem aulas neste mês (recesso).</li>' : "";
      lis += items.map((k) => { const sp = ESP[k]; return '<li><i class="sw ' + sp.tipo + '"></i><b>' + fmtDM(k) + ", " + DIAS_CURTO[diaSemana(k)] + "</b> " + sp.nome + ' <span class="kind">' + KIND[sp.tipo][0] + "</span></li>"; }).join("");
      if (!lis) lis = '<li class="muted">Nenhum feriado ou evento neste mês.</li>';
      ml.innerHTML = "<h4>Neste mês</h4><ul>" + lis + "</ul>";
    }
    function go(nm) { if (nm < 0 || nm > 11 || nm === m) return; const dir = nm > m ? 1 : -1; m = nm; render(dir); }
    $("#cal-prev").addEventListener("click", () => go(m - 1));
    $("#cal-next").addEventListener("click", () => go(m + 1));
    quick.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(Number(b.dataset.m)); });
    $("#cal").addEventListener("keydown", (e) => { if (e.target.closest(".cal-quick")) return; if (e.key === "ArrowLeft") { go(m - 1); e.preventDefault(); } if (e.key === "ArrowRight") { go(m + 1); e.preventDefault(); } if (e.key === "Escape") hide(true); });
    let sx = null;
    vp.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    vp.addEventListener("pointerup", (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(m + (dx < 0 ? 1 : -1)); });

    let openFor = null, tShow = null, tHide = null, lastShow = 0;
    function content(ds) {
      const sp = ESP[ds], k = KIND[sp.tipo];
      let note = sp.tipo === "camp"
        ? "Caxambu Chess Open, " + dataLonga(ds) + '. <a href="' + linkTo("campeonatos") + '">Ver detalhes</a><br><span class="faint" style="font-size:.7rem">*Data sujeita a alterações.</span>'
        : "Não há aula neste dia.";
      return '<div class="pop-kind"><i style="background:' + k[1] + '"></i>' + k[0] + '</div><div class="pop-name">' + (sp.ed || sp.nome) + '</div><div class="pop-note">' + note + "</div>";
    }
    function showFor(btn) {
      clearTimeout(tHide);
      openFor = btn; lastShow = performance.now();
      popBody.innerHTML = content(btn.dataset.d);
      pop.classList.remove("below");
      pop.style.left = "0px"; pop.style.top = "0px";
      pop.classList.add("show");
      const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
      let left = Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2));
      let top = r.top - ph - 12;
      if (top < 12) { top = r.bottom + 12; pop.classList.add("below"); }
      pop.style.left = left + "px"; pop.style.top = top + "px";
      arrow.style.left = Math.max(10, Math.min(pw - 22, r.left + r.width / 2 - left - 6)) + "px";
    }
    function hide(now) {
      clearTimeout(tShow);
      if (now) { pop.classList.remove("show"); openFor = null; return; }
      clearTimeout(tHide);
      tHide = setTimeout(() => { pop.classList.remove("show"); openFor = null; }, 140);
    }
    grid.addEventListener("pointerover", (e) => { const b = e.target.closest("button.day"); if (!b || e.pointerType !== "mouse") return; clearTimeout(tShow); tShow = setTimeout(() => showFor(b), 100); });
    grid.addEventListener("pointerout", (e) => { const b = e.target.closest("button.day"); if (!b || e.pointerType !== "mouse") return; if (b.contains(e.relatedTarget)) return; clearTimeout(tShow); hide(false); });
    grid.addEventListener("click", (e) => { const b = e.target.closest("button.day"); if (!b) return; if (openFor === b && !canHover && performance.now() - lastShow > 400) hide(true); else showFor(b); });
    grid.addEventListener("focusin", (e) => { const b = e.target.closest("button.day"); if (b) showFor(b); });
    grid.addEventListener("focusout", (e) => { if (!pop.contains(e.relatedTarget)) hide(false); });
    pop.addEventListener("pointerenter", () => clearTimeout(tHide));
    pop.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(false); });
    pop.addEventListener("click", (e) => { if (e.target.closest("a")) hide(true); });
    document.addEventListener("pointerdown", (e) => { if (openFor && !pop.contains(e.target) && !e.target.closest("button.day")) hide(true); });
    window.addEventListener("scroll", () => openFor && hide(true), { passive: true });
    window.addEventListener("resize", () => openFor && hide(true));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(true); });
    render(0);
  })();


  /* ───────── Tema claro / escuro ───────── */
  (function theme() {
    const root = document.documentElement;
    const btn = $("#ttg");
    const knob = $(".ttg-knob", btn), iSun = $(".i-sun", btn), iMoon = $(".i-moon", btn), kSun = $(".k-sun", btn), kMoon = $(".k-moon", btn);
    const meta = document.querySelector('meta[name="theme-color"]');
    let pressed = false, drag = null, didDrag = false;
    const isDark = () => root.getAttribute("data-theme") !== "light";
    function paint() {
      const p = drag !== null ? drag : isDark() ? 1 : 0;
      const mix = (a, b) => Math.round(a + (b - a) * p);
      btn.style.backgroundColor = "rgb(" + mix(233, 7) + "," + mix(238, 24) + "," + mix(245, 47) + ")";
      btn.style.boxShadow = p > 0.5 ? "inset 0 1px 2px rgba(0,0,0,.45), 0 0 0 1px rgba(255,255,255,.12)" : "inset 0 1px 2px rgba(0,0,0,.08), 0 0 0 1px rgba(7,24,47,.08)";
      btn.style.transition = drag !== null ? "none" : "background-color .3s cubic-bezier(.25,1,.5,1), box-shadow .3s ease";
      const travel = btn.clientWidth - knob.offsetWidth - 6;
      knob.style.transform = "translateX(" + p * travel + "px) scale(" + (pressed ? 1.24 : 1) + "," + (pressed ? 1.3 : 1) + ")";
      knob.style.transition = drag !== null ? "transform .12s cubic-bezier(.2,.9,.3,1), background-color .14s ease, box-shadow .14s ease" : "transform .34s cubic-bezier(.32,1.35,.55,1), background-color .22s ease, box-shadow .22s ease";
      knob.style.backgroundColor = pressed ? "rgba(255,255,255,.04)" : p > 0.5 ? "#0f2e5e" : "#ffffff";
      const lens = pressed ? "url(#ttg-lens) contrast(1.06)" : "none";
      knob.style.backdropFilter = lens; knob.style.webkitBackdropFilter = lens;
      knob.style.boxShadow = pressed
        ? [p > 0.5 ? "0 0 0 1px rgba(255,255,255,.28)" : "0 0 0 1px rgba(0,0,0,.18)", "inset 0 1.5px 1.5px rgba(255,255,255,.95)", "inset 0 -1.5px 1.5px rgba(255,255,255,.65)", "inset 2px 0 2px rgba(255,255,255,.45)", "inset -2px 0 2px rgba(255,255,255,.45)"].join(",")
        : p > 0.5 ? "0 1px 4px rgba(0,0,0,.4), inset 0 1px .5px rgba(255,255,255,.15)" : "0 1px 4px rgba(0,0,0,.12), 0 0 0 .5px rgba(0,0,0,.04)";
      iSun.style.color = p > 0.5 ? "#7d8aa0" : "#f59e0b"; iSun.style.opacity = p > 0.5 ? 0.6 : 0; iSun.style.transform = "scale(" + (p > 0.5 ? 0.9 : 0.75) + ")";
      iMoon.style.color = p > 0.5 ? "#e4e4e7" : "#7d8aa0"; iMoon.style.opacity = p > 0.5 ? 0 : 0.65; iMoon.style.transform = "scale(" + (p > 0.5 ? 0.75 : 0.9) + ")";
      kSun.style.opacity = p > 0.5 ? 0 : 1; kSun.style.transform = "rotate(" + p * 90 + "deg) scale(" + (p > 0.5 ? 0.5 : 1) + ")";
      kMoon.style.opacity = p > 0.5 ? 1 : 0; kMoon.style.transform = "rotate(" + (p - 1) * 90 + "deg) scale(" + (p > 0.5 ? 1 : 0.5) + ")";
      btn.setAttribute("aria-checked", isDark() ? "true" : "false");
    }
    function setTheme(t) {
      if ((t === "dark") === isDark() && root.hasAttribute("data-theme")) { paint(); return; }
      if (!reduced) { root.classList.add("theme-anim"); setTimeout(() => root.classList.remove("theme-anim"), 450); }
      root.setAttribute("data-theme", t);
      try { localStorage.setItem("ir-theme", t); } catch (e) {}
      if (meta) meta.setAttribute("content", t === "dark" ? "#000000" : "#ffffff");
      paint();
      document.dispatchEvent(new Event("themechange"));
    }
    btn.addEventListener("pointerdown", (e) => { btn.setPointerCapture(e.pointerId); pressed = true; didDrag = false; paint(); });
    btn.addEventListener("pointermove", (e) => {
      if (!pressed) return;
      didDrag = true;
      const r = btn.getBoundingClientRect(), half = knob.offsetWidth / 2 + 3;
      drag = Math.min(1, Math.max(0, (e.clientX - r.left - half) / Math.max(1, r.width - half * 2)));
      paint();
    });
    const end = () => {
      if (!pressed) return;
      pressed = false;
      const nextDark = didDrag && drag !== null ? drag >= 0.5 : !isDark();
      drag = null;
      setTheme(nextDark ? "dark" : "light");
    };
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("click", (e) => { if (e.detail === 0) setTheme(isDark() ? "light" : "dark"); });
    if (meta) meta.setAttribute("content", isDark() ? "#000000" : "#ffffff");
    paint();
    window.addEventListener("resize", paint);
  })();

  /* ───────── Pausa animações contínuas fora da tela ───────── */
  (function pauseOffscreen() {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("anim-off", !e.isIntersecting)));
    $$(".hero, .marquee").forEach((el) => io.observe(el));
  })();

  /* ───────── WhatsApp flutuante ───────── */
  setTimeout(() => $("#wa-float").classList.add("show"), 1000);
  (function waHide() {
    const fab = $("#wa-float");
    let lastY = window.scrollY, ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const hero = $(".hero, .a-hero, .ph-next"), inHero = hero && y < hero.offsetHeight * 0.75;
        if (Math.abs(y - lastY) > 6 || inHero) { fab.classList.toggle("away", inHero || (y > lastY && y > 200)); lastY = y; }
        ticking = false;
      });
    }, { passive: true });
    if ($(".hero, .a-hero, .ph-next")) fab.classList.add("away");
  })();

  /* ───────── Etiquetas da linha do tempo ───────── */
  $$(".tl-tag[data-until]").forEach((t) => { if (hojeLocal() > t.dataset.until) { t.textContent = t.dataset.after; t.classList.add("done"); } });

  /* ───────── Faixa de aviso no topo ───────── */
  (function topbar() {
    const bar = $("#topbar"), text = $("#tb-text"), cta = $("#tb-cta");
    const h = hojeLocal(), inaug = ETAPAS.find((e) => e.inaugural);
    const fim = inaug.lotes[inaug.lotes.length - 1].b;
    let msg = null;
    const dm = (s) => Number(s.slice(8, 10)) + "/" + Number(s.slice(5, 7));
    if (h <= fim) msg = { k: "cco-inscricoes", t: "Caxambu Chess Open, sábado, 5/12, em Caxambu. Inscrições até " + dm(fim) + ".", s: "Chess Open 5/12: inscrições até " + dm(fim) + ".", c: "Inscreva-se", go: "campeonatos:edicao" };
    else if (h < inaug.data) msg = { k: "cco-semana", t: "Inscrições encerradas. Nos vemos no sábado, 5/12, no Ginásio Poliesportivo Jorge Curi.", s: "Chess Open: nos vemos no sábado, 5/12.", c: "Ver programação", go: "campeonatos:edicao" };
    else if (h === inaug.data) msg = { k: "cco-hoje", t: "É hoje! Caxambu Chess Open, credenciamento às 8h no Ginásio Poliesportivo Jorge Curi.", s: "É hoje! Chess Open, credenciamento às 8h.", c: "Ver programação", go: "campeonatos:edicao" };
    else if (h < "2027-02-01") msg = { k: "aulas-fev", t: "Inscrições abertas para as aulas de fevereiro de 2027.", s: "Inscrições abertas para fevereiro.", c: "Ver horários e vagas", go: "aulas:horarios" };
    if (!msg) return;
    try { if (localStorage.getItem("ir-bar") === msg.k) return; } catch (e) {}
    text.innerHTML = '<span class="tb-l"></span><span class="tb-s"></span>';
    $(".tb-l", text).textContent = msg.t; $(".tb-s", text).textContent = msg.s; cta.textContent = msg.c; cta.dataset.goto = msg.go;
    bar.hidden = false; document.body.classList.add("has-bar");
    const setH = () => document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px");
    setH(); window.addEventListener("resize", setH);
    $("#tb-x").addEventListener("click", () => {
      bar.hidden = true; document.body.classList.remove("has-bar");
      document.documentElement.style.setProperty("--bar-h", "0px");
      try { localStorage.setItem("ir-bar", msg.k); } catch (e) {}
    });
  })();

  /* ───────── Analytics (Vercel): cliques no WhatsApp ───────── */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="https://wa.me/"]');
    if (a && a.closest(".legal") && window.va) window.va("event", { name: "WhatsApp", data: { origem: (a.dataset.wa || a.dataset.origem || "plano") + "@" + current } });
  });

  /* ───────── Início ───────── */
  if (window.lucide && window.lucide.createIcons) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
  if (MODE === "spa") show((location.hash || "#inicio").slice(1));
  else {
    markNav();
    if (hooks[current]) hooks[current]();
    if (location.hash.length > 1) setTimeout(() => { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ behavior: "auto" }); }, 350);
  }
  booted = true;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveLamp);
})();
