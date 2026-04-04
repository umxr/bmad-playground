import type { Todo, CreateTodoRequest } from '../types/todo'

const API_URL = import.meta.env.VITE_API_URL
if (!API_URL) {
  throw new Error('VITE_API_URL environment variable is not defined')
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  const onExternalAbort = () => controller.abort()
  if (init?.signal) {
    if (init.signal.aborted) {
      clearTimeout(timer)
      controller.abort()
      return fetch(input, { ...init, signal: controller.signal })
    }
    init.signal.addEventListener('abort', onExternalAbort)
  }

  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
    init?.signal?.removeEventListener('abort', onExternalAbort)
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`
    try {
      const body = await res.json()
      if (body.error) message = body.error
    } catch {
      /* response wasn't JSON, use default message */
    }
    throw new Error(message)
  }
  return res.json()
}

export async function getTodos(signal?: AbortSignal): Promise<Todo[]> {
  const res = await fetchWithTimeout(`${API_URL}/todos`, { signal })
  return handleResponse<Todo[]>(res)
}

export async function createTodo(text: string): Promise<Todo> {
  const res = await fetchWithTimeout(`${API_URL}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text } satisfies CreateTodoRequest),
  })
  return handleResponse<Todo>(res)
}

export async function updateTodo(id: string, completed: boolean): Promise<Todo> {
  const res = await fetchWithTimeout(`${API_URL}/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  })
  return handleResponse<Todo>(res)
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetchWithTimeout(`${API_URL}/todos/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`
    try {
      const body = await res.json()
      if (body.error) message = body.error
    } catch {
      /* response wasn't JSON, use default message */
    }
    throw new Error(message)
  }
}
