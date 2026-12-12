# 🏛️ Yazılım Standartları ve Kodlama Kuralları (Software Architecture Standards)

Bu proje üzerinde çalışırken aşağıdaki mimari standartlara, tasarım kalıplarına ve temiz kod ilkelerine kesinlikle uyulmalıdır:

## 1. SOLID Prensipleri
- **Single Responsibility (SRP):** Her sınıf, fonksiyon ve dosya yalnızca tek bir sorumluluğa sahip olmalıdır. Bir dosyaya birden fazla modül veya alakasız iş mantığı yığılmamalıdır.
- **Open/Closed (OCP):** Bileşenler genişletilmeye açık, doğrudan değiştirilmeye kapalı olacak şekilde soyutlanmalıdır.
- **Liskov Substitution & Interface Segregation:** İhtiyaç halinde küçük ve amaca yönelik arayüzler/kontratlar tercih edilmelidir.
- **Dependency Inversion (DIP):** Üst seviye modüller alt seviye detaylara doğrudan bağımlı olmamalıdır.

## 2. Spagetti Koddan ve Mega Dosyalardan Kaçınma
- 500-1000 satırı aşan, birden fazla görevi üstlenen "God Object" veya mega dosyalardan kaçınılmalıdır.
- İş mantığı (logic), veri modelleri (models), kullanıcı arayüzü (views/DOM) ve yardımcı servisler (utilities/engines) net bir şekilde ayrılmalıdır.
- Fonksiyonlar kısa, tek bir işi iyi yapan ve yan etkileri (side-effects) en aza indirilmiş olmalıdır.

## 3. Gereksiz Kod Yazımından Kaçınma (KISS & YAGNI)
- Henüz ihtiyaç duyulmayan spekülatif özellikler eklenmemelidir.
- Ölü, yorum satırına alınmış veya kullanılmayan kod blokları temizlenmelidir.
- Tekrarlanan kodlar (DRY prensibi) uygun yardımcı modüllere taşınmalıdır.

## 4. İsimlendirme ve Dil Ayrımı Standartları
- **Kod Tarafı (English):** Tüm C# ve JavaScript sınıfları, değişkenleri, fonksiyonları, arayüzleri, modelleri ve dosya adları kesinlikle **İngilizce** olmalıdır.
- **Arayüz Tarafı (Türkçe):** Kullanıcıya, çocuklara ve öğretmenlere dönük tüm metinler, buton etiketleri, görev başlıkları, hata/başarı mesajları ve yönergeler **Türkçe** olmalıdır.

## 5. Çok Katmanlı ve Çok Projeli Mimari (Multi-Project N-Tier Architecture)
Tüm yeni özellikler, veri erişimi ve iş akışları `project-a.sln` altındaki 4 ayrı .NET projesine kesinlikle uyarak geliştirilmelidir:

- **1. Domain Projesi (`src/ProjectA.Domain/`):** Saf domain varlıkları (`Entities/`) yer alır. Hiçbir proje, veri erişimi, HTTP veya UI bağımlılığı içermez.
- **2. Data Projesi (`src/ProjectA.Data/`):** Yalnızca `ProjectA.Domain` projesine bağımlıdır. SQLite bağlantısı (`Sqlite/`), şema/migration ve repository soyutlamaları/uygulamaları (`Repositories/Abstractions/`, `Repositories/Sqlite/`, `Repositories/InMemory/`) burada bulunur.
- **3. Business Services Projesi (`src/ProjectA.Services/`):** Yalnızca `ProjectA.Domain` ve `ProjectA.Data` projelerine bağımlıdır (ASP.NET Core bağımlılığı içermez). Doğrulama, iş kuralları, yetkilendirme, analitik ve dışa aktarım mantığı (`Abstractions/`, `Implementations/`, `DTOs/`) bu projede toplanır.
- **4. Presentation / Web Projesi (`src/ProjectA.Web/`):** ASP.NET Core MVC sunum katmanıdır (`Controllers/`, `Views/`, `Models/`, `Middleware/`, `HealthChecks/`, `wwwroot/`, `Program.cs`). Controller'lar ince (thin) tutulur ve yalnızca `ProjectA.Services.Abstractions` arayüzlerini çağırır; tüm DI bağlantıları `Program.cs` üzerinde yapılır.
- **Bağımlılık Yönü (Compiler-Enforced Dependency Flow):** `ProjectA.Web → ProjectA.Services → ProjectA.Data → ProjectA.Domain`. Alt projeler üst projelere asla referans veremez.
