import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  LayoutDashboard, BarChart3, TrendingUp, Clock, Music2,
  Settings, Upload, Video, Eye, Heart, MessageCircle, Share2,
  Database, FileSpreadsheet
} from "lucide-react";

import {
  processTikTokRows
} from "./utils/dataProcessor";

import {
  EngagementBar3D,
  EngagementDonut3D,
  TrendLine3D,
  Scatter3D,
  TopicBar3D,
  PostingTimeHeatmap3D,
  WeekdayEngagement3D
} from "./charts/Charts3D";

import AIPresenter from "./components/AIPresenter";
import "./App.css";

function formatNumber(value) {
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(value || 0);
}

function StatCard({ title, value, icon, color, note }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <p>{title}</p>
      <h2>{value}</h2>
      <small>{note}</small>
    </div>
  );
}

function ChartCard({ title, description, children, className = "" }) {
  return (
    <section className={`chart-card ${className}`}>
      <div className="chart-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="three-badge">3D</span>
      </div>
      {children}
    </section>
  );
}

export default function App() {
  const [dataset, setDataset] = useState(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const stats = dataset?.stats;

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setLoading(true);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: null });
      const result = processTikTokRows(rows);

      setDataset(result);
      setFileName(file.name);
    } catch (err) {
      setError(err.message || "Không thể đọc dữ liệu. Vui lòng kiểm tra file.");
      setDataset(null);
      setFileName("");
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  const chartStats = useMemo(() => stats || {
    totalVideos: 0, totalViews: 0, totalLikes: 0,
    totalComments: 0, totalShares: 0, totalSaves: 0,
    totalEngagement: 0, engagementRate: 0
  }, [stats]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div><strong>TikTok</strong><span>DATA ANALYTICS</span></div>
        </div>

        <div className="nav-caption">PHÂN TÍCH DỮ LIỆU</div>
        <nav className="nav-list">
          <a className="nav-item active" href="#overview"><LayoutDashboard />Tổng quan</a>
          <a className="nav-item" href="#engagement"><BarChart3 />Tương tác</a>
          <a className="nav-item" href="#trend"><TrendingUp />Xu hướng</a>
          <a className="nav-item" href="#topics"><Music2 />Chủ đề nội dung</a>
          <a className="nav-item" href="#time"><Clock />Thời gian đăng</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="data-status">
            <Database size={17} />
            <div><b>{dataset ? "Đã có dữ liệu" : "Chưa có dữ liệu"}</b><small>{dataset ? `${formatNumber(stats.totalVideos)} video` : "Tải file Excel để bắt đầu"}</small></div>
          </div>
          <a className="nav-item" href="#overview"><Settings />Cài đặt</a>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1>Dashboard phân tích TikTok</h1>
            <p>Phân tích lượt xem, tương tác, chủ đề và xu hướng nội dung</p>
          </div>
          <label className={`upload-button ${loading ? "disabled" : ""}`}>
            <Upload size={18} />
            {loading ? "Đang xử lý..." : "Tải dữ liệu Excel"}
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} disabled={loading} />
          </label>
        </header>

        <section className="hero" id="overview">
          <div>
            <span className="eyebrow">SOCIAL MEDIA INSIGHTS</span>
            <h2>Trực quan hóa dữ liệu tương tác TikTok</h2>
            <p>Tải dữ liệu của bạn để xem các chỉ số và biểu đồ 3D được cập nhật tự động.</p>
          </div>
          <div className="hero-art">◈</div>
        </section>

        {error && <div className="alert error">{error}</div>}
        {dataset && (
          <div className="alert success">
            <FileSpreadsheet size={18} />
            <span><b>Đã tải thành công:</b> {fileName} · {formatNumber(stats.totalVideos)} bản ghi hợp lệ</span>
          </div>
        )}

        <section className="section-block">
          <div className="section-title">
            <div><h2>Chỉ số tổng quan</h2><p>Các chỉ số được tính từ file dữ liệu đã tải lên</p></div>
            <span className="source-label">{dataset ? "DỮ LIỆU THỰC TẾ" : "ĐANG CHỜ FILE DỮ LIỆU"}</span>
          </div>

          <div className="stats-grid">
            <StatCard title="Tổng số video" value={formatNumber(chartStats.totalVideos)} icon={<Video />} color="purple" note="Số bản ghi hợp lệ" />
            <StatCard title="Tổng lượt xem" value={formatNumber(chartStats.totalViews)} icon={<Eye />} color="blue" note="Tổng views" />
            <StatCard title="Tổng lượt thích" value={formatNumber(chartStats.totalLikes)} icon={<Heart />} color="pink" note="Tổng likes" />
            <StatCard title="Tổng bình luận" value={formatNumber(chartStats.totalComments)} icon={<MessageCircle />} color="orange" note="Tổng comments" />
            <StatCard title="Tổng lượt chia sẻ" value={formatNumber(chartStats.totalShares)} icon={<Share2 />} color="green" note="Tổng shares" />
          </div>
        </section>

        {!dataset ? (
          <div className="empty-upload">
            <div className="empty-icon"><Upload size={28} /></div>
            <h3>Chưa có dữ liệu để trực quan hóa</h3>
            <p>Chọn file Excel hoặc CSV chứa dữ liệu TikTok để hiển thị 5 biểu đồ 3D.</p>
            <label className="upload-button secondary">Chọn file dữ liệu<input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} /></label>
          </div>
        ) : (
          <>
            <section className="section-block" id="engagement">
              <div className="section-title"><div><h2>Phân tích tương tác</h2><p>So sánh ba loại tương tác chính</p></div></div>
              <div className="charts-grid two-columns">
                <ChartCard title="So sánh lượt tương tác" description="Lượt thích, bình luận và chia sẻ">
                  <EngagementBar3D stats={stats} />
                </ChartCard>
                <ChartCard title="Tỷ trọng tương tác" description="Tỷ lệ từng loại trong tổng tương tác">
                  <EngagementDonut3D stats={stats} />
                </ChartCard>
              </div>
              <div className="metric-strip">
                <div><span>Tổng tương tác chính</span><b>{formatNumber(stats.totalEngagement)}</b></div>
                <div><span>Tỷ lệ tương tác (có lượt lưu)</span><b>{stats.engagementRate.toFixed(2)}%</b></div>
                <div><span>Tổng lượt lưu</span><b>{formatNumber(stats.totalSaves)}</b></div>
              </div>
            </section>

            <section className="section-block" id="trend">
              <div className="section-title"><div><h2>Xu hướng theo thời gian</h2><p>Tổng lượt thích, bình luận và chia sẻ theo tháng đăng</p></div></div>
              <ChartCard title="Xu hướng tương tác 3D" description="Tối đa 18 tháng gần nhất có ngày đăng hợp lệ" className="full-chart">
                <TrendLine3D rows={dataset.rows} />
              </ChartCard>
            </section>

            <section className="section-block" id="topics">
              <div className="section-title"><div><h2>Phân tích nội dung</h2><p>So sánh mức tương tác theo nhóm hashtag</p></div></div>
              <div className="charts-grid two-columns">
                <ChartCard title="Mối quan hệ giữa lượt xem và tương tác" description="Mỗi điểm đại diện cho một video; tối đa 180 video đầu tiên">
                  <Scatter3D rows={dataset.rows} />
                </ChartCard>
                <ChartCard title="So sánh chủ đề 3D" description="Tổng lượt thích, bình luận và chia sẻ theo nhóm chủ đề">
                  <TopicBar3D rows={dataset.rows} />
                </ChartCard>
              </div>
              <p className="method-note">Phân loại chủ đề được suy ra tự động từ từ khóa hashtag, chỉ mang tính ước lượng; cần kiểm tra lại khi viết báo cáo.</p>
            </section>

            
<section className="section-block" id="time">
  <div className="section-title">
    <div>
      <h2>Phân tích thời gian đăng TikTok</h2>
      <p>
        Khám phá mối liên hệ giữa thời điểm đăng video
        và mức độ tương tác.
      </p>
    </div>
  </div>

  <div className="charts-grid two-columns">
    <ChartCard
      title="Bản đồ nhiệt giờ đăng 3D"
      description="So sánh mức tương tác theo 24 giờ và 7 ngày trong tuần"
      className="full-chart"
    >
      <PostingTimeHeatmap3D rows={dataset.rows} />
    </ChartCard>

    <ChartCard
      title="So sánh tương tác theo thứ"
      description="Tổng lượt thích, bình luận và chia sẻ theo từng ngày"
      className="full-chart"
    >
      <WeekdayEngagement3D rows={dataset.rows} />
    </ChartCard>
  </div>

  <div className="info-panel">
    <b>Lưu ý khi phân tích:</b>
    <ul>
      <li>
        Biểu đồ nhiệt sử dụng màu sắc và chiều cao cột
        để thể hiện tổng tương tác tại từng khung giờ.
      </li>
      <li>
        Biểu đồ theo thứ trong tuần dùng tổng lượt thích,
        bình luận và chia sẻ của các video có ngày đăng hợp lệ.
      </li>
      <li>
        Giờ đăng được lấy theo giá trị ghi trong file dữ liệu.
        Chưa thể khẳng định đó là giờ địa phương của từng quốc gia.
      </li>
      <li>
        Mức tương tác tổng hợp có thể chịu ảnh hưởng bởi
        số lượng video được đăng ở từng khung giờ hoặc ngày.
      </li>
    </ul>
  </div>
</section>

                </>
        )}

        {dataset && (
          <section className="section-block" id="ai-presenter-section">
            <div className="section-title">
              <div>
                <h2>AI phân tích và thuyết trình</h2>
                <p>
                  Tự động phân tích dữ liệu Excel và thuyết trình
                  bằng giọng nói tiếng Việt.
                </p>
              </div>
              <span className="source-label">AI ASSISTANT</span>
            </div>

            <AIPresenter data={dataset.rows} />
          </section>
        )}

        <footer className="footer">TikTok Data Analytics · React + Three.js</footer>
      </main>
    </div>
  );
}
