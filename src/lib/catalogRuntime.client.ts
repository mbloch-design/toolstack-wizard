import { loadFullSummaries } from "@/lib/catalogFullStore";
import { createCatalogResource } from "@/lib/catalogRuntimeResource";
const resource = createCatalogResource(loadFullSummaries);
export const readFullSummaries = resource.read;
export const preloadFullSummaries = resource.preload;
