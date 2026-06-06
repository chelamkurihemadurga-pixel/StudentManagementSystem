import {useState} from 'react';
import {useNavigate,Link} from 'react-router-dom';
import {registeruser} from '../services/api';

function Register(){
    const[username,setUsername]=useState("");
    const [password,setPassword]=useState("");
     const [showPassword,setShowPassword] = useState(false);
    //-----------defining handleregister and calling api function---------------
    const navigate=useNavigate();
    const registerhandle=async ()=>{
        if(username.trim()===''||password.trim()==''){
                alert("Please Fill Required Details");
                return;
        }
        try{
            const res=await registeruser({username,password});
            alert("Register Successfully");
            navigate("/login");
        }
        catch(err){
            const errorMsg = err.response?.data?.message || err.message || "Something Went Wrong";
            alert(errorMsg);
        }
    }
    return (
        <div className='register-form'>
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
            <button className='register-btn' onClick={registerhandle}>Register</button>
            <p>
                Already Exists?<br/>
                <Link to="/login">Login</Link>
            </p>
        </div>
    )
}
export default Register