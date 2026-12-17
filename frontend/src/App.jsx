import { useState } from "react";
import "./App.css";

function App() {
  const [appointments, setAppointments] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);

  // Register
  const handleRegister = async (e) => {
    e.preventDefault();

    const form = e.target;

    const patientName = form.patientName.value;
    const email = form.email.value;
    const phone = form.phone.value;
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch(
        "https://hospital-appoinment-system-ksgq.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            patientName,
            email,
            phone,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Registration Successful! Please Login.");
        form.reset();
        setPage("login");
      } else {
        alert(data.message || "Registration Failed!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();

    const form = e.target;

    try {
      const response = await fetch(
        "https://hospital-appoinment-system-ksgq.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: form.email.value,
            password: form.password.value
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        setUser(data.user);
        setPage("dashboard");
        form.reset();
        alert("Login Successful!");
      } else {
        alert(data.message || "Login Failed!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setPage("home");
    alert("Logged Out Successfully!");
  };

  // Book Appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;

    const appointmentData = {
      patientName: user.patientName,
      email: user.email,
      phone: form.phone.value,
      doctor: form.department.value,
      date: form.date.value
    };

    try {
      const response = await fetch(
        "https://hospital-appoinment-system-ksgq.onrender.com/api/appointments/book",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(appointmentData)
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Appointment Booked Successfully!");
        form.reset();
      } else {
        alert(data.message || "Booking Failed!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }
  };

  // View All Appointments
  const viewAppointments = async () => {
    setShowAdmin(true);
    setLoading(true);

    try {
      const response = await fetch(
        "https://hospital-appoinment-system-ksgq.onrender.com/api/appointments/all"
      );

      const data = await response.json();

      if (response.ok) {
        setAppointments(data);
      } else {
        alert("Unable to Load Appointments!");
      }
    } catch (error) {
      alert("Server Connection Failed!");
    }

    setLoading(false);
  };

  return (
    <div className="app">

      <nav className="navbar">
        <h2>🏥 MediCare</h2>

        <div>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#appointment">Appointment</a>

          {!user ? (
            <>
              <button onClick={() => setPage("register")}>
                Register
              </button>

              <button onClick={() => setPage("login")}>
                Login
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setPage("dashboard")}>
                Dashboard
              </button>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          <button onClick={viewAppointments}>
            Admin
          </button>
        </div>
      </nav>

      {page === "home" && (
        <>
          <section className="hero" id="home">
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

          <section className="services" id="about">
            <h2>Our Services</h2>

            <div className="cards">
              <div className="card">
                <h3>🩺 General Checkup</h3>
                <p>Complete health checkup services.</p>
              </div>

              <div className="card">
                <h3>❤️ Cardiology</h3>
                <p>Expert heart care and treatment.</p>
              </div>

              <div className="card">
                <h3>👨‍⚕️ Expert Doctors</h3>
                <p>Experienced doctors for your health.</p>
              </div>
            </div>
          </section>
        </>
      )}

      {page === "register" && (
        <section className="appointment">
          <h2>Patient Registration</h2>

          <form onSubmit={handleRegister}>
            <input
              name="patientName"
              placeholder="Enter Full Name"
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Enter Email"
              required
            />

            <input
              name="phone"
              type="tel"
              placeholder="Enter Phone Number"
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

            <button type="submit">Register</button>
          </form>

          <p>
            Already have an account?
            <button onClick={() => setPage("login")}>
              Login
            </button>
          </p>
        </section>
      )}

      {page === "login" && (
        <section className="appointment">
          <h2>Patient Login</h2>

          <form onSubmit={handleLogin}>
            <input
              name="email"
              type="email"
              placeholder="Enter Email"
              required
            />

            <input
              name="password"
              type="password"
              placeholder="Enter Password"
              required
            />

            <button type="submit">Login</button>
          </form>

          <p>
            Don't have an account?
            <button onClick={() => setPage("register")}>
              Register
            </button>
          </p>
        </section>
      )}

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

      {page === "booking" && user && (
        <section className="appointment" id="appointment">
          <h2>Book Your Appointment</h2>

          <form onSubmit={handleSubmit}>
            <input
              value={user.patientName}
              readOnly
            />

            <input
              value={user.email}
              readOnly
            />

            <input
              type="tel"
              name="phone"
              placeholder="Enter Phone Number"
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <select name="department" required>
              <option value="">Select Department</option>
              <option value="Cardiology">Cardiology</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Neurology">Neurology</option>
              <option value="Orthopedics">Orthopedics</option>
            </select>

            <input type="date" name="date" required />

            <button type="submit">
              Confirm Appointment
            </button>
          </form>
        </section>
      )}

      {showAdmin && (
        <section className="appointment" id="admin">
          <h2>🏥 Admin Panel</h2>
          <h3>All Appointments</h3>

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
                    <th>Patient Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((item) => (
                    <tr key={item._id}>
                      <td>{item.patientName}</td>
                      <td>{item.email}</td>
                      <td>{item.phone}</td>
                      <td>{item.doctor}</td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <footer>
        <h3>🏥 MediCare Hospital</h3>
        <p>Your Health, Our Priority.</p>
        <p>© 2026 MediCare Hospital. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default App;