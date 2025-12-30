// types/cesium.d.ts
import type * as Cesium from 'cesium';

declare global {
  interface Window {
    Cesium: typeof Cesium;
  }
  namespace Cesium {}
}
