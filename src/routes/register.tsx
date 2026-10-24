import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "Register — SafeRoute" }, { name: "description", content: "Create a SafeRoute account." },
    { property: "og:title", content: "Register — SafeRoute" }, { property: "og:description", content: "Create a SafeRoute account." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <AuthForm mode="register" />,
});
