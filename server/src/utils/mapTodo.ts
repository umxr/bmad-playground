interface TodoRow {
  id: string
  text: string
  completed: boolean
  created_at: Date
}

interface TodoResponse {
  id: string
  text: string
  completed: boolean
  createdAt: string
}

export function mapTodo(row: TodoRow): TodoResponse {
  return {
    id: row.id,
    text: row.text,
    completed: row.completed,
    createdAt: row.created_at.toISOString(),
  }
}
