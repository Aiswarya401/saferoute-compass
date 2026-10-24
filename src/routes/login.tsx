import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Log in — SafeRoute" }, { name: "description", content: "Log in to SafeRoute." },
    { property: "og:title", content: "Log in — SafeRoute" }, { property: "og:description", content: "Log in to SafeRoute." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <AuthForm mode="login" />,
});
