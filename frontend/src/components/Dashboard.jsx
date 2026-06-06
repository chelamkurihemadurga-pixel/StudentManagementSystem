import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Dashboard.css";
import { toast } from "react-toastify";
import {
    dashboarduser,
    add_student,
    delete_student,
    update_student,
    load_students
} from "../services/api";

function Dashboard() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState("");
    const [filter,setFilter] = useState("");

    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [editid, setEditid] = useState(null);

    // Loading states
    const [studentsloading, setStudentsloading] = useState(false);
    const [addloading, setAddloading] = useState(false);
    const [updateloading, setUpdateloading] = useState(false);

    const [search, setSearch] = useState("");
    const [debouncedsearch, setDebouncedsearch] = useState("");

    const limit = 5;
    const [page, setPage] = useState(1);
    const [totalpages, setTotalpages] = useState(1);

    const [sort, setSort] = useState("ASC");

    // Dashboard
    useEffect(() => {
        handledashboard();
    }, []);

    // Load students
    useEffect(()=>{
    loadStudents();
},[
    page,
    debouncedsearch,
    sort,
    filter
]);

    // Debounced Search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedsearch(search);
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    // Dashboard API
    const handledashboard = async () => {
        try {
            const res = await dashboarduser();
            setMsg(res.data.message);
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Something Went Wrong"
            );
        }
    };

    // Load Students
    const loadStudents = async () => {
        try {
            setStudentsloading(true);

            const res = await load_students(
    page,
    limit,
    debouncedsearch,
    sort,
    filter
);
            setStudents(res.data.students);
            setTotalpages(
                Math.ceil(res.data.total / limit)
            );
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Something Went Wrong"
            );
        } finally {
            setStudentsloading(false);
        }
    };

    // Add Student
    const addStudent = async () => {
        if (!name.trim() || !email.trim()) {
            toast.warning("Please Enter All Details");
            return;
        }
        if(!email.includes("@")){
            toast.error("Invalid Email");
            return;
        }

        try {
            setAddloading(true);

            await add_student({
                name,
                email
            });

            toast.success("Student Added Successfully");

            setName("");
            setEmail("");

            loadStudents();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Something Went Wrong"
            );
        } finally {
            setAddloading(false);
        }
    };

    // Edit Student
    const editStudents = (student) => {
        setName(student.name);
        setEmail(student.email);
        setEditid(student.id);
    };

    // Update Student
    const updateStudent = async () => {
        if (!name.trim() || !email.trim()) {
            toast.warning("Please Enter All Details");
            return;
        }

        try {
            setUpdateloading(true);

            await update_student({
                id: editid,
                name,
                email
            });

            toast.success("Updated Successfully");

            setName("");
            setEmail("");
            setEditid(null);

            loadStudents();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Something Went Wrong"
            );
        } finally {
            setUpdateloading(false);
        }
    };

    // Delete Student
    const deleteStudent = async (id) => {
        if (!window.confirm("Are You Sure To Delete?"))
            return;

        try {
            await delete_student(id);

            toast.success("Deleted Successfully");

            loadStudents();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Something Went Wrong"
            );
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");

toast.success("Logged Out Successfully");

setTimeout(()=>{
    navigate("/");
},1000);
    };

    return (
        <div className="dashboard-container">
            <h2>Dashboard</h2>

            <h3>Welcome {msg}</h3>

            <button className="logout-btn" onClick={logout}>
                Logout
            </button>

            <div className="student-form">
                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) =>
                        setName(e.target.value)
                    }
                />
                <br />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                />
                <br />

                {editid === null ? (
                    <button className="add-btn"
                        disabled={addloading}
                        onClick={addStudent}
                    >
                        {addloading
                            ? "Adding..."
                            : "Add Student"}
                    </button>
                ) : (
                    <button
                    className="update-btn"
                        disabled={updateloading}
                        onClick={updateStudent}
                    >
                        {updateloading
                            ? "Updating..."
                            : "Update Student"}
                    </button>
                )}
            </div>

            <div className="search-box">
                <input
                    type="text"
                    placeholder="Search Student"
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />
            </div>

            <div className="select-box">
                <select
                    value={sort}
                    onChange={(e) =>
                        setSort(e.target.value)
                    }
                >
                    <option value="ASC">
                        A-Z
                    </option>

                    <option value="DESC">
                        Z-A
                    </option>
                </select>
            </div>
                    <select
    value={filter}
    onChange={(e)=>setFilter(e.target.value)}
>
    <option value="">All Students</option>
    <option value="gmail">Gmail</option>
    <option value="yahoo">Yahoo</option>
    <option value="outlook">Outlook</option>
</select>
<div className="stats-card">
    <h3>Total Students</h3>
    <p>{students.length}</p>
</div>
            <div className="students-table">
                {studentsloading ? (
                    <p>Loading...</p>
                ) : (
                    <table border="1">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Edit</th>
                                <th>Delete</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.length === 0 ? (
                                <tr>
                                    <td colSpan="4">
                                        No Students Found
                                    </td>
                                </tr>
                            ) : (
                                students.map(
                                    (student) => (
                                        <tr
                                            key={
                                                student.id
                                            }
                                        >
                                            <td>
                                                {
                                                    student.name
                                                }
                                            </td>

                                            <td>
                                                {
                                                    student.email
                                                }
                                            </td>

                                            <td>
                                                <button className="edit-btn"
                                                    onClick={() =>
                                                        editStudents(
                                                            student
                                                        )
                                                    }
                                                >
                                                    Edit
                                                </button>
                                            </td>

                                            <td>
                                                <button className="delete-btn"
                                                    onClick={() =>
                                                        deleteStudent(
                                                            student.id
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                )
                            )}
                        </tbody>
                    </table>
                )}

                <br />

                <div>
                    {Array.from(
                        { length: totalpages },
                        (_, i) => (
                            <button
                                key={i}
                                onClick={() =>
                                    setPage(i + 1)
                                }
                            >
                                {i + 1}
                            </button>
                        )
                    )}
                </div>
            </div>
            <footer>
    Developed by Hema 🚀
</footer>
        </div>

    );
}

export default Dashboard;