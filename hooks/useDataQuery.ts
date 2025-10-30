import { useQuery, useMutation, useQueryClient, QueryKey } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useDataQuery<T>(
  key: QueryKey,
  storageKey: string,
  defaultValue: T
) {
  const query = useQuery<T>({
    queryKey: key,
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        console.log(`Loaded ${storageKey} from storage:`, data.length || 0, 'items');
        return data;
      }
      return defaultValue;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return query;
}

type MutationContext = {
  previousData: unknown;
};

export function useDataMutation<T, TVariables>(
  key: QueryKey,
  storageKey: string,
  mutationFn: (variables: TVariables) => Promise<T>
) {
  const queryClient = useQueryClient();

  const mutation = useMutation<T, Error, TVariables, MutationContext>({
    mutationFn,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: key });
      const previousData = queryClient.getQueryData(key);
      return { previousData };
    },
    onError: (err, _variables, context) => {
      console.error('Mutation error:', err);
      if (context?.previousData) {
        queryClient.setQueryData(key, context.previousData);
      }
    },
    onSuccess: async (data) => {
      console.log('Mutation success, invalidating query:', key);
      await AsyncStorage.setItem(storageKey, JSON.stringify(data));
      queryClient.invalidateQueries({ queryKey: key });
    },
  });

  return mutation;
}

export function useDailyReports() {
  return useDataQuery(
    ['dailyReports'],
    'daily_reports',
    []
  );
}

export function useDefects() {
  return useDataQuery(
    ['defects'],
    'defects',
    []
  );
}

export function useProgress() {
  return useDataQuery(
    ['progress'],
    'rooms_progress',
    {}
  );
}

export function useDocuments() {
  return useDataQuery(
    ['documents'],
    'documents',
    []
  );
}
