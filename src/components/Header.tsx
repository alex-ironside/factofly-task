"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import LoginDialog from "./LoginDialog";
import RegisterDialog from "./RegisterDialog";

export default function Header() {
  const { user, logout, isLoading } = useAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  return (
    <>
      <header className="bg-white py-4 border-b border-gray-200">
        <div className="mx-auto max-w-5xl px-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-3xl text-[#919191] cursor-pointer hover:opacity-80 transition-opacity">
              Pokédex
            </h1>
          </Link>
          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="text-sm text-gray-500">Loading...</div>
            ) : user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-[#333333]">
                  {user.name || user.email}
                </span>
                <button
                  onClick={logout}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-md text-[#333333] hover:bg-gray-50"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-md text-[#333333] hover:bg-gray-50"
                >
                  Login
                </button>
                <button
                  onClick={() => setIsRegisterOpen(true)}
                  className="px-4 py-2 text-sm bg-[#30A7D7] text-white rounded-md hover:bg-[#2a96c5]"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <LoginDialog
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
      <RegisterDialog
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />
    </>
  );
}
