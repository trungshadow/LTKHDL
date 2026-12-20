
import React, { useMemo, useState } from "react";

const splitText = (text, maxLength = 2500) => {
  const paragraphs = String(text || "").split(/\n+/);
  const chunks = [];
  let current = "";

  paragraphs.forEach((paragraph) => {
    const value = paragraph.trim();
    if (!value) return;

    if (value.length > maxLength) {
      if (current) {
        chunks.push(current);
        current = "";
      }

      for (let i = 0; i < value.length; i += maxLength) {
        chunks.push(value.slice(i, i + maxLength));
      }
      return;
    }

    if ((current + "\n\n" + value).length > maxLength) {
      if (current) chunks.push(current);
      current = value;
    } else {
      current = current ? current + "\n\n" + value : value;
    }
  });

  if (current) chunks.push(current);
  return chunks;
};

export default function AIPresenter({ data }) {
  const [presentation, setPresentation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chunkIndex, setChunkIndex] = useState(0);

  // Trạng thái tạo giọng đọc
  const [speechLoading, setSpeechLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");

  const chunks = useMemo(
    () => splitText(presentation),
    [presentation]
  );

  // Tạo bài thuyết trình bằng Gemini
  const generatePresentation = async () => {
    setLoading(true);
    setError("");
    setPresentation("");
    setChunkIndex(0);
    setAudioUrl("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/ai/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            data,
            topic: "Phân tích dữ liệu TikTok Việt Nam bằng trực quan hóa 3D",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          result.error ||
          "Không thể tạo bài thuyết trình."
        );
      }

      if (!result.presentation) {
        throw new Error("Gemini không trả về nội dung thuyết trình.");
      }

      setPresentation(result.presentation);
    } catch (err) {
      setError(
        err.message ||
        "Không kết nối được máy chủ. Hãy kiểm tra Backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Tạo giọng đọc Edge TTS cho phần đang chọn
  const generateSpeech = async () => {
    if (!chunks.length) {
      setError("Bạn cần tạo bài thuyết trình trước.");
      return;
    }

    setSpeechLoading(true);
    setError("");
    setAudioUrl("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/tts/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: chunks[chunkIndex],
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          result.error ||
          "Không thể tạo giọng đọc."
        );
      }

      if (!result.audioUrl) {
        throw new Error("Backend không trả về đường dẫn âm thanh.");
      }

      setAudioUrl(
        `http://localhost:5000${result.audioUrl}`
      );
    } catch (err) {
      setError(
        err.message ||
        "Không thể kết nối dịch vụ tạo giọng đọc."
      );
    } finally {
      setSpeechLoading(false);
    }
  };

  // Nghe bằng Google Translate
  const openGoogleTranslate = () => {
    if (!chunks.length) {
      setError("Bạn cần tạo bài thuyết trình trước.");
      return;
    }

    const textToRead = chunks[chunkIndex];

    const url =
      "https://translate.google.com/?sl=vi&tl=vi&text=" +
      encodeURIComponent(textToRead) +
      "&op=translate";

    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Sao chép bài thuyết trình
  const copyPresentation = async () => {
    try {
      await navigator.clipboard.writeText(presentation);
      alert("Đã sao chép toàn bộ bài thuyết trình.");
    } catch {
      setError(
        "Không thể sao chép tự động. Bạn hãy bôi đen văn bản và sao chép."
      );
    }
  };

  // Tải bài thuyết trình TXT
  const downloadPresentation = () => {
    if (!presentation) {
      setError("Chưa có nội dung để tải xuống.");
      return;
    }

    const blob = new Blob(
      ["\uFEFF", presentation],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Bai_thuyet_trinh_TikTok3D.txt";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Tải file MP3
  const downloadAudio = async () => {
    if (!audioUrl) return;

    try {
      const response = await fetch(audioUrl);

      if (!response.ok) {
        throw new Error("Không thể tải file MP3.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `TikTok3D_GiongDoc_Phan_${chunkIndex + 1}.mp3`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Tải file MP3 thất bại.");
    }
  };

  // Chuyển phần và xóa âm thanh cũ
  const changeChunk = (nextIndex) => {
    setChunkIndex(nextIndex);
    setAudioUrl("");
    setError("");
  };

  return (
    <div className="ai-presenter">

      {/* Tạo bài thuyết trình */}
      <div className="ai-presenter-actions">
        <button
          type="button"
          onClick={generatePresentation}
          disabled={loading || !data || data.length === 0}
        >
          {loading
            ? "Đang tạo bài..."
            : "Tạo bài thuyết trình bằng AI"}
        </button>
      </div>

      {loading && (
        <p>
          Gemini đang phân tích dữ liệu và soạn bài thuyết trình...
        </p>
      )}

      {error && (
        <p role="alert" style={{ color: "#dc2626" }}>
          {error}
        </p>
      )}

      {presentation && (
        <div className="ai-presentation-result">

          <h3>Bài thuyết trình do AI tạo</h3>

          {/* Nội dung bài thuyết trình */}
          <div
            className="ai-presentation-text"
            style={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.8,
              padding: "16px",
              borderRadius: "10px",
              background: "rgba(127, 127, 127, 0.08)",
              maxHeight: "500px",
              overflowY: "auto",
            }}
          >
            {presentation}
          </div>

          {/* Các chức năng văn bản */}
          <div
            className="ai-presenter-actions"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "16px",
              alignItems: "center",
            }}
          >
            <button
              type="button"
              onClick={openGoogleTranslate}
            >
              Nghe bằng Google
            </button>

            <button
              type="button"
              onClick={copyPresentation}
            >
              Sao chép bài thuyết trình
            </button>

            <button
              type="button"
              onClick={downloadPresentation}
            >
              Tải bài thuyết trình (.txt)
            </button>
          </div>

          {/* Chọn phần thuyết trình */}
          {chunks.length > 1 && (
            <div style={{ marginTop: "18px" }}>

              <p>
                Bài thuyết trình có {chunks.length} phần.
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  disabled={chunkIndex === 0}
                  onClick={() => changeChunk(chunkIndex - 1)}
                >
                  Phần trước
                </button>

                <span>
                  Phần {chunkIndex + 1} / {chunks.length}
                </span>

                <button
                  type="button"
                  disabled={chunkIndex === chunks.length - 1}
                  onClick={() => changeChunk(chunkIndex + 1)}
                >
                  Phần tiếp theo
                </button>
              </div>
            </div>
          )}

          {/* AI tạo giọng nói */}
          <div
            style={{
              marginTop: "24px",
              padding: "18px",
              borderRadius: "12px",
              background: "rgba(127, 127, 127, 0.08)",
            }}
          >
            <h3>AI thuyết trình bằng giọng nói</h3>

            <p>
              Giọng đọc tiếng Việt nữ - HoaiMyNeural
            </p>

            <button
              type="button"
              onClick={generateSpeech}
              disabled={speechLoading}
            >
              {speechLoading
                ? "Đang tạo giọng đọc..."
                : audioUrl
                  ? "Tạo lại giọng đọc"
                  : "Tạo giọng đọc AI"}
            </button>

            {speechLoading && (
              <p>
                AI đang chuyển văn bản thành giọng nói. Vui lòng chờ...
              </p>
            )}

            {audioUrl && (
              <div style={{ marginTop: "16px" }}>

                <p>
                  <strong>
                    Đã tạo giọng đọc phần {chunkIndex + 1}.
                  </strong>
                </p>

                <audio
                  controls
                  preload="metadata"
                  src={audioUrl}
                  style={{
                    width: "100%",
                    maxWidth: "500px",
                    display: "block",
                    marginBottom: "12px",
                  }}
                >
                  Trình duyệt không hỗ trợ phát âm thanh.
                </audio>

                <button
                  type="button"
                  onClick={downloadAudio}
                >
                  Tải giọng đọc MP3
                </button>

              </div>
            )}

            <p style={{ fontSize: "13px", opacity: 0.75 }}>
              Nếu bài thuyết trình có nhiều phần, hãy chọn phần
              muốn nghe rồi tạo giọng đọc cho phần đó.
            </p>
          </div>

        </div>
      )}
    </div>
  );
}
