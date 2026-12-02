export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  retries = 2
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let attempt = 0;
  while (true) {
    try {
      const res = await fetch(url, {
        ...options,
        headers,
        credentials: 'same-origin',
      });

      if ((res.status === 429 || res.status === 503) && attempt < retries) {
        attempt++;
        const jitter = 200 + Math.random() * 350;
        await new Promise((r) => setTimeout(r, jitter * attempt));
        continue;
      }

      const contentType = res.headers.get('Content-Type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? await res.json().catch(() => ({})) : null;

      if (!res.ok) {
        throw new ApiError(
          (data && (data.error || data.message)) || `Request failed (${res.status})`,
          res.status
        );
      }

      return data as T;
    } catch (err) {
      if (err instanceof ApiError || attempt >= retries) {
        throw err;
      }
      attempt++;
      await new Promise((r) => setTimeout(r, 250 * attempt));
    }
  }
}
