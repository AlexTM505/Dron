import { useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  analyzeAndGroundCustomCity,
  type CustomCitySpatialData,
} from './customCitySpatial';
import {
  cloneGlbForTargetInstance,
  loadCachedGlbTemplate,
} from './glbLoaderUtils';
import { detectSoftwareWebGL } from './webglUtils';

export interface CustomCityGlbLayerProps {
  url: string;
  onStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
  onSpatialReady?: (spatial: CustomCitySpatialData | null) => void;
}

export function CustomCityGlbLayer({
  url,
  onStatusChange,
  onSpatialReady,
}: CustomCityGlbLayerProps) {
  const { gl, scene, camera, advance } = useThree();
  const [cityRoot, setCityRoot] = useState<THREE.Group | null>(null);
  const onStatusRef = useRef(onStatusChange);
  onStatusRef.current = onStatusChange;
  const onSpatialRef = useRef(onSpatialReady);
  onSpatialRef.current = onSpatialReady;

  useEffect(() => {
    let cancelled = false;
    onStatusRef.current?.('loading');
    onSpatialRef.current?.(null);

    loadCachedGlbTemplate(url, 140, 'bottom-center', gl, { ignoreOutliers: false })
      .then((templateRoot) => {
        if (cancelled) return;
        const cloned = cloneGlbForTargetInstance(templateRoot, false);
        const spatial = analyzeAndGroundCustomCity(cloned);
        setCityRoot(cloned);
        onSpatialRef.current?.(spatial);
        onStatusRef.current?.('ready');
      })
      .catch((err) => {
        if (!cancelled) {
          console.warn('GLB city load error:', err);
          setCityRoot(null);
          onSpatialRef.current?.(null);
          onStatusRef.current?.('error');
        }
      });

    return () => {
      cancelled = true;
      onSpatialRef.current?.(null);
    };
  }, [url, gl]);

  useEffect(() => {
    if (!cityRoot) return;
    if (detectSoftwareWebGL()) {
      advance(performance.now());
      gl.render(scene, camera);
    }
  }, [cityRoot, advance, gl, scene, camera]);

  if (!cityRoot) return null;

  return <primitive object={cityRoot} />;
}
