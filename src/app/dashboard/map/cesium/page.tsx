'use client';
import CesiumViewer from '@/components/cesium/cesium-viewer';
import PageContainer from '@/components/layout/page-container';
import type * as Cesium from 'cesium';
export default function CesiumMapPage() {
  function onInit(viewer: Cesium.Viewer) {
    // 获取经纬度
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      console.log(latitude, longitude, '当前位置经纬度');
      viewer.camera.flyTo({
        destination: window.Cesium.Cartesian3.fromDegrees(
          longitude,
          latitude,
          1000
        )
      });
    });
  }
  return (
    <PageContainer>
      <CesiumViewer onInit={onInit} className='h-[800px]' />
    </PageContainer>
  );
}
