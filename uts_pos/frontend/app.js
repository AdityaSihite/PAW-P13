const API_URL = "http://127.0.0.1:8000";
let daftarItem = [];
let keranjang = [];

async function muatKategori() {
  const res = await fetch(`${API_URL}/kategori`);
  const data = await res.json();
  const select = document.getElementById("kategori_id");
  select.innerHTML = data.map((k) => `<option value="${k.id}">${k.nama}</option>`).join("");
}

async function muatDaftarItem() {
  const res = await fetch(`${API_URL}/item`);
  daftarItem = await res.json();
  const tbody = document.getElementById("tabel-item");
  tbody.innerHTML = daftarItem
    .map(
      (item) => `
      <tr>
        <td>${item.kode_item}</td>
        <td>${item.nama}</td>
        <td>Rp ${Number(item.harga).toLocaleString("id-ID")}</td>
        <td>${item.stok}</td>
        <td>
          <button class="add-cart" onclick="tambahKeranjang(${item.id})">+ Keranjang</button>
          <button class="danger" onclick="hapusItem(${item.id})">Hapus</button>
        </td>
      </tr>`
    )
    .join("");
}

document.getElementById("form-item").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    kode_item: document.getElementById("kode_item").value,
    nama: document.getElementById("nama").value,
    harga: Number(document.getElementById("harga").value),
    stok: Number(document.getElementById("stok").value),
    kategori_id: Number(document.getElementById("kategori_id").value),
  };
  const res = await fetch(`${API_URL}/item`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    alert(err.detail || "Gagal menyimpan item");
    return;
  }
  e.target.reset();
  await muatDaftarItem();
});

async function hapusItem(id) {
  const res = await fetch(`${API_URL}/item/${id}`, { method: "DELETE" });
  if (res.status === 204) {
    await muatDaftarItem();
  }
}

function tambahKeranjang(id) {
  const item = daftarItem.find((i) => i.id === id);
  if (!item) return;
  const ada = keranjang.find((k) => k.id === id);
  if (ada) {
    ada.qty += 1;
  } else {
    keranjang.push({ ...item, qty: 1 });
  }
  renderKeranjang();
}

function renderKeranjang() {
  const ul = document.getElementById("keranjang-list");
  ul.innerHTML = keranjang
    .map((k) => `<li>${k.nama} x ${k.qty} = Rp ${(k.harga * k.qty).toLocaleString("id-ID")}</li>`)
    .join("");
  hitungTotal();
}

function hitungTotal() {
  const subtotal = keranjang.reduce((sum, k) => sum + Number(k.harga) * k.qty, 0);
  const promo = document.getElementById("kode-promo").value.trim().toUpperCase();
  const diskon = promo === "HEMAT10" ? subtotal * 0.1 : 0;
  const total = subtotal - diskon;
  const bayar = Number(document.getElementById("uang-bayar").value || 0);
  const kembalian = bayar >= total ? bayar - total : 0;

  document.getElementById("subtotal").textContent = `Rp ${subtotal.toLocaleString("id-ID")}`;
  document.getElementById("diskon").textContent = `Rp ${diskon.toLocaleString("id-ID")}`;
  document.getElementById("total-bayar").textContent = `Rp ${total.toLocaleString("id-ID")}`;
  document.getElementById("kembalian").textContent = `Rp ${kembalian.toLocaleString("id-ID")}`;
}

muatKategori();
muatDaftarItem();