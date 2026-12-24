import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);
Config.setConcurrency(null);
// WebGL (3D story scenes) needs a GPU-backed context in headless Chrome.
// "angle-egl" works on this machine's Intel GPU; "swangle" is the CPU fallback.
Config.setChromiumOpenGlRenderer("angle-egl");
