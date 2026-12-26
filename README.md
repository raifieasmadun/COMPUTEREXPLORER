# COMPUTER EXPLORER LMS VERSION 2.0

Starter projek React + Vite + Supabase untuk diterbitkan melalui GitHub Pages.

## 1. Keperluan
- Node.js 20 atau lebih baharu
- Akaun GitHub
- Projek Supabase

## 2. Sediakan Supabase
1. Buka projek Supabase anda.
2. Pergi ke **SQL Editor**.
3. Buka fail `supabase/schema.sql`, salin keseluruhan kandungan dan jalankan.
4. Di **Authentication > Providers**, pastikan Email diaktifkan.
5. Daftarkan akaun pengguna melalui aplikasi. Akaun baharu secara lalai menjadi `student`.
6. Untuk menjadikan akaun pensyarah, dapatkan UUID pengguna daripada Authentication > Users, kemudian jalankan arahan SQL contoh di hujung `schema.sql`.
7. Jangan sekali-kali letakkan `service_role` key dalam aplikasi web.

## 3. Tetapkan sambungan
1. Salin `.env.example` kepada `.env`.
2. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan URL dan publishable/anon key daripada Project Settings > API.
3. Jangan masukkan `service_role` key.

## 4. Jalankan di komputer
```bash
npm install
npm run dev
```
Buka alamat tempatan yang dipaparkan oleh Vite.

## 5. Muat naik ke GitHub
1. Cipta repository bernama **COMPUTEREXPLORER**.
2. Muat naik semua kandungan folder projek ini ke repository (bukan folder ZIP luarnya).
3. Pastikan branch utama bernama `main`.
4. Buka **Settings > Pages** dan pilih **GitHub Actions** sebagai Build and deployment source.
5. Setiap `git push` ke `main` akan membina dan menerbitkan laman secara automatik.

URL sasaran: https://raifieasmadun.github.io/COMPUTEREXPLORER/

## 6. Nota penting
- `vite.config.js` telah ditetapkan kepada `/COMPUTEREXPLORER/`. Jika nama repository berubah, ubah nilai `base`.
- GitHub Pages ialah hosting statik. Nilai `.env` tidak boleh disimpan sebagai rahsia pada frontend; URL projek dan anon/publishable key memang digunakan di sisi klien. Keselamatan data mesti bergantung pada Supabase Auth dan RLS.
- GitHub Actions ini membina aplikasi. Untuk menggunakan Supabase pada laman yang telah diterbitkan, masukkan URL dan anon/publishable key ke dalam kod konfigurasi persekitaran sebelum build atau tetapkan proses build secrets/variables di GitHub Actions.
- Rangka kerja awal ini menyediakan login, kawalan laluan mengikut peranan, paparan dashboard, senarai modul/tugasan dan asas pengurusan. Fungsi muat naik fail, semakan tugasan, pemarkahan, laporan penuh dan carta kemajuan perlu disambungkan pada komponen seterusnya.
- Tiada modul kuiz atau peperiksaan dalam reka bentuk ini.
