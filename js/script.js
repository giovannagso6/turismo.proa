// ===== MODO NOTURNO =====
// Fica no início do arquivo para rodar mesmo que algo abaixo dê erro.
const raiz = document.documentElement; // a tag <html>
const btnTema = document.getElementById("btn-tema");

function aplicarTema(escuro) {
  raiz.classList.toggle("dark", escuro);

  if (btnTema) {
    btnTema.innerHTML = escuro
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
    btnTema.setAttribute("aria-label", escuro ? "Ativar modo claro" : "Ativar modo noturno");
  }
}

// Ao abrir a página, usa a escolha salva (ou a preferência do sistema)
const temaSalvo = localStorage.getItem("tema");
const sistemaEscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
aplicarTema(temaSalvo ? temaSalvo === "dark" : sistemaEscuro);

if (btnTema) {
  btnTema.addEventListener("click", () => {
    const escuro = !raiz.classList.contains("dark");
    aplicarTema(escuro);
    localStorage.setItem("tema", escuro ? "dark" : "light");
  });
}

// ===== MENU HAMBURGER =====
const botao = document.getElementById("menu-toggle");
const menu = document.getElementById("menu");

if (botao && menu) {
  botao.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", aberto);
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
}

const btnTopo = document.getElementById("btn-topo");

if (btnTopo) {
  const comportamentoRolagem = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

  function atualizarBotaoTopo() {
    btnTopo.classList.toggle("visivel", window.scrollY > 500);
  }

  window.addEventListener("scroll", atualizarBotaoTopo, { passive: true });
  atualizarBotaoTopo();

  btnTopo.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: comportamentoRolagem });
  });
}
