import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function CA_Schemes() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"Govt. Schemes"} userId={userId} topicName={"CA_Schemes"} />
  );
}
