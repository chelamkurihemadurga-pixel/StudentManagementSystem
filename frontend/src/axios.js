import axios from "axios";
//------Backend Link Defined-----
const instance=axios.create({baseURL:"http://localhost:5000"})
//------Intercepters for Attach Tokens-----------
instance.interceptors.request.use((req)=>{
    const token=localStorage.getItem("token");
    if(token){
        req.headers.Authorization=`Bearer ${token}`;
    }
    return req;
})
export default instance