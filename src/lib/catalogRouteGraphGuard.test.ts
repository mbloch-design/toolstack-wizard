import { expect, it } from "vitest";
import { assertPublicCatalogueBoundary, type CatalogueGraphChunk } from "../../scripts/lib/catalog-route-graph";
const chunk = (fileName:string,moduleIds:string[],imports:string[]=[],dynamicImports:string[]=[]): CatalogueGraphChunk=>({fileName,moduleIds,imports,dynamicImports});
const entries=[chunk('index.js',['/src/main.tsx'],['shell.js']),chunk('compare.js',['/src/pages/ComparePage.tsx'],['shell.js']),chunk('guide.js',['/src/pages/GuideDetailPage.tsx'],['shell.js']),chunk('tool.js',['/src/pages/ToolDetailPage.tsx'],['shell.js'])];
const index=chunk('data-tool-index.js',['\u0000browser-tool-index:/src/data/tools_index.json.js']);
it('accepts route-bound lazy catalogue imports without prohibiting their use on intent',()=>{
 expect(()=>assertPublicCatalogueBoundary([...entries,chunk('shell.js',['/src/App.tsx'],[],['data-tool-index.js']),index])).not.toThrow();
});
it('fails a real static path to the catalogue in the public entry or comparison/guide chunks',()=>{
 expect(()=>assertPublicCatalogueBoundary([...entries,chunk('shell.js',['/src/App.tsx'],['data-tool-index.js']),index])).toThrow(/catalogue.*entry|entry.*catalogue/i);
 const isolated=[entries[0],chunk('compare.js',['/src/pages/ComparePage.tsx'],['data-tool-index.js']),entries[2],entries[3],chunk('shell.js',['/src/App.tsx']),index];
 expect(()=>assertPublicCatalogueBoundary(isolated)).toThrow(/ComparePage/);
 const tool=[...entries.slice(0,3),chunk('tool.js',['/src/pages/ToolDetailPage.tsx'],['data-tool-index.js']),chunk('shell.js',['/src/App.tsx']),index];
 expect(()=>assertPublicCatalogueBoundary(tool)).toThrow(/ToolDetailPage/);
});
it('does not impose the full-app constraint on transport-only build fixtures',()=>{
 expect(()=>assertPublicCatalogueBoundary([chunk('fixture.js',['/fixture.js'],['data-tool-index.js']),index])).not.toThrow();
});
