import {useState} from 'react';
import {useNavigate,Link} from 'react-router-dom';
import {loginuser} from '../services/api'; 
function Login(){
    const [username,setUsername]=useState("");
    const [password,setPassword]=useState("");
    const navigate=useNavigate();
    const [showPassword,setShowPassword] = useState(false);
    //-----------defining handlelogin and calling api function---------------
    const loginhandle=async ()=>{
       if(username.trim()===''||password.trim()==''){
        alert("Please Fill Required Details");
        return;
       }
       try{
       const res = await loginuser({ username, password });
       localStorage.setItem("token", res.data.token);
       alert("Login Success");
       navigate("/dashboard");
       }
       catch(err){
        alert( err.response?.data?.message||"Invalid Credentails");
        return;
       }
    }
    return(
        <div className='login-form'>
            <input type="text" placeholder="Enter Username" value={username} onChange={(e)=>setUsername(e.target.value)}/><br/>
            
            <div className="password-box">
    <input
        type={showPassword ? "text" : "password"}
        placeholder="Enter Password"
        value={password}
        onChange={(e)=>setPassword(e.target.value)}
    />

    <span
        className="eye-icon"
        onClick={() => setShowPassword(!showPassword)}
    >
        {showPassword ? "🙈" : "👁"}
    </span>
</div>
            <button className="login-btn" onClick={loginhandle}>Login</button>
            <p>
                Don't you have account?<br/>
                <Link className="link" to="/register">Register</Link>
            </p>
        </div>
    )
}
export default Login