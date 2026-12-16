import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function Conduct() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"Conduct Rules"} userId={userId} topicName={"Conduct_Rules"} />
  );
}
