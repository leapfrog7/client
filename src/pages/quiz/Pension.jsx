import Tabs from "../../components/Tabs";
import useAuthGuard from "../../assets/useAuthGuard";

export default function Pension() {
  const userId = useAuthGuard(); // <- handles all redirects/expiry

  return (
    <Tabs title={"Pension Rules"} userId={userId} topicName={"Pension_Rules"} />
  );
}

// import { useState, useEffect } from "react";
// import axios from "axios";
// import Loading from "../../components/Loading";

// const Pension = () => {
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const token = localStorage.getItem("jwtToken");
//   useEffect(() => {
//     console.log(token);
//     const fetchData = async () => {
//       try {
//         const response = await axios.get(
//           "http://localhost:5000/api/v1/quiz/pension",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         setData(response.data); // Update the state with the fetched data
//       } catch (error) {
//         setError(error.message); // Update the state with the error message
//       } finally {
//         setLoading(false); // Set loading to false once data is fetched or an error occurs
//       }
//     };

//     fetchData();
//   }, [token]);

//   if (loading) {
//     return <div>Loading...</div>;
//   }

//   if (error) {
//     return <Loading />;
//   }

//   return (
//     <div>
//       <h1>Pension Data</h1>
//       <pre>{JSON.stringify(data, null, 2)}</pre>
//     </div>
//   );
// };

// export default Pension;
