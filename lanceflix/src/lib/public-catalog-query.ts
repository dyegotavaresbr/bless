import { queryOptions } from "@tanstack/react-query";
import { readPublicCatalog } from "./public-catalog.functions";
export const publicCatalogOptions = queryOptions({ queryKey: ["public-catalog"], queryFn: () => readPublicCatalog(), staleTime: 15000 });