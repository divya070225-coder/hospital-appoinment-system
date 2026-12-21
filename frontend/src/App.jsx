import { useState } from "react";
import "./App.css";

const API = "https://hospital-appoinment-system-3.onrender.com";

const doctorDetails = {
  "General Medicine": "Dr. Arun Kumar",
  "Cardiology": "Dr. Priya Sharma",
  "Neurology": "Dr. Karthik",
  "Orthopedics": "Dr. Suresh"
};

function App() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [bookedAppointment, setBookedAppointment] = useState(null);

  // Patient Registration
  const handleRegister = async (e) => {
    e.preventDefault();

    const form = e.target;

    if (form.password.value !== form.confirmPassword.value) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          patientName: form.patientName.value,
          email: form.email.value,
          phone: form.phone.value,
          password: form.password.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Registration Successful!");
        form.reset();
        setPage("login");
      } else {
        alert(data.message || "Registration Failed!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }
  };

  // Patient Login
  const handleLogin = async (e) => {
    e.preventDefault();

    const form = e.target;

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: form.email.value,
          password: form.password.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);

        setUser(data.user);
        setPage("dashboard");

        form.reset();

        alert("Patient Login Successful!");
      } else {
        alert(data.message || "Login Failed!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }
  };

  // Admin Login
  const handleAdminLogin = async (e) => {
    e.preventDefault();

    const form = e.target;

    try {
      const response = await fetch(`${API}/api/auth/admin-login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: form.email.value,
          password: form.password.value
        })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("adminToken", data.token);

        setAdmin(data.user);

        form.reset();

        alert("Admin Login Successful!");

        setPage("adminDashboard");

        loadAppointments(data.token);
      } else {
        alert(data.message || "Admin Login Failed!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }
  };

  // Load Appointments
  const loadAppointments = async (token) => {
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/appointments/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setAppointments(Array.isArray(data) ? data : []);
      } else {
        alert(data.message || "Unable to Load Appointments!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    } finally {
      setLoading(false);
    }
  };

  // Refresh Admin Appointments
  const viewAppointments = () => {
    const token = localStorage.getItem("adminToken");

    if (token) {
      loadAppointments(token);
    } else {
      setPage("adminLogin");
    }
  };

  // Patient Logout
  const handleLogout = () => {
    localStorage.removeItem("token");

    setUser(null);
    setPage("home");

    alert("Logged Out Successfully!");
  };

  // Admin Logout
  const handleAdminLogout = () => {
    localStorage.removeItem("adminToken");

    setAdmin(null);
    setAppointments([]);
    setPage("home");

    alert("Admin Logged Out Successfully!");
  };

  // Book Appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;

    const department = form.department.value;
    const doctorName = doctorDetails[department];

    const appointmentData = {
      patientName: user.patientName,
      email: user.email,
      phone: form.phone.value,
      doctor: department,
      doctorName: doctorName,
      department: department,
      date: form.date.value,
      time: form.time.value
    };

    try {
      // DEBUG: Check Booking Data
      console.log("BOOKING DATA:", appointmentData);

      const response = await fetch(`${API}/api/appointments/book`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(appointmentData)
      });

      const data = await response.json();

      // DEBUG: Check Backend Response
      console.log("BOOKING RESPONSE:", data);
      console.log("BOOKING STATUS:", response.status);

      if (response.ok) {
        const savedAppointment = data.appointment || {};

        const finalAppointment = {
          ...appointmentData,
          ...savedAppointment,

          patientName:
            savedAppointment.patientName ||
            appointmentData.patientName,

          doctorName:
            savedAppointment.doctorName ||
            doctorName,

          department:
            savedAppointment.department ||
            department,

          date:
            savedAppointment.date ||
            appointmentData.date,

          time:
            savedAppointment.time ||
            appointmentData.time,

          tokenNumber:
            savedAppointment.tokenNumber ||
            (savedAppointment._id
              ? "MED" + savedAppointment._id.slice(-6).toUpperCase()
              : "Token Pending")
        };

        setBookedAppointment(finalAppointment);

        form.reset();

        setSelectedDepartment("");

        setPage("success");

      } else {
        alert(data.message || "Booking Failed!");
      }

    } catch (error) {
      console.log("BOOKING ERROR:", error);
      alert("Server Connection Failed!");
    }
  };

  // Today's Date
  const today = new Date().toISOString().split("T")[0];

  return (
    <div>

      {/* Navigation */}
      <nav className="navbar">
        <h2 onClick={() => setPage("home")}>
          🏥 MediCare
        </h2>

        <div>
          <button onClick={() => setPage("home")}>
            Home
          </button>

          <button onClick={() => setPage("about")}>
            About
          </button>

          {!user && !admin && (
            <>
              <button onClick={() => setPage("register")}>
                Register
              </button>

              <button onClick={() => setPage("login")}>
                Patient Login
              </button>

              <button onClick={() => setPage("adminLogin")}>
                Admin Login
              </button>
            </>
          )}

          {user && (
            <>
              <button onClick={() => setPage("dashboard")}>
                Dashboard
              </button>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {admin && (
            <>
              <button onClick={() => setPage("adminDashboard")}>
                Admin Dashboard
              </button>

              <button onClick={handleAdminLogout}>
                Admin Logout
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Home */}
      {page === "home" && (
        <section className="hero">
          <h1>Welcome to MediCare Hospital</h1>

          <h2>Your Health, Our Priority</h2>

          <p>
            Quality Healthcare Services for Everyone.
            Book Your Doctor Appointment Easily.
          </p>

          <button onClick={() => setPage("register")}>
            Get Started
          </button>
        </section>
      )}

      {/* About */}
      {page === "about" && (
        <section className="appointment">
          <h2>About MediCare Hospital</h2>

          <p>
            MediCare Hospital provides quality healthcare services
            with experienced doctors and modern facilities.
          </p>

          <h3>Our Services</h3>

          <p>🩺 General Checkup</p>
          <p>❤️ Cardiology</p>
          <p>👨‍⚕️ Expert Doctors</p>
          <p>🧠 Neurology</p>
          <p>🦴 Orthopedics</p>
        </section>
      )}

      {/* Patient Registration */}
      {page === "register" && (
        <section className="appointment">
          <h2>Patient Registration</h2>

          <form onSubmit={handleRegister}>
            <input
              name="patientName"
              placeholder="Full Name"
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Email"
              required
            />

            <input
              name="phone"
              type="tel"
              placeholder="Phone Number"
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <input
              name="password"
              type="password"
              placeholder="Create Password"
              minLength="6"
              required
            />

            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              minLength="6"
              required
            />

            <button type="submit">
              Register
            </button>
          </form>

          <p>
            Already Registered?
            <button onClick={() => setPage("login")}>
              Login
            </button>
          </p>
        </section>
      )}

      {/* Patient Login */}
      {page === "login" && (
        <section className="appointment">
          <h2>Patient Login</h2>

          <form onSubmit={handleLogin}>
            <input
              name="email"
              type="email"
              placeholder="Email"
              required
            />

            <input
              name="password"
              type="password"
              placeholder="Password"
              required
            />

            <button type="submit">
              Login
            </button>
          </form>

          <p>
            New Patient?
            <button onClick={() => setPage("register")}>
              Register
            </button>
          </p>
        </section>
      )}

      {/* Admin Login */}
      {page === "adminLogin" && (
        <section className="appointment">
          <h2>🏥 Admin Login</h2>

          <form onSubmit={handleAdminLogin}>
            <input
              name="email"
              type="email"
              placeholder="Admin Email"
              required
            />

            <input
              name="password"
              type="password"
              placeholder="Admin Password"
              required
            />

            <button type="submit">
              Admin Login
            </button>
          </form>

          <button onClick={() => setPage("home")}>
            Back to Home
          </button>
        </section>
      )}

      {/* Patient Dashboard */}
      {page === "dashboard" && user && (
        <section className="appointment">
          <h2>Welcome, {user.patientName}!</h2>

          <h3>Patient Dashboard</h3>

          <p>Email: {user.email}</p>

          <button onClick={() => setPage("booking")}>
            Book Appointment
          </button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </section>
      )}

      {/* Appointment Booking */}
      {page === "booking" && user && (
        <section className="appointment">
          <h2>Book Your Appointment</h2>

          <form onSubmit={handleSubmit}>
            <input
              value={user.patientName}
              placeholder="Patient Name"
              readOnly
            />

            <input
              value={user.email}
              placeholder="Email"
              readOnly
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <select
              name="department"
              required
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <option value="">
                Select Department
              </option>

              <option value="Cardiology">
                Cardiology
              </option>

              <option value="General Medicine">
                General Medicine
              </option>

              <option value="Neurology">
                Neurology
              </option>

              <option value="Orthopedics">
                Orthopedics
              </option>
            </select>

            <input
              name="doctorName"
              value={doctorDetails[selectedDepartment] || ""}
              placeholder="Doctor Name"
              readOnly
              required
            />

            <label>Appointment Date</label>

            <input
              type="date"
              name="date"
              min={today}
              required
            />

            <label>Appointment Time</label>

            <input
              type="time"
              name="time"
              required
            />

            <button type="submit">
              Confirm Appointment
            </button>
          </form>
        </section>
      )}

      {/* Appointment Success */}
      {page === "success" && bookedAppointment && (
        <section className="appointment confirmation-letter">

          <h2>🏥 MediCare Hospital</h2>

          <h3>Appointment Confirmation</h3>

          <h2>
            ✅ Your Appointment Has Been Successfully Booked!
          </h2>

          <p>
            Dear {bookedAppointment.patientName},
          </p>

          <p>
            Thank you for choosing MediCare Hospital.
            Thank you for trusting our healthcare services.
            We are happy to serve you! ❤️
          </p>

          <hr />

          <h3>Appointment Details</h3>

          <p>
            <strong>Token Number:</strong>{" "}
            {bookedAppointment.tokenNumber || "Token Pending"}
          </p>

          <p>
            <strong>Patient Name:</strong>{" "}
            {bookedAppointment.patientName || "-"}
          </p>

          <p>
            <strong>Doctor Name:</strong>{" "}
            {bookedAppointment.doctorName || "-"}
          </p>

          <p>
            <strong>Department:</strong>{" "}
            {bookedAppointment.department || "-"}
          </p>

          <p>
            <strong>Appointment Date:</strong>{" "}
            {bookedAppointment.date || "-"}
          </p>

          <p>
            <strong>Appointment Time:</strong>{" "}
            {bookedAppointment.time || "-"}
          </p>

          <hr />

          <h3>Important Instructions:</h3>

          <ol>
            <li>
              Please arrive at the hospital 15 minutes before your appointment.
            </li>

            <li>
              Please bring your previous medical reports when visiting the hospital.
            </li>
          </ol>

          <p>
            Thank you for choosing MediCare Hospital!
          </p>

          <h4>With Care,</h4>

          <h4>Team MediCare Hospital ❤️</h4>

          <button onClick={() => setPage("dashboard")}>
            Back to Dashboard
          </button>

        </section>
      )}

      {/* Admin Dashboard */}
      {page === "adminDashboard" && admin && (
        <section className="appointment">

          <h2>🏥 Admin Dashboard</h2>

          <h3>
            Welcome, {admin.patientName || "Admin"}!
          </h3>

          <p>All Patient Appointments</p>

          <button onClick={viewAppointments}>
            Refresh Appointments
          </button>

          {loading ? (
            <p>Loading Appointments...</p>
          ) : appointments.length === 0 ? (
            <p>No Appointments Found!</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table border="1" cellPadding="10">

                <thead>
                  <tr>
                    <th>Token Number</th>
                    <th>Patient Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Doctor Name</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Time</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((item) => (
                    <tr key={item._id}>

                      <td>
                        {item.tokenNumber || "Pending"}
                      </td>

                      <td>{item.patientName}</td>

                      <td>{item.email}</td>

                      <td>{item.phone}</td>

                      <td>
                        {item.doctorName ||
                          doctorDetails[item.department] ||
                          "-"}
                      </td>

                      <td>
                        {item.department || "-"}
                      </td>

                      <td>{item.date || "-"}</td>

                      <td>{item.time || "-"}</td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          <button onClick={handleAdminLogout}>
            Logout
          </button>

        </section>
      )}

      {/* Footer */}
      <footer>
        <h3>🏥 MediCare Hospital</h3>

        <p>Your Health, Our Priority.</p>

        <p>© 2026 MediCare Hospital. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default App;