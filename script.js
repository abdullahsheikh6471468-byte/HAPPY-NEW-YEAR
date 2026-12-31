const $ = s => document.querySelector(s);
const pages = document.querySelectorAll(".page");
let typer, current = 0, startX = null;

function show(n) {
  pages.forEach((p, i) => p.classList.toggle("active", i === n));
  document.querySelectorAll("video").forEach(v => v.pause());
  scrollTo(0, 0);
  clearInterval(typer);
  if (n === 1) type();
  if (n === 2) { current = 0; render(); }
}
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => show(+b.dataset.go));

function type() {
  const chars = Array.from(MESSAGE), el = $("#message"), box = $(".glass");
  let i = 0;
  el.textContent = "";
  typer = setInterval(() => {
    el.textContent += chars[i++];
    box.scrollTop = box.scrollHeight;
    if (i >= chars.length) clearInterval(typer);
  }, 35);
}
$("#skip").onclick = () => { clearInterval(typer); $("#message").textContent = MESSAGE; };

const cards = MEMORIES.map((m, i) => {
  const f = document.createElement("figure");
  f.className = "card";
  f.innerHTML = `<div class="photo"><img src="${m.src}" alt="Memory ${i + 1}" loading="lazy"></div><figcaption></figcaption>`;
  f.querySelector("figcaption").textContent = m.caption;
  $("#stage").appendChild(f);
  return f;
});

function render(tiltX = 0, tiltY = 0) {
  const total = cards.length;
  cards.forEach((c, i) => {
    let d = (i - current + total) % total;
    if (d > total / 2) d -= total;
    const a = Math.abs(d);
    c.style.transform = d === 0
      ? `rotateY(${tiltX}deg) rotateX(${tiltY}deg)`
      : `translateX(${d * 58}%) translateZ(${-a * 160}px) rotateY(${-d * 25}deg)`;
    c.style.opacity = a > 2 ? 0 : 1 - a * 0.3;
    c.style.zIndex = 10 - a;
    c.style.pointerEvents = a > 2 ? "none" : "auto";
    c.classList.toggle("on", d === 0);
  });
  $("#count").textContent = `${current + 1} / ${total}`;
}
function move(step) { current = (current + step + cards.length) % cards.length; render(); }
$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
addEventListener("keydown", e => {
  if (!pages[2].classList.contains("active")) return;
  if (e.key === "ArrowLeft") move(-1);
  if (e.key === "ArrowRight") move(1);
});
const stage = $("#stage");
stage.addEventListener("pointerdown", e => startX = e.clientX);
addEventListener("pointerup", e => {
  if (startX === null) return;
  const dx = e.clientX - startX;
  startX = null;
  if (Math.abs(dx) > 40) return move(dx < 0 ? 1 : -1);
  const i = cards.indexOf(e.target.closest(".card"));
  if (i >= 0 && i !== current) { current = i; render(); }
});
addEventListener("pointercancel", () => startX = null);
stage.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  const r = stage.getBoundingClientRect();
  render((e.clientX - r.left - r.width / 2) / r.width * 24, -(e.clientY - r.top - r.height / 2) / r.height * 14);
});
stage.addEventListener("pointerleave", () => render());

VIDEOS.forEach(src => {
  const v = document.createElement("video");
  Object.assign(v, { src, controls: true, playsInline: true, preload: "metadata" });
  v.onplay = () => song.pause();
  v.onpause = v.onended = () => song.play();
  $("#videos").appendChild(v);
});

const song = $("#song");
$("#intro").onclick = () => {
  song.play();
  $("#intro").classList.add("gone");
};

let reason = 0;
$("#heart").onclick = () => {
  const p = $("#reason");
  p.textContent = REASONS[reason++ % REASONS.length];
  p.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "none" }], 700);
  for (let i = 0; i < 10; i++) {
    const h = document.createElement("span"), r = $("#heart").getBoundingClientRect();
    h.textContent = "❤";
    h.className = "burst";
    h.style.left = r.left + r.width / 2 + "px";
    h.style.top = r.top + r.height / 2 + "px";
    document.body.appendChild(h);
    const angle = i * Math.PI / 5;
    h.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translate(${Math.cos(angle) * 130}px, ${Math.sin(angle) * 130}px)` }], 900).onfinish = () => h.remove();
  }
};

function tick() {
  const now = new Date(), s = now.getSeconds(), m = now.getMinutes();
  $("#secHand").style.transform = `rotate(${s * 6}deg)`;
  $("#minHand").style.transform = `rotate(${m * 6}deg)`;
  $("#hourHand").style.transform = `rotate(${now.getHours() * 30 + m / 2}deg)`;
  const left = Math.floor((new Date(2027, 0, 1) - now) / 1000);
  $("#countdown").textContent = left > 0
    ? `${Math.floor(left / 3600)}h ${Math.floor(left / 60) % 60}m ${left % 60}s until 2027`
    : "2027 is here ✨";
}
tick();
setInterval(tick, 1000);

addEventListener("pointermove", e => {
  $("#cursor").style.left = e.clientX + "px";
  $("#cursor").style.top = e.clientY + "px";
});

const canvas = $("#sky"), ctx = canvas.getContext("2d");
function size() { canvas.width = innerWidth; canvas.height = innerHeight; }
size();
addEventListener("resize", size);
const dots = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.0002 + Math.random() * 0.0008, r: Math.random() * 2 + 0.5, heart: i % 6 === 0 }));
(function draw(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dots.forEach(d => {
    d.y = d.y < -0.05 ? 1.05 : d.y - d.v;
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin((t || 0) / 700 + d.x * 20);
    ctx.fillStyle = d.heart ? "#DC143C" : "#ffdde3";
    ctx.font = `${d.r * 7}px serif`;
    if (d.heart) ctx.fillText("♥", d.x * canvas.width, d.y * canvas.height);
    else ctx.fillRect(d.x * canvas.width, d.y * canvas.height, d.r, d.r);
  });
  requestAnimationFrame(draw);
})();
