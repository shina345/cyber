import { Preloader } from "@/components/ui/preloader";

export default function RootLoading() {
  return <Preloader fullscreen message="Syncing ledger databases..." />;
}
