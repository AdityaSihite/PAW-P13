"use client";

import { useRef, useState } from "react";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("akademik");
  const [poinEdit, setPoinEdit] = useState([]);
  const [adaHasil, setAdaHasil] = useState(false);
  const controllerRef = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    setGalat("");
    setAdaHasil(false);
    setMemuat(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const res = await fetch("http://127.0.0.1:8001/ringkas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (res.status === 502) {
        throw new Error("Galat 502 Bad Gateway: Layanan AI mengembalikan format tidak valid atau tidak merespons.");
      }
      if (res.status === 422) {
        throw new Error("Teks masukan harus antara 50 hingga 4400 karakter.");
      }
      if (!res.ok) {
        throw new Error("Permintaan gagal dengan kode status " + res.status + ".");
      }

      const data = await res.json();
      setKategori(data.kategori || "akademik");
      setPoinEdit(Array.isArray(data.poin) ? data.poin : []);
      setAdaHasil(true);
    } catch (err) {
      if (err.name === "AbortError") {
        setGalat("Permintaan ringkasan dibatalkan oleh pengguna.");
      } else {
        setGalat(err.message || "Gagal terhubung ke server FastAPI. Pastikan backend menyala.");
      }
    } finally {
      setMemuat(false);
      controllerRef.current = null;
    }
  }

  function handleBatalkan() {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  }

  function ubahPoin(idx, nilaiBaru) {
    setPoinEdit((prev) => prev.map((item, i) => (i === idx ? nilaiBaru : item)));
  }

  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks-pengumuman" style={{ display: "block", marginBottom: 6 }}>
          Teks Pengumuman (50 – 4400 karakter)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel teks pengumuman kampus minimal 50 karakter di sini..."
          style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
        />

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button type="submit" disabled={memuat} style={{ padding: "8px 16px" }}>
            {memuat ? "Memproses..." : "Ringkas"}
          </button>

          {memuat && (
            <button type="button" onClick={handleBatalkan} style={{ padding: "8px 16px" }}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p style={{ marginTop: 12, color: "#0369a1" }}>
          Sedang meringkas pengumuman... (perkiraan waktu: sekitar 2–5 detik)
        </p>
      )}

      {galat && (
        <div
          role="alert"
          style={{
            marginTop: 14,
            padding: 12,
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: 6,
          }}
        >
          {galat}
        </div>
      )}

      {adaHasil && (
        <section
          style={{
            marginTop: 20,
            padding: 16,
            border: "1px solid #cbd5e1",
            borderRadius: 8,
            background: "#f8fafc",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span
              style={{
                background: "#dbeafe",
                color: "#1e40af",
                padding: "2px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Dibuat AI
            </span>
            <small>Silakan periksa dan edit hasil ringkasan di bawah ini sebelum digunakan.</small>
          </div>

          <label style={{ display: "block", marginBottom: 8 }}>
            Kategori (dapat diedit):
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              style={{ marginLeft: 8, padding: 4 }}
            >
              <option value="akademik">akademik</option>
              <option value="keuangan">keuangan</option>
              <option value="kegiatan">kegiatan</option>
              <option value="umum">umum</option>
            </select>
          </label>

          {poinEdit.map((item, idx) => (
            <div key={idx} style={{ marginBottom: 8 }}>
              <label style={{ display: "block", fontSize: 13 }}>Poin {idx + 1} (dapat diedit):</label>
              <textarea
                rows={2}
                value={item}
                onChange={(e) => ubahPoin(idx, e.target.value)}
                style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
              />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}