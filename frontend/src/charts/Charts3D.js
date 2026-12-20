import React, { useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Text, RoundedBox } from "@react-three/drei";

const COLORS = [
  "#ff3d78", "#32c5ff", "#36e0b0", "#ffb454",
  "#a78bfa", "#22d3c5", "#f472b6", "#94a3b8"
];

const BG = "#07111f";
const GRID_COLOR = "#173047";
const GRID_SECTION = "#24506b";
const TEXT_COLOR = "#f1f8ff";
const MUTED_COLOR = "#9bb2c8";

function Scene({ children, camera = [5, 5, 7] }) {
  return (
    <Canvas
      camera={{ position: camera, fov: 36 }}
      dpr={[1, 2]}
      shadows
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ background: BG }}
    >
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 13, 28]} />

      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#b9eaff", "#10172e", 1.15]} />
      <directionalLight
        position={[6, 10, 7]}
        intensity={2.2}
        color="#d9f3ff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-5, 5, -4]} intensity={2.1} color="#1bbcff" />
      <pointLight position={[5, 3, 4]} intensity={1.4} color="#a855f7" />

      {children}

      <OrbitControls
        enableDamping
        dampingFactor={0.075}
        enablePan
        enableZoom
        enableRotate
        minDistance={3}
        maxDistance={22}
        maxPolarAngle={Math.PI * 0.48}
      />
    </Canvas>
  );
}

function FloorGrid({ args = [12, 10] }) {
  return (
    <>
      <Grid
        position={[0, -0.035, 0]}
        args={args}
        cellSize={0.5}
        cellThickness={0.65}
        cellColor={GRID_COLOR}
        sectionSize={2}
        sectionThickness={1.15}
        sectionColor={GRID_SECTION}
        fadeDistance={19}
        fadeStrength={1.4}
        infiniteGrid={false}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#081525" roughness={0.92} metalness={0.12} />
      </mesh>
    </>
  );
}

function shortNumber(value) {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return Math.round(n).toLocaleString("vi-VN");
}

function Bar({ x, z = 0, value, max, color, label, width = 0.82 }) {
  const height = Math.max((value / Math.max(max, 1)) * 4.65, 0.06);

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <cylinderGeometry args={[0.62, 0.68, 0.07, 48]} />
        <meshStandardMaterial color="#10283b" metalness={0.72} roughness={0.28} />
      </mesh>

      <RoundedBox
        args={[width, height, width]}
        radius={0.075}
        smoothness={5}
        position={[0, height / 2 + 0.08, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={color}
          roughness={0.22}
          metalness={0.48}
          clearcoat={1}
          clearcoatRoughness={0.16}
          emissive={color}
          emissiveIntensity={0.12}
        />
      </RoundedBox>

      <mesh position={[0, height + 0.105, 0]}>
        <boxGeometry args={[width * 0.72, 0.035, width * 0.72]} />
        <meshBasicMaterial color={color} />
      </mesh>

      <Text
        position={[0, height + 0.42, 0]}
        fontSize={0.205}
        color={TEXT_COLOR}
        anchorX="center"
        outlineWidth={0.012}
        outlineColor={BG}
      >
        {shortNumber(value)}
      </Text>

      <Text
        position={[0, -0.25, 0]}
        fontSize={0.17}
        color={MUTED_COLOR}
        anchorX="center"
        outlineWidth={0.006}
        outlineColor={BG}
      >
        {label}
      </Text>
    </group>
  );
}

// 1. BIỂU ĐỒ CỘT 3D - PHÂN TÍCH TƯƠNG TÁC
export function EngagementBar3D({ stats }) {
  const items = [
    { label: "Thích", value: stats.totalLikes, color: COLORS[0] },
    { label: "Bình luận", value: stats.totalComments, color: COLORS[1] },
    { label: "Chia sẻ", value: stats.totalShares, color: COLORS[2] }
  ];
  const max = Math.max(...items.map((d) => Number(d.value) || 0), 1);

  return (
    <div className="three-canvas">
      <Scene camera={[4.5, 4.8, 6.5]}>
        <FloorGrid args={[10, 8]} />
        {items.map((item, i) => (
          <Bar
            key={item.label}
            x={(i - 1) * 2}
            value={item.value}
            max={max}
            color={item.color}
            label={item.label}
          />
        ))}
      </Scene>
    </div>
  );
}

// 2. BIỂU ĐỒ TRÒN 3D - TỶ TRỌNG TƯƠNG TÁC
function DonutSlice({ start, end, color }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const outer = 1.78;
    const inner = 1.02;

    shape.moveTo(outer * Math.cos(start), outer * Math.sin(start));
    shape.absarc(0, 0, outer, start, end, false);
    shape.lineTo(inner * Math.cos(end), inner * Math.sin(end));
    shape.absarc(0, 0, inner, end, start, true);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      curveSegments: 72
    });
  }, [start, end]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={color}
        roughness={0.2}
        metalness={0.42}
        clearcoat={1}
        clearcoatRoughness={0.12}
        emissive={color}
        emissiveIntensity={0.09}
      />
    </mesh>
  );
}

export function EngagementDonut3D({ stats }) {
  const items = [
    { label: "Lượt thích", value: Number(stats.totalLikes) || 0, color: COLORS[0] },
    { label: "Bình luận", value: Number(stats.totalComments) || 0, color: COLORS[1] },
    { label: "Chia sẻ", value: Number(stats.totalShares) || 0, color: COLORS[2] }
  ];
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let angle = 0;

  const slices = items.map((item) => {
    const next = angle + (total > 0 ? item.value / total : 0) * Math.PI * 2;
    const slice = { ...item, start: angle, end: next };
    angle = next;
    return slice;
  });

  return (
    <div className="donut-wrap">
      <div className="donut-canvas">
        <Scene camera={[0, 0, 5.5]}>
          <pointLight position={[0, 2, 4]} intensity={2.4} color="#ffffff" />
          <group rotation={[0.22, 0, 0]}>
            {total > 0 && slices.map((slice) => (
              <DonutSlice
                key={slice.label}
                start={slice.start}
                end={slice.end}
                color={slice.color}
              />
            ))}
          </group>
        </Scene>
      </div>

      <div className="chart-legend">
        {items.map((item) => (
          <div className="legend-row" key={item.label}>
            <span><i style={{ background: item.color }} />{item.label}</span>
            <strong>{total ? ((item.value / total) * 100).toFixed(1) : "0.0"}%</strong>
            <small>{shortNumber(item.value)}</small>
          </div>
        ))}
        <div className="legend-total">Tổng tương tác: {shortNumber(total)}</div>
      </div>
    </div>
  );
}

// 3. BIỂU ĐỒ ĐƯỜNG 3D - XU HƯỚNG THEO THỜI GIAN
function LineObject({ points, color }) {
  const geometry = useMemo(() => {
    if (points.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(
      points.map((point) => new THREE.Vector3(...point))
    );
    return new THREE.TubeGeometry(curve, Math.max(64, points.length * 12), 0.045, 12, false);
  }, [points]);

  if (!geometry) return null;
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.75}
        metalness={0.35}
        roughness={0.2}
      />
    </mesh>
  );
}

export function TrendLine3D({ rows }) {
  const monthly = useMemo(() => {
    const map = new Map();
    rows.forEach((row) => {
      if (!row.date || !row.dateKey || row.dateKey === "Không rõ ngày") return;
      map.set(row.dateKey, (map.get(row.dateKey) || 0) + row.engagement);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-18);
  }, [rows]);

  const max = Math.max(...monthly.map((item) => item[1]), 1);
  const points = monthly.map((entry, index) => [
    (index - (monthly.length - 1) / 2) * 0.6,
    (entry[1] / max) * 3.8 + 0.15,
    0
  ]);

  return (
    <>
      <div className="three-canvas">
        {monthly.length >= 2 ? (
          <Scene camera={[0, 5.2, 11]}>
            <FloorGrid args={[13, 8]} />
            <LineObject points={points} color="#36cfff" />
            {points.map((point, i) => (
              <group key={i} position={point}>
                <mesh>
                  <sphereGeometry args={[0.14, 24, 24]} />
                  <meshPhysicalMaterial
                    color="#a5f3fc"
                    emissive="#22d3ee"
                    emissiveIntensity={1.4}
                    metalness={0.35}
                    roughness={0.15}
                  />
                </mesh>
                <mesh scale={1.65}>
                  <sphereGeometry args={[0.14, 20, 20]} />
                  <meshBasicMaterial color="#22d3ee" transparent opacity={0.12} />
                </mesh>
              </group>
            ))}
          </Scene>
        ) : (
          <div className="chart-empty">Cần ít nhất 2 tháng có ngày đăng hợp lệ để vẽ xu hướng.</div>
        )}
      </div>

      {monthly.length > 0 && (
        <div className="trend-labels">
          {monthly.map(([month, value]) => (
            <span key={month}>{month}<b>{shortNumber(value)}</b></span>
          ))}
        </div>
      )}
    </>
  );
}

// 4. BIỂU ĐỒ PHÂN TÁN 3D - LƯỢT XEM VÀ TƯƠNG TÁC
export function Scatter3D({ rows }) {
  const points = useMemo(() => {
    const valid = rows.filter((row) => row.views > 0).slice(0, 180);
    const maxViews = Math.max(...valid.map((row) => row.views), 1);
    const maxEng = Math.max(...valid.map((row) => row.engagement), 1);
    const maxDuration = Math.max(...valid.map((row) => row.duration), 1);

    return valid.map((row, i) => ({
      x: (row.views / maxViews) * 5 - 2.5,
      y: (row.engagement / maxEng) * 4.2,
      z: (row.duration / maxDuration) * 4 - 2,
      color: COLORS[i % COLORS.length]
    }));
  }, [rows]);

  return (
    <div className="three-canvas">
      {points.length ? (
        <Scene camera={[5.5, 5, 6.5]}>
          <FloorGrid args={[9, 9]} />
          {points.map((point, i) => (
            <group key={i} position={[point.x, point.y, point.z]}>
              <mesh>
                <sphereGeometry args={[0.105, 24, 24]} />
                <meshPhysicalMaterial
                  color={point.color}
                  emissive={point.color}
                  emissiveIntensity={0.45}
                  roughness={0.16}
                  metalness={0.4}
                  clearcoat={1}
                />
              </mesh>
              <mesh scale={1.8}>
                <sphereGeometry args={[0.105, 16, 16]} />
                <meshBasicMaterial color={point.color} transparent opacity={0.1} />
              </mesh>
            </group>
          ))}
        </Scene>
      ) : (
        <div className="chart-empty">Không có video có lượt xem hợp lệ để hiển thị.</div>
      )}
    </div>
  );
}

// 5. BIỂU ĐỒ CỘT 3D - SO SÁNH CHỦ ĐỀ NỘI DUNG
export function TopicBar3D({ rows }) {
  const topics = useMemo(() => {
    const map = new Map();
    rows.forEach((row) => {
      const current = map.get(row.topic) || {
        topic: row.topic,
        engagement: 0,
        videos: 0
      };
      current.engagement += row.engagement;
      current.videos += 1;
      map.set(row.topic, current);
    });
    return Array.from(map.values())
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 8);
  }, [rows]);

  const max = Math.max(...topics.map((item) => item.engagement), 1);

  return (
    <div className="three-canvas">
      {topics.length ? (
        <Scene camera={[5.5, 5.5, 8]}>
          <FloorGrid args={[13, 8]} />
          {topics.map((topic, i) => (
            <Bar
              key={topic.topic}
              x={(i - (topics.length - 1) / 2) * 1.4}
              value={topic.engagement}
              max={max}
              color={COLORS[i % COLORS.length]}
              label={topic.topic.slice(0, 11)}
              width={0.72}
            />
          ))}
        </Scene>
      ) : (
        <div className="chart-empty">Chưa có dữ liệu chủ đề.</div>
      )}
    </div>
  );
}

// 6. HÀM ĐỌC GIỜ ĐĂNG VIDEO
function getPostingHour(row) {
  const raw =
    row.hour ?? row.time ?? row.postTime ?? row.timeKey ??
    row.gioDang ?? row.gio_dang ?? row.Thoi_gian_dang ?? row.ThoiGianDang;

  if (raw === undefined || raw === null || raw === "") return null;

  if (typeof raw === "number") {
    if (Number.isInteger(raw) && raw >= 0 && raw <= 23) return raw;
    if (raw >= 0 && raw < 1) return Math.floor(raw * 24);
    return null;
  }

  if (raw instanceof Date && !isNaN(raw.getTime())) return raw.getHours();

  const match = String(raw).match(/(?:^|\s)(\d{1,2}):(\d{2})/);
  if (match) {
    const hour = Number(match[1]);
    return hour >= 0 && hour <= 23 ? hour : null;
  }

  const onlyHour = String(raw).trim().match(/^(\d{1,2})$/);
  if (onlyHour) {
    const hour = Number(onlyHour[1]);
    return hour >= 0 && hour <= 23 ? hour : null;
  }
  return null;
}

// 7. HÀM ĐỌC NGÀY ĐĂNG VIDEO
function getPostingDate(row) {
  const raw = row.date ?? row.postDate ?? row.ngayDang ?? row.ngay_dang;
  if (raw instanceof Date && !isNaN(raw.getTime())) return raw;

  if (typeof raw === "string") {
    const value = raw.trim();
    const vn = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (vn) {
      const date = new Date(Number(vn[3]), Number(vn[2]) - 1, Number(vn[1]));
      return isNaN(date.getTime()) ? null : date;
    }
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
}

// 8. BIỂU ĐỒ NHIỆT 3D - PHÂN TÍCH GIỜ ĐĂNG
export function PostingTimeHeatmap3D({ rows }) {
  const weekdays = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

  const heatmap = useMemo(() => {
    const data = Array.from({ length: 7 }, () =>
      Array.from({ length: 24 }, () => ({ engagement: 0, videos: 0 }))
    );

    rows.forEach((row) => {
      const date = getPostingDate(row);
      const hour = getPostingHour(row);
      if (!date || hour === null) return;
      const weekday = (date.getDay() + 6) % 7;
      data[weekday][hour].engagement += Number(row.engagement) || 0;
      data[weekday][hour].videos += 1;
    });
    return data;
  }, [rows]);

  const max = Math.max(1, ...heatmap.flat().map((cell) => cell.engagement));
  const validVideos = heatmap.flat().reduce((sum, cell) => sum + cell.videos, 0);

  return (
    <div className="three-canvas posting-heatmap">
      {validVideos > 0 ? (
        <Scene camera={[11, 12, 13]}>
          <FloorGrid args={[13, 9]} />
          {heatmap.map((day, dayIndex) =>
            day.map((cell, hour) => {
              const ratio = cell.engagement / max;
              const height = Math.max(ratio * 2.8, 0.035);
              const color = new THREE.Color("#123f91").lerp(new THREE.Color("#ff3d78"), ratio);

              return (
                <group
                  key={`${dayIndex}-${hour}`}
                  position={[(hour - 11.5) * 0.48, 0, (dayIndex - 3) * 0.85]}
                >
                  <RoundedBox
                    args={[0.38, height, 0.65]}
                    radius={0.035}
                    smoothness={3}
                    position={[0, height / 2 + 0.04, 0]}
                    castShadow
                  >
                    <meshPhysicalMaterial
                      color={color}
                      roughness={0.22}
                      metalness={0.48}
                      clearcoat={0.8}
                      emissive={color}
                      emissiveIntensity={0.12 + ratio * 0.2}
                    />
                  </RoundedBox>

                  {cell.videos > 0 && ratio > 0.12 && (
                    <Text
                      position={[0, height + 0.18, 0]}
                      fontSize={0.09}
                      color={TEXT_COLOR}
                      anchorX="center"
                      outlineWidth={0.006}
                      outlineColor={BG}
                    >
                      {shortNumber(cell.engagement)}
                    </Text>
                  )}
                </group>
              );
            })
          )}

          {Array.from({ length: 8 }, (_, i) => {
            const hour = i * 3;
            return (
              <Text
                key={`hour-${hour}`}
                position={[(hour - 11.5) * 0.48, -0.12, 3.65]}
                fontSize={0.2}
                color={TEXT_COLOR}
                anchorX="center"
              >
                {`${hour}h`}
              </Text>
            );
          })}

          {weekdays.map((day, i) => (
            <Text
              key={day}
              position={[-6.2, -0.1, (i - 3) * 0.85]}
              fontSize={0.2}
              color={TEXT_COLOR}
              anchorX="center"
            >
              {day}
            </Text>
          ))}
        </Scene>
      ) : (
        <div className="chart-empty">
          Chưa có dữ liệu giờ đăng hợp lệ. Hãy kiểm tra cột thời gian đăng trong Excel.
        </div>
      )}
    </div>
  );
}

// 9. BIỂU ĐỒ CỘT 3D - TƯƠNG TÁC THEO THỨ
export function WeekdayEngagement3D({ rows }) {
  const weekdays = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

  const data = useMemo(() => {
    const result = weekdays.map((day) => ({ day, engagement: 0, videos: 0 }));
    rows.forEach((row) => {
      const date = getPostingDate(row);
      if (!date) return;
      const weekday = (date.getDay() + 6) % 7;
      result[weekday].engagement += Number(row.engagement) || 0;
      result[weekday].videos += 1;
    });
    return result;
  }, [rows]);

  const max = Math.max(1, ...data.map((item) => item.engagement));
  const validVideos = data.reduce((sum, item) => sum + item.videos, 0);

  return (
    <div className="three-canvas">
      {validVideos > 0 ? (
        <Scene camera={[7, 6, 9]}>
          <FloorGrid args={[11, 8]} />
          {data.map((item, i) => (
            <Bar
              key={item.day}
              x={(i - 3) * 1.4}
              value={item.engagement}
              max={max}
              color={COLORS[i]}
              label={item.day}
              width={0.82}
            />
          ))}
        </Scene>
      ) : (
        <div className="chart-empty">Không có ngày đăng hợp lệ để phân tích.</div>
      )}
    </div>
  );
}
