import { useParams, Link } from 'react-router';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { ArrowLeft, Share2, Facebook, Mail } from 'lucide-react';

export function ArticleDetail() {
  const { id } = useParams();
  const { articles } = useData();
  const article = articles.find(a => a.id === id);

  if (!article) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl mb-4">Artikkel ikke funnet</h1>
          <Link to="/nyheter" className="text-primary hover:underline">
            Tilbake til nyheter
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const text = article.title;
    
    switch (platform) {
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'email':
        window.location.href = `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}`;
        break;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/nyheter"
        className="inline-flex items-center gap-2 text-primary hover:underline mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Tilbake til nyheter
      </Link>

      <article className="bg-card rounded-2xl overflow-hidden shadow-lg">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-56 sm:h-80 md:h-[400px] object-contain bg-gray-100"
          />
        ) : (
          <div
            className="w-full h-56 sm:h-80 md:h-[400px] bg-gradient-to-br from-gray-100 to-gray-200"
            aria-hidden="true"
          />
        )}
        
        <div className="p-8 md:p-12">
          <div className="flex items-center gap-2 text-muted-foreground mb-4">
            <span>{format(new Date(article.date), 'd. MMMM yyyy', { locale: nb })}</span>
            <span>•</span>
            <span>{article.author}</span>
          </div>

          <h1 className="text-4xl md:text-5xl mb-8">{article.title}</h1>

          <div
            className="prose prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          <div className="border-t border-border pt-6">
            <div className="flex items-center gap-3">
              <Share2 className="w-5 h-5 text-muted-foreground" />
              <span className="text-gray-700 font-medium">Del:</span>
              <button
                onClick={() => handleShare('facebook')}
                className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                title="Del på Facebook"
              >
                <Facebook className="w-5 h-5 text-gray-700" />
              </button>
              <button
                onClick={() => handleShare('email')}
                className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                title="Del via e-post"
              >
                <Mail className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
