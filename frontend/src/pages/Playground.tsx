import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '../api/client';
import Editor from '@monaco-editor/react';
import LivePreview from '../components/preview/LivePreview';

export default function Playground() {
  const { id } = useParams<{ id: string }>();
  const [showTestComponent, setShowTestComponent] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [showDebug, setShowDebug] = useState(false);

  const { data: component, isLoading, error, isFetching } = useQuery({
    queryKey: ['component', id],
    queryFn: () => apiClient.getComponent(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  // Log component data when it changes
  useEffect(() => {
    if (component) {
      console.log('[Playground] Component loaded from Playground:', {
        id: component.id,
        name: component.name,
        codeLength: component.generatedCode?.length || 0,
        hasCode: !!component.generatedCode,
        codePreview: component.generatedCode?.substring(0, 100) || 'NO CODE',
      });
    }
  }, [component?.id]);

  const handleForceRefresh = useCallback(() => {
    setPreviewKey(k => k + 1);
    console.log('[Playground] Force refresh triggered for component:', id);
  }, [id]);

  if (isLoading) return <div className="p-8">Loading Playground...</div>;
  
  if (error) {
    return (
      <div className="p-8">
        <div className="text-red-600 font-semibold mb-2">❌ Error loading component:</div>
        <div className="text-sm font-mono bg-red-50 p-4 rounded border border-red-200">
          {error instanceof Error ? error.message : 'Unknown error'}
        </div>
      </div>
    );
  }

  if (!component) return <div className="p-8">⚠️ Component not found</div>;

  // Validate that we have generated code
  if (!component.generatedCode || component.generatedCode.trim().length === 0) {
    return (
      <div className="p-8">
        <div className="text-yellow-600 font-semibold mb-2">⚠️ No Generated Code</div>
        <div className="text-sm font-mono bg-yellow-50 p-4 rounded border border-yellow-200">
          Component loaded but generatedCode is empty or undefined.
          <div className="mt-2 text-xs text-gray-600">Component ID: {component.id}</div>
        </div>
      </div>
    );
  }

  const testCode = `export default function TestComponent() {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
      <h2 style={{ margin: '0 0 10px 0', color: '#222' }}>✅ Preview Working</h2>
      <p style={{ margin: '0 0 15px 0', color: '#666', fontSize: '14px' }}>
        The LivePreview component is rendering correctly.
      </p>
      <div style={{ 
        display: 'inline-block', 
        padding: '10px 15px', 
        backgroundColor: '#10b981', 
        color: 'white', 
        borderRadius: '4px',
        fontSize: '14px',
        fontWeight: '500'
      }}>
        System Online
      </div>
    </div>
  );
}`;

  const codeToPreview = showTestComponent ? testCode : component.generatedCode;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{component.name}</h1>
          <p className="text-muted-foreground text-sm">{component.description}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTestComponent(!showTestComponent)}
            className={`px-3 py-2 text-sm rounded-md font-medium transition-colors ${
              showTestComponent
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
            title="Load minimal test component to verify preview is working"
          >
            {showTestComponent ? '✓ Test Mode' : 'Test Preview'}
          </button>
          <button
            onClick={handleForceRefresh}
            className="px-3 py-2 text-sm bg-gray-200 text-gray-800 hover:bg-gray-300 rounded-md font-medium transition-colors"
            title="Force preview to re-render"
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => setShowDebug(!showDebug)}
            className={`px-3 py-2 text-sm rounded-md font-medium transition-colors ${
              showDebug
                ? 'bg-purple-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {showDebug ? '🐛 Debug On' : 'Debug'}
          </button>
        </div>
      </div>

      {showDebug && (
        <div className="bg-gray-900 text-gray-100 p-4 rounded-md text-xs font-mono overflow-auto max-h-40 border border-gray-700">
          <div className="text-purple-300 mb-2">📋 Debug Info:</div>
          <div>Component ID: {component.id}</div>
          <div>Code Length: {component.generatedCode.length} bytes</div>
          <div>Mode: {showTestComponent ? 'TEST COMPONENT' : 'GENERATED CODE'}</div>
          <div>Data Source: {isFetching ? 'FETCHING' : 'CACHED'}</div>
          <div className="mt-2 text-yellow-300">Open browser console (F12) to see transform/render logs</div>
        </div>
      )}

      <div className="flex-1 grid grid-cols-2 gap-4 min-h-0">
        {/* Editor Pane */}
        <div className="border rounded-md overflow-hidden bg-card flex flex-col">
          <div className="bg-muted px-4 py-2 border-b text-sm font-medium flex justify-between items-center">
            <span>React TSX {showTestComponent ? '(Test Mode)' : ''}</span>
            {showTestComponent && (
              <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">TEST</span>
            )}
          </div>
          <div className="flex-1">
            <Editor
              height="100%"
              defaultLanguage="typescript"
              theme="vs-dark"
              value={codeToPreview}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                readOnly: true,
              }}
            />
          </div>
        </div>

        {/* Preview Pane */}
        <div className="border rounded-md overflow-hidden bg-white relative flex flex-col">
          <div className="bg-muted px-4 py-2 border-b text-sm font-medium">
            Live Preview {showTestComponent && <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded ml-2">TEST</span>}
          </div>
          <div className="flex-1 overflow-auto">
            <LivePreview key={`${component.id}-${previewKey}-${showTestComponent}`} code={codeToPreview} />
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-500 px-4 py-2 bg-gray-50 rounded border">
        💡 Tip: Use "Test Preview" button to verify the preview system is working correctly. Use "Refresh" if preview becomes blank. Check browser console (F12) for detailed error logs.
      </div>
    </div>
  );
}
