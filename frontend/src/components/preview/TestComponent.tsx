/**
 * TestComponent - Minimal test component to verify LivePreview rendering
 * Use this to validate that the preview system is working correctly
 */
export default function TestComponent() {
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
}
