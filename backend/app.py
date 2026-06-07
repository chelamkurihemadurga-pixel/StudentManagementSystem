from flask import jsonify,request,Flask
from flask_cors import CORS
from flask_jwt_extended import (create_access_token,get_jwt_identity,jwt_required,JWTManager)
import sqlite3
import bcrypt
app=Flask(__name__)
CORS(app)
app.config["JWT_SECRET_KEY"] = "super-secret-jwt-key" 
jwt=JWTManager(app)
@jwt.expired_token_loader
def expired_token(jwt_header, jwt_payload):
    return jsonify({
        "success": False,
        "message": "Token Expired"
    }), 401


@jwt.invalid_token_loader
def invalid_token(error):
    return jsonify({
        "success": False,
        "message": "Invalid Token"
    }), 401


@jwt.unauthorized_loader
def missing_token(error):
    return jsonify({
        "success": False,
        "message": "Authorization Token Missing"
    }), 401

#---------------------database table-----------
def create_tables():
    conn=sqlite3.connect("project.db")
    cur=conn.cursor()
    cur.execute("CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE,password TEXT)")
    cur.execute("CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT ,email TEXT UNIQUE)")
    conn.commit()
    conn.close()
create_tables()
#-----------get connection-----------
def get_conn():
    conn=sqlite3.connect("project.db")
    return conn
@app.route("/")
def home():
    return jsonify({
        "success": True,
        "message": "Student Management System API is running"
    })
#--------------------register-route-------------
@app.route("/register", methods=["POST"])
def register():
    try:
        data = request.json

        username = (data.get("username") or "").strip()
        password = (data.get("password") or "").strip()

        if not username or not password:
            return jsonify({
                "success": False,
                "message": "Please Enter All Credentials"
            }), 400

        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            "SELECT * FROM users WHERE username=?",
            (username,)
        )

        user = cur.fetchone()
        stored_password=user[2]
        if user and bcrypt.checkpw(
            password.encode("utf-8"),
            stored_password.encode("utf-8")
        ):
        
            conn.close()
            return jsonify({
                "success": False,
                "message": "User Already Exists"
            }), 400

        hashed_password = bcrypt.hashpw(
            password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        cur.execute(
            "INSERT INTO users(username,password) VALUES(?,?)",
            (username, hashed_password)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "success": True,
            "message": "User Registered Successfully"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "success": False,
            "message": "Username Already Exists"
        }), 400

    except Exception as e:
        print(e)
        return jsonify({
            "success": False,
            "message": "Internal Server Error"
        }), 500
#----------------login route------------------
@app.route("/login", methods=["POST"])
def login():
    try:
        data = request.json

        username = (data.get("username") or "").strip()
        password = (data.get("password") or "").strip()

        if not username or not password:
            return jsonify({
                "success": False,
                "message": "Please Enter All Credentials"
            }), 400

        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            "SELECT * FROM users WHERE username=?",
            (username,)
        )

        user = cur.fetchone()
        conn.close()

        if not user:
            return jsonify({
                "success": False,
                "message": "User Not Found"
            }), 404

        stored_password = user[2]

        if bcrypt.checkpw(
            password.encode("utf-8"),
            stored_password.encode("utf-8")
        ):

            token = create_access_token(identity=username)

            return jsonify({
                "success": True,
                "message": "Login Success",
                "token": token
            }), 200

        return jsonify({
            "success": False,
            "message": "Invalid Credentials"
        }), 401

    except Exception as e:
        print(e)
        return jsonify({
            "success": False,
            "message": "Internal Server Error"
        }), 500
#--------------dashboard---------
@app.route("/dashboard",methods=["GET"])
@jwt_required()
def dashboard():
    user=get_jwt_identity()
    return jsonify({"success":True,"message":f'{user}'})

#---------------------add student--------------

@app.route("/add_student", methods=["POST"])
@jwt_required()
def add_student():
    try:
        data = request.json

        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip()

        if not name or not email:
            return jsonify({
                "success": False,
                "message": "Please Enter All Credentials"
            }), 400

        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            "INSERT INTO students(name,email) VALUES(?,?)",
            (name, email)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "success": True,
            "message": "Student Added Successfully"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "success": False,
            "message": "Email Already Exists"
        }), 400

    except Exception as e:
        print(e)
        return jsonify({
            "success": False,
            "message": "Internal Server Error"
        }), 500
#---------------delete student-------------
@app.route("/delete_student/<int:id>", methods=["DELETE"])
@jwt_required()
def delete(id):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Check if student exists
        cur.execute(
            "SELECT * FROM students WHERE id=?",
            (id,)
        )

        student = cur.fetchone()

        if not student:
            conn.close()
            return jsonify({
                "success": False,
                "message": "Student Not Found"
            }), 404

        # Delete student
        cur.execute(
            "DELETE FROM students WHERE id=?",
            (id,)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "success": True,
            "message": "Student Deleted Successfully"
        }), 200

    except Exception as e:
        print(e)
        return jsonify({
            "success": False,
            "message": "Internal Server Error"
        }), 500
    
#-----------------update student--------------
@app.route("/update_student/<int:id>", methods=["PUT"])
@jwt_required()
def update(id):
    try:
        data = request.json

        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip()

        if not name or not email:
            return jsonify({
                "success": False,
                "message": "Please Enter All Credentials"
            }), 400

        conn = get_conn()
        cur = conn.cursor()

        # Check whether student exists
        cur.execute(
            "SELECT * FROM students WHERE id=?",
            (id,)
        )

        student = cur.fetchone()

        if not student:
            conn.close()
            return jsonify({
                "success": False,
                "message": "Student Not Found"
            }), 404

        cur.execute(
            """
            UPDATE students
            SET name=?, email=?
            WHERE id=?
            """,
            (name, email, id)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "success": True,
            "message": "Student Updated Successfully"
        }), 200

    except sqlite3.IntegrityError:
        return jsonify({
            "success": False,
            "message": "Email Already Exists"
        }), 400

    except Exception as e:
        print(e)
        return jsonify({
            "success": False,
            "message": "Internal Server Error"
        }), 500
#-------------load students----------
@app.route("/load_students", methods=["GET"])
@jwt_required()
def load_students():
    try:
        page = int(request.args.get("page", 1))
        limit = int(request.args.get("limit", 5))

        search = request.args.get("search", "").strip()
        sort = request.args.get("sort", "ASC").upper()
        email_filter = request.args.get("filter", "").strip()

        email_condition = "%"

        if email_filter == "gmail":
            email_condition = "%@gmail.com"
        elif email_filter == "yahoo":
            email_condition = "%@yahoo.com"
        elif email_filter == "outlook":
            email_condition = "%@outlook.com"

        order = "ASC" if sort == "ASC" else "DESC"

        offset = (page - 1) * limit

        conn = get_conn()
        cur = conn.cursor()

        # Total records
        cur.execute(
            """
            SELECT COUNT(*)
            FROM students
            WHERE name LIKE ?
            AND email LIKE ?
            """,
            (
                "%" + search + "%",
                email_condition
            )
        )

        total = cur.fetchone()[0]

        query = f"""
        SELECT *
        FROM students
        WHERE name LIKE ?
        AND email LIKE ?
        ORDER BY name {order}
        LIMIT ? OFFSET ?
        """

        cur.execute(
            query,
            (
                "%" + search + "%",
                email_condition,
                limit,
                offset
            )
        )

        students = cur.fetchall()

        conn.close()

        student_list = []

        for student in students:
            student_list.append({
                "id": student[0],
                "name": student[1],
                "email": student[2]
            })

        return jsonify({
            "success": True,
            "students": student_list,
            "total": total,
            "page": page,
            "limit": limit
        }), 200

    except ValueError:
        return jsonify({
            "success": False,
            "message": "Invalid page or limit"
        }), 400

    except Exception as e:
        print(e)
        return jsonify({
            "success": False,
            "message": "Internal Server Error"
        }), 500

if __name__=='__main__':
    app.run(debug=True)
