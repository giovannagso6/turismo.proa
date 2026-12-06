function sanitizarTexto(texto) {
    const mapa = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '/': '&#x2F;'
    };
    const regex = /[&<>"'/]/g;
    return texto.trim().replace(regex, (caractere) => mapa[caractere]);
}
 
// Valida o formato do e-mail
function emailValido(email) {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regexEmail.test(email.trim());
}
 
// Nome: pelo menos 3 caracteres; aceita letras, espaços, acentos e hífen
function nomeValido(nome) {
    const limpo = nome.trim();
    return limpo.length >= 3 && /^[\p{L}\p{M}\s'’-]+$/u.test(limpo);
}
 
// Máscara de telefone: (11) 99999-9999 ou (11) 9999-9999
function mascararTelefone(valor) {
    const n = valor.replace(/\D/g, '').slice(0, 11);
    if (n.length === 0) return '';
    if (n.length <= 2) return `(${n}`;
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
    const corte = n.length === 11 ? 7 : 6;
    return `(${n.slice(0, 2)}) ${n.slice(2, corte)}-${n.slice(corte)}`;
}

const formContato = document.getElementById('formulario');
 
if (formContato) {
    // Busca o campo de e-mail dentro do próprio formulário de contato.
    const campoNome = formContato.querySelector('#nome');
    const campoEmail = formContato.querySelector('#email');
    const campoTelefone = formContato.querySelector('#telefone');
    const campoMensagem = formContato.querySelector('#mensagem');
    const resposta = formContato.querySelector('#resposta');
 
    const campoCep = formContato.querySelector('#cep');
    const campoBairro = formContato.querySelector('#bairro');
    const campoCidade = formContato.querySelector('#cidade');
 
    resposta.setAttribute('aria-live', 'polite'); // leitores de tela anunciam o aviso
 
    // textContent mostra tudo como texto puro, sem interpretar HTML
    function mostrarResposta(texto, sucesso) {
        resposta.textContent = texto;
        resposta.style.color = sucesso ? 'green' : '#b00020';
    }
 
    function mostrarErro(texto, campo) {
        mostrarResposta(texto, false);
        campo.focus();
    }
 
    // No celular, abre o teclado numérico no CEP e o de telefone no Telefone
    campoCep.inputMode = 'numeric';
    campoTelefone.inputMode = 'tel';
 
    campoTelefone.addEventListener('input', () => {
        campoTelefone.value = mascararTelefone(campoTelefone.value);
    });
 
    // Busca o endereço na API ViaCEP
    async function buscarCep(cep) {
        // Ignora a resposta se a pessoa já mudou o CEP digitado
        const cepMudou = () => campoCep.value.replace(/\D/g, '') !== cep;
        mostrarResposta('Buscando CEP...', true);
        try {
            const retorno = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            if (!retorno.ok) throw new Error('Falha na consulta');
            const dados = await retorno.json();
            if (cepMudou()) return;
            if (dados.erro) {
                mostrarResposta('CEP não encontrado. Confira os números.', false);
                return;
            }
            campoBairro.value = dados.bairro;
            campoCidade.value = `${dados.localidade} - ${dados.uf}`;
            mostrarResposta('Endereço encontrado!', true);
        } catch (erro) {
            if (cepMudou()) return;
            mostrarResposta('Não foi possível buscar o CEP. Preencha o endereço manualmente.', false);
        }
    }
 
    let ultimoCep = '';
    campoCep.addEventListener('input', () => {
        const n = campoCep.value.replace(/\D/g, '').slice(0, 8);
        campoCep.value = n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
        if (n === ultimoCep) return;
        // Se o CEP mudou, apaga o endereço preenchido pela busca anterior
        if (ultimoCep.length === 8) {
            campoBairro.value = '';
            campoCidade.value = '';
            mostrarResposta('', true);
        }
        ultimoCep = n;
        if (n.length === 8) buscarCep(n);
    });
 
    formContato.addEventListener('submit', (evento) => {
        evento.preventDefault(); // impede a página de recarregar
 
        const nome = campoNome.value.trim();
        const telefone = campoTelefone.value.replace(/\D/g, '');
 
        if (!nomeValido(nome)) {
            return mostrarErro('Digite um nome com pelo menos 3 caracteres, sem números ou símbolos.', campoNome);
        }
        if (!emailValido(campoEmail.value)) {
            return mostrarErro('Digite um e-mail válido, como nome@exemplo.com.', campoEmail);
        }
            // telefone com DDD
        if (telefone.length < 10) {
            return mostrarErro('Digite o telefone completo, com DDD.', campoTelefone);
        }
        // O CEP é opcional; se for preenchido, precisa ter 8 números
        const cep = campoCep.value.replace(/\D/g, '');
        if (cep.length > 0 && cep.length < 8) {
            return mostrarErro('Digite o CEP com 8 números.', campoCep);
        }
        if (campoMensagem.value.trim() === '') {
            return mostrarErro('Escreva sua mensagem.', campoMensagem);
        }
 
        mostrarResposta(`Obrigado, ${nome}! Entraremos em contato o mais breve possível.`, true);
        formContato.reset();
        ultimoCep = '';
    });
}
 
console.log('Módulo de validação VivaSP carregado!');