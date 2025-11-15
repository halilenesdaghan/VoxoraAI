# VoxoraAI

Voxora AI, otomotiv yetkili servisleri için geliştirilmiş, Türkçe konuşan yapay zekâ tabanlı bir SaaS Call Center çözümüdür.

## 🚀 Özellikler

- **Multi-tenant SaaS Mimarisi**: Birden fazla yetkili servis/bayi aynı altyapıyı kullanabilir
- **ElevenLabs Entegrasyonu**: Yapay zeka destekli çağrı yönetimi
- **Intent Tabanlı İşlem Akışı**: Otomatik randevu, şikayet, bilgi talebi yönetimi
- **Akıllı Transfer**: Yanlış anlama veya agresif dil tespitinde otomatik insan operatöre yönlendirme
- **Kapsamlı API**: RESTful API ile tüm operasyonlar
- **Güvenlik**: JWT tabanlı kimlik doğrulama, rol bazlı yetkilendirme
- **Ölçeklenebilir**: PostgreSQL veritabanı, production-ready yapı

## 🛠️ Teknoloji Stack

- **Backend**: Node.js + TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Veritabanı**: PostgreSQL
- **Auth**: JWT (jsonwebtoken + bcrypt)
- **Validation**: Zod
- **Logger**: Winston
- **Security**: Helmet, CORS, Rate Limiting

## 📋 Gereksinimler

- Node.js >= 18.0.0
- PostgreSQL >= 14
- npm >= 9.0.0

## 🔧 Kurulum

### 1. Repository'yi klonlayın

```bash
git clone <repository-url>
cd VoxoraAI
```

### 2. Bağımlılıkları yükleyin

```bash
npm install
```

### 3. Ortam değişkenlerini ayarlayın

`.env.example` dosyasını kopyalayarak `.env` oluşturun:

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin ve değerleri doldurun:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://username:password@localhost:5432/voxora_db"
JWT_SECRET=your-super-secret-jwt-key
ELEVENLABS_API_KEY=your-elevenlabs-api-key
```

### 4. Veritabanını oluşturun

PostgreSQL'de veritabanı oluşturun:

```sql
CREATE DATABASE voxora_db;
```

### 5. Prisma migration'ları çalıştırın

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 6. Sunucuyu başlatın

**Development mode:**

```bash
npm run dev
```

**Production build:**

```bash
npm run build
npm start
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışacaktır.

## 📁 Proje Yapısı

```
VoxoraAI/
├── prisma/
│   └── schema.prisma          # Veritabanı şeması
├── src/
│   ├── config/                # Konfigürasyon dosyaları
│   │   ├── database.ts
│   │   └── env.ts
│   ├── controllers/           # Request handler'lar
│   │   ├── auth.controller.ts
│   │   ├── tenant.controller.ts
│   │   ├── branch.controller.ts
│   │   ├── call.controller.ts
│   │   ├── appointment.controller.ts
│   │   ├── ticket.controller.ts
│   │   └── car.controller.ts
│   ├── services/              # İş mantığı katmanı
│   │   ├── auth.service.ts
│   │   ├── tenant.service.ts
│   │   ├── branch.service.ts
│   │   ├── call.service.ts
│   │   ├── appointment.service.ts
│   │   ├── ticket.service.ts
│   │   ├── car.service.ts
│   │   └── elevenlabs.service.ts
│   ├── routes/                # API route tanımları
│   │   ├── auth.routes.ts
│   │   ├── tenant.routes.ts
│   │   ├── branch.routes.ts
│   │   ├── call.routes.ts
│   │   ├── appointment.routes.ts
│   │   ├── ticket.routes.ts
│   │   └── car.routes.ts
│   ├── middleware/            # Express middleware'ler
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── validate.ts
│   ├── utils/                 # Yardımcı fonksiyonlar
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   ├── jwt.ts
│   │   └── bcrypt.ts
│   ├── types/                 # TypeScript type tanımları
│   │   └── index.ts
│   ├── app.ts                 # Express app konfigürasyonu
│   └── server.ts              # HTTP server başlatma
├── .env.example               # Örnek environment dosyası
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🔐 API Endpoints

### Health Check

```
GET /health
```

### Authentication

```
POST /api/v1/auth/login         # Kullanıcı girişi
POST /api/v1/auth/register      # Yeni kullanıcı kaydı
```

### Tenants (Yetkili Servisler)

```
GET    /api/v1/tenants          # Tüm tenantları listele (ADMIN)
GET    /api/v1/tenants/:id      # Tenant detayı
POST   /api/v1/tenants          # Yeni tenant oluştur (ADMIN)
PUT    /api/v1/tenants/:id      # Tenant güncelle (ADMIN)
DELETE /api/v1/tenants/:id      # Tenant sil (ADMIN)
```

### Branches (Şubeler)

```
GET    /api/v1/branches         # Tüm şubeleri listele
GET    /api/v1/branches/:id     # Şube detayı
POST   /api/v1/branches         # Yeni şube oluştur (ADMIN)
PUT    /api/v1/branches/:id     # Şube güncelle (ADMIN)
DELETE /api/v1/branches/:id     # Şube sil (ADMIN)
```

### Calls (Çağrılar)

```
POST /api/v1/calls/start           # Çağrı başlat
POST /api/v1/calls/message         # Mesaj işle
POST /api/v1/calls/end             # Çağrıyı sonlandır
POST /api/v1/calls/transfer        # İnsan operatöre aktar
POST /api/v1/calls/callbacks       # Callback kaydı oluştur
GET  /api/v1/calls                 # Çağrıları listele (Auth)
GET  /api/v1/calls/:id             # Çağrı detayı (Auth)
GET  /api/v1/calls/:id/transcript  # Çağrı transcript'i (Auth)
```

### Appointments (Randevular)

```
GET    /api/v1/appointments        # Randevuları listele
GET    /api/v1/appointments/:id    # Randevu detayı
POST   /api/v1/appointments        # Randevu oluştur
PUT    /api/v1/appointments/:id    # Randevu güncelle
POST   /api/v1/appointments/:id/cancel  # Randevu iptal et
DELETE /api/v1/appointments/:id    # Randevu sil (ADMIN)
```

### Tickets (Şikayetler)

```
GET    /api/v1/tickets          # Şikayetleri listele
GET    /api/v1/tickets/:id      # Şikayet detayı
POST   /api/v1/tickets          # Şikayet oluştur
PUT    /api/v1/tickets/:id      # Şikayet güncelle
DELETE /api/v1/tickets/:id      # Şikayet sil (ADMIN)
```

### Car Offers (Araç Teklifleri)

```
GET    /api/v1/cars              # Araçları listele
GET    /api/v1/cars/search       # Araç ara
GET    /api/v1/cars/:id          # Araç detayı
POST   /api/v1/cars              # Araç ekle (ADMIN/OPERATOR)
PUT    /api/v1/cars/:id          # Araç güncelle (ADMIN/OPERATOR)
DELETE /api/v1/cars/:id          # Araç sil (ADMIN)
```

## 🔑 Kullanıcı Rolleri

- **ADMIN**: Tam yetki (tenant/branch/user yönetimi)
- **OPERATOR**: Operasyon yetkileri (çağrı, randevu, şikayet yönetimi)
- **VIEWER**: Sadece okuma yetkisi

## 🧪 API Kullanım Örnekleri

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Çağrı Başlatma

```bash
curl -X POST http://localhost:3000/api/v1/calls/start \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": "uuid-here",
    "callerPhone": "05551234567",
    "callerName": "Ahmet Yılmaz"
  }'
```

### Mesaj Gönderme

```bash
curl -X POST http://localhost:3000/api/v1/calls/message \
  -H "Content-Type: application/json" \
  -d '{
    "callId": "call-uuid-here",
    "message": "Randevu almak istiyorum"
  }'
```

## 🔄 Intent Türleri

Sistem aşağıdaki intent'leri otomatik tespit eder:

- `APPOINTMENT_CREATE`: Randevu oluşturma
- `APPOINTMENT_UPDATE`: Randevu güncelleme
- `APPOINTMENT_CANCEL`: Randevu iptal
- `INFO_GENERAL`: Genel bilgi (çalışma saatleri, adres)
- `COMPLAINT_CREATE`: Şikayet oluşturma
- `NEW_CAR_PRICE_STOCK`: Yeni araç fiyat/stok bilgisi
- `HUMAN_HANDOVER`: İnsan operatöre aktarma
- `UNKNOWN`: Anlaşılmadı

## 🛡️ Güvenlik Özellikleri

- **JWT Authentication**: Token tabanlı kimlik doğrulama
- **Password Hashing**: Bcrypt ile şifre hashleme
- **Rate Limiting**: IP bazlı istek sınırlama
- **CORS**: Cross-origin resource sharing
- **Helmet**: HTTP header güvenliği
- **Input Validation**: Zod ile request validasyonu
- **SQL Injection Protection**: Prisma ORM ile

## 📊 Veritabanı Modelleri

- **Tenant**: Yetkili servis/bayi
- **Branch**: Şube bilgileri
- **User**: Kullanıcılar
- **Call**: Çağrı kayıtları
- **Transcript**: Konuşma kayıtları
- **Appointment**: Randevular
- **Ticket**: Şikayetler
- **CarOffer**: Araç teklifleri
- **CallbackRequest**: Geri arama talepleri
- **IntentStatistics**: İstatistikler

## 🔧 Geliştirme

### Linting

```bash
npm run lint
```

### Formatting

```bash
npm run format
```

### Prisma Studio (DB GUI)

```bash
npm run prisma:studio
```

## 📝 TODO / İyileştirmeler

- [ ] Unit testler (Jest)
- [ ] Integration testler
- [ ] API dokümantasyonu (Swagger/OpenAPI)
- [ ] WebSocket desteği (real-time updates)
- [ ] Transcript otomatik silme cron job
- [ ] Email bildirimleri
- [ ] SMS entegrasyonu
- [ ] Admin panel (frontend)
- [ ] Analytics dashboard
- [ ] Multi-language support

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

MIT License

## 📞 İletişim

Proje hakkında sorularınız için issue açabilirsiniz.

---

**Voxora AI** - AI-Powered Call Center for Automotive Industry 🚗🤖
