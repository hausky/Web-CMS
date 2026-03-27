import { Link } from 'react-router';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';

export function News() {
  const { articles } = useData();
  const publishedArticles = articles.filter(a => a.status === 'published');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-3xl md:text-5xl mb-4">Nyheter og artikler</h1>
        <p className="text-lg md:text-xl text-gray-700">
          Hold deg oppdatert på hva som skjer i menigheten
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {publishedArticles.map((article) => (
          <Link
            key={article.id}
            to={`/nyheter/${article.id}`}
            className="group bg-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow"
          >
            {article.image ? (
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-56 object-contain bg-gray-100"
              />
            ) : (
              <div
                className="w-full h-56 bg-gradient-to-br from-gray-100 to-gray-200"
                aria-hidden="true"
              />
            )}
            <div className="p-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <span>{format(new Date(article.date), 'd. MMMM yyyy')}</span>
                <span>•</span>
                <span>{article.author}</span>
              </div>
              <h2 className="text-2xl mb-3 group-hover:text-primary transition-colors">
                {article.title}
              </h2>
              <div
                className="text-gray-700 line-clamp-3"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </div>
          </Link>
        ))}
      </div>

      {publishedArticles.length === 0 && (
        <div className="text-center py-16">
          <p className="text-xl text-muted-foreground">Ingen artikler publisert ennå.</p>
        </div>
      )}
    </div>
  );
}
