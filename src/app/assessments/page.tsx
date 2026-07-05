"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AssessmentsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/join-session"); }, [router]);
  return null;
}
