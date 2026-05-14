const API_BASE_URL = 'http://localhost:4000/api';

const parseResponse = async (response) => {
  const payload = await response.json();

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || 'ارتباط با سرور برقرار نشد');
  }

  return payload.data;
};

export const apiGet = async (path) => {
  const response = await fetch(`${API_BASE_URL}${path}`);
  return parseResponse(response);
};

export const apiSend = async (path, method, body) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  return parseResponse(response);
};

export const apiPost = (path, body) => apiSend(path, 'POST', body);
export const apiPut = (path, body) => apiSend(path, 'PUT', body);
export const apiPatch = (path, body) => apiSend(path, 'PATCH', body);
export const apiDelete = async (path) => {
  const response = await fetch(`${API_BASE_URL}${path}`, { method: 'DELETE' });
  return parseResponse(response);
};
