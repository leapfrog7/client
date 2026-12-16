import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function ParliamentaryProcedure() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry
  return (
    <Tabs title={"Parliamentary Procedure"} userId={userId} topicName={"Parliamentary_Procedure"} />
  );
}
