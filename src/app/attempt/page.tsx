"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AttemptRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/join-session"); }, [router]);
  return null;
}
