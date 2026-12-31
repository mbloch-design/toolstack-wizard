import { describe, expect, it } from "vitest";
import { createCatalogResource } from "./catalogRuntimeResource";

function deferred<T>() {
  let resolve!: (value:T)=>void;
  let reject!: (error:Error)=>void;
  const promise = new Promise<T>((yes,no)=>{resolve=yes;reject=no;});
  return {promise,resolve,reject};
}
function caught(read:()=>unknown) { try {read();} catch (error) {return error;} throw Error("Expected resource to suspend or fail"); }

describe("browser catalogue resource", () => {
  it("does not start any loading until first intent or real render", () => {
    let loads=0; const item=deferred<string[]>();
    const resource=createCatalogResource(()=>{loads++;return item.promise;});
    expect(loads).toBe(0);
    expect(caught(resource.read)).toBe(resource.preload());
    expect(loads).toBe(1);
    item.resolve(["one"]);
  });
  it("shares the suspended promise and returns the complete same catalogue after resolution", async () => {
    const item=deferred<string[]>(); const resource=createCatalogResource(()=>item.promise);
    const pending=resource.preload();
    expect(caught(resource.read)).toBe(pending);
    expect(resource.preload()).toBe(pending);
    const rows=["one","two"];
    item.resolve(rows);
    await pending;
    expect(resource.read()).toBe(rows);
    expect(await resource.preload()).toBe(rows);
  });
  it("propagates a real import failure, with an explicit retry and no misleading empty catalogue", async () => {
    let loads=0;
    const fault=new Error("network offline");
    const resource=createCatalogResource(()=> ++loads===1 ? Promise.reject(fault) : Promise.resolve(["one"]));
    await expect(resource.preload()).rejects.toBe(fault);
    expect(caught(resource.read)).toBe(fault);
    expect(caught(resource.read)).toBe(fault);
    expect(loads).toBe(1);
    await expect(resource.preload()).resolves.toEqual(["one"]);
    expect(resource.read()).toEqual(["one"]);
    expect(loads).toBe(2);
  });
});
