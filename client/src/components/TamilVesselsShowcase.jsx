import { ContinuousKolamDivider } from './TamilArtwork';

const VESSELS = [
  {
    tamil: 'அம்மிக்கல்',
    name: 'Ammi Kallu',
    english: 'Traditional grinding stone',
    note: 'Crushes fresh cardamom, turmeric, and spices while keeping natural oils alive.',
  },
  {
    tamil: 'உரல் உலக்கை',
    name: 'Ural Ulakkai',
    english: 'Mortar and pestle',
    note: 'Pounds rice flour, festive sweets, and chutneys by hand rhythm.',
  },
  {
    tamil: 'மண்பானை',
    name: 'Manpanai',
    english: 'Clay cooking pot',
    note: 'Imparts an earthy aroma to Sambar, Kuzhambu, and Pongal.',
  },
  {
    tamil: 'வெண்கலப் பாத்திரம்',
    name: 'Vengala Paathiram',
    english: 'Bronze cooking vessel',
    note: 'Paati’s cherished pot for Paal Payasam and slow-simmered Carrot Halwa.',
  },
  {
    tamil: 'பித்தளைச் சொம்பு',
    name: 'Pithalai Sombu',
    english: 'Brass water vessel',
    note: 'Keeps cool drinking and cooking water ready by the hearth.',
  },
  {
    tamil: 'முறம்',
    name: 'Muram',
    english: 'Traditional winnowing tray',
    note: 'Cleans grains, pulses, and holds crisp golden Murukku after frying.',
  },
  {
    tamil: 'அரிவாள்மனை',
    name: 'Arivaalmanai',
    english: 'Traditional vegetable cutter',
    note: 'Seated curved blade for slicing drumsticks, beans, and grating coconut.',
  },
  {
    tamil: 'அஞ்சறைப் பெட்டி',
    name: 'Anjarai Petti',
    english: 'Traditional spice box',
    note: 'Holds mustard, jeera, fenugreek, turmeric, urad dal, and dried chillies.',
  },
  {
    tamil: 'குத்துவிளக்கு',
    name: 'Kuthuvilakku',
    english: 'Traditional brass lamp',
    note: 'Lit beside the morning entrance kolam before kitchen work begins.',
  },
  {
    tamil: 'வாழை இலை',
    name: 'Vazhai Ilai',
    english: 'Banana leaf',
    note: 'Steaming rice, sambar, and sweets served on fresh green leaf.',
  },
];

export default function TamilVesselsShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
      <div className="grid gap-8 lg:grid-cols-12 items-end">
        <div className="space-y-2 lg:col-span-7">
          <p className="font-tamil text-sm font-semibold text-maroon">
            பாட்டியின் சமையல் பாத்திரங்கள் · Traditional Tamil Kitchen Vessels
          </p>
          <h2 className="font-display text-3xl font-bold text-brown sm:text-4xl">
            Every Vessel Holds Half the Flavour
          </h2>
        </div>
        <p className="text-sm text-brown-muted lg:col-span-5">
          In Paati’s kitchen, the weight of bronze, porous clay, and hand-carved granite shapes the
          aroma and texture of every dish.
        </p>
      </div>

      <ContinuousKolamDivider className="w-full h-6" color="#702B35" dotColor="#D9A21B" />

      {/* Asymmetrical Editorial Layout: Two Documentary Photographs + Curated Vessel Ledger */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="space-y-5 lg:col-span-5">
          <figure className="paper-sheet p-3">
            <div className="overflow-hidden">
              <img
                src="/images/tamil-vessels-collection.jpg"
                alt="Traditional Tamil cooking vessels: Kalchatti, Vengala Uruli, Ammi Kallu, and brass karandi"
                className="editorial-photo h-64 w-full object-cover"
              />
            </div>
            <figcaption className="pt-2.5 text-xs text-brown-muted">
              <strong className="text-brown">Heirloom Cookware:</strong> Clay manpanai, Vengala
              Uruli, Ammi Kallu, brass tumblers, and wooden ladles.
            </figcaption>
          </figure>

          <figure className="paper-sheet p-3">
            <div className="overflow-hidden">
              <img
                src="/images/tamil-ammi-prep.jpg"
                alt="Ammi Kallu grinding stone beside banana leaf, ghee katori, and spices"
                className="editorial-photo h-52 w-full object-cover"
              />
            </div>
            <figcaption className="pt-2.5 text-xs text-brown-muted">
              <strong className="text-brown">அம்மிக்கல் & வாழை இலை:</strong> Fresh spices ground on
              stone and ingredients laid on a banana leaf.
            </figcaption>
          </figure>
        </div>

        <div className="notebook-ruled p-6 pl-14 sm:p-8 sm:pl-16 lg:col-span-7">
          <h3 className="font-display text-xl font-bold text-maroon mb-4">
            Paati’s Kitchen Inventory
          </h3>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {VESSELS.map((item) => (
              <div key={item.name} className="border-b border-beige-deep/70 pb-3">
                <dt className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-display text-base font-bold text-brown">{item.name}</span>
                  <span className="font-tamil text-xs font-semibold text-terracotta">
                    {item.tamil}
                  </span>
                </dt>
                <dd className="mt-0.5 text-xs font-semibold text-leaf">{item.english}</dd>
                <dd className="mt-1 text-xs leading-relaxed text-brown-muted">{item.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
