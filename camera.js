// camera.js
import { mat4 } from "https://cdn.jsdelivr.net/npm/gl-matrix@3.4.3/+esm";
//this one is to save my lookAt matrix
export const viewMatrix = mat4.create();
//this one is to project the points into the screen
export const projectionMatrix = mat4.create();
//this one is to save and extract the Yaw,Pitch,Roll and translation from my viewMatrix
export const cameraMatrix = mat4.create();

export let yaw = 0, pitch = 0;

export function updateCameraMatrix() {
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