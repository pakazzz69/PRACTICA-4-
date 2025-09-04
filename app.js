const inputLimite = document.getElementById("limite");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");
const areaParrafo = document.getElementById("parrafo");
const inputPalabra = document.getElementById("palabra");

function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}


// function workerPares(e) {
//   const limite = e.data;
//   let pares = [];
//   for (let i = 2; i <= limite; i += 2) pares.push(i);
//   postMessage("Pares: " + pares.join(", "));
// }

// ---- Worker de impares ----
//function workerImpares(e) {
//  const limite = e.data;
//  let impares = [];
//  for (let i = 1; i <= limite; i += 2) impares.push(i);
// postMessage("Impares: " + impares.join(", "));
//}

// METODO DE LA CRIBA 
function workerPrimos(e) {
  const limite = e.data;
  let sieve = new Array(limite + 1).fill(true);
  sieve[0] = sieve[1] = false;
  for (let i = 2; i * i <= limite; i++) {
    if (sieve[i]) {
      for (let j = i * i; j <= limite; j += i) sieve[j] = false;
    }
  }
  let primos = [];
  for (let i = 2; i <= limite; i++) if (sieve[i]) primos.push(i);
  postMessage("Primos: " + primos.join(", "));
}

// METODO PARA HACER UNA BUSQUEDA BINARIA
function workerBusqueda(e) {
  const { parrafo, palabra } = e.data;
  const palabras = parrafo.split(/\s+/).sort(); 
  let inicio = 0, fin = palabras.length - 1;
  let encontrado = false;

  while (inicio <= fin) {
    let mid = Math.floor((inicio + fin) / 2);
    if (palabras[mid] === palabra) {
      encontrado = true;
      break;
    } else if (palabras[mid] < palabra) {
      inicio = mid + 1;
    } else {
      fin = mid - 1;
    }
  }

  postMessage(encontrado 
    ? `La palabra "${palabra}" SÍ existe en el párrafo.` 
    : `La palabra "${palabra}" NO existe en el párrafo.`);
}


botonGenerar.addEventListener("click", () => {
  salida.textContent = "Calculando...\n";

  const limite = parseInt(inputLimite.value);
  const parrafo = areaParrafo.value;
  const palabra = inputPalabra.value;

  //const wPares = crearWorker(workerPares);
  //const wImpares = crearWorker(workerImpares);
  const wPrimos = crearWorker(workerPrimos);
  const wBusqueda = crearWorker(workerBusqueda);

  //wPares.onmessage = (e) => salida.textContent += e.data + "\n";
  //wImpares.onmessage = (e) => salida.textContent += e.data + "\n";
  wPrimos.onmessage = (e) => salida.textContent += e.data + "\n";
  wBusqueda.onmessage = (e) => salida.textContent += e.data + "\n";

  //wPares.postMessage(limite);
  //wImpares.postMessage(limite);
  wPrimos.postMessage(limite);
  wBusqueda.postMessage({ parrafo, palabra });
});
