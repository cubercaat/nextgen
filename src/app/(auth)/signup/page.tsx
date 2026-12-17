import { SignupForm } from "@/features/auth/forms";
import { googleAuthEnabled } from "@/lib/env";
export const metadata = { title: "Ro'yxatdan o'tish" };
export default function Page() { return <SignupForm google={googleAuthEnabled()} />; }
