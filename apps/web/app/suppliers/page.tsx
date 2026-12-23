import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { SupplierWorkspace } from "../../components/supplier-workspace";
import { authOptions } from "../../lib/auth";
export const metadata = { title: "Supplier management | IProcure" };
export default async function SuppliersPage(){const session=await getServerSession(authOptions);if(!session?.user)redirect("/api/auth/signin/keycloak?callbackUrl=%2Fsuppliers");return <><div className="eyebrow">Supplier management</div><h1 className="title">Supplier workspace</h1><p className="page-intro">Manage business identity, private supporting documents and independent verification.</p><SupplierWorkspace/></>}
