// camera.js
import { mat4 } from "gl-matrix";
export const viewMatrix = mat4.create();
export const projectionMatrix = mat4.create();
export const cameraMatrix = mat4.create();

export function updateCameraMatrix(yaw, pitch) {
  const direction = [ ... ];
  const eye = [-5, 0, 0];
  const center = [ ... ];
  const up = [0, 0, 1];
  mat4.lookAt(viewMatrix, eye, center, up);
}
