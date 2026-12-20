
import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Grid } from "@react-three/drei";

function Bar({ position, height, color, label, value }) {
  return (
    <group position={position}>
      {/* Cột 3D */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[0.8, height, 0.8]} />
        <meshStandardMaterial
          color={color}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      {/* Giá trị trên cột */}
      <Text
        position={[0, height + 0.35, 0]}
        fontSize={0.22}
        color="#20243a"
        anchorX="center"
        anchorY="middle"
      >
        {value}
      </Text>

      {/* Tên cột */}
      <Text
        position={[0, -0.35, 0]}
        fontSize={0.2}
        color="#34344c"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

function formatValue(value) {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(2) + "M";
  }

  if (value >= 1000) {
    return (value / 1000).toFixed(2) + "K";
  }

  return Math.round(value).toLocaleString("vi-VN");
}

function BarChart3D({ data }) {
  const maxValue = Math.max(
    ...data.map((item) => item.value),
    1
  );

  return (
    <div className="chart-3d-container">
      <Canvas
        shadows
        camera={{
          position: [5, 5, 8],
          fov: 45
        }}
      >
        <ambientLight intensity={1.2} />

        <directionalLight
          position={[5, 8, 5]}
          intensity={2}
          castShadow
        />

        <Grid
          position={[0, -0.02, 0]}
          args={[10, 10]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#d8d8e5"
          sectionSize={2}
          sectionColor="#a5a5b8"
          fadeDistance={20}
          infiniteGrid={false}
        />

        {data.map((item, index) => {
          const height = Math.max(
            (item.value / maxValue) * 4,
            0.05
          );

          return (
            <Bar
              key={item.label}
              position={[(index - (data.length - 1) / 2) * 2, 0, 0]}
              height={height}
              color={item.color}
              label={item.label}
              value={formatValue(item.value)}
            />
          );
        })}

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={15}
        />
      </Canvas>
    </div>
  );
}

export default BarChart3D;
