/*
  Import getAllAppointments to fetch appointments from the backend
  Import createPatientRow to generate a table row for each patient appointment


  Get the table body where patient rows will be added
  Initialize selectedDate with today's date in 'YYYY-MM-DD' format
  Get the saved token from localStorage (used for authenticated API calls)
  Initialize patientName to null (used for filtering by name)


  Add an 'input' event listener to the search bar
  On each keystroke:
    - Trim and check the input value
    - If not empty, use it as the patientName for filtering
    - Else, reset patientName to "null" (as expected by backend)
    - Reload the appointments list with the updated filter


  Add a click listener to the "Today" button
  When clicked:
    - Set selectedDate to today's date
    - Update the date picker UI to match
    - Reload the appointments for today


  Add a change event listener to the date picker
  When the date changes:
    - Update selectedDate with the new value
    - Reload the appointments for that specific date


  Function: loadAppointments
  Purpose: Fetch and display appointments based on selected date and optional patient name

  Step 1: Call getAllAppointments with selectedDate, patientName, and token
  Step 2: Clear the table body content before rendering new rows

  Step 3: If no appointments are returned:
    - Display a message row: "No Appointments found for today."

  Step 4: If appointments exist:
    - Loop through each appointment and construct a 'patient' object with id, name, phone, and email
    - Call createPatientRow to generate a table row for the appointment
    - Append each row to the table body

  Step 5: Catch and handle any errors during fetch:
    - Show a message row: "Error loading appointments. Try again later."


  When the page is fully loaded (DOMContentLoaded):
    - Call renderContent() (assumes it sets up the UI layout)
    - Call loadAppointments() to display today's appointments by default
*/

/*
  doctorDashboard.js
  Handles the Doctor Dashboard functionality:
  - Fetches and displays appointments for the selected date
  - Filters appointments by patient name
  - Displays appointment list dynamically in a table
*/

// 1️⃣ Import necessary functions
import { getAllAppointments } from "../services/appointmentServices.js";
import { createPatientRow } from "../components/patientRow.js";

// 2️⃣ DOM element references
const tableBody = document.getElementById("patientTableBody");
const searchBar = document.getElementById("searchBar");
const todayButton = document.getElementById("todayButton");
const datePicker = document.getElementById("datePicker");

// 3️⃣ Initial setup variables
let selectedDate = new Date().toISOString().split("T")[0]; // default = today
let patientName = null; // used for filtering by patient name
const token = localStorage.getItem("token"); // authentication token

/* -------------------------------------------------------------------------- */
/*                              Search Functionality                          */
/* -------------------------------------------------------------------------- */
/**
 * Filters appointments when the user types a name in the search bar
 */
if (searchBar) {
  searchBar.addEventListener("input", () => {
    const query = searchBar.value.trim();
    patientName = query !== "" ? query : "null"; // "null" matches backend expectation
    loadAppointments();
  });
}

/* -------------------------------------------------------------------------- */
/*                              Today Button Logic                            */
/* -------------------------------------------------------------------------- */
/**
 * When the user clicks "Today", reset to today's appointments
 */
if (todayButton) {
  todayButton.addEventListener("click", () => {
    selectedDate = new Date().toISOString().split("T")[0];
    if (datePicker) datePicker.value = selectedDate;
    loadAppointments();
  });
}

/* -------------------------------------------------------------------------- */
/*                             Date Picker Logic                              */
/* -------------------------------------------------------------------------- */
/**
 * Load appointments for a specific selected date
 */
if (datePicker) {
  datePicker.addEventListener("change", (event) => {
    selectedDate = event.target.value;
    loadAppointments();
  });
}

/* -------------------------------------------------------------------------- */
/*                           Load Appointments Logic                          */
/* -------------------------------------------------------------------------- */
/**
 * Fetch and display appointments for the selected date and optional patient name
 */
async function loadAppointments() {
  try {
    if (!tableBody) return;

    // Step 1: Fetch data from the backend
    const appointments = await getAllAppointments(selectedDate, patientName, token);

    // Step 2: Clear previous data
    tableBody.innerHTML = "";

    // Step 3: Handle empty results
    if (!appointments || appointments.length === 0) {
      const noDataRow = document.createElement("tr");
      noDataRow.innerHTML = `
        <td colspan="5" class="noPatientRecord">
          No Appointments found for ${selectedDate === new Date().toISOString().split("T")[0] ? "today" : selectedDate}.
        </td>`;
      tableBody.appendChild(noDataRow);
      return;
    }

    // Step 4: Render appointment rows
    appointments.forEach((appointment) => {
      const patient = {
        id: appointment.patientId,
        name: appointment.patientName,
        phone: appointment.patientPhone,
        email: appointment.patientEmail,
      };

      const row = createPatientRow(patient, appointment);
      tableBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error loading appointments:", error);
    const errorRow = document.createElement("tr");
    errorRow.innerHTML = `
      <td colspan="5" class="noPatientRecord">
        Error loading appointments. Try again later.
      </td>`;
    tableBody.appendChild(errorRow);
  }
}

/* -------------------------------------------------------------------------- */
/*                              Page Initialization                           */
/* -------------------------------------------------------------------------- */
/**
 * Initialize the doctor dashboard on page load
 */
document.addEventListener("DOMContentLoaded", () => {
  renderContent(); // assumed global helper to render page structure
  loadAppointments(); // default = today
});
