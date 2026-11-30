# Computer Explorer LMS — Supabase connected starter

Projek ini telah disambungkan kepada projek Supabase berikut:
- Project ref: `jncregajgtwdjyhaspok`
- Project URL: `https://jncregajgtwdjyhaspok.supabase.co`
- Region: Singapore (`ap-southeast-1`)
- Plan organisasi semasa: Free

## Teknologi
- HTML, CSS, JavaScript
- Supabase Auth + PostgreSQL + Row Level Security
- GitHub Pages untuk hosting frontend statik

## Status backend
Database telah dicipta dan disahkan. Jadual `profiles`, `courses`, `modules`, `quiz_attempts`, `activity_submissions`, dan `module_progress` telah diwujudkan. Row Level Security aktif untuk semua jadual. Security advisor tidak melaporkan isu.

`config.js` telah diisi dengan URL projek dan publishable key. Publishable key memang untuk frontend; jangan masukkan service-role/secret key.

## Terbitkan website
1. Muat naik semua fail ke repository GitHub.
2. Dalam repository, buka Settings > Pages.
3. Pilih Deploy from a branch, branch `main`, folder `/root`, kemudian Save.
4. Gunakan URL GitHub Pages yang diberikan.

## Daftar pelajar dan guru
- Pendaftaran terbuka mencipta akaun dengan role `student` secara automatik.
- Untuk akaun guru, daftar akaun menggunakan e-mel guru dahulu. Kemudian jalankan SQL ini di Supabase SQL Editor dengan alamat e-mel sebenar:

```sql
update public.profiles
set role = 'teacher'
where id = (select id from auth.users where email = 'guru@institusi.edu.my');
```

Jangan dedahkan `service_role` key. Jangan membenarkan pengguna awam memilih role guru sendiri.

## Ujian
- Buka website dan daftar akaun pelajar.
- Sahkan e-mel jika pengesahan e-mel diaktifkan.
- Log masuk, jawab kuiz dan semak laporan.
- Daftar akaun guru berasingan, tetapkan role melalui SQL, kemudian log masuk untuk melihat laporan kelas.

## Nota kos dan had
Sasaran projek ini ialah kos langganan RM0 menggunakan pelan percuma. Pelan percuma mempunyai had penggunaan, dan projek Supabase percuma boleh dijeda apabila tidak aktif. Semak kuota semasa di dashboard Supabase. Domain tersuai, kapasiti tambahan atau penggunaan melebihi kuota mungkin memerlukan bayaran.

## Skop semasa
Starter ini menyediakan UI, auth wiring, simpanan keputusan kuiz, dan laporan percubaan kuiz. Pengurusan kandungan guru, upload bahan PDF/video, dan rekod automatik kemajuan modul masih perlu dibangunkan lanjut sebelum digunakan sebagai LMS produksi penuh.
