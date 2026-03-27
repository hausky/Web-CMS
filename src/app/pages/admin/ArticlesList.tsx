import { Link } from 'react-router';
import { useData } from '../../context/DataContext';
import { Plus, Edit, Trash2, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';

export function ArticlesList() {
  const { articles, deleteArticle } = useData();

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Er du sikker på at du vil slette "${title}"?`)) {
      deleteArticle(id);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl mb-2">Nyheter og artikler</h1>
          <p className="text-muted-foreground">Administrer alle artikler</p>
        </div>
        <Link
          to="/admin/articles/new"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Lag ny artikkel
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="bg-card rounded-xl p-12 text-center shadow-sm">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl mb-2">Ingen artikler ennå</h2>
          <p className="text-muted-foreground mb-6">Kom i gang ved å lage din første artikkel</p>
          <Link
            to="/admin/articles/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Lag ny artikkel
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="md:hidden space-y-3">
            {articles.map((article) => (
              <div key={article.id} className="bg-card rounded-xl shadow-sm p-4">
                <div className="flex items-start gap-3 mb-3">
                  {article.image ? (
                    <img
                      src={article.image}
                      alt=""
                      className="w-12 h-12 object-cover rounded"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center" aria-hidden="true">
                      <FileText className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate">{article.title}</p>
                    <p className="text-sm text-muted-foreground">{article.author}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(article.date), 'd. MMM yyyy', { locale: nb })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      article.status === 'published'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {article.status === 'published' ? 'Publisert' : 'Utkast'}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/articles/${article.id}`}
                      className="p-2 text-muted-foreground hover:bg-gray-100 rounded-lg transition-colors"
                      title="Rediger"
                    >
                      <Edit className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={() => handleDelete(article.id, article.title)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Slett"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block bg-card rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">
                    Tittel
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">
                    Forfatter
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">
                    Dato
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-muted-foreground">
                    Handlinger
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {article.image ? (
                          <img
                            src={article.image}
                            alt=""
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center" aria-hidden="true">
                            <FileText className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <span className="font-medium">{article.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {article.author}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {format(new Date(article.date), 'd. MMM yyyy', { locale: nb })}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          article.status === 'published'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {article.status === 'published' ? 'Publisert' : 'Utkast'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/articles/${article.id}`}
                          className="p-2 text-muted-foreground hover:bg-gray-100 rounded-lg transition-colors"
                          title="Rediger"
                        >
                          <Edit className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(article.id, article.title)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Slett"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
