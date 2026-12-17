import { redirect } from "next/navigation";

// "Hamjamiyat" was merged into the Lenta (see migration 0006).
export default function Page() {
  redirect("/feed");
}
