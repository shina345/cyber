import { Preloader } from "@/components/ui/preloader";

export default function DashboardLoading() {
  return <Preloader fullscreen message="Syncing portfolio metrics..." />;
}
