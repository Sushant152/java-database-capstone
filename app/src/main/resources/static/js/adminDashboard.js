/*
  This script handles the admin dashboard functionality for managing doctors:
  - Loads all doctor cards
  - Filters doctors by name, time, or specialty
  - Adds a new doctor via modal form


  Attach a click listener to the "Add Doctor" button
  When clicked, it opens a modal form using openModal('addDoctor')


  When the DOM is fully loaded:
    - Call loadDoctorCards() to fetch and display all doctors


  Function: loadDoctorCards
  Purpose: Fetch all doctors and display them as cards

    Call getDoctors() from the service layer
    Clear the current content area
    For each doctor returned:
    - Create a doctor card using createDoctorCard()
    - Append it to the content div

    Handle any fetch errors by logging them


  Attach 'input' and 'change' event listeners to the search bar and filter dropdowns
  On any input change, call filterDoctorsOnChange()


  Function: filterDoctorsOnChange
  Purpose: Filter doctors based on name, available time, and specialty

    Read values from the search bar and filters
    Normalize empty values to null
    Call filterDoctors(name, time, specialty) from the service

    If doctors are found:
    - Render them using createDoctorCard()
    If no doctors match the filter:
    - Show a message: "No doctors found with the given filters."

    Catch and display any errors with an alert


  Function: renderDoctorCards
  Purpose: A helper function to render a list of doctors passed to it

    Clear the content area
    Loop through the doctors and append each card to the content area


  Function: adminAddDoctor
  Purpose: Collect form data and add a new doctor to the system

    Collect input values from the modal form
    - Includes name, email, phone, password, specialty, and available times

    Retrieve the authentication token from localStorage
    - If no token is found, show an alert and stop execution

    Build a doctor object with the form values

    Call saveDoctor(doctor, token) from the service

    If save is successful:
    - Show a success message
    - Close the modal and reload the page

    If saving fails, show an error message
*/

/*
  adminDashboard.js
  Handles the Admin Dashboard functionality for managing doctors:
  - Load and display all doctors as cards
  - Filter doctors by name, time, or specialty
  - Add new doctors via a modal form
*/

// 1️⃣ Import required modules
import { openModal } from "../js/util.js";
import { getDoctors, filterDoctors, saveDoctor } from "../services/doctorServices.js";
import { createDoctorCard } from "../components/doctorCard.js";

// 2️⃣ When DOM is loaded, set up event listeners
window.addEventListener("DOMContentLoaded", () => {
  const addDoctorButton = document.getElementById("addDocBtn");
  const searchBar = document.getElementById("searchBar");
  const timeFilter = document.getElementById("timeFilter");
  const specialtyFilter = document.getElementById("specialtyFilter");

  // Attach modal trigger for "Add Doctor"
  if (addDoctorButton) {
    addDoctorButton.addEventListener("click", () => openModal("addDoctor"));
  }

  // Load all doctors initially
  loadDoctorCards();

  // Attach listeners for search and filters
  if (searchBar) searchBar.addEventListener("input", filterDoctorsOnChange);
  if (timeFilter) timeFilter.addEventListener("change", filterDoctorsOnChange);
  if (specialtyFilter) specialtyFilter.addEventListener("change", filterDoctorsOnChange);
});

/* -------------------------------------------------------------------------- */
/*                          Load and Render Doctors                           */
/* -------------------------------------------------------------------------- */
/**
 * Fetch all doctors and render them on the dashboard
 */
async function loadDoctorCards() {
  try {
    const contentDiv = document.getElementById("content");
    if (!contentDiv) return;

    const doctors = await getDoctors();
    renderDoctorCards(doctors);
  } catch (error) {
    console.error("Error loading doctor cards:", error);
  }
}

/* -------------------------------------------------------------------------- */
/*                            Filter Doctor Cards                             */
/* -------------------------------------------------------------------------- */
/**
 * Filters doctors based on user input (name, time, specialty)
 */
async function filterDoctorsOnChange() {
  try {
    const name = document.getElementById("searchBar")?.value.trim() || "";
    const time = document.getElementById("timeFilter")?.value || "";
    const specialty = document.getElementById("specialtyFilter")?.value || "";

    const result = await filterDoctors(name, time, specialty);
    const doctors = result.doctors || [];

    if (doctors.length > 0) {
      renderDoctorCards(doctors);
    } else {
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = `<p class="noDoctorRecord">No doctors found with the given filters.</p>`;
    }
  } catch (error) {
    console.error("Error filtering doctors:", error);
    alert("An error occurred while filtering doctors. Please try again later.");
  }
}

/* -------------------------------------------------------------------------- */
/*                        Render Doctor Cards Helper                          */
/* -------------------------------------------------------------------------- */
/**
 * Renders a given list of doctor cards inside the content div
 * @param {Array} doctors - List of doctor objects
 */
function renderDoctorCards(doctors) {
  const contentDiv = document.getElementById("content");
  if (!contentDiv) return;

  contentDiv.innerHTML = "";
  doctors.forEach((doctor) => {
    const card = createDoctorCard(doctor);
    contentDiv.appendChild(card);
  });
}

/* -------------------------------------------------------------------------- */
/*                              Add New Doctor                                */
/* -------------------------------------------------------------------------- */
/**
 * Collects form data and adds a new doctor to the system
 */
export async function adminAddDoctor() {
  try {
    // Gather form input values
    const name = document.getElementById("doctorName")?.value.trim();
    const email = document.getElementById("doctorEmail")?.value.trim();
    const phone = document.getElementById("doctorPhone")?.value.trim();
    const password = document.getElementById("doctorPassword")?.value.trim();
    const specialty = document.getElementById("doctorSpecialty")?.value.trim();
    const availableTimes = Array.from(document.querySelectorAll("input[name='availableTimes']:checked")).map(
      (input) => input.value
    );

    // Verify authentication
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Session expired or invalid login. Please log in again.");
      return;
    }

    // Construct doctor object
    const doctor = { name, email, phone, password, specialty, availableTimes };

    // Call the API
    const result = await saveDoctor(doctor, token);

    // Handle response
    if (result.success) {
      alert(result.message || "Doctor added successfully!");
      closeModal(); // Assuming this function is defined globally to close the modal
      location.reload();
    } else {
      alert(result.message || "Failed to add doctor. Please try again.");
    }
  } catch (error) {
    console.error("Error adding doctor:", error);
    alert("An error occurred while adding the doctor. Please try again later.");
  }
}
