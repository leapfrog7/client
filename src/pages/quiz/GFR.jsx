import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function GFR() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"GFR"} userId={userId} topicName={"GFR"} />
  );
}
