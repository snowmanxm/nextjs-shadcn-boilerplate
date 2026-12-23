export function createResourceQueryKeys<TResource extends string>(resource: TResource) {
  return {
    all: [resource] as const,
    lists: () => [resource, 'list'] as const,
    list: <TParams extends Record<string, unknown>>(params: TParams) =>
      [resource, 'list', params] as const,
    details: () => [resource, 'detail'] as const,
    detail: (id: string) => [resource, 'detail', id] as const,
  };
}

export const queryKeys = {
  health: ['health'] as const,
} as const;
