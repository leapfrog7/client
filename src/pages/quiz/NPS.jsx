import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function NPS() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry
  return (
    <Tabs title={"NPS Rules"} userId={userId} topicName={"NPS_Rules"} />
  );
}
