import React, { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stage, useGLTF, Float, Clone } from "@react-three/drei";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Slide, SectionHead } from "./ui";

const roles = [
  {
    num: "01",
    title: "Software Engineer",
    description:
      "Building interfaces and systems that hold up — from the first sketch to production.",
    modelPath: "./desktop_pc/scene.gltf",
  },
  {
    num: "02",
    title: "Illustrator",
    description:
      "Drawing digitally, mostly late at night, mostly for no one but myself first.",
    modelPath: "./tab/galaxy_tab_s8_ultra.glb",
  },
  {
    num: "03",
    title: "Music Producer",
    description:
      "Arranging sound the same way I arrange components — piece by piece.",
    modelPath: "./midi_controller/akai_mpk_mini_midi_controller.glb",
  },
  {
    num: "04",
    title: "Game Developer",
    description:
      "Making small interactive worlds where the other three disciplines meet.",
    modelPath: "./joystick/joystick.glb",
  },
];

roles.forEach((r) => useGLTF.preload(r.modelPath));

const RoleModel = ({ modelPath }) => {
  const { scene } = useGLTF(modelPath);
  return (
    <Float speed={2.2} rotationIntensity={1} floatIntensity={1}>
      <Clone object={scene} scale={1.1} />
    </Float>
  );
};

const RoleCard = ({ role, index }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "100px" });
  const mx = useMotionValue(0.5),
    my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), {
    stiffness: 140,
    damping: 16,
  });
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), {
    stiffness: 140,
    damping: 16,
  });
  const glow = useTransform(
    [mx, my],
    ([a, b]) =>
      `radial-gradient(360px circle at ${a * 100}% ${b * 100}%, color-mix(in srgb, var(--accent) 28%, transparent), transparent 60%)`,
  );

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.8,
        delay: (index % 2) * 0.12,
        ease: [0.2, 0.8, 0.2, 1],
      }}
      className={index % 2 ? "md:mt-20" : ""}
    >
      <motion.div
        data-cursor="art"
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onMouseLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        className="relative flex items-center gap-5 overflow-hidden border border-[var(--line)] bg-gradient-to-br from-white/[0.07] to-white/[0.01] p-5 sm:p-6"
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glow }}
          className="pointer-events-none absolute inset-0"
        />
        <span className="absolute right-4 top-3 font-mono text-[10px] text-white/30">
          {role.num}
        </span>
        <div className="h-[120px] w-[120px] shrink-0 sm:h-[150px] sm:w-[150px]">
          {inView && (
            <Canvas
              camera={{ position: [0, 0, 5], fov: 35 }}
              gl={{ antialias: false, powerPreference: "high-performance" }}
            >
              <Suspense fallback={null}>
                <Stage
                  environment="city"
                  intensity={0.35}
                  contactShadow={false}
                >
                  <RoleModel modelPath={role.modelPath} />
                </Stage>
                <OrbitControls
                  enableZoom={false}
                  autoRotate
                  autoRotateSpeed={3}
                />
              </Suspense>
            </Canvas>
          )}
        </div>
        <div className="relative">
          <h3 className="text-[18px] font-bold text-white sm:text-[20px]">
            {role.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-white/70">
            {role.description}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Expertise = () => (
  <Slide id="expertise" tone="blue">
    <div className="mx-auto max-w-[1100px] px-5 py-24 sm:px-10 sm:py-32">
      <SectionHead
        num="03"
        tag="Multidisciplinary"
        title="Expertise"
        desc="Four disciplines, one process — the tools change, the way of thinking doesn't."
      />
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {roles.map((r, i) => (
          <RoleCard key={r.title} role={r} index={i} />
        ))}
      </div>
    </div>
  </Slide>
);

export default Expertise;
