// utils.js

// Convierte una matriz de rotación en ángulos de Euler (convención ZYX: roll-pitch-yaw)
export function getEulerAnglesFromRotationMatrix(m) {
  //ZYX roll-pitch-yaw convention
  const r00 = m[0], r01 = m[4], r02 = m[8];
  const r10 = m[1], r11 = m[5], r12 = m[9];
  const r20 = m[2], r21 = m[6], r22 = m[10];

  const pitch = Math.asin(-r20);
  let yaw, roll;

  if (Math.abs(r20) < 0.99999) {
    roll = Math.atan2(r21, r22);
    yaw = Math.atan2(r10, r00);
  } else {
    //gimbal lock
    roll = 0;
    yaw = Math.atan2(-r01, r11);
  }

  return { yaw, pitch, roll }; // in radians
}

// Actualiza el HUD con los ángulos actuales
export function updateHUD(angles) {
  const toDegrees = rad => (rad * 180 / Math.PI).toFixed(2);
  const hud = document.getElementById("hud");
  hud.innerHTML = `
    Yaw: ${toDegrees(angles.yaw)}°<br>
    Pitch: ${toDegrees(angles.pitch)}°<br>
    Roll: ${toDegrees(angles.roll)}°
  `;
}

// Compila un shader a partir del código fuente
export function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Error al compilar shader:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}
