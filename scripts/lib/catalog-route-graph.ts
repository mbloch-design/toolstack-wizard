export interface CatalogueGraphChunk {
  fileName: string;
  moduleIds: readonly string[];
  imports: readonly string[];
  dynamicImports: readonly string[];
}
const normalized = (id: string) => id.replace(/\\/g,"/");
const hasModule = (chunk: CatalogueGraphChunk, path: string) => chunk.moduleIds.some(id=>normalized(id).endsWith(path));

/** A cheap guard over the actual Rollup output; never inspect a data chunk as
 * though a lazy import were an eager dependency. Fixture builds that do not
 * contain the real app entry retain their transport-projection contracts. */
export function assertPublicCatalogueBoundary(chunks: readonly CatalogueGraphChunk[]) {
  const entry = chunks.find(chunk=>hasModule(chunk,"/src/main.tsx"));
  if (!entry) return;
  const indexChunks = new Set(chunks.filter(c=>c.moduleIds.some(id=>normalized(id).includes("/src/data/tools_index.json"))).map(c=>c.fileName));
  if (indexChunks.size===0) throw new Error("Missing complete catalogue chunk from public build");
  const byName = new Map(chunks.map(c=>[c.fileName,c]));
  const guarded = [["entry",entry],["ComparePage",chunks.find(c=>hasModule(c,"/src/pages/ComparePage.tsx"))],["GuideDetailPage",chunks.find(c=>hasModule(c,"/src/pages/GuideDetailPage.tsx"))],["ToolDetailPage",chunks.find(c=>hasModule(c,"/src/pages/ToolDetailPage.tsx"))]] as const;
  for(const [name,root] of guarded) {
    if(!root) throw new Error(`Missing guarded catalogue route: ${name}`);
    const visited = new Set<string>();
    const visit=(file:string)=>{
      if(visited.has(file))return;
      if(indexChunks.has(file))throw new Error(`Eager catalogue dependency in ${name}: ${file}`);
      visited.add(file);
      byName.get(file)?.imports.forEach(visit);
    };
    visit(root.fileName);
  }
}
