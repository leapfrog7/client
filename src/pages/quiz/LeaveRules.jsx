import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function LeaveRules() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"CCS Leave Rules"} userId={userId} topicName={"Leave_Rules"} />
  );
}
