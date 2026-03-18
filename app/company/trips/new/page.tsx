import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import TripForm from "../TripForm";

export default async function NewTripPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "COMPANY") redirect("/dashboard");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black text-gray-900 mb-2">Create New Trip</h1>
      <p className="text-gray-500 mb-8">Fill in the details to publish your trip</p>
      <TripForm mode="create" />
    </div>
  );
}
