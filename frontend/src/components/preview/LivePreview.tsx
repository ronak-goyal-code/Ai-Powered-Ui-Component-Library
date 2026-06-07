import { useEffect, useRef, useState, useCallback } from 'react';

interface LivePreviewProps {
  code: string;
}

interface RenderMessage {
  type: 'render';
  code: string;
}

interface ReadyMessage {
  type: 'ready';
}

type IframeMessage = RenderMessage | ReadyMessage;

export default function LivePreview({ code }: LivePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isIframeReady, setIsIframeReady] = useState(false);
  const renderTimeoutRef = useRef<NodeJS.Timeout>();
  const pendingCodeRef = useRef<string | null>(null);

  // Handle messages from iframe
  const handleIframeMessage = useCallback((event: MessageEvent<IframeMessage>) => {
    // Verify message comes from our iframe
    if (event.source !== iframeRef.current?.contentWindow) {
      return;
    }

    if (event.data.type === 'ready') {
      console.log('[LivePreview] Iframe is ready to render');
      setIsIframeReady(true);
      setError(null);
    }
  }, []);

  // Render code in iframe when both code and iframe are ready
  useEffect(() => {
    if (!code || code.trim().length === 0) {
      setError('No code provided to preview');
      console.error('[LivePreview] Error: Empty code string');
      return;
    }

    // Store code for rendering
    pendingCodeRef.current = code;

    console.log('[LivePreview] Received code:', {
      length: code.length,
      isEmpty: false,
      isIframeReady,
    });

    // Clear any pending timeout
    if (renderTimeoutRef.current) {
      clearTimeout(renderTimeoutRef.current);
    }

    // If iframe is ready, send code immediately
    if (isIframeReady && iframeRef.current?.contentWindow) {
      console.log('[LivePreview] Sending code to iframe');
      try {
        iframeRef.current.contentWindow.postMessage(
          { type: 'render', code } as RenderMessage,
          '*'
        );
        setError(null);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error('[LivePreview] Failed to send message to iframe:', errorMsg);
        setError(errorMsg);
      }
    } else {
      // Wait for iframe to be ready with a timeout
      renderTimeoutRef.current = setTimeout(() => {
        if (!isIframeReady) {
          console.warn('[LivePreview] Iframe did not become ready in time');
          setError('Preview failed to initialize');
        }
      }, 5000);
    }

    return () => {
      if (renderTimeoutRef.current) {
        clearTimeout(renderTimeoutRef.current);
      }
    };
  }, [code, isIframeReady]);

  // Setup iframe message listener and init script
  useEffect(() => {
    window.addEventListener('message', handleIframeMessage);
    return () => {
      window.removeEventListener('message', handleIframeMessage);
    };
  }, [handleIframeMessage]);

  // HTML template for iframe - with proper initialization
  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <script src="https://unpkg.com/react@18/umd/react.production.min.js"><\/script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"><\/script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
        <script src="https://cdn.tailwindcss.com"><\/script>
        <style>
          * { box-sizing: border-box; }
          body { 
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif; 
            padding: 1rem; 
            margin: 0;
            background: hsl(0 0% 100%);
          }
          #loading {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            color: #666;
            font-size: 14px;
          }
          #error-container {
            background: hsl(0 84.2% 97%);
            border: 1px solid hsl(0 84.2% 60.2%);
            color: hsl(0 84.2% 30%);
            padding: 1rem;
            border-radius: 0.5rem;
            margin-bottom: 1rem;
            font-family: "Courier New", monospace;
            font-size: 0.875rem;
            white-space: pre-wrap;
            word-break: break-word;
          }
          #error-container strong {
            display: block;
            margin-bottom: 0.5rem;
          }
        </style>
      </head>
      <body>
        <div id="loading">Loading preview...</div>
        <div id="error-container" style="display: none;"></div>
        <div id="root" style="display: none;"></div>
        <script>
          // Initialize Tailwind config BEFORE any components try to use it
          if (window.tailwind) {
            window.tailwind.config = {
              theme: {
                extend: {
                  colors: {
                    border: "hsl(214.3 31.8% 91.4%)",
                    input: "hsl(214.3 31.8% 91.4%)",
                    ring: "hsl(222.2 84% 4.9%)",
                    background: "hsl(0 0% 100%)",
                    foreground: "hsl(222.2 84% 4.9%)",
                    primary: { DEFAULT: "hsl(222.2 47.4% 11.2%)", foreground: "hsl(210 40% 98%)" },
                    secondary: { DEFAULT: "hsl(210 40% 96.1%)", foreground: "hsl(222.2 47.4% 11.2%)" },
                    destructive: { DEFAULT: "hsl(0 84.2% 60.2%)", foreground: "hsl(210 40% 98%)" },
                    success: { DEFAULT: "hsl(142.1 76.2% 36.3%)", foreground: "hsl(355.7 100% 97.3%)" },
                    muted: { DEFAULT: "hsl(210 40% 96.1%)", foreground: "hsl(215.4 16.3% 46.9%)" },
                    card: { DEFAULT: "hsl(0 0% 100%)", foreground: "hsl(222.2 84% 4.9%)" },
                  }
                }
              }
            };
          }

          // State tracking for component lifecycle
          let currentRoot = null;
          let currentCode = null;
          let isRendering = false;

          // Global error capture
          window.addEventListener('error', (e) => {
            console.error('[Preview Runtime Error]', e);
            displayError(e.message + (e.error?.stack ? '\\n' + e.error.stack : ''));
          });
          
          window.addEventListener('unhandledrejection', (e) => {
            console.error('[Preview Unhandled Rejection]', e.reason);
            displayError(String(e.reason));
          });

          function displayError(message) {
            document.getElementById('loading').style.display = 'none';
            document.getElementById('root').style.display = 'none';
            const errorContainer = document.getElementById('error-container');
            errorContainer.style.display = 'block';
            errorContainer.innerHTML = \`<strong>⚠️ Preview Error:</strong>\${message}\`;
          }

          // Clean up previous React root before rendering new component
          function cleanupRoot() {
            if (currentRoot && typeof currentRoot.unmount === 'function') {
              try {
                currentRoot.unmount();
                currentRoot = null;
              } catch (e) {
                console.error('[Preview] Failed to unmount root:', e);
              }
            }
          }

          // Transform user code: remove imports/exports and normalize to App function
          function transformCode(code) {
            console.log('[Preview Transform] Original code length:', code.length);
            
            let transformed = code;
            
            // Remove all import statements (handles single and multi-line)
            transformed = transformed.replace(/^import\\s+[\\s\\S]*?from\\s+['\"\\\`][\\s\\S]*?['\"\\\`];?/gm, '');
            
            // Normalize export default function
            transformed = transformed.replace(/export\\s+default\\s+function\\s+\\w+\\s*\\(/gm, 'function App(');
            
            // Normalize export default const/let
            transformed = transformed.replace(/export\\s+default\\s+(const|let|var)\\s+\\w+\\s*=/gm, 'const App =');
            
            // Remove trailing export default statements
            transformed = transformed.replace(/export\\s+default\\s+\\w+;?$/gm, '');
            
            console.log('[Preview Transform] Transformed code length:', transformed.length);
            return transformed;
          }

          // Render component with proper error handling
          function renderComponent(code) {
            if (isRendering) {
              console.warn('[Preview] Already rendering, ignoring duplicate render request');
              return;
            }

            // Skip if code hasn't changed
            if (code === currentCode) {
              console.log('[Preview] Code unchanged, skipping render');
              return;
            }

            isRendering = true;

            try {
              // Hide error container and loading state
              document.getElementById('error-container').style.display = 'none';
              document.getElementById('loading').style.display = 'none';
              document.getElementById('root').style.display = 'block';

              // Clean up previous root
              cleanupRoot();

              // Transform the code
              const cleanCode = transformCode(code);

              // Compile and execute with Babel
              const transformedCode = Babel.transform(cleanCode, {
                presets: ['react', 'typescript'],
                filename: 'component.tsx',
              }).code;

              console.log('[Preview] Babel transform successful');

              // Mock Shadcn UI components
              const Button = ({children, className, variant, ...props}) => (
                React.createElement('button', {
                  className: \`inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 \${className || ''}\`,
                  style: { 
                    backgroundColor: 'hsl(222.2 47.4% 11.2%)',
                    color: 'hsl(210 40% 98%)'
                  },
                  ...props
                }, children)
              );
              
              const Input = ({className, ...props}) => (
                React.createElement('input', {
                  className: \`flex h-10 w-full rounded-md border px-3 py-2 text-sm \${className || ''}\`,
                  style: { borderColor: 'hsl(214.3 31.8% 91.4%)' },
                  ...props
                })
              );
              
              const Textarea = ({className, ...props}) => (
                React.createElement('textarea', {
                  className: \`flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm \${className || ''}\`,
                  style: { borderColor: 'hsl(214.3 31.8% 91.4%)' },
                  ...props
                })
              );
              
              const Badge = ({children, className, variant, ...props}) => (
                React.createElement('div', {
                  className: \`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold \${className || ''}\`,
                  style: { 
                    backgroundColor: 'hsl(222.2 47.4% 11.2%)',
                    color: 'hsl(210 40% 98%)'
                  },
                  ...props
                }, children)
              );
              
              const Avatar = ({children, className, ...props}) => (
                React.createElement('div', {
                  className: \`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full \${className || ''}\`,
                  ...props
                }, children)
              );
              
              const AvatarImage = ({src, alt}) => (
                React.createElement('img', {
                  className: 'aspect-square h-full w-full object-cover',
                  src: src,
                  alt: alt || 'avatar'
                })
              );
              
              const AvatarFallback = ({children}) => (
                React.createElement('div', {
                  className: 'flex h-full w-full items-center justify-center rounded-full text-sm font-semibold',
                  style: { backgroundColor: 'hsl(210 40% 96.1%)' }
                }, children)
              );
              
              const Card = ({children, className, ...props}) => (
                React.createElement('div', {
                  className: \`rounded-lg border shadow-sm \${className || ''}\`,
                  style: { 
                    borderColor: 'hsl(214.3 31.8% 91.4%)',
                    backgroundColor: 'hsl(0 0% 100%)'
                  },
                  ...props
                }, children)
              );
              
              const CardHeader = ({children, className, ...props}) => (
                React.createElement('div', {
                  className: \`flex flex-col space-y-1.5 p-6 \${className || ''}\`,
                  ...props
                }, children)
              );
              
              const CardTitle = ({children, className, ...props}) => (
                React.createElement('h2', {
                  className: \`text-2xl font-semibold leading-none tracking-tight \${className || ''}\`,
                  ...props
                }, children)
              );
              
              const CardDescription = ({children, className, ...props}) => (
                React.createElement('p', {
                  className: \`text-sm text-muted-foreground \${className || ''}\`,
                  style: { color: 'hsl(215.4 16.3% 46.9%)' },
                  ...props
                }, children)
              );
              
              const CardContent = ({children, className, ...props}) => (
                React.createElement('div', {
                  className: \`p-6 pt-0 \${className || ''}\`,
                  ...props
                }, children)
              );
              
              const CardFooter = ({children, className, ...props}) => (
                React.createElement('div', {
                  className: \`flex items-center p-6 pt-0 \${className || ''}\`,
                  ...props
                }, children)
              );
              
              const Dialog = ({children, open, onOpenChange}) => {
                const [isOpen, setIsOpen] = React.useState(open || false);
                return React.createElement('div', {},
                  React.Children.map(children, child => {
                    if (child?.type?.name === 'DialogTrigger') {
                      return React.cloneElement(child, { 
                        onClick: () => setIsOpen(!isOpen) 
                      });
                    }
                    if (child?.type?.name === 'DialogContent' && isOpen) {
                      return child;
                    }
                    return null;
                  })
                );
              };
              Dialog.displayName = 'Dialog';
              
              const DialogTrigger = ({children, asChild, onClick, ...props}) => {
                if (asChild && React.isValidElement(children)) {
                  return React.cloneElement(children, { onClick, ...props });
                }
                return React.createElement('button', { onClick, ...props }, children);
              };
              DialogTrigger.displayName = 'DialogTrigger';
              
              const DialogContent = ({children, className, ...props}) => (
                React.createElement('div', {
                  className: \`border rounded-md shadow-lg p-6 \${className || ''}\`,
                  style: { 
                    borderColor: 'hsl(214.3 31.8% 91.4%)',
                    backgroundColor: 'hsl(0 0% 100%)',
                    minWidth: '300px'
                  },
                  ...props
                }, children)
              );
              DialogContent.displayName = 'DialogContent';

              // Create component function dynamically
              const componentFunc = new Function(
                'React', 'Button', 'Input', 'Textarea', 'Badge', 'Avatar', 'AvatarImage', 'AvatarFallback', 'Card', 'CardHeader', 'CardTitle', 'CardDescription', 'CardContent', 'CardFooter', 'Dialog', 'DialogTrigger', 'DialogContent',
                transformedCode + '\\nreturn App;'
              );

              const App = componentFunc(
                React, Button, Input, Textarea, Badge, Avatar, AvatarImage, AvatarFallback, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Dialog, DialogTrigger, DialogContent
              );

              // Create and render root
              const root = ReactDOM.createRoot(document.getElementById('root'));
              root.render(React.createElement(App));

              // Store reference for cleanup on next render
              currentRoot = root;
              currentCode = code;

              console.log('[Preview] Render successful');
            } catch (error) {
              console.error('[Preview] Render error:', error);
              displayError(
                (error instanceof Error ? error.message : String(error)) +
                (error instanceof Error && error.stack ? '\\n\\n' + error.stack : '')
              );
            } finally {
              isRendering = false;
            }
          }

          // Listen for render messages from parent
          window.addEventListener('message', (event) => {
            if (event.data && event.data.type === 'render' && event.data.code) {
              console.log('[Preview] Received render request');
              renderComponent(event.data.code);
            }
          });

          // Signal to parent that iframe is ready
          console.log('[Preview] Iframe initialized and ready');
          window.parent.postMessage({ type: 'ready' }, '*');
        <\/script>
      </body>
    </html>
  `;

  return (
    <>
      {error && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 border border-red-200 p-4 overflow-auto">
          <div className="text-red-900 max-w-md text-center">
            <div className="text-lg font-semibold mb-2">❌ Preview Error</div>
            <div className="text-sm mb-4 font-mono whitespace-pre-wrap break-words">{error}</div>
            <button
              onClick={() => {
                setError(null);
                setIsIframeReady(false);
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      <iframe
        ref={iframeRef}
        className="w-full h-full border-none"
        title="Live Preview Sandbox"
        sandbox="allow-scripts"
        srcDoc={htmlTemplate}
        onLoad={() => {
          console.log('[LivePreview] Iframe onLoad fired');
        }}
      />
    </>
  );
}
