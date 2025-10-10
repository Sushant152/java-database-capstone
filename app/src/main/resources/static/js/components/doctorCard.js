/*
Import the overlay function for booking appointments from loggedPatient.js

  Import the deleteDoctor API function to remove doctors (admin role) from docotrServices.js

  Import function to fetch patient details (used during booking) from patientServices.js

  Function to create and return a DOM element for a single doctor card
    Create the main container for the doctor card
    Retrieve the current user role from localStorage
    Create a div to hold doctor information
    Create and set the doctor’s name
    Create and set the doctor's specialization
    Create and set the doctor's email
    Create and list available appointment times
    Append all info elements to the doctor info container
    Create a container for card action buttons
    === ADMIN ROLE ACTIONS ===
      Create a delete button
      Add click handler for delete button
     Get the admin token from localStorage
        Call API to delete the doctor
        Show result and remove card if successful
      Add delete button to actions container
   
    === PATIENT (NOT LOGGED-IN) ROLE ACTIONS ===
      Create a book now button
      Alert patient to log in before booking
      Add button to actions container
  
    === LOGGED-IN PATIENT ROLE ACTIONS === 
      Create a book now button
      Handle booking logic for logged-in patient   
        Redirect if token not available
        Fetch patient data with token
        Show booking overlay UI with doctor and patient info
      Add button to actions container
   
  Append doctor info and action buttons to the car
  Return the complete doctor card element
*/

/*
  doctorCard.js
  Renders individual doctor cards for admin, patient, and logged-in patient roles.
*/

// 1️⃣ Import required functions
import { showBookingOverlay } from "../loggedPatient.js";
import { deleteDoctor } from "../services/doctorServices.js";
import { getPatientDetails } from "../services/patientServices.js";

// 2️⃣ Function to create and return a doctor card element
export function createDoctorCard(doctorData) {
  // Main card container
  const card = document.createElement("div");
  card.classList.add("doctor-card");

  // Get current user role
  const role = localStorage.getItem("userRole");

  // Doctor info container
  const infoDiv = document.createElement("div");
  infoDiv.classList.add("doctor-info");

  // Doctor name
  const name = document.createElement("h3");
  name.textContent = `Dr. ${doctorData.name}`;
  infoDiv.appendChild(name);

  // Doctor specialization
  const specialization = document.createElement("p");
  specialization.textContent = `Specialization: ${doctorData.specialization}`;
  infoDiv.appendChild(specialization);

  // Doctor email
  const email = document.createElement("p");
  email.textContent = `Email: ${doctorData.email}`;
  infoDiv.appendChild(email);

  // Doctor available times
  const availableTimes = document.createElement("ul");
  availableTimes.classList.add("available-times");

  if (doctorData.availableTimes && doctorData.availableTimes.length > 0) {
    doctorData.availableTimes.forEach((time) => {
      const li = document.createElement("li");
      li.textContent = time;
      availableTimes.appendChild(li);
    });
  } else {
    const li = document.createElement("li");
    li.textContent = "No available slots";
    availableTimes.appendChild(li);
  }
  infoDiv.appendChild(availableTimes);

  // 3️⃣ Create action buttons container
  const actionsDiv = document.createElement("div");
  actionsDiv.classList.add("doctor-actions");

  // === ADMIN ROLE ACTIONS ===
  if (role === "admin") {
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete Doctor";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Session expired. Please log in again.");
        return;
      }

      const confirmDelete = confirm(
        `Are you sure you want to remove Dr. ${doctorData.name}?`
      );
      if (!confirmDelete) return;

      try {
        const response = await deleteDoctor(doctorData.id, token);
        if (response && response.success) {
          alert("Doctor deleted successfully.");
          card.remove();
        } else {
          alert("Failed to delete doctor. Please try again.");
        }
      } catch (error) {
        console.error("Error deleting doctor:", error);
        alert("An error occurred while deleting the doctor.");
      }
    });

    actionsDiv.appendChild(deleteBtn);
  }

  // === PATIENT (NOT LOGGED-IN) ROLE ACTIONS ===
  else if (role === "patient") {
    const bookBtn = document.createElement("button");
    bookBtn.textContent = "Book Now";
    bookBtn.classList.add("book-btn");

    bookBtn.addEventListener("click", () => {
      alert("Please log in to book an appointment.");
    });

    actionsDiv.appendChild(bookBtn);
  }

  // === LOGGED-IN PATIENT ROLE ACTIONS ===
  else if (role === "loggedPatient") {
    const bookBtn = document.createElement("button");
    bookBtn.textContent = "Book Now";
    bookBtn.classList.add("book-btn");

    bookBtn.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please log in again to continue booking.");
        window.location.href = "/";
        return;
      }

      try {
        // Fetch patient details using token
        const patientData = await getPatientDetails(token);

        // Show booking overlay (imported from loggedPatient.js)
        showBookingOverlay(doctorData, patientData);
      } catch (error) {
        console.error("Error fetching patient details:", error);
        alert("Unable to fetch patient details. Please try again.");
      }
    });

    actionsDiv.appendChild(bookBtn);
  }

  // Append doctor info and action buttons to card
  card.appendChild(infoDiv);
  card.appendChild(actionsDiv);

  // Return the completed doctor card element
  return card;
}

