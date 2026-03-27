import { Heart, Users, Target, MapPin, Phone, Mail } from 'lucide-react';
import { useData } from '../context/DataContext';
import { PageRenderer } from '../components/pagebuilder/PageRenderer';
import { LocationMap } from '../components/LocationMap';

export function About() {
  const { settings, pages, loading } = useData();
  const page = pages.about;

  if (page) {
    return <PageRenderer page={page} />;
  }

  // Avoid flashing legacy static sections while the page-builder layout is still loading.
  if (loading) {
    return <div className="min-h-[50vh]" />;
  }
  
  const aboutHeroImageUrl = settings?.aboutHeroImageUrl || 'https://images.unsplash.com/photo-1750797173143-538a9e0fa80f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3VzZSUyMGNodXJjaCUyMGdhdGhlcmluZyUyMGludGltYXRlfGVufDF8fHx8MTc3MDg5NzM2Mnww&ixlib=rb-4.1.0&q=80&w=1080';
  const leaderImage1 = settings?.aboutLeader1ImageUrl || 'https://images.unsplash.com/photo-1605518589548-27b44b941b4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXN0b3IlMjBwcmVhY2hpbmclMjBjaHVyY2h8ZW58MXx8fHwxNzcwNTQxMTE0fDA&ixlib=rb-4.1.0&q=80&w=400';
  const leaderImage2 = settings?.aboutLeader2ImageUrl || 'https://images.unsplash.com/photo-1529070538774-1843cb3265df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaWJsZSUyMHN0dWR5JTIwZ3JvdXB8ZW58MXx8fHwxNzcwNTcxMDU3fDA&ixlib=rb-4.1.0&q=80&w=400';
  const leaderImage3 = settings?.aboutLeader3ImageUrl || 'https://images.unsplash.com/photo-1622598379135-3a6b01f7a20a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaHJpc3RpYW4lMjB3b3JzaGlwJTIwc21hbGwlMjBncm91cHxlbnwxfHx8fDE3NzA4OTczNjF8MA&ixlib=rb-4.1.0&q=80&w=1080';

  const leaders = [
    {
      name: 'Johannes',
      role: 'Menighetsansvarlig',
      image: leaderImage1,
      bio: 'Johannes har et hjerte for å dele evangeliet og gleder seg over å se fellesskapet vokse.',
    },
    {
      name: 'Maria',
      role: 'Ungdomskoordinator',
      image: leaderImage2,
      bio: 'Maria elsker å være sammen med ungdommer og hjelpe dem med å finne sin plass i Guds rike.',
    },
    {
      name: 'Lars',
      role: 'Lovsang',
      image: leaderImage3,
      bio: 'Lars leder oss i lovsang og hjelper fellesskapet med å tilbe Gud gjennom musikk.',
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[400px] flex items-center justify-center text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${aboutHeroImageUrl})`,
          }}
        >
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl md:text-6xl mb-4">Om oss</h1>
          <p className="text-xl md:text-2xl">En husmenighet bygget på tro, håp og kjærlighet</p>
        </div>
      </section>

      {/* Hvem vi er */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl mb-6">
            {settings?.aboutTitle || 'Hvem vi er'}
          </h2>
          <p className="text-lg text-gray-700 mb-4">
            {settings?.aboutText1 || 'Stange for Jesus er en liten husmenighet som samles for å tilbe, studere Guds ord, og støtte hverandre i troen. Vi er en familie av troende som møtes i hjem i stedet for tradisjonelle kirkebygg.'}
          </p>
          <p className="text-lg text-gray-700">
            {settings?.aboutText2 || 'Her er det enkelt, personlig og varmt. Vi tror at kirke handler om relasjoner og ekte fellesskap - ikke bygninger eller formell struktur. Alle er velkomne uansett hvor du er på din reise med Jesus.'}
          </p>
        </div>
      </section>

      {/* Verdier */}
      <section className="bg-secondary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl text-center mb-12">Våre verdier</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl mb-4">Kjærlighet</h3>
              <p className="text-gray-700">
                Vi møter alle mennesker med Guds ubetingede kjærlighet, nåde og aksept.
              </p>
            </div>
            <div className="bg-card rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl mb-4">Fellesskap</h3>
              <p className="text-gray-700">
                Vi tror på ekte fellesskap i små grupper hvor alle kjenner hverandre og støtter hverandre.
              </p>
            </div>
            <div className="bg-card rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl mb-4">Enkelhet</h3>
              <p className="text-gray-700">
                Vi holder det enkelt og fokuserer på det som virkelig betyr noe - Jesus og hverandre.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ledere */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl md:text-4xl text-center mb-12">Våre tjenende ledere</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {leaders.map((leader) => (
            <div key={leader.name} className="bg-card rounded-xl overflow-hidden shadow-md">
              <img
                src={leader.image}
                alt={leader.name}
                className="w-full h-64 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl mb-1">{leader.name}</h3>
                <p className="text-primary mb-3">{leader.role}</p>
                <p className="text-gray-700">{leader.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kontakt */}
      <section className="bg-secondary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl text-center mb-12">Kontakt oss</h2>
          <div className="max-w-4xl mx-auto">
            {/* Kontaktinformasjon */}
            <div className="bg-card rounded-xl p-8">
              <h3 className="text-2xl mb-6">Ta kontakt</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-medium mb-1">Sted</p>
                      <p className="text-gray-700">
                        {settings?.contactAddress || 'Vi møtes i hjem på Stange'}<br />
                        {settings?.contactAddressDetails || 'Kontakt oss for adresse'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-medium mb-1">Telefon</p>
                      <p className="text-gray-700">{settings?.contactPhone || '+47 XXX XX XXX'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-medium mb-1">E-post</p>
                      <p className="text-gray-700">{settings?.contactEmail || 'kontakt@stangeforjesus.no'}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="font-medium mb-2">Kart</p>
                  <LocationMap
                    location={settings?.contactAddress}
                    details={settings?.contactAddressDetails}
                    showToggle={false}
                    emptyStateText="Legg til en full adresse for å vise kart."
                    mapHeightClassName="h-[260px]"
                  />
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
