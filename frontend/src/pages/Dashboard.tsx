import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Component } from 'lucide-react';

export default function Dashboard() {
  const { data: components, isLoading } = useQuery({
    queryKey: ['components'],
    queryFn: apiClient.getComponents,
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <Link to="/generate">
          <Button>Generate New</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Components</CardTitle>
            <Component className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{components?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Generations</h2>
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {components?.slice(0, 6).map((comp: any) => (
              <Card key={comp.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <Link to={`/playground/${comp.id}`}>
                  <CardHeader>
                    <CardTitle>{comp.name}</CardTitle>
                    <CardDescription>{comp.description}</CardDescription>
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
              <p className="text-muted-foreground">No components generated yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
