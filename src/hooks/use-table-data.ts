import { useQuery } from "@tanstack/react-query";
import { fetchTableData } from "@/lib/data-service";

export function useTableData(
  tableName: string,
  options?: { limit?: number; orderBy?: string; ascending?: boolean; enabled?: boolean }
) {
  return useQuery({
    queryKey: ["table-data", tableName, options],
    queryFn: () => fetchTableData(tableName, options),
    staleTime: 2 * 60 * 1000,
    enabled: options?.enabled !== false,
  });
}
