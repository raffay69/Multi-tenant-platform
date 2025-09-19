"use client";

import {
  OrganizationSwitcher,
  SignedIn,
  SignedOut,
  SignInButton,
  useAuth,
  useOrganization,
  UserButton,
  useUser,
} from "@clerk/nextjs";
import axios from "axios";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function MemberHome() {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Navbar />
      <Main />
    </div>
  );
}

function Navbar() {
  const { isLoaded } = useAuth();
  const params = useParams();
  return (
    <header className="flex justify-between items-center px-10 py-4 bg-gray-800 border-b border-gray-700 shadow-md">
      <div className="font-bold text-2xl text-indigo-400 tracking-wide">
        {params.subdomain.toUpperCase()}
      </div>
      <div>
        {isLoaded ? (
          <>
            <SignedOut>
              <div className="py-2 px-6 bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md transition font-medium">
                <SignInButton />
              </div>
            </SignedOut>
            <SignedIn>
              <div className="flex gap-4 items-center">
                <OrganizationSwitcher
                  appearance={{
                    elements: {
                      rootBox:
                        "bg-white rounded-md shadow-sm px-3 py-1 border border-slate-700 hover:border-indigo-500 transition",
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
  const params = useParams();
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const { user } = useUser();
  const selectedOrganization = useOrganization();
  const [isPaid, setIsPaid] = useState(false);
  const [applied, setApplied] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  // Notes State
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) return;
    if (selectedOrganization.organization.slug !== params.subdomain) return;
    if (selectedOrganization.membership.roleName !== "Member") return;

    fetchAllNotes();
    fetchMembershipDetails();
  }, [isLoaded, isSignedIn]);

  async function fetchAllNotes() {
    const res = await axios.get(
      "https://multi-tenant-platform.onrender.com/member/note",
      {
        headers: {
          Authorization: `Bearer ${await getToken({
            template: "custom_token",
          })}`,
        },
      }
    );
    setNotes(res.data);
  }

  async function fetchMembershipDetails() {
    try {
      setStatusLoading(true);
      const res = await axios.get(
        "https://multi-tenant-platform.onrender.com/member/membership-status",
        {
          headers: {
            Authorization: `Bearer ${await getToken({
              template: "custom_token",
            })}`,
          },
        }
      );
      setIsPaid(res.data.isPremium);
      setApplied(res.data.appliedForPremium);
      setStatusLoading(false);
    } catch (err) {
      setStatusLoading(false);
      console.error("Failed to fetch membership details", err);
      toast(`Error fetching membership status ${err.message}`);
    }
  }

  async function handleClick() {
    try {
      const res = await axios.get(
        "https://multi-tenant-platform.onrender.com/member/upgrade",
        {
          headers: {
            Authorization: `Bearer ${await getToken({
              template: "custom_token",
            })}`,
          },
        }
      );
      if (res.status === 200) {
        toast(
          "Successfully applied for pro membership, wait for admins approval"
        );
        fetchMembershipDetails();
      }
    } catch (e) {
      toast(e.message);
    }
  }

  // Notes Handlers
  const handleAddNote = async () => {
    try {
      if (!newNote.trim()) return;
      const res = await axios.post(
        "https://multi-tenant-platform.onrender.com/member/note",
        {
          note: newNote.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${await getToken({
              template: "custom_token",
            })}`,
          },
        }
      );
      setNewNote("");
      toast("Note added successfully");
      fetchAllNotes();
    } catch (e) {
      setNewNote("");
      toast(`Error adding note : ${e.response.data.message}`);
    }
  };

  const handleDelete = async (_id) => {
    try {
      const res = await axios.delete(
        `https://multi-tenant-platform.onrender.com/member/note/${_id}`,
        {
          headers: {
            Authorization: `Bearer ${await getToken({
              template: "custom_token",
            })}`,
          },
        }
      );
      toast("Note deleted successfully");
      fetchAllNotes();
    } catch (e) {
      console.log(e.response.data.message);
      toast(e.response.data.message);
    }
  };

  const handleEdit = (_id, currentNote) => {
    setEditingId(_id);
    setEditText(currentNote);
  };

  const handleSave = async (_id) => {
    try {
      const res = await axios.put(
        `https://multi-tenant-platform.onrender.com/member/note/${_id}`,
        {
          newNote: editText.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${await getToken({
              template: "custom_token",
            })}`,
          },
        }
      );
      toast("Note edited successfully");
      setEditingId(null);
      setEditText("");
      fetchAllNotes();
    } catch (e) {
      toast(e.response.data.message);
      setEditingId(null);
      setEditText("");
    }
  };

  if (!isLoaded)
    return (
      <div className="flex justify-center items-center h-[70vh] text-gray-400 animate-pulse">
        Loading...
      </div>
    );

  if (!isSignedIn)
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-10 shadow-lg text-center">
          <p className="text-red-400 font-bold text-2xl">Not signed in</p>
        </div>
      </div>
    );

  if (selectedOrganization.organization.slug !== params.subdomain)
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-10 shadow-lg text-center">
          <p className="text-yellow-400 font-bold text-2xl">
            YOU DO NOT BELONG TO THIS TENANT
          </p>
        </div>
      </div>
    );

  if (selectedOrganization.membership.roleName !== "Member")
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-10 shadow-lg text-center">
          <p className="text-orange-400 font-bold text-2xl">
            You are not a member of this Tenant
          </p>
        </div>
      </div>
    );

  const filteredNotes = notes.filter(
    (n) =>
      n.note.includes(search.trim()) || n.addedBy.email.includes(search.trim())
  );

  return (
    <div className="relative flex flex-col items-center min-h-screen bg-gray-900 text-white p-6">
      {/* Upgrade Button */}
      <div className="absolute top-6 left-6">
        {!statusLoading && !isPaid && !applied && (
          <button
            onClick={handleClick}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md"
          >
            Upgrade to Pro
          </button>
        )}
        {!statusLoading && applied && !isPaid && (
          <div className="px-4 py-2 bg-gray-700 rounded-lg shadow-md">
            Waiting for admin approval
          </div>
        )}
        {!statusLoading && isPaid && (
          <div className="px-4 py-2 bg-green-600 rounded-lg shadow-md">
            Pro Member
          </div>
        )}
      </div>

      {/* Create Note Section */}
      <div className="w-full max-w-2xl bg-gray-800 rounded-2xl shadow-lg p-6 mb-8 mt-20">
        <h2 className="text-xl font-semibold mb-4 text-gray-200">Add a Note</h2>
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Write your note here..."
          className="w-full p-3 rounded-lg bg-gray-700 text-white border border-gray-600 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
        <button
          onClick={handleAddNote}
          className="px-5 py-2 bg-green-600 hover:bg-green-700 rounded-lg shadow-md"
        >
          Add Note
        </button>
      </div>

      {/* All Notes Section */}
      <div className="w-full max-w-2xl">
        <h2 className="text-xl font-semibold mb-4 text-gray-200">All Notes</h2>
        <div className="mb-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            type="text"
            placeholder="Search notes..."
            className="w-full px-4 py-2 rounded-xl bg-gray-800 text-gray-200 placeholder-gray-500 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>
        <div className="space-y-4">
          {filteredNotes.length === 0 && (
            <p className="text-gray-400">No notes available yet.</p>
          )}
          {filteredNotes.map((n) => (
            <div key={n._id} className="bg-gray-800 rounded-2xl shadow-lg p-5">
              <p className="text-sm text-gray-400 mb-2">
                Added by: <span className="font-medium">{n.addedBy.email}</span>
              </p>
              {editingId === n._id ? (
                <div>
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full p-3 rounded-lg bg-gray-700 text-white border border-gray-600 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                  <button
                    onClick={() => handleSave(n._id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md mr-2"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg shadow-md"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-gray-200 mb-3">{n.note}</p>
                  {n.addedBy.userID === user.id && (
                    <>
                      <button
                        onClick={() => handleEdit(n._id, n.note)}
                        className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 rounded-lg shadow-md mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(n._id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg shadow-md"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
