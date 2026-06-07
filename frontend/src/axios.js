import axios from "axios";
//------Backend Link Defined-----
const instance=axios.create({baseURL: "https://student-management-backend-79jb.onrender.com"})
//------Intercepters for Attach Tokens-----------
instance.interceptors.request.use((req)=>{
    const token=localStorage.getItem("token");
    if(token){
        req.headers.Authorization=`Bearer ${token}`;
    }
    return req;
})
export default instance