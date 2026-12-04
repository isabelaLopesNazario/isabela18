/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Nesta máquina (nuvem, sem placa de vídeo) o 3D só renderiza com o Chromium
// já instalado e o WebGL "angle". Em outro computador, apague as duas linhas.
Config.setChromiumOpenGlRenderer("angle");
Config.setBrowserExecutable("/opt/pw-browsers/chromium");
