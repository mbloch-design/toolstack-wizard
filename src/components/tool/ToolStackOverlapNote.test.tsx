import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import ToolStackOverlapNote from "./ToolStackOverlapNote";
import { mapToolFromJson } from "@/lib/toolFromJson";
const pins=vi.hoisted(()=>({slugs:[] as string[],summaries:vi.fn()}));
vi.mock("@/hooks/useStackPins",()=>({useStackPins:()=>({state:{pinnedToolSlugs:pins.slugs}})}));
vi.mock("@/hooks/useSupabaseData",()=>({useToolSummaries:pins.summaries,useCategories:()=>({categories:[]})}));
const tool=mapToolFromJson({id:"candidate",slug:"candidate",name:"Candidate",category:"x",shortDescription:"",alternatives:["existing"],covers:[]});
const existing={...tool,id:"existing",slug:"existing",name:"Existing",alternatives:["candidate"]};
function show(){return <MemoryRouter><ToolStackOverlapNote tool={tool} prefix="/en" lang="en" t={(_,en)=>en}/></MemoryRouter>}
afterEach(()=>{cleanup();pins.summaries.mockReset();pins.slugs=[]});
it("never loads the complete catalogue for an empty or already-pinned stack, even after mounting",()=>{
 pins.summaries.mockReturnValue({tools:[existing]});
 const result=render(show());
 expect(pins.summaries).not.toHaveBeenCalled();
 pins.slugs=["existing","candidate"];
 result.rerender(show());
 expect(pins.summaries).not.toHaveBeenCalled();
});
it("loads full catalogue only for a relevant existing stack and preserves the comparison link",async()=>{
 pins.summaries.mockReturnValue({tools:[existing]});pins.slugs=["existing"];
 render(show());
 expect(pins.summaries).toHaveBeenCalled();
 expect(await screen.findByRole("link",{name:"Compare with Existing"})).toBeTruthy();
});
