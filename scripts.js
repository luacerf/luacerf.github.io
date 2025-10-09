import { getEulerAnglesFromRotationMatrix, updateHUD } from './utils.js';
import { mat4 } from 'https://cdn.jsdelivr.net/npm/gl-matrix@3.4.3/+esm';

const canvas = document.getElementById("simulador");
const gl = canvas.getContext("webgl");

//this has to go in another page

let lastX, lastY;
let yaw = 0, pitch = 0;
let isMouseDown = false;

canvas.addEventListener("mousedown", (e) => {
  isMouseDown = true;
  lastX = e.clientX;
  lastY = e.clientY;
});

canvas.addEventListener("mouseup", () => {
  isMouseDown = false;
});

canvas.addEventListener("mousemove", (e) => {
  if (!isMouseDown) return;

  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;

  const sensitivity = 0.005;
  yaw += dy * sensitivity;
  pitch += -dx * sensitivity;

  // Limita el pitch para evitar gimbal lock
  yaw = Math.max(-Math.PI / 1 + 0.01, Math.min(Math.PI / 1 - 0.01, yaw));
});

function updateCameraMatrix() {
  const direction = [
    Math.cos(pitch) * Math.sin(yaw),
    Math.sin(pitch),
    Math.cos(pitch) * Math.cos(yaw)
  ];

  const eye = [-5, 0, 0]; // cameraPos
  const center = [
    eye[0] + direction[0],
    eye[1] + direction[1],
    eye[2] + direction[2]
  ];
  const up = [0, 0, 1];

  mat4.lookAt(viewMatrix, eye, center, up);
}

function loop() {
  updateCameraMatrix();
  updateHUD({ yaw, pitch, roll: 0 }); // si solo usas yaw/pitch
  drawScene();
  requestAnimationFrame(loop);
}

//this one is to save my lookAt matrix
  const viewMatrix = mat4.create();
//this one is to project the points into the screen
  const projectionMatrix = mat4.create();
//this one is to save and extract the Yaw,Pitch,Roll and translation from my viewMatrix
  const cameraMatrix = mat4.create();
  let uViewMatrixLocation;
  let uProjectionMatrixLocation;

//declaration of my geometry buffer
  let aPositionLocation;
  let positionBuffer;

//delcaration of my program (which is not yet initialiazed btw)
  let program;



  // viewMatrix must be an orthonormal matrix which just transforms the points from the observer's position
  mat4.lookAt(viewMatrix, [2, 0, 0], [0, 0, 0], [0, 0, 1]);

  // Proyección perspectiva
  mat4.perspective(projectionMatrix, Math.PI / 4, canvas.width / canvas.height, 0.1, 10);

  //invert into my cameraMatrix
  mat4.invert(cameraMatrix, viewMatrix);

function drawScene() {
  gl.useProgram(program);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.enableVertexAttribArray(aPositionLocation);
  gl.vertexAttribPointer(aPositionLocation, 3, gl.FLOAT, false, 0, 0);

  gl.uniformMatrix4fv(uViewMatrixLocation, false, viewMatrix);
  gl.uniformMatrix4fv(uProjectionMatrixLocation, false, projectionMatrix);

  gl.drawArrays(gl.TRIANGLES, 0, 3);
}



if (!gl) {
  alert("Tu navegador no soporta WebGL");
}  else {
//establishing viewport and back buffer
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.1, 0.1, 0.1, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT);



  mat4.lookAt(viewMatrix, [5, 0, 0], [0, 0, 0], [0, 0, 1]);
  mat4.invert(cameraMatrix, viewMatrix);
  const cameraEulerAngles = getEulerAnglesFromRotationMatrix(cameraMatrix);
  yaw = cameraEulerAngles.yaw;
  pitch = cameraEulerAngles.pitch;
  //save to a struct (in js is not actually a struct, it's an object but fuck this dogshit language)
  updateHUD(cameraEulerAngles);



//GLSL code in string format
const vertexShaderSource = 
`
  attribute vec4 a_position;
  uniform mat4 u_viewMatrix;
  uniform mat4 u_projectionMatrix;

  void main() {
  gl_Position = u_projectionMatrix * u_viewMatrix * a_position;
}`

;
const fragmentShaderSource = 
`
  void main() {
    gl_FragColor = vec4(1.0, 1.0, 0.1, 1.0); // rojo
  }`
  
  ;

//shader compiling function
function createShader(gl, type, source) {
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

//create program inside canvas
const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);

program = gl.createProgram();
gl.attachShader(program, vertexShader);
gl.attachShader(program, fragmentShader);
gl.linkProgram(program); //here it fuses the two shaders inside the program
gl.useProgram(program); //call to the program to start the drawing

uViewMatrixLocation = gl.getUniformLocation(program, "u_viewMatrix");
uProjectionMatrixLocation = gl.getUniformLocation(program, "u_projectionMatrix");


gl.uniformMatrix4fv(uViewMatrixLocation, false, viewMatrix);
gl.uniformMatrix4fv(uProjectionMatrixLocation, false, projectionMatrix);


// geometry buffer
const positions = new Float32Array([
  0.5, 0.5, 0,
  -0.5, -0.5, 0,
  0.5, -0.5, 0.5
]);




  positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  aPositionLocation = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(aPositionLocation);
  gl.vertexAttribPointer(aPositionLocation, 3, gl.FLOAT, false, 0, 0);

  requestAnimationFrame(loop);

}



