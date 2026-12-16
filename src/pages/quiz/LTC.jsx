import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function LTC() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry
  return (
    <Tabs title={"LTC Rules"} userId={userId} topicName={"LTC_Rules"} />
  );
}
