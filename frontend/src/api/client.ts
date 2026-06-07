const API_BASE = 'http://localhost:3001/api';

export const apiClient = {
  async generateComponent(prompt: string) {
    const res = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    if (!res.ok) throw new Error('Failed to generate component');
    return res.json();
  },

  async getComponents() {
    const res = await fetch(`${API_BASE}/components`);
    if (!res.ok) throw new Error('Failed to fetch components');
    return res.json();
  },

  async getComponent(id: string) {
    const res = await fetch(`${API_BASE}/components/${id}`);
    if (!res.ok) throw new Error('Failed to fetch component');
    return res.json();
  },
};
