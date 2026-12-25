import { Home } from "@/components/Pages";
import { mizan } from "@/content";

export default function Page() {
  return <Home heading={<h1>{mizan.name}</h1>} />;
}
