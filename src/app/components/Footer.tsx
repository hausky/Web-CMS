import { useData } from '../context/DataContext';

export function Footer() {
  const { settings, pages } = useData();
  const footerSection = pages.layout?.sections.find((section) => section.type === 'site-footer');
  const footerData = footerSection?.data || {};
  const aboutContactData =
    pages.about?.sections.find((section) => section.type === 'contact')?.data || {};
  const footerBackground =
    typeof footerData.backgroundColor === 'string' ? footerData.backgroundColor.trim() : '';

  const brandTitle = footerData.brandTitle || settings?.siteName || 'Stange for Jesus';
  const aboutText =
    footerData.aboutText ||
    settings?.footerAbout ||
    'En husmenighet som tror på kjærlighet, fellesskap og enkelhet i Jesus.';
  const contactTitle = footerData.contactTitle || 'Kontakt';
  const showContactEmail = footerData.showContactEmail !== false;
  const showContactPhone = footerData.showContactPhone !== false;
  const contactEmail = footerData.contactEmail || aboutContactData.email || settings?.contactEmail || 'kontakt@stangeforjesus.no';
  const contactPhone = footerData.contactPhone || aboutContactData.phone || settings?.contactPhone || '+47 XXX XX XXX';
  const bottomSuffix = footerData.bottomSuffix || 'Med kjærlighet til vår Herre.';

  if (footerSection && footerSection.enabled === false) {
    return null;
  }
  
  return (
    <footer
      className="py-12"
      style={{
        backgroundColor: footerBackground || 'var(--foreground)',
        color: 'var(--background)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-xl mb-4">{brandTitle}</h3>
            <p className="text-background/70">{aboutText}</p>
          </div>
          <div>
            <h3 className="text-xl mb-4">{contactTitle}</h3>
            {(showContactEmail || showContactPhone) && (
              <p className="text-background/70">
                {showContactEmail && <span>E-post: {contactEmail}</span>}
                {showContactEmail && showContactPhone && <br />}
                {showContactPhone && <span>Telefon: {contactPhone}</span>}
              </p>
            )}
          </div>
        </div>
        <div className="border-t border-background/20 pt-8 text-center text-background/70">
          <p>&copy; {new Date().getFullYear()} {brandTitle}. {bottomSuffix}</p>
        </div>
      </div>
    </footer>
  );
}
