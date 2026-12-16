import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function TARules() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"TA Rules"} userId={userId} topicName={"TA_Rules"} />
  );
}
