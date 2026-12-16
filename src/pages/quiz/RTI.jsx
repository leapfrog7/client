import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function RTI() {
  const userId = useAuthGuard();

  return (
    <Tabs title={"RTI Act"} userId={userId} topicName={"RTI_Act"} />
  );
}
