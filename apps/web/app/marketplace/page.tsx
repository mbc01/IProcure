import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { MarketplaceWorkspace } from "../../components/marketplace-workspace";
import { authOptions } from "../../lib/auth";
export const metadata = { title: "Marketplace | IProcure" };
export default async function MarketplacePage(){const session=await getServerSession(authOptions);if(!session?.user)redirect("/api/auth/signin/keycloak?callbackUrl=%2Fmarketplace");return <><div className="eyebrow">Product catalogue & marketplace</div><h1 className="title">Source with clarity</h1><p className="page-intro">Browse standard products and compare indicative offers from verified suppliers.</p><MarketplaceWorkspace/></>}
