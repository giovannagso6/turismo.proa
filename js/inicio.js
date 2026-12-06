const semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rolagem = semAnimacao ? "auto" : "smooth";

// Fotos do banner
const fotosBanner = [
  "img/carrossel/masp.webp",
  "img/carrossel/ibirapuera.webp",
  "img/carrossel/catedral-da-se.webp",
  "img/carrossel/beco-do-batman.webp",
  "img/carrossel/mercado-municipal.webp",
  "img/carrossel/jardim-botanico.webp",
];
const TEMPO_BANNER = 6000;

const areaFotos = document.getElementById("banner-fotos");
let fotoAtual = 0;
let bannerPausado = semAnimacao;

const camadas = fotosBanner.map((foto, i) => {
  const div = document.createElement("div");
  div.className = "banner-foto";
  if (i === 0) {
    div.style.backgroundImage = `url("${foto}")`;
    div.classList.add("visivel");
  }
  areaFotos.appendChild(div);
  return div;
});

function trocarFoto() {
  if (bannerPausado || document.hidden) return;

  const proxima = (fotoAtual + 1) % fotosBanner.length;
  const img = new Image();
  img.onload = () => {
    if (bannerPausado) return;
    camadas[proxima].style.backgroundImage = `url("${fotosBanner[proxima]}")`;
    camadas.forEach((c, i) => c.classList.toggle("visivel", i === proxima));
    fotoAtual = proxima;
  };
  img.onerror = () => (fotoAtual = proxima);
  img.src = fotosBanner[proxima];
}

setInterval(trocarFoto, TEMPO_BANNER);

// Carrossel
const carrossel = document.getElementById("carrossel");
const trilho = document.getElementById("carrossel-trilho");
const slides = [...trilho.children];
const areaBolinhas = document.getElementById("carrossel-bolinhas");
const TEMPO = 5000;

let atual = 0;
let pausado = semAnimacao;
let parado = false;

const bolinhas = slides.map((slide, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", "Ver " + slide.querySelector("h3").textContent);
  b.addEventListener("click", () => irPara(i));
  areaBolinhas.appendChild(b);
  return b;
});

function marcar(i) {
  atual = i;
  slides.forEach((s, n) => s.classList.toggle("ativo", n === i));
  bolinhas.forEach((b, n) => b.setAttribute("aria-current", n === i));
}

function irPara(i) {
  const n = (i + slides.length) % slides.length;
  const slide = slides[n];
  trilho.scrollTo({
    left: slide.offsetLeft - (trilho.clientWidth - slide.offsetWidth) / 2,
    behavior: rolagem,
  });
}

function atualizarCentro() {
  const centro = trilho.scrollLeft + trilho.clientWidth / 2;
  const distancia = (s) => Math.abs(s.offsetLeft + s.offsetWidth / 2 - centro);
  let melhor = 0;
  slides.forEach((s, i) => {
    if (distancia(s) < distancia(slides[melhor])) melhor = i;
  });
  if (melhor !== atual) {
    marcar(melhor);
    reiniciar();
  }
}

trilho.addEventListener("scroll", atualizarCentro, { passive: true });

trilho.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    irPara(atual + (e.key === "ArrowRight" ? 1 : -1));
  }
});

let relogio;

function reiniciar() {
  clearInterval(relogio);
  relogio = setInterval(() => {
    if (!pausado && !parado && !document.hidden) irPara(atual + 1);
  }, TEMPO);
}

carrossel.addEventListener("mouseenter", () => (parado = true));
carrossel.addEventListener("mouseleave", () => (parado = carrossel.matches(":focus-within")));
carrossel.addEventListener("focusin", () => (parado = true));
carrossel.addEventListener("focusout", () => (parado = carrossel.matches(":hover")));

marcar(0);
reiniciar();
