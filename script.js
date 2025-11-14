const horas = document.querySelector(".horas");
const minutos = document.querySelector(".minutos");
const segundos = document.querySelector(".segundos");

const espacamentos = document.querySelectorAll(".espacamento");

const primeiro = espacamentos[0];
const segundo = espacamentos[1];

const THRESHOLD = 20; // px por passo
const MAX_HORAS = 99; // limiar opcional para horas
let elementoAtivo = null;
let pointerIdAtivo = null;
let inicioY = 0;
let lastSteps = 0; // passos já aplicados desde o início do arrasto

function formatar(n) {
  return String(n).padStart(2, "0");
}

function lerValor(el) {
  const v = parseInt(el.innerText, 10);
  return Number.isNaN(v) ? 0 : v;
}

function aplicarLimites(el, valor) {
  if (el === minutos || el === segundos) {
    if (valor < 0) return 0;
    if (valor > 59) return 59;
    return valor;
  }
  // horas com limite opcional
  return Math.min(Math.max(0, valor), MAX_HORAS);
}

function zerarCor() {
  horas.style.color = "#f7f7f7";
  minutos.style.color = "#f7f7f7";
  segundos.style.color = "#f7f7f7";
}

function destacar(el) {
  zerarCor();
  el.style.color = "yellow";
}

// Inicia arrasto: captura ponteiro, guarda estado
function onPointerDown(e) {
  clearInterval(timer);
  // aceitar apenas botão principal do mouse ou toques/stylus
  if (e.pointerType === "mouse" && e.button !== 0) return;

  elementoAtivo = e.currentTarget;
  pointerIdAtivo = e.pointerId;
  inicioY = e.clientY;
  lastSteps = 0;

  try {
    elementoAtivo.setPointerCapture(pointerIdAtivo);
  } catch (err) {
    // alguns navegadores podem lançar; não é fatal
  }

  destacar(elementoAtivo);
  // evita seleção de texto/scroll enquanto arrasta
  e.preventDefault();
}

// Enquanto arrasta: calcula quantos passos já devem ser aplicados e aplica somente a diferença
function onPointerMove(e) {
  if (!elementoAtivo) return;
  if (e.pointerId !== pointerIdAtivo) return;

  const delta = inicioY - e.clientY; // positivo = arrastou pra cima
  const steps = Math.floor(delta / THRESHOLD); // pode ser negativo se arrastou pra baixo

  // se mudou o número de passos desde a última vez, aplicamos a diferença
  const diff = steps - lastSteps;
  if (diff !== 0) {
    let atual = lerValor(elementoAtivo);
    atual += diff; // diff positivo aumenta, negativo diminui
    atual = aplicarLimites(elementoAtivo, atual);
    elementoAtivo.innerText = formatar(atual);
    if (diff > 0) {
      animarAumento(elementoAtivo);
    } else if (diff < 0) {
      animarReducao(elementoAtivo);
    }

    lastSteps = steps;
  }
}

// Finaliza arrasto: release e cleanup
function onPointerUp(e) {
  if (!elementoAtivo) return;
  if (pointerIdAtivo !== null && e.pointerId !== pointerIdAtivo) return;

  try {
    elementoAtivo.releasePointerCapture(pointerIdAtivo);
  } catch (err) {}

  elementoAtivo = null;
  pointerIdAtivo = null;
  inicioY = 0;
  lastSteps = 0;
}

// cancel (ex: sistema roubou o pointer)
function onPointerCancel(e) {
  if (!elementoAtivo) return;
  if (pointerIdAtivo !== null && e.pointerId !== pointerIdAtivo) return;

  try {
    elementoAtivo.releasePointerCapture(pointerIdAtivo);
  } catch (err) {}

  elementoAtivo = null;
  pointerIdAtivo = null;
  inicioY = 0;
  lastSteps = 0;
}

// ligar eventos
[horas, minutos, segundos].forEach((el) => {
  el.addEventListener("pointerdown", onPointerDown);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerup", onPointerUp);
  el.addEventListener("pointercancel", onPointerCancel);
});

// fallback global por segurança
document.addEventListener("pointerup", onPointerUp);
document.addEventListener("pointercancel", onPointerCancel);

function animarAumento(el) {
  el.style.transform = "translateY(-6px)";
  el.style.opacity = "0.5";

  setTimeout(() => {
    el.style.transform = "translateY(0)";
    el.style.opacity = "1";
  }, 120);
}

function animarReducao(el) {
  el.style.transform = "translateY(6px)";
  el.style.opacity = "0.5";

  setTimeout(() => {
    el.style.transform = "translateY(0)";
    el.style.opacity = "1";
  }, 120);
}

// remove destaque ao clicar fora
document.addEventListener("pointerdown", (e) => {
  // se NÃO clicou em horas, minutos ou segundos → limpar seleção
  if (e.target !== horas && e.target !== minutos && e.target !== segundos) {
    zerarCor();
    clearInterval(timer);
  }
});

// Timer
let contHoras;
let contMinutos;
let contSegundos;

let timer;
// document.addEventListener("dblclick", (e) => {
//   if (e.target !== horas && e.target !== minutos && e.target !== segundos) {
//     timer = setInterval(rodarCronometro, 1000);
//     contHoras = +horas.innerText;
//     contMinutos = +minutos.innerText;
//     contSegundos = +segundos.innerText;
//   }
// });
function addDoubleAction(root, callback) {
  let lastTap = 0;
  let doubleTapTimeout = null;

  // Mobile (double tap)
  root.addEventListener("touchend", function (e) {
    const now = Date.now();
    const delta = now - lastTap;

    if (delta < 300 && delta > 0) {
      // impedir segundo toque de disparar outra vez
      if (doubleTapTimeout) {
        clearTimeout(doubleTapTimeout);
        doubleTapTimeout = null;
      }
      callback(e);
    } else {
      // se não for double tap, só registra o tempo
      doubleTapTimeout = setTimeout(() => {
        doubleTapTimeout = null;
      }, 300);
    }

    lastTap = now;
  });

  // Desktop (double click)
  root.addEventListener("dblclick", function (e) {
    callback(e);
  });
}

// -------- AQUI entra sua lógica original --------

addDoubleAction(document, (e) => {
  if (e.target !== horas && e.target !== minutos && e.target !== segundos) {
    clearInterval(timer); // <------- ADICIONE ISTO

    timer = setInterval(rodarCronometro, 1000);

    contHoras = +horas.innerText;
    contMinutos = +minutos.innerText;
    contSegundos = +segundos.innerText;
  }
});

function rodarCronometro() {
  contSegundos--;

  if (contSegundos == -1) {
    contMinutos--;
    contSegundos = 59;
  }
  if (contMinutos == -1) {
    contHoras--;
    contMinutos = 59;
  }

  if (contHoras > 0) {
    horas.innerText = formatar(contHoras);
    minutos.innerText = formatar(contMinutos);
    segundos.innerText = formatar(contSegundos);
  }
  if (contMinutos > 0 && contHoras == 0) {
    horas.innerText = "";
    primeiro.innerText = "";
    minutos.innerText = formatar(contMinutos);
    segundos.innerText = formatar(contSegundos);
  }
  if (contSegundos >= 0 && contHoras == 0 && contMinutos == 0) {
    horas.innerText = "";
    primeiro.innerText = "";
    minutos.innerText = "";
    segundo.innerText = "";
    segundos.innerText = formatar(contSegundos);
  }

  if (contHoras <= 0 && contMinutos <= 0 && contSegundos <= 0) {
    clearInterval(timer);
  }
}
