import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function OfficeProcedure() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"Office Procedure"} userId={userId} topicName={"Office_Procedure"} />
  );
}
