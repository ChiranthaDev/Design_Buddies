import Image from "next/image";
import { LoginForm } from "@/components/admin/login-form";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-forest p-5">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-card bg-white p-7">
        <div className="flex items-center gap-3">
          <Image
            src="/images/logo-mark.png"
            alt=""
            width={280}
            height={304}
            className="h-11 w-auto brightness-75"
          />
          <h1 className="text-xl font-bold">Design Buddies admin</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
