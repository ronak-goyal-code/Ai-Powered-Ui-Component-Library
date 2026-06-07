import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Generate() {
  const [prompt, setPrompt] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: apiClient.generateComponent,
    onSuccess: (data) => {
      // Populate React Query cache so Playground doesn't need to refetch
      queryClient.setQueryData(['component', data.id], data);
      console.log('[Generate] Component generated and cached:', {
        id: data.id,
        name: data.name,
        codeLength: data.generatedCode?.length || 0,
      });
      navigate(`/playground/${data.id}`);
    },
    onError: (error) => {
      console.error('[Generate] Generation failed:', error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    mutation.mutate(prompt);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Generate Component</h1>
        <p className="text-muted-foreground">
          Describe the UI component you want to build, and AI will generate it.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Prompt</CardTitle>
          <CardDescription>Be as descriptive as possible with the required elements.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              placeholder="e.g. Create a user profile card with an avatar, name, bio, and a follow button..."
              className="min-h-[150px]"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={mutation.isPending}
            />
            <Button type="submit" className="w-full" disabled={mutation.isPending || !prompt.trim()}>
              {mutation.isPending ? 'Generating...' : 'Generate Component'}
            </Button>
          </form>
        </CardContent>
      </Card>
      {mutation.isError && (
        <div className="text-destructive text-sm text-center">
          Failed to generate component. Please try again.
        </div>
      )}
    </div>
  );
}
