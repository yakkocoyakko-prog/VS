import React, { useMemo, useState } from "react";

function getNameFromFile(file) {
  return file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[0-9０-９]+$/, "");
}

export default function App() {
  const [db, setDb] = useState([]);
  const [leftImages, setLeftImages] = useState([]);
  const [rightImages, setRightImages] = useState([]);
  const [query, setQuery] = useState("");

  // ✅ 軽量：Base64にしない
  const loadFiles = (e) => {
    const files = Array.from(e.target.files || []); //.slice(0, 30); // ← 制限

    const grouped = {};

    files.forEach((file) => {
      const name = getNameFromFile(file);
      const url = URL.createObjectURL(file); // ✅ 軽い

      if (!grouped[name]) grouped[name] = [];
      if (grouped[name].length < 2) {
        grouped[name].push(url);
      }
    });

    const newData = Object.keys(grouped).map((key) => ({
      name: key,
      images: grouped[key],
    }));

    setDb((prev) => [...prev, ...newData]);
  };

  // 検索
  const searchResults = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return [];
    return db.filter((item) =>
      item.name.toLowerCase().includes(q)
    );
  }, [query, db]);

  const parseVS = (txt) => {
    const parts = txt.split(/vs|VS|ｖｓ/);
    if (parts.length === 2) {
      return { left: parts[0].trim(), right: parts[1].trim() };
    }
    return null;
  };

  // VS自動
  const handleVS = () => {
    const r = parseVS(query);
    if (!r) return;

    const left = db.find((i) => i.name === r.left);
    const right = db.find((i) => i.name === r.right);

    if (left) {
      setLeftImages(left.images.map((src) => ({ src, name: left.name })));
    }
    if (right) {
      setRightImages(right.images.map((src) => ({ src, name: right.name })));
    }
  };

  // 追加
  const addLeft = (item) => {
    setLeftImages((prev) =>
      [...prev, ...item.images.map((src) => ({ src, name: item.name }))].slice(0, 2)
    );
  };

  const addRight = (item) => {
    setRightImages((prev) =>
      [...prev, ...item.images.map((src) => ({ src, name: item.name }))].slice(0, 2)
    );
  };

  // 削除
  const removeLeft = (index) => {
    setLeftImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeRight = (index) => {
    setRightImages((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div style={{ padding: 20, background: "#0f172a", color: "white", minHeight: "100vh" }}>

      <h2>📁 フォルダ読み込み</h2>
      <input type="file" webkitdirectory="true" multiple onChange={loadFiles} />

      <h2>🔍 検索</h2>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ padding: 6, width: 300, borderRadius: 8 }}
      />
      <button style={{ marginLeft: 10 }} onClick={handleVS}>
        VSセット
      </button>

      <div>
        {searchResults.map((item) => (
          <div key={item.name} style={{ margin: 10 }}>
            <b>{item.name}</b>
            <div>
              <button onClick={() => addLeft(item)}>左</button>
              <button onClick={() => addRight(item)}>右</button>
            </div>
          </div>
        ))}
      </div>

      <h2>🔥 VS</h2>

      <div style={{ display: "flex", gap: 40, alignItems: "center" }}>

        {/* 左 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {leftImages.map((img, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <b>{img.name}</b>
              <img src={img.src} style={{ width: 500 }} />
              <br />
              <button onClick={() => removeLeft(i)}>削除</button>
            </div>
          ))}
        </div>

        <h1 style={{ fontSize: 40 }}>VS</h1>

        {/* 右 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {rightImages.map((img, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <b>{img.name}</b>
              <img src={img.src} style={{ width: 500 }} />
              <br />
              <button onClick={() => removeRight(i)}>削除</button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}