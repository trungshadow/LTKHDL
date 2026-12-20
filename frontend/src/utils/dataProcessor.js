export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function findColumn(columns, aliases) {
  const normalizedAliases = aliases.map(normalizeText);
  return columns.find((column) => {
    const name = normalizeText(column);
    return normalizedAliases.some((alias) => name === alias || name.includes(alias));
  });
}

function numberValue(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (value === null || value === undefined || value === "") return 0;
  const cleaned = String(value).replace(/,/g, "").trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;

  // Excel date serial number
  if (typeof value === "number" && value > 20000 && value < 80000) {
    const date = new Date(Date.UTC(1899, 11, 30) + value * 86400000);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (value === null || value === undefined || value === "") return null;

  const raw = String(value).trim();
  // dd/mm/yyyy or dd-mm-yyyy
  const match = raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (match) {
    const date = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}


function parseHour(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  // Excel hoặc JavaScript Date
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.getHours();
  }

  // Excel lưu giờ dưới dạng phần thập phân của một ngày
  if (typeof value === "number") {
    if (value >= 0 && value < 1) {
      return Math.floor(value * 24);
    }

    if (Number.isInteger(value) && value >= 0 && value <= 23) {
      return value;
    }

    // Trường hợp số Excel có cả ngày và giờ
    if (value >= 1 && value < 80000) {
      return Math.floor((value % 1) * 24);
    }

    return null;
  }

  const raw = String(value).trim();

  // HH:mm hoặc HH:mm:ss
  const match = raw.match(/(?:^|\s)(\d{1,2}):(\d{2})(?::\d{2})?/);

  if (match) {
    const hour = Number(match[1]);
    const minute = Number(match[2]);

    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      return hour;
    }
  }

  // Chỉ có số giờ: 0, 1, 2 ... 23
  if (/^\d{1,2}$/.test(raw)) {
    const hour = Number(raw);
    return hour >= 0 && hour <= 23 ? hour : null;
  }

  // Định dạng AM/PM
  const ampm = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);

  if (ampm) {
    let hour = Number(ampm[1]);
    const minute = Number(ampm[2]);
    const period = ampm[3].toUpperCase();

    if (hour < 1 || hour > 12 || minute > 59) return null;

    if (period === "AM") {
      hour = hour === 12 ? 0 : hour;
    } else {
      hour = hour === 12 ? 12 : hour + 12;
    }

    return hour;
  }

  return null;
}

function classifyTopic(hashtag) {
  const tags = String(hashtag ?? "").toLowerCase();

  const rules = [
    ["Giải trí", ["giaitri", "funny", "comedy", "humor", "meme", "haihuoc", "entertainment"]],
    ["Âm nhạc", ["music", "nhac", "song", "cover", "dance", "remix", "tiktokmusic"]],
    ["Làm đẹp", ["beauty", "makeup", "skincare", "lamdep", "mypham", "fashion", "outfit"]],
    ["Thể thao", ["sport", "football", "soccer", "gym", "fitness", "thethao", "bongda"]],
    ["Giáo dục", ["education", "learn", "study", "hoctap", "kienthuc", "tutorial", "learnontiktok"]],
    ["Ẩm thực", ["food", "cooking", "recipe", "monngon", "amthuc", "foodtok"]],
    ["Du lịch", ["travel", "tourism", "dulich", "checkin", "travelvlog"]],
    ["Công nghệ", ["tech", "technology", "ai", "coding", "congnghe", "software"]]
  ];

  for (const [topic, keywords] of rules) {
    if (keywords.some((word) => tags.includes(word))) return topic;
  }
  return tags.trim() ? "Khác" : "Không có hashtag";
}

export function processTikTokRows(inputRows) {
  if (!Array.isArray(inputRows) || inputRows.length === 0) {
    throw new Error("Trang tính đầu tiên không có dữ liệu.");
  }

  const columns = Object.keys(inputRows[0] || {});
  const col = {
  views: findColumn(columns, ["So_luot_xem", "Luot_xem", "Views", "View"]),
  likes: findColumn(columns, ["So_luot_thich", "Luot_thich", "Likes", "Like"]),
  comments: findColumn(columns, ["So_luot_binh_luan", "Luot_binh_luan", "Comments", "Comment"]),
  shares: findColumn(columns, ["So_luot_chia_se", "Luot_chia_se", "Shares", "Share"]),
  saves: findColumn(columns, ["So_luot_luu_video", "Luot_luu_video", "Saves", "Save"]),
  duration: findColumn(columns, ["Thoi_luong_video", "Thoi_luong", "Duration", "Video_length"]),
  date: findColumn(columns, ["Ngay_dang", "Ngay_dang_video", "Post_date", "Date", "Ngay"]),

  // CỘT GIỜ ĐĂNG
  time: findColumn(columns, [
    "Thoi_gian_dang",
    "Thoi_gian_dang_video",
    "Gio_dang",
    "Post_time",
    "Posting_time",
    "Time",
    "Hour"
  ]),

  hashtag: findColumn(columns, ["Hashtag", "Hashtags", "The_hashtag"]),
  country: findColumn(columns, ["Quoc_gia", "Country"]),
  creator: findColumn(columns, ["Ten_nguoi_dang", "Nguoi_dang", "Creator", "Username"])
};

  const required = ["views", "likes", "comments", "shares"];
  const missing = required.filter((key) => !col[key]);
  if (missing.length) {
    throw new Error(
      "Không tìm thấy cột bắt buộc: " + missing.join(", ") +
      ". Hãy kiểm tra tên cột lượt xem, lượt thích, bình luận và chia sẻ trong Excel."
    );
  }

  const rows = inputRows
    .filter((row) => Object.values(row).some((v) => v !== null && v !== undefined && v !== ""))
    .map((row, index) => {
      const views = numberValue(row[col.views]);
      const likes = numberValue(row[col.likes]);
      const comments = numberValue(row[col.comments]);
      const shares = numberValue(row[col.shares]);
      const saves = col.saves ? numberValue(row[col.saves]) : 0;
      const engagement = likes + comments + shares;
      const date = col.date ? parseDate(row[col.date]) : null;
      const hour = col.time ? parseHour(row[col.time]) : null;

      return {
        id: index + 1,
        views,
        likes,
        comments,
        shares,
        saves,
        engagement,
        allEngagement: engagement + saves,
        engagementRate: views > 0 ? ((engagement + saves) / views) * 100 : 0,
        duration: col.duration ? numberValue(row[col.duration]) : 0,
        date,
        hour,
        dateKey: date
          ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
          : "Không rõ ngày",
        topic: classifyTopic(col.hashtag ? row[col.hashtag] : ""),
        hashtag: col.hashtag ? String(row[col.hashtag] ?? "") : "",
        country: col.country ? String(row[col.country] ?? "Không rõ") : "Không rõ",
        creator: col.creator ? String(row[col.creator] ?? "") : ""
      };
    });

  const sum = (key) => rows.reduce((total, row) => total + row[key], 0);
  const totalViews = sum("views");
  const totalLikes = sum("likes");
  const totalComments = sum("comments");
  const totalShares = sum("shares");
  const totalSaves = sum("saves");
  const totalEngagement = totalLikes + totalComments + totalShares;

  return {
    rows,
    stats: {
      totalVideos: rows.length,
      totalViews,
      totalLikes,
      totalComments,
      totalShares,
      totalSaves,
      totalEngagement,
      engagementRate: totalViews > 0 ? ((totalEngagement + totalSaves) / totalViews) * 100 : 0
    },
    columns
  };
}
