import Tabs from "../../components/Tabs";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

export default function DFPR() {
  const [userId, setUserId] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    getUserId();
  }, []);

  function getUserId() {
    const token = localStorage.getItem("jwtToken");
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000; // Current time in seconds
        console.log(decodedToken, currentTime);
        if (decodedToken.exp < currentTime) {
          // Check if the token is expired
          console.log("Token expired");
          localStorage.removeItem("jwtToken");
          navigate("/pages/TokenExpired");
        } else {
          console.log(decodedToken.userId);
          setUserId(decodedToken.userId);
        }
      } catch (error) {
        console.error("Invalid token", error);
        localStorage.removeItem("jwtToken");
      }
    } else {
      console.log("User is logged out");
      navigate("/pages/NotLoggedIn");
    }
  }

  return (
    <Tabs title={"DFPR, 1978"} userId={userId} topicName={"DFPR"} />
  );
}
