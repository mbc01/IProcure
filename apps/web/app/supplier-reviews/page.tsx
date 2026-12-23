import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../lib/auth";
import { SupplierReviewWorkspace } from "../../components/supplier-review-workspace";
export const metadata={title:"Supplier verification | IProcure"};
export default async function SupplierReviewsPage(){const session=await getServerSession(authOptions);if(!session?.user)redirect("/api/auth/signin/keycloak?callbackUrl=%2Fsupplier-reviews");return <><div className="eyebrow">Independent verification</div><h1 className="title">Supplier review queue</h1><p className="page-intro">Only appointed platform reviewers may decide. A verification decision does not certify product quality.</p><SupplierReviewWorkspace/></>}
