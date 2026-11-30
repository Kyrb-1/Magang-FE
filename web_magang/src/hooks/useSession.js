import { useEffect, useState } from "react";
import { getSession, subscribeSession } from "../lib/session";

export default function useSession() {
  const [session, setSession] = useState(getSession);

  useEffect(() => subscribeSession(setSession), []);

  return session;
}
