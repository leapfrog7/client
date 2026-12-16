import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function NPS() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry
  return (
    <Tabs title={"Allowances"} userId={userId} topicName={"HRA_Rules"} />
  );
}
