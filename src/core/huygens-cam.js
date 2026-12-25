import { W } from './world.js';

// Enquadrament de la foto PIA07232 (càmera SLI del DISR): 50,7° d'alt i l'horitzó al 15 % des de dalt
export const FOTO = { w: 316, h: 628, tan: Math.tan((50.7 / 2) * (Math.PI / 180)), hor: 95 };
export const H = 0.48; // alçada de la càmera sobre el terra, un cop aterrada
export const PITCH = Math.atan((0.5 - FOTO.hor / FOTO.h) * 2 * FOTO.tan);
export const HU_FOV = 62.5; // la foto ocupa el 78 % de l'alçada de la pantalla
export const HU_CAM = { p: [W.HU.x, H, W.HU.z], l: [W.HU.x, H - Math.sin(PITCH) * 10, W.HU.z - Math.cos(PITCH) * 10] };

