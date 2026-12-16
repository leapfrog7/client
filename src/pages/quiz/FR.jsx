import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function FR() {
  const userId = useAuthGuard();

  return (
    <>
      <Tabs title={"FR"} userId={userId} topicName={"FR_SR"} />
      {/* This topic Name must be as per dbTitle */}
    </>
  );
}
