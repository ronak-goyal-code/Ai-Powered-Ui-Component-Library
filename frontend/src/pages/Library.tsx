import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';

export default function Library() {
  const { data: components, isLoading } = useQuery({
    queryKey: ['components'],
    queryFn: apiClient.getComponents,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Component Library</h1>
        <p className="text-muted-foreground">All generated components are saved here.</p>
      </div>

      {isLoading ? (
        <p>Loading components...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {components?.map((comp: any) => (
            <Card key={comp.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <Link to={`/playground/${comp.id}`}>
                <CardHeader>
                  <CardTitle className="truncate" title={comp.name}>{comp.name}</CardTitle>
                  <CardDescription className="line-clamp-2">{comp.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    Created: {new Date(comp.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Link>
            </Card>
          ))}
          {(!components || components.length === 0) && (
            <p className="text-muted-foreground col-span-full">No components found.</p>
          )}
        </div>
      )}
    </div>
  );
}
