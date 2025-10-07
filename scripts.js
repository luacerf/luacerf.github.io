const canvas = document.getElementById("simulador");
const ctx = canvas.getContext("2d");

// Simulación básica: dibujar una carta
ctx.fillStyle = "#222";
ctx.fillRect(100, 100, 200, 300);
ctx.fillStyle = "#fff";
ctx.font = "20px Arial";
ctx.fillText("Carta Gundam", 120, 150);

