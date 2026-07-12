import { useQuery } from "@tanstack/react-query";
import { fetchSchema } from "@/lib/data-service";

export function useSchema() {
  return useQuery({
    queryKey: ["schema"],
    queryFn: fetchSchema,
    staleTime: 5 * 60 * 1000, // 5 min cache
  });
}
