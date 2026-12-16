import Tabs from "../../components/Tabs";

import useAuthGuard from "../../assets/useAuthGuard";

export default function CA_Economy() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry
  return (
    <Tabs title="Economy" userId={userId} topicName="CA_Economy" />
  );
}
