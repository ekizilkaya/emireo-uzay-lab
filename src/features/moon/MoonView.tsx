import { useRef } from 'react';
import * as THREE from 'three';
import { makeStarfield, tex, useStage } from '../../three/stage';
import { MoonDisc } from '../../ui/MoonDisc';

/** Dünya'dan (Türkiye'den) bakınca Ay: gerçek Ay haritası, gerçek ışık yönü */
export function MoonView({ angle }: { angle: number }) {
  const a = useRef(angle);
  a.current = angle;
  const stage = useStage(({ scene, camera, onTick }) => {
    scene.add(makeStarfield(500, 60));
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshLambertMaterial({ map: tex('moon') }));
    // Doku ortası (Ay'ın bize dönük yüzü) kameraya baksın
    moon.rotation.y = -Math.PI / 2;
    const sun = new THREE.DirectionalLight('#fffdf5', 4.6);
    scene.add(moon, sun, new THREE.AmbientLight('#7d8cff', 0.1));
    camera.position.set(0, 0, 4.1);
    camera.fov = 36;
    onTick(() => {
      const e = (a.current * Math.PI) / 180;
      sun.position.set(Math.sin(e), 0, -Math.cos(e)).multiplyScalar(10);
    });
  });
  return (
    <div ref={stage.ref} className="moon-view">
      {stage.failed && (
        <div className="moon-view-flat">
          <MoonDisc angle={angle} size={230} />
        </div>
      )}
    </div>
  );
}
