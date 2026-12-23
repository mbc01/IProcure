"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "../lib/api";
export type Organisation = { id:string; displayName:string; role:string; status:string };
export function OrganisationPicker({ value, onChange }: { value:string; onChange:(organisation:Organisation|undefined)=>void }) {
  const [items,setItems]=useState<Organisation[]>([]); const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
  useEffect(()=>{let active=true;api<Organisation[]>("/organisations").then(data=>{if(active){setItems(data);if(data.length===1)onChange(data[0]);}}).catch(e=>{if(active)setError(e instanceof ApiError?e.message:"Organisations could not be loaded")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[onChange]);
  return <div className="workspace-picker"><label htmlFor="workspace-organisation">Organisation workspace</label><select id="workspace-organisation" value={value} onChange={e=>onChange(items.find(item=>item.id===e.target.value))} disabled={loading}><option value="">{loading?"Loading organisations…":"Select an organisation"}</option>{items.map(item=><option key={item.id} value={item.id}>{item.displayName} · {item.role.replaceAll("_"," ")}</option>)}</select>{error&&<p role="alert" className="form-error">{error}</p>}{!loading&&!error&&items.length===0&&<p className="empty">No active organisation memberships were found. Create an organisation first.</p>}</div>;
}
