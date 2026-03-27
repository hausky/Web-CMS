import { Article, Event, PageLayout } from '../../context/DataContext';
import { SectionContent } from './SectionContent';

interface PageRendererProps {
  page: PageLayout;
  articles?: Article[];
  events?: Event[];
}

export function PageRenderer({ page, articles = [], events = [] }: PageRendererProps) {
  return (
    <div>
      {page.sections
        .filter((section) => section.enabled)
        .map((section) => (
          <SectionContent
            key={section.id}
            section={section}
            articles={articles}
            events={events}
          />
        ))}
    </div>
  );
}
