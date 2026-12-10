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

// Arrastar o carrossel com o mouse
let arrastando = false;
let moveu = false;
let inicioX = 0;
let inicioScroll = 0;
let slideInicial = 0;
let tempoSnap;

trilho.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" || e.button !== 0) return;
  arrastando = true;
  moveu = false;
  inicioX = e.clientX;
  inicioScroll = trilho.scrollLeft;
  slideInicial = atual;
  clearTimeout(tempoSnap);
  trilho.classList.add("arrastando", "sem-snap");
  trilho.setPointerCapture(e.pointerId);
});

trilho.addEventListener("pointermove", (e) => {
  if (!arrastando) return;
  const dx = e.clientX - inicioX;
  if (Math.abs(dx) > 5) moveu = true;
  trilho.scrollLeft = inicioScroll - dx;
});

function soltar(e) {
  if (!arrastando) return;
  arrastando = false;
  trilho.classList.remove("arrastando");
  const dx = e.clientX - inicioX;
  // Um puxão curto já passa para a próxima foto
  let alvo = atual;
  if (alvo === slideInicial && Math.abs(dx) > 60) alvo += dx < 0 ? 1 : -1;
  alvo = Math.max(0, Math.min(slides.length - 1, alvo));
  irPara(alvo);
  tempoSnap = setTimeout(() => trilho.classList.remove("sem-snap"), 600);
}

trilho.addEventListener("pointerup", soltar);
trilho.addEventListener("pointercancel", soltar);

// Depois de arrastar, não conta como clique
trilho.addEventListener("click", (e) => {
  if (moveu) {
    e.preventDefault();
    e.stopPropagation();
    moveu = false;
  }
}, true);

trilho.addEventListener("dragstart", (e) => e.preventDefault());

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

// Nossos Planos
(() => {
  const secaoPlanos = document.getElementById("planos");
  if (!secaoPlanos) return;

  const abas = secaoPlanos.querySelectorAll(".plano-aba");
  const cards = secaoPlanos.querySelectorAll(".plano-card");
  const feedback = document.getElementById("planos-feedback");

  const modalidades = {
    planos: [
      {
        nome: "Plano Básico",
        descricao: "Para quem busca as ferramentas essenciais.",
        valor: "Gratuito",
        periodo: "",
        itens: [
          "Mapa interativo dos passeios",
          "Rotas gratuitas e acessíveis",
          "Agenda de eventos da cidade",
          "Até 5 lugares favoritos salvos",
        ],
        cta: "Começar grátis",
      },
      {
        nome: "Plano Explorador",
        descricao: "Para quem busca as ferramentas mais essenciais ou teste de serviço.",
        valor: "R$10,90",
        periodo: "/Mês",
        itens: [
          "Tudo do plano gratuito",
          "Rotas ilimitadas, públicas ou privadas",
          "Estimativa detalhada de custos",
          "Filtros de acessibilidade motora e visual",
          "Alertas de novos eventos",
        ],
        cta: "Escolher Plano",
      },
      {
        nome: "Plano Viva+",
        descricao: "Para quem busca as ferramentas mais essenciais, teste de serviço e guias personalizados.",
        valor: "R$15,90",
        periodo: "/Mês",
        itens: [
          "Tudo do plano de R$10,90",
          "Guias e roteiros personalizados",
          "Roteiros disponíveis offline",
          "Descontos em parceiros",
          "Suporte prioritário",
        ],
        cta: "Escolher Plano",
      },
    ],
    avulso: [
      {
        nome: "Passeio Autoguiado",
        descricao: "Para quem quer explorar no seu ritmo com um roteiro pronto.",
        valor: "R$9,90",
        periodo: "/Passeio",
        itens: [
          "Roteiro pronto para seguir",
          "Mapa de acessibilidade",
          "Dicas de transporte",
          "Pontos históricos",
        ],
        cta: "Escolher Avulso",
      },
      {
        nome: "Passeio Guiado",
        descricao: "Para quem busca um roteiro avulso completo com suporte dedicado.",
        valor: "R$19,90",
        periodo: "/Passeio",
        itens: [
          "Roteiro personalizado",
          "Estimativa de custos",
          "Guia de acessibilidade",
          "Paradas gastronômicas",
        ],
        cta: "Escolher Avulso",
      },
      {
        nome: "Experiência VIP",
        descricao: "Para grupos e famílias que querem conforto.",
        valor: "R$49,90",
        periodo: "/Passeio",
        itens: [
          "Até 4 acompanhantes",
          "Acessibilidade motora e visual",
          "Agenda prioritária",
          "Descontos em parceiros",
          "Suporte prioritário",
        ],
        cta: "Escolher Avulso",
      },
    ],
  };

  let modalidadeAtual = "planos";

  function atualizarCards(tipo) {
    const lista = modalidades[tipo];
    if (!lista) return;

    modalidadeAtual = tipo;

    abas.forEach((aba) => {
      const ativa = aba.dataset.modalidade === tipo;
      aba.classList.toggle("ativo", ativa);
      aba.setAttribute("aria-pressed", String(ativa));
    });

    cards.forEach((card, indice) => {
      const dados = lista[indice];
      if (!dados) return;

      const elNome = card.querySelector(".plano-nome");
      const elDesc = card.querySelector(".plano-descricao");
      const elValor = card.querySelector(".plano-valor");
      const elPeriodo = card.querySelector(".plano-periodo");
      const elLista = card.querySelector(".plano-lista");
      const elBotao = card.querySelector(".plano-botao");

      if (elNome) elNome.textContent = dados.nome;
      if (elDesc) elDesc.textContent = dados.descricao;
      if (elValor) elValor.textContent = dados.valor;
      if (elPeriodo) {
        elPeriodo.textContent = dados.periodo;
        elPeriodo.hidden = !dados.periodo;
      }

      if (elLista) {
        elLista.innerHTML = "";
        dados.itens.forEach((texto) => {
          const li = document.createElement("li");
          li.innerHTML = '<i class="fa-solid fa-circle-check" aria-hidden="true"></i>';
          const span = document.createElement("span");
          span.textContent = texto;
          li.appendChild(span);
          elLista.appendChild(li);
        });
      }

      if (elBotao) {
        elBotao.textContent = dados.cta;
        elBotao.dataset.planoNome = `${dados.nome} (${dados.valor}${dados.periodo})`;
      }
    });

    if (feedback) {
      feedback.classList.remove("visivel");
    }
  }

  abas.forEach((aba) => {
    aba.addEventListener("click", () => {
      const tipo = aba.dataset.modalidade;
      if (tipo && tipo !== modalidadeAtual) {
        atualizarCards(tipo);
      }
    });
  });

  secaoPlanos.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".plano-botao");
    if (!botao || !feedback) return;

    const resumoPlano = botao.dataset.planoNome || "Plano selecionado";
    localStorage.setItem("vivasp_plano_selecionado", resumoPlano);

    feedback.innerHTML = "";
    const mensagem = document.createElement("span");
    mensagem.textContent = `Você selecionou: ${resumoPlano}.`;

    const link = document.createElement("a");
    link.href = "eventos.html";
    link.className = "planos-feedback-link";
    link.innerHTML = 'Continuar para eventos <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';

    feedback.appendChild(mensagem);
    feedback.appendChild(link);
    feedback.classList.add("visivel");
  });
})();
