import { Link } from 'react-router';
import { useData } from '../../context/DataContext';
import { FileText, Calendar, Video, Plus, TrendingUp } from 'lucide-react';

export function AdminDashboard() {
  const { articles, events, media } = useData();
  
  const publishedArticles = articles.filter(a => a.status === 'published').length;
  const draftArticles = articles.filter(a => a.status === 'draft').length;
  const upcomingEvents = events.filter(e => 
    e.status === 'published' && new Date(e.date) >= new Date()
  ).length;
  const publishedMedia = media.filter(m => m.status === 'published').length;

  const stats = [
    {
      label: 'Publiserte artikler',
      value: publishedArticles,
      subtext: `${draftArticles} utkast`,
      icon: FileText,
      color: 'bg-blue-500',
    },
    {
      label: 'Kommende arrangementer',
      value: upcomingEvents,
      subtext: `${events.length} totalt`,
      icon: Calendar,
      color: 'bg-green-500',
    },
    {
      label: 'Publisert media',
      value: publishedMedia,
      subtext: `${media.length} totalt`,
      icon: Video,
      color: 'bg-purple-500',
    },
  ];

  const quickActions = [
    {
      label: 'Lag ny artikkel',
      description: 'Publiser nyheter og oppdateringer',
      path: '/admin/articles/new',
      icon: FileText,
      color: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    },
    {
      label: 'Lag nytt arrangement',
      description: 'Legg til en aktivitet i kalenderen',
      path: '/admin/events/new',
      icon: Calendar,
      color: 'bg-green-50 text-green-600 hover:bg-green-100',
    },
    {
      label: 'Legg til media',
      description: 'Legg til en ny video eller Spotify-lenke',
      path: '/admin/media/new',
      icon: Video,
      color: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl mb-2">Velkommen til Admin Panel</h1>
        <p className="text-muted-foreground">
          Administrer innhold på menighetsnettsiden
        </p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-card rounded-xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-gray-400" />
              </div>
              <div className="text-3xl font-semibold mb-1">{stat.value}</div>
              <div className="text-muted-foreground mb-1">{stat.label}</div>
              <div className="text-sm text-muted-foreground">{stat.subtext}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl mb-6">Hurtighandlinger</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.path}
                to={action.path}
                className={`p-6 rounded-xl transition-colors ${action.color}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <Icon className="w-6 h-6" />
                  <h3 className="text-lg font-semibold">{action.label}</h3>
                </div>
                <p className="text-sm opacity-80">{action.description}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-12">
        <h2 className="text-2xl mb-6">Siste aktivitet</h2>
        <div className="bg-card rounded-xl shadow-sm divide-y divide-gray-100">
          {articles.slice(0, 5).map((article) => (
            <div key={article.id} className="p-4 flex flex-wrap sm:flex-nowrap items-center gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-[200px]">
                <div className="font-medium">{article.title}</div>
                <div className="text-sm text-muted-foreground">
                  {article.status === 'published' ? 'Publisert' : 'Utkast'} • {article.date}
                </div>
              </div>
              <Link
                to={`/admin/articles/${article.id}`}
                className="text-primary hover:underline"
              >
                Rediger
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
