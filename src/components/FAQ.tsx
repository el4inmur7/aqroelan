import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'Elan yerləşdirmək ödənişlidir?',
    answer: 'Xeyr, tamamilə pulsuzdur. İstənilən kənd təsərrüfatı məhsulunu pulsuz elan edə bilərsiniz.',
  },
  {
    question: 'Elanım nə zaman dərc olunacaq?',
    answer: 'Elanınız admin tərəfindən yoxlanıldıqdan sonra adətən 1 saat ərzində dərc olunur.',
  },
  {
    question: 'Neçə şəkil yükləyə bilərəm?',
    answer: 'Hər elan üçün maksimum 5 şəkil yükləyə bilərsiniz. JPEG, PNG, WebP və HEIC formatları dəstəklənir.',
  },
  {
    question: 'Elanımı necə silə bilərəm?',
    answer: 'Hesabınıza daxil olub "Mənim elanlarım" bölməsindən istədiyiniz elanı silə bilərsiniz.',
  },
  {
    question: 'Alıcı ilə necə əlaqə qururam?',
    answer: 'Hər elanda satıcının telefon nömrəsi göstərilir. Birbaşa zəng edərək əlaqə qura bilərsiniz.',
  },
  {
    question: 'Hansı məhsul kateqoriyaları mövcuddur?',
    answer: 'Taxıl, meyvə-tərəvəz, heyvandarlıq, quşçuluq, süd məhsulları, kənd təsərrüfatı texnikası, gübrə və digər kateqoriyalar mövcuddur.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Tez-tez verilən suallar
          </h2>
          <p className="mt-2 text-gray-500 text-sm">Cavab tapa bilmədinizsə, bizimlə əlaqə saxlayın.</p>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left gap-4"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                <span className="text-sm font-semibold text-gray-900">{faq.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
                />
              </button>
              {openIndex === i && (
                <div className="px-5 pb-4">
                  <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
