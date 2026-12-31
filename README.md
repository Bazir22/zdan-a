# Zdan A

Google Çeviri benzeri, modern ve sade bir web uygulaması yap.
Sol kutuda "İstanbul Türkçesi" metin girişi, sağ kutuda çevrilmiş çıktı alanı olsun.
Üstte sağ kutu için il/ağız seçici dropdown olsun: "Kastamonu", "Siirt", "Karadeniz", "Ege".
Şimdilik gerçek API bağlama; seçilen ile göre basit kural tabanlı mock çeviri yapsın (örneğin birkaç kelime değiştirip sonuna yöre notu eklesin).
Sağ kutunun altında "Seslendir" butonu olsun ve tarayıcının Web Speech API (speechSynthesis, tr-TR) ile çıktıyı okusun.
Ayrıca "Kopyala" ve "Temizle" butonları ekle. Mobil uyumlu olsun.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://zdan-a.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/226107b8-dbda-4341-98d1-531b28dd461b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
