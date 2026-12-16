import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function DFPR_2024() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"DFPR, 2024"} userId={userId} topicName={"DFPR_2024"} />
  );
}
