import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function CCA() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"CCS CCA Rules"} userId={userId} topicName={"CCA_Rules"} />
  );
}
