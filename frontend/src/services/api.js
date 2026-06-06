import axios from "../axios";
//-----------------login routr-------------
export const loginuser=(data)=>{
    return axios.post("/login",data);
}
//---------------------register route--------------
export const registeruser=(data)=>{
    return axios.post("/register",data);
}
//------------------dashboard---------------
export const dashboarduser=()=>{
    return axios.get("/dashboard");
}
//------------------add student-------------
export const add_student=(data)=>{
   return axios.post("/add_student",data);
}
//-------------delete student----------------
export const delete_student=(id)=>{
   return axios.delete(`/delete_student/${id}`);
}
//-------------update student------------
export const update_student=(data)=>{
   return axios.put(`/update_student/${data.id}`,data);
}
//-----------------load students------------
export const load_students = (
    page,
    limit,
    search = "",
    sort = "ASC",
    filter = ""
)=>{
    return axios.get(
`/load_students?page=${page}&limit=${limit}&search=${search}&sort=${sort}&filter=${filter}`
);
}