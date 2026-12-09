# AI Multi-Diagnosis

**Project Glen Vian Agus Cahya Tarigan**

Aplikasi web klasifikasi citra berbasis **Convolutional Neural Network (CNN)** yang berjalan **100% langsung di browser (*On-Device AI*)** menggunakan **ONNX Runtime Web**, tanpa memerlukan server backend dan menjaga privasi citra pengguna.

## Modul Diagnosis

| Modul | Domain Citra | Input | Kelas | Ukuran Model (ONNX) |
| :--- | :--- | :---: | :---: | :---: |
| **Pneumonia Detection** | Chest X-Ray Paru-paru | `150×150×1` (Grayscale) | 2 Kelas (Binary) | 4,76 MB |
| **Diabetic Retinopathy** | Fundus Retina Mata | `224×224×3` (RGB) | 5 Stadium Keparahan | 7,76 MB |
| **PlantVillage Disease** | Foto Daun Tanaman | `128×128×3` (RGB) | 38 Kelas (14 Spesies) | 5,67 MB |

## Teknologi
- **Model AI:** TensorFlow / Keras 3 CNN → diekspor ke **ONNX** (opset 15)
- **Browser Inference:** ONNX Runtime Web (WebAssembly) + HTML5 Canvas preprocessing
- **Frontend:** Clean minimalist HTML5, CSS3, Vanilla JavaScript
- **Hosting:** Vercel Static Deployment

## Menjalankan Secara Lokal
```bash
python -m http.server 8000
```
Lalu buka `http://127.0.0.1:8000` di browser.

> *Disclaimer: Hasil analisis AI bersifat pendukung keputusan / edukasi dan bukan pengganti pemeriksaan dokter maupun ahli agronomi.*
