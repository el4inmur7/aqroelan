import { X, FileText, ShieldCheck, CreditCard, AlertTriangle, Scale } from 'lucide-react';

interface Props {
  onClose: () => void;
}

interface Section {
  id: string;
  icon: React.ElementType;
  title: string;
  items: (string | { heading: string; bullets: string[] })[];
}

const sections: Section[] = [
  {
    id: 'general',
    icon: FileText,
    title: 'Ümumi Müddəalar',
    items: [
      'AqroElan.az platforması Azərbaycan Respublikasının qüvvədə olan qanunvericiliyinə uyğun fəaliyyət göstərir.',
      'Platforma xidmətlərindən istifadə etməklə siz bu razılaşmanın bütün şərtlərini qəbul etmiş sayılırsınız.',
      'Platforma istənilən vaxt bu şərtləri dəyişdirmək hüququnu özündə saxlayır. Dəyişikliklər dərc edildiyi andan qüvvəyə minir.',
      'İstifadəçi 18 yaşından yuxarı olmalı və ya qanuni nümayəndənin razılığı ilə qeydiyyatdan keçməlidir.',
    ],
  },
  {
    id: 'listings',
    icon: ShieldCheck,
    title: 'Elan Qaydaları',
    items: [
      'Yalnız kənd təsərrüfatı məhsulları, avadanlıq, torpaq sahələri və əlaqəli xidmətlərə aid elanlar yerləşdirilə bilər.',
      'Elanlar dürüst, dəqiq və aldadıcı olmayan məlumat içərməlidir. Saxta elanlar dərhal silinir.',
      'Elan sahibi qeyd etdiyi məlumatların (qiymət, kəmiyyət, keyfiyyət) doğruluğuna tam məsuliyyət daşıyır.',
      'Hər istifadəçi eyni vaxtda aktiv ola biləcək elan sayına dair platformanın müəyyən etdiyi həddə riayət etməlidir.',
      'Müstəhcən, qeyri-qanuni və ya başqa istifadəçilərə zərər verə biləcək elanlar qadağandır.',
    ],
  },
  {
    id: 'payments',
    icon: CreditCard,
    title: 'Ödənişli Xidmətlər',
    items: [
      'Platforma aşağıdakı ödənişli xidmətlər təklif edir: VIP Elan statusu, Elanı Qabağa Çəkmə (Bump) və Aylıq Premium Abunəlik.',
      'İstifadəçi balansına yüklənən vəsaitlər yalnız platforma daxili xidmətlər (VIP, Qabağa Çək, Aylıq Premium Abunəlik) üçün istifadə edilə bilər.',
      'Aylıq Premium Abunəlik alındığı andan etibarən 30 təqvim günü ərzində qüvvədə olur. Abunəlik müddəti bitdikdə istifadəçinin xüsusi imtiyazları (endirimlər və xüsusi nişan) avtomatik olaraq standart statusa endirilir.',
      'İstifadəçi tərəfindən balansa səhvən yüklənən vəsaitlərin geri qaytarılması üçün xidmətlərdən istifadə olunmamış olmalıdır və istifadəçi 3 iş günü ərzində dəstək xidmətinə müraciət etməlidir.',
      'Bütün ödənişlər AZN (Azərbaycan Manatı) ilə həyata keçirilir. Ödəniş məbləği xidmət seçimindən əvvəl açıq şəkildə göstərilir.',
      'Texniki nasazlıq nəticəsində yaranan ödəniş problemləri üçün platforma tərəfindən balans bərpası mümkündür.',
    ],
  },
  {
    id: 'responsibility',
    icon: AlertTriangle,
    title: 'Məsuliyyətin Məhdudlaşdırılması',
    items: [
      'Platforma istifadəçilər arasında baş verən mübahisələrə, zərərlərə və ya müqavilə pozuntularına görə məsuliyyət daşımır.',
      'Platforma üçüncü tərəf satıcıların məhsullarının keyfiyyəti, saxlanılması və çatdırılması üçün hər hansı zəmanət vermir.',
      'İstifadəçi öz hesabının təhlükəsizliyinə (şifrə qorunması, icazəsiz giriş) görə tam məsuliyyət daşıyır.',
      'Fors-major hallarında (təbii fəlakət, texniki nasazlıq, kiberhücum) platformanın fasiləli işləməsinə görə məsuliyyət məhdudlaşdırılır.',
    ],
  },
  {
    id: 'termination',
    icon: Scale,
    title: 'Hesabın Ləğvi və Sanksiyalar',
    items: [
      'Bu razılaşmanı pozduğu müəyyən edilən istifadəçilərin hesabı xəbərdarsız olaraq bloklanıla bilər.',
      'Hesab bloklandıqda aktiv xidmətlər dayandırılır, lakin balansda qalan vəsaitin qaytarılması barədə platforma ilə əlaqə saxlanılmalıdır.',
      'İstifadəçi öz hesabını istənilən vaxt könüllü olaraq silə bilər. Silinmiş hesabın məlumatları qanunvericiliyə uyğun müddətdə saxlanılır.',
    ],
  },
];

export default function TermsOfService({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-4 sm:my-8">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 rounded-t-2xl px-6 py-5 flex items-start justify-between gap-4 z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 bg-emerald-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-emerald-700" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">İstifadəçi Razılaşması</h2>
            </div>
            <p className="text-xs text-gray-400">Son yenilənmə: May 2026 · AqroElan.az</p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Intro */}
        <div className="px-6 pt-6 pb-2">
          <p className="text-sm text-gray-600 leading-relaxed bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
            Bu razılaşma AqroElan.az platforması ilə istifadəçi arasındakı hüquqi münasibətləri tənzimləyir.
            Platformaya daxil olmaqla və ya qeydiyyatdan keçməklə siz aşağıdakı şərtləri qəbul etmiş sayılırsınız.
          </p>
        </div>

        {/* Sections */}
        <div className="px-6 py-4 space-y-6">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.id} className="border border-gray-100 rounded-2xl overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-100">
                  <div className="w-8 h-8 bg-white rounded-xl border border-gray-200 flex items-center justify-center shadow-sm">
                    <Icon className="w-4 h-4 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{section.title}</h3>
                </div>
                <ul className="px-5 py-4 space-y-3">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700 leading-relaxed">
                      <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span>{typeof item === 'string' ? item : item.heading}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400 text-center sm:text-left">
            Suallarınız üçün: <a href="mailto:info@aqroelan.az" className="text-emerald-600 hover:underline">info@aqroelan.az</a>
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Bağla
          </button>
        </div>
      </div>
    </div>
  );
}
