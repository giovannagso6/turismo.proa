const rotaFiltros = document.querySelectorAll("[data-rota-filtro]");
const rotaCards = document.querySelectorAll(".rota-card[data-categoria]");
const rotasContagem = document.getElementById("rotas-contagem");

rotaFiltros.forEach((filtro) => {
    filtro.addEventListener("click", () => {
        const categoria = filtro.dataset.rotaFiltro;
        let quantidadeVisivel = 0;

        rotaCards.forEach((card) => {
            const corresponde = categoria === "todos" || card.dataset.categoria === categoria;
            card.hidden = !corresponde;
            quantidadeVisivel += Number(corresponde);
        });

        rotaFiltros.forEach((botao) => {
            const selecionado = botao === filtro;
            botao.classList.toggle("ativo", selecionado);
            botao.setAttribute("aria-pressed", String(selecionado));
        });

        rotasContagem.textContent = `${quantidadeVisivel} ${quantidadeVisivel === 1 ? "roteiro" : "roteiros"} para explorar`;
    });
});
