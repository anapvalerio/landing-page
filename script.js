// Cole abaixo a URL /exec gerada na implantação do Google Apps Script.
// Enquanto estiver vazia (""), a página funciona em modo de teste local.
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbz8yasDBwd9FVhGGvyjiky8QsJbhYWiPfRPEPex89E3ZwAW53wCGiJyAbPPydmul15l/exec";

// Referências aos elementos do DOM
const form = document.getElementById("form-lead");
const inputNome = document.getElementById("nome");
const inputEmail = document.getElementById("email");
const inputWhatsapp = document.getElementById("whatsapp");
const inputHoneypot = document.getElementById("site");
const spanPergunta = document.getElementById("pergunta");
const inputCaptcha = document.getElementById("captcha");
const checkboxAceite = document.getElementById("aceite");
const divErro = document.getElementById("erro");
const btnEnviar = document.getElementById("btn");
const divSucesso = document.getElementById("sucesso");

// ===== 1. CAPTCHA DE SOMA SIMPLES (1 a 9) =====
const num1 = Math.floor(Math.random() * 9) + 1;
const num2 = Math.floor(Math.random() * 9) + 1;
const respostaCorreta = num1 + num2;
spanPergunta.textContent = `${num1} + ${num2} =`;

// ===== 2. MÁSCARA AUTOMÁTICA NO WHATSAPP: (00) 00000-0000 =====
inputWhatsapp.addEventListener("input", (e) => {
  let valor = e.target.value.replace(/\D/g, "").slice(0, 11);

  if (valor.length > 6) {
    valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
  } else if (valor.length > 2) {
    valor = valor.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
  } else if (valor.length > 0) {
    valor = valor.replace(/^(\d*)/, "($1");
  }

  e.target.value = valor;
});

// Função auxiliar para exibir mensagens de erro
function mostrarErro(mensagem) {
  divErro.textContent = mensagem;
}

// Função auxiliar para liberar o e-book na tela
function exibirSucesso() {
  form.style.display = "none";
  divSucesso.style.display = "block";
}

// ===== 3. VALIDAÇÃO E ENVIO DO FORMULÁRIO =====
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  mostrarErro("");

  // Verificação Honeypot: se um robô preencheu o campo oculto, finge sucesso e encerra
  if (inputHoneypot.value.trim() !== "") {
    exibirSucesso();
    return;
  }

  const nome = inputNome.value.trim();
  const email = inputEmail.value.trim();
  const whatsapp = inputWhatsapp.value.trim();
  const respostaUsuario = parseInt(inputCaptcha.value, 10);

  // Validação do nome
  if (nome.length < 2) {
    mostrarErro("Por favor, informe seu nome.");
    inputNome.focus();
    return;
  }

  // Exige pelo menos E-mail OU WhatsApp preenchido
  if (!email && !whatsapp) {
    mostrarErro("Informe pelo menos o seu e-mail ou WhatsApp para liberar o e-book.");
    inputEmail.focus();
    return;
  }

  // Valida formato do e-mail caso tenha sido preenchido
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    mostrarErro("Por favor, digite um endereço de e-mail válido.");
    inputEmail.focus();
    return;
  }

  // Valida quantidade mínima de dígitos do WhatsApp caso tenha sido preenchido
  const apenasNumerosWhats = whatsapp.replace(/\D/g, "");
  if (whatsapp && apenasNumerosWhats.length < 10) {
    mostrarErro("Por favor, digite um WhatsApp válido com DDD.");
    inputWhatsapp.focus();
    return;
  }

  // Valida resposta do captcha
  if (respostaUsuario !== respostaCorreta) {
    mostrarErro("Resposta da verificação incorreta. Tente novamente.");
    inputCaptcha.focus();
    return;
  }

  // Valida aceite da LGPD
  if (!checkboxAceite.checked) {
    mostrarErro("Você precisa concordar com a política de privacidade para continuar.");
    checkboxAceite.focus();
    return;
  }

  // Bloqueia o botão durante o envio
  btnEnviar.disabled = true;
  btnEnviar.textContent = "Enviando...";

  try {
    if (!URL_APPS_SCRIPT) {
      // Modo teste (quando URL_APPS_SCRIPT ainda está vazia)
      console.log("Lead capturado (modo teste):", { nome, email, whatsapp });
      exibirSucesso();
    } else {
      // Envio real para o Google Apps Script -> Google Sheets
      await fetch(URL_APPS_SCRIPT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: JSON.stringify({ nome, email, whatsapp })
      });
      exibirSucesso();
    }
  } catch (erro) {
    mostrarErro("Não foi possível enviar seus dados agora. Verifique sua conexão e tente novamente.");
    btnEnviar.disabled = false;
    btnEnviar.textContent = "Quero baixar meu e-book";
  }
});