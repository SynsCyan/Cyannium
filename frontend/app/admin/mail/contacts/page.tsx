import type { Metadata } from "next";
import AddressBook from "@/components/admin/mail/address-book";

export const metadata: Metadata = {
  title: "주소록 | CyanNium",
};

export default function AdminContactsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <AddressBook />
    </main>
  );
}
