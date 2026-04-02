import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTodo } from '../api/todoApi'
import type { Todo } from '../types/todo'

export function useCreateTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (text: string) => createTodo(text),
    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] })
      const previous = queryClient.getQueryData<Todo[]>(['todos'])
      queryClient.setQueryData<Todo[]>(['todos'], (old) => [
        { id: crypto.randomUUID(), text, completed: false, createdAt: new Date().toISOString() },
        ...(old ?? []),
      ])
      return { previous }
    },
    onError: (_err, _text, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['todos'], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })
}
