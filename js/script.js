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

// ===== CONTA DO USUÁRIO =====
// Ícone vira o passarinho quando a pessoa entra e abre o menu Login/Logout
const btnConta = document.querySelector(".header-account");

if (btnConta) {
  const caixa = document.createElement("div");
  caixa.className = "conta-menu";
  caixa.id = "conta-menu";
  btnConta.after(caixa);
  btnConta.setAttribute("aria-haspopup", "true");
  btnConta.setAttribute("aria-expanded", "false");
  btnConta.setAttribute("aria-controls", "conta-menu");

  function montarConta() {
    const usuario = localStorage.getItem("usuarioVivaSP");
    btnConta.classList.toggle("logado", !!usuario);
    btnConta.innerHTML = usuario
      ? '<img src="img/Vivi.png" alt="">'
      : '<i class="fa-solid fa-user" aria-hidden="true"></i>';
    btnConta.setAttribute("aria-label", usuario ? "Conta de " + usuario : "Conta");
    btnConta.setAttribute("title", usuario ? "Conta de " + usuario : "Conta");

    caixa.innerHTML = usuario
      ? '<p class="conta-nome"></p><button type="button" class="conta-opcao" id="btn-logout"><i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Logout</button>'
      : '<a class="conta-opcao" href="login.html"><i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> Login</a>';

    if (usuario) {
      caixa.querySelector(".conta-nome").textContent = "Olá, " + usuario;
      caixa.querySelector("#btn-logout").addEventListener("click", () => {
        localStorage.removeItem("usuarioVivaSP");
        montarConta();
        abrirConta(false);
      });
    }
  }

  function abrirConta(abrir) {
    caixa.classList.toggle("aberto", abrir);
    btnConta.setAttribute("aria-expanded", abrir);
  }

  btnConta.addEventListener("click", (e) => {
    e.preventDefault();
    abrirConta(!caixa.classList.contains("aberto"));
  });

  document.addEventListener("click", (e) => {
    if (!caixa.contains(e.target) && !btnConta.contains(e.target)) abrirConta(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && caixa.classList.contains("aberto")) {
      abrirConta(false);
      btnConta.focus();
    }
  });

  montarConta();
}
