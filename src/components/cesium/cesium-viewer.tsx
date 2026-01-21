// components/CesiumViewer.tsx
'use client';
import { useEffect, useRef } from 'react';
import type * as Cesium from 'cesium';

const CesiumViewer = ({
  onInit,
  className
}: {
  onInit?: (viewer: Cesium.Viewer) => void;
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let viewer: Cesium.Viewer | null = null;
    const initCesium = async () => {
      if (typeof window !== 'undefined' && window.Cesium) {
        const Cesium = window.Cesium;
        Cesium.Ion.defaultAccessToken =
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJmZGU1MWU1ZS0zNDcxLTQwZmQtYjZlNy01YWJjZjAyNWEwNGMiLCJpZCI6MTQyMjA4LCJpYXQiOjE2ODUzMzE3MjN9.HTYRKNJTcs3TX6kDJ2uEbHzsIL73eqyo57K4zaI1xVk';
        // 替换为你的天地图 Key
        const TIANDITU_KEY = 'f230411ab3430f4aa2faa236055e12e9';

        // 创建影像图层（无注记）
        const tiandituImageryProvider =
          new Cesium.WebMapTileServiceImageryProvider({
            url: `https://t0.tianditu.gov.cn/img_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=img&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=${TIANDITU_KEY}`,
            layer: 'img_c',
            style: 'default',
            format: 'tiles',
            tileMatrixSetID: 'w',
            subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'], // 子域名
            // 天地图使用 CGCS2000（近似 WGS84），Cesium 默认支持
            maximumLevel: 18,
            credit: '天地图'
          });

        // 创建注记图层（可选，叠加文字）
        const tiandituAnnotationProvider =
          new Cesium.WebMapTileServiceImageryProvider({
            url: `https://t0.tianditu.gov.cn/cia_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=cia&tileMatrixSet=w&tileMatrix={TileMatrix}&tileRow={TileRow}&tileCol={TileCol}&style=default&format=tiles&tk=${TIANDITU_KEY}`,
            layer: 'cia_c',
            style: 'default',
            format: 'tiles',
            tileMatrixSetID: 'w',
            subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'], // 子域名轮询
            maximumLevel: 18,
            credit: ''
          });

        viewer = new Cesium.Viewer(containerRef.current!, {
          baseLayer: false,
          baseLayerPicker: false,
          terrain: Cesium.Terrain.fromWorldTerrain(),
          shouldAnimate: true,
          timeline: false,
          animation: false,
          fullscreenButton: true,
          geocoder: false,
          homeButton: false,
          infoBox: false,
          sceneModePicker: false,
          navigationHelpButton: false
        });
        // @ts-ignore
        viewer.cesiumWidget.creditContainer.style.display = 'none';
        viewer.scene.globe.enableLighting = true;
        viewer.scene.debugShowFramesPerSecond = true;
        // 叠加影像层
        viewer.imageryLayers.addImageryProvider(tiandituImageryProvider);
        // 叠加注记层
        viewer.imageryLayers.addImageryProvider(tiandituAnnotationProvider);
        // 将三维球定位到中国
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(103.84, 31.15, 17850000),
          orientation: {
            heading: Cesium.Math.toRadians(348.4202942851978),
            pitch: Cesium.Math.toRadians(-89.74026687972041),
            roll: Cesium.Math.toRadians(0)
          }
        });
        onInit?.(viewer);
      }
    };

    // 如果 Cesium 已加载，直接初始化
    if ((window as any).Cesium) {
      initCesium();
      return () => {
        viewer?.destroy();
      };
    } else {
      // 否则监听脚本加载完成
      const handler = () => {
        initCesium();
        window.removeEventListener('cesiumLoaded', handler);
      };
      window.addEventListener('cesiumLoaded', handler);

      // 或简单轮询（更简单）
      const checkInterval = setInterval(() => {
        if ((window as any).Cesium) {
          clearInterval(checkInterval);
          initCesium();
        }
      }, 100);

      return () => {
        clearInterval(checkInterval);
        window.removeEventListener('cesiumLoaded', handler);
      };
    }
  }, []);

  return <div ref={containerRef} className={`min-h-96 w-full ${className}`} />;
};

export default CesiumViewer;
