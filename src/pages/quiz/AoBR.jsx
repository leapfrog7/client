import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function AoBR() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <>
      <Tabs title={"AoBR"} userId={userId} topicName={"AoBR"} />
      {/* This topic Name should be exactly same as in MongoDB */}
    </>
  );
}
