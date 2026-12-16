import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function Constitution() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry
  return (
    <Tabs title={"Constitution"} userId={userId} topicName={"Constitution"} />
  );
}
