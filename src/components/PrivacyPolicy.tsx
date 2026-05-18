import { X, Eye, Database, Lock, UserCheck, Trash2 } from 'lucide-react';

interface Props {
  onClose: () => void;
}

const sections = [
  {
    id: 'collection',
    icon: Database,
    title: 'Məlumatların Toplanması',
    items: [
      'Qeydiyyat zamanı ad, telefon nömrəsi və e-poçt ünvanı toplanır.',
      'Elan yerləşdirərkən başlıq, təsvir, qiymət, yer, kateqoriya və foto kimi məlumatlar saxlanılır.',
      'Platformadan istifadə zamanı texniki məlumatlar (brauzer növü, IP ünvanı, giriş tarixi) avtomatik olaraq qeydə alınır — bu məlumatlar sistemin stabilliyini təmin etmək üçün istifadə olunur.',
      'İstifadəçinin balans artırma, xidmət satınalma və abunəlik tarixçəsi (tranzaksiyalar) sistemin daxili verilənlər bazasında maliyyə şəffaflığı və hesabatlıq məqsədilə təhlükəsiz şəkildə qorunur və heç bir halda üçüncü tərəflərə ötürülmür.',
    ],
  },
  {
    id: 'use',
    icon: Eye,
    title: 'Məlumatların İstifadəsi',
    items: [
      'Toplanan məlumatlar yalnız platformanın xidmətlərini təqdim etmək, hesab idarəetməsi və istifadəçi dəstəyi məqsədilə istifadə edilir.',
      'Ödəniş tranzaksiyaları yalnız ödənişi təsdiqlənmiş hallarda işlənir. Ödəniş kartı məlumatları heç vaxt platformanın serverlərində saxlanılmır.',
      'Statistik məqsədlər üçün istifadə edilən məlumatlar yalnız anonim formada emal edilir.',
      'İstifadəçiyə platforma yenilikləri barədə bildiriş göndərilə bilər. İstifadəçi bu bildirişlərdən istənilən vaxt imtina edə bilər.',
    ],
  },
  {
    id: 'security',
    icon: Lock,
    title: 'Məlumatların Qorunması',
    items: [
      'Bütün məlumatlar SSL/TLS şifrələməsi ilə ötürülür. Verilənlər bazası həm tranzit, həm istirahət halında şifrələnir.',
      'Şifrələr yalnız kriptoqrafik hash funksiyası (bcrypt) ilə saxlanılır — heç bir şəkildə açıq mətndə qeydə alınmır.',
      'Platforma müntəzəm təhlükəsizlik yoxlamaları aparır. Şübhəli fəaliyyət aşkarlandıqda hesab müvəqqəti bloklanır.',
      'Məlumat pozuntusu baş verdikdə təsirlənmiş istifadəçilər ən gec 72 saat ərzində xəbərdar edilir.',
    ],
  },
  {
    id: 'sharing',
    icon: UserCheck,
    title: 'Məlumatların Paylaşılması',
    items: [
      'İstifadəçi məlumatları heç bir halda üçüncü tərəf reklam şirkətlərinə, marketinq agentliklərinə və ya başqa platformalara satılmır.',
      'Məlumatlar yalnız Azərbaycan Respublikasının qanunvericiliyinin tələbi əsasında (məhkəmə qərarı, hüquq-mühafizə orqanı sorğusu) üçüncü tərəflərə təqdim edilə bilər.',
      'Elanların ictimai hissəsi (başlıq, qiymət, yer, kateqoriya) axtarış motorlarına görünə bilər. Şəxsi məlumatlar (telefon, e-poçt) yalnız daxil olmuş istifadəçilərə göstərilir.',
    ],
  },
  {
    id: 'rights',
    icon: Trash2,
    title: 'İstifadəçi Hüquqları',
    items: [
      'Siz öz şəxsi məlumatlarınıza giriş, düzəliş və silmə hüququna maliksiniz. Müraciət üçün info@aqroelan.az ünvanına yazın.',
      'Hesabınızı silmək istədikdə bütün şəxsi məlumatlarınız 30 gün ərzində tamamilə silinir. Elanlarınız isə dərhal ictimaidən gizlədilir.',
      'Tranzaksiya tarixçəsi maliyyə hesabatlılığı üçün qanunvericiliyin tələb etdiyi müddət (5 il) ərzində saxlanıla bilər, lakin bu məlumatlar anonimləşdirilmiş formada tutulur.',
      'Məlumatlarınızın işlənməsinə etiraz etmək hüququnuz var. Etiraz müraciəti 15 iş günü ərzində cavablandırılır.',
    ],
  },
];

export default function PrivacyPolicy({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-4 sm:my-8">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 rounded-t-2xl px-6 py-5 flex items-start justify-between gap-4 z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center">
                <Lock className="w-4 h-4 text-blue-700" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Gizlilik Siyasəti</h2>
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
          <p className="text-sm text-gray-600 leading-relaxed bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
            AqroElan.az istifadəçilərinin gizliliyini önəmli sayır. Bu siyasət məlumatlarınızın necə toplandığını,
            işlənildiyini və qorunduğunu açıqlayır. Platformadan istifadə etməklə bu siyasəti qəbul etmiş sayılırsınız.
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
                    <Icon className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{section.title}</h3>
                </div>
                <ul className="px-5 py-4 space-y-3">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700 leading-relaxed">
                      <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span>{item}</span>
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
            Suallarınız üçün: <a href="mailto:info@aqroelan.az" className="text-blue-600 hover:underline">info@aqroelan.az</a>
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Bağla
          </button>
        </div>
      </div>
    </div>
  );
}
