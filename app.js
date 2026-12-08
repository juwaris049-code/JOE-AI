const form = document.getElementById("editForm");
const imageInput = document.getElementById("imageInput");
const promptInput = document.getElementById("prompt");
const preview = document.getElementById("preview");
const uploadTitle = document.getElementById("uploadTitle");
const uploadHint = document.getElementById("uploadHint");
const message = document.getElementById("message");
const submitButton = document.getElementById("submitButton");
const buttonText = document.getElementById("buttonText");
const spinner = document.getElementById("spinner");
const resultSection = document.getElementById("resultSection");
const resultImage = document.getElementById("resultImage");
const downloadButton = document.getElementById("downloadButton");

let previewUrl = null;

imageInput.addEventListener("change", () => {
  const file = imageInput.files?.[0];
  message.textContent = "";
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    imageInput.value = "";
    message.textContent = "Ukuran gambar maksimal 10 MB.";
    return;
  }
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  preview.hidden = false;
  uploadTitle.textContent = file.name;
  uploadHint.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
});

promptInput.addEventListener("input", () => {
  document.getElementById("charCount").textContent = promptInput.value.length;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  resultSection.hidden = true;

  const file = imageInput.files?.[0];
  const prompt = promptInput.value.trim();
  if (!file) return message.textContent = "Pilih gambar terlebih dahulu.";
  if (!prompt) return message.textContent = "Tuliskan instruksi edit gambar.";

  const data = new FormData();
  data.append("image", file);
  data.append("prompt", prompt);

  submitButton.disabled = true;
  buttonText.textContent = "Sedang memproses gambar...";
  spinner.hidden = false;

  try {
    const response = await fetch("/api/edit", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Gagal memproses gambar.");

    resultImage.src = result.image;
    downloadButton.href = result.image;
    resultSection.hidden = false;
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    message.textContent = error.message || "Terjadi kesalahan. Silakan coba lagi.";
  } finally {
    submitButton.disabled = false;
    buttonText.textContent = "✨ Edit gambar dengan AI";
    spinner.hidden = true;
  }
});