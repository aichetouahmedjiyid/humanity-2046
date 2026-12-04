import { useEffect, useState, useRef } from "react";
import type { Item, Translate } from "./data";
const rad = Math.PI / 180;
export default function Globe({
  pins,
  open,
  t,
  light,
  center = 19,
  atlas = false,
}: {
  pins: Item[];
  open: (e: Item) => void;
  t: Translate;
  light: boolean;
  center?: number;
  atlas?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [lon, setLon] = useState(center),
    [ready, setReady] = useState(false);
  const draw = useRef<(x: number) => void>(() => {});
  const drag = useRef<number | null>(null);
  useEffect(() => setLon(center), [center]);
  useEffect(() => {
    if (light) return;
    let disposed = false,
      clean = () => {};
    async function setup() {
      const T = await import("three");
      if (disposed) return;
      const tex = await new T.TextureLoader().loadAsync("/earth.webp");
      if (disposed) {
        tex.dispose();
        return;
      }
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(1080, 1080, false);
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 8);
      camera.position.z = 3;
      const geo = new T.SphereGeometry(1, 128, 96);
      const material = new T.ShaderMaterial({
        uniforms: { surface: { value: tex } },
        vertexShader: `varying vec3 n;varying vec2 p;void main(){n=normalMatrix*normal;p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 n;varying vec2 p;uniform sampler2D surface;
    void main(){vec3 v=normalize(n);vec3 c=texture2D(surface,p).rgb;
    float s=max(0.,dot(v,vec3(-.65,.72,.16)));
    gl_FragColor=vec4(c*(.34+s*1.6)+pow(c.r,3.)*vec3(1.,.72,.32)+pow(1.-max(v.z,0.),3.)*(.45+s*2.)*vec3(.28,.65,1.),1.);}`,
      });
      const globe = new T.Mesh(geo, material);
      scene.add(globe);
      draw.current = (x) => {
        globe.rotation.set(23 * rad, (-90 - x) * rad, 0);
        renderer.render(scene, camera);
      };
      renderer.domElement.addEventListener("webglcontextlost", () =>
        setReady(false),
      );
      ref.current?.append(renderer.domElement);
      clean = () => {
        renderer.domElement.remove();
        geo.dispose();
        material.dispose();
        tex.dispose();
        renderer.dispose();
        draw.current = () => {};
      };
      setReady(true);
    }
    setup().catch(() => setReady(false));
    return () => {
      disposed = true;
      clean();
      setReady(false);
    };
  }, [light]);
  useEffect(() => {
    if (ready) draw.current(lon);
  }, [lon, ready]);
  const active = ready && !light;
  const visible = pins.flatMap((e) => {
    const a = e.lat * rad,
      b = (e.lon - (active ? lon : 19)) * rad,
      c = 23 * rad;
    const x = Math.cos(a) * Math.sin(b),
      z = Math.cos(a) * Math.cos(b),
      y = Math.sin(a);
    return z * Math.cos(c) + y * Math.sin(c) > 0.1
      ? [
          {
            e,
            x: 50 + 50 * x,
            y: 50 - 50 * (y * Math.cos(c) - z * Math.sin(c)),
          },
        ]
      : [];
  });
  return (
    <div className="world">
      <div className="orbit" />
      <div className="orbit two" />
      <div className="earth">
        <div
          className={"surface " + (active ? "live" : "")}
          ref={ref}
          onPointerDown={(e) => {
            if (active) {
              drag.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (drag.current !== null) {
              const delta = e.clientX - drag.current;
              setLon((x) => x - delta * 0.45);
              drag.current = e.clientX;
            }
          }}
          onLostPointerCapture={() => (drag.current = null)}
        />
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {visible.slice(1).map(({ x, y, e }, i) => (
            <path
              key={e.id}
              d={`M${visible[i].x} ${visible[i].y} Q${x} ${visible[i].y - 10} ${x} ${y}`}
            />
          ))}
        </svg>
        {visible.map(({ e, x, y }) => (
          <button
            className={"pin " + (atlas ? "tiny" : "")}
            key={e.id}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => open(e)}
            aria-label={t(e.city) + " · " + t(e.title)}
          >
            <span>
              {t(e.city)} · {e.year}
            </span>
          </button>
        ))}
      </div>
      {atlas &&
        (active ? (
          <div className="flex gap-3 justify-center mt-6">
            <button onClick={() => setLon(lon - 45)}>
              ← {t("Ouest|West")}
            </button>
            <button onClick={() => setLon(lon + 45)}>{t("Est|East")} →</button>
          </div>
        ) : (
          <p>
            {t(
              "Vue fixe · Tous les lieux figurent dans la liste.|Static view · All locations are listed.",
            )}
          </p>
        ))}
    </div>
  );
}
