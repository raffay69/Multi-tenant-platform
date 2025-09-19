"use client";
import {
  OrganizationSwitcher,
  SignedIn,
  SignedOut,
  SignInButton,
  useAuth,
  useOrganization,
  UserButton,
} from "@clerk/nextjs";
import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-gray-100">
      <Navbar />
      <Main />
    </div>
  );
}

function Navbar() {
  const { isLoaded } = useAuth();
  return (
    <header className="flex justify-between items-center px-10 py-4 bg-slate-950 border-b border-slate-800 shadow-lg">
      <div className="font-bold text-xl tracking-wide text-indigo-400">
        Multi-Tenant Admin
      </div>
      <div>
        {isLoaded ? (
          <>
            <SignedOut>
              <div className="py-2 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-md transition font-medium">
                <SignInButton />
              </div>
            </SignedOut>
            <SignedIn>
              <div className="flex gap-4 items-center ">
                <OrganizationSwitcher
                  appearance={{
                    elements: {
                      rootBox:
                        "bg-white  rounded-md shadow-sm px-3 py-1 border border-slate-700 hover:border-indigo-500 transition",
                    },
                  }}
                />
                <UserButton
                  appearance={{
                    elements: {
                      userButtonAvatarBox:
                        "ring-2 ring-indigo-500 rounded-full transition",
                    },
                  }}
                />
              </div>
            </SignedIn>
          </>
        ) : (
          <div className="animate-pulse text-gray-400">Loading...</div>
        )}
      </div>
    </header>
  );
}

function Main() {
  const [approvals, setApprovals] = useState([]);
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const selectedOrganization = useOrganization();

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) return;
    if (selectedOrganization.membership.roleName !== "Admin") return;

    fetchApprovals();
  }, [isLoaded, isSignedIn]);

  async function fetchApprovals() {
    const res = await axios.get(
      "https://multi-tenant-platform.onrender.com/admin/waiting-for-approval",
      {
        headers: {
          Authorization: `Bearer ${await getToken({
            template: "custom_token",
          })}`,
        },
      }
    );
    setApprovals(res.data);
  }

  if (!isLoaded)
    return (
      <div className="flex justify-center items-center h-[70vh] text-lg text-gray-400 animate-pulse">
        Loading...
      </div>
    );

  if (!isSignedIn)
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-10 shadow-xl text-center">
          <p className="font-bold text-2xl text-red-400">
            Please sign in with the Tenant admin account to manage members
          </p>
        </div>
      </div>
    );

  if (selectedOrganization.membership.roleName !== "Admin")
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-10 shadow-xl text-center">
          <p className="font-bold text-2xl text-yellow-400">
            🚫 You Are Not The Admin of This Tenant
          </p>
        </div>
      </div>
    );

  async function handleApprove(id, slug) {
    try {
      const res = await axios.post(
        `https://multi-tenant-platform.onrender.com/admin/tenant/${slug}/upgrade`,
        {
          id,
        },
        {
          headers: {
            Authorization: `Bearer ${await getToken({
              template: "custom_token",
            })}`,
          },
        }
      );
      toast("Successfully Approved");
      fetchApprovals();
    } catch (e) {
      toast(`Error updating approval ${e.message}`);
    }
  }

  return (
    <div className="flex flex-col items-center py-12 px-6 min-h-[80vh] bg-slate-900">
      {/* Welcome Section */}
      <div className="w-full max-w-3xl bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-2xl text-center mb-10">
        <p className="text-3xl font-semibold text-green-400">Welcome Admin</p>
        <p className="text-gray-400 mt-2 text-sm">
          You have full control over this tenant.
        </p>
      </div>

      {/* Approvals Section */}
      <div className="w-full max-w-3xl bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-2xl">
        <h2 className="text-xl font-bold text-gray-200 mb-6">
          Pending Approvals
        </h2>
        {approvals.length === 0 ? (
          <p className="text-gray-400 text-center">No approvals currently ✅</p>
        ) : (
          <div className="space-y-4">
            {approvals.map((approval) => (
              <div
                key={approval._id}
                className="flex justify-between items-center bg-slate-700 px-4 py-3 rounded-lg border border-slate-600"
              >
                <p className="text-gray-200">{approval.email}</p>
                <button
                  onClick={() =>
                    handleApprove(
                      approval._id,
                      selectedOrganization.organization.slug
                    )
                  }
                  className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Approve
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
