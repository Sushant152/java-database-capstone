
// @Document annotation:
//    - Marks the class as a MongoDB document (a collection in MongoDB).
//    - The collection name is specified as "prescriptions" to map this class to the "prescriptions" collection in MongoDB.

// 1. 'id' field:
//    - Type: private String
//    - Description:
//      - Represents the unique identifier for each prescription.
//      - The @Id annotation marks it as the primary key in the MongoDB collection.
//      - The id is of type String, which is commonly used for MongoDB's ObjectId as it stores IDs as strings in the database.

// 2. 'patientName' field:
//    - Type: private String
//    - Description:
//      - Represents the name of the patient receiving the prescription.
//      - The @NotNull annotation ensures that the patient name is required.
//      - The @Size(min = 3, max = 100) annotation ensures that the name length is between 3 and 100 characters, ensuring a reasonable name length.

// 3. 'appointmentId' field:
//    - Type: private Long
//    - Description:
//      - Represents the ID of the associated appointment where the prescription was given.
//      - The @NotNull annotation ensures that the appointment ID is required for the prescription.

// 4. 'medication' field:
//    - Type: private String
//    - Description:
//      - Represents the medication prescribed to the patient.
//      - The @NotNull annotation ensures that the medication name is required.
//      - The @Size(min = 3, max = 100) annotation ensures that the medication name is between 3 and 100 characters, which ensures meaningful medication names.

// 5. 'dosage' field:
//    - Type: private String
//    - Description:
//      - Represents the dosage information for the prescribed medication.
//      - The @NotNull annotation ensures that the dosage information is provided.

// 6. 'doctorNotes' field:
//    - Type: private String
//    - Description:
//      - Represents any additional notes or instructions from the doctor regarding the prescription.
//      - The @Size(max = 200) annotation ensures that the doctor's notes do not exceed 200 characters, providing a reasonable limit for additional notes.

// 7. Constructors:
//    - The class includes a no-argument constructor (default constructor) and a parameterized constructor that initializes the fields: patientName, medication, dosage, doctorNotes, and appointmentId.

// 8. Getters and Setters:
//    - Standard getter and setter methods are provided for all fields: id, patientName, medication, dosage, doctorNotes, and appointmentId.
//    - These methods allow access and modification of the fields of the Prescription class.

package com.project.back_end.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * The Prescription class represents a MongoDB document storing prescription
 * details for a specific patient and appointment.
 */
@Document(collection = "prescriptions")
public class Prescription {

	// 1. 'id' field:
	// - Unique identifier for each prescription.
	// - Maps to MongoDB's _id field.
	@Id
	private String id;

	// 2. 'patientName' field:
	// - Represents the patient's name receiving the prescription.
	@NotNull
	@Size(min = 3, max = 100)
	private String patientName;

	// 3. 'appointmentId' field:
	// - Links this prescription to a specific appointment in the SQL system.
	@NotNull
	private Long appointmentId;

	// 4. 'medication' field:
	// - Name of the prescribed medication.
	@NotNull
	@Size(min = 3, max = 100)
	private String medication;

	// 5. 'dosage' field:
	// - Details on dosage (e.g., "500mg twice a day").
	@NotNull
	private String dosage;

	// 6. 'doctorNotes' field:
	// - Additional information or instructions from the doctor.
	@Size(max = 200)
	private String doctorNotes;

	// Optional — for future extensibility:
	// Example: tags, metadata, or pharmacy info
	private String[] tags;
	private PharmacyInfo pharmacy;

	// Inner static class for nested sub-document
	public static class PharmacyInfo {
		private String name;
		private String location;

		public PharmacyInfo() {
		}

		public PharmacyInfo(String name, String location) {
			this.name = name;
			this.location = location;
		}

		public String getName() {
			return name;
		}

		public void setName(String name) {
			this.name = name;
		}

		public String getLocation() {
			return location;
		}

		public void setLocation(String location) {
			this.location = location;
		}
	}

	// 7. Constructors
	public Prescription() {
	}

	public Prescription(String patientName, Long appointmentId, String medication, String dosage, String doctorNotes) {
		this.patientName = patientName;
		this.appointmentId = appointmentId;
		this.medication = medication;
		this.dosage = dosage;
		this.doctorNotes = doctorNotes;
	}

	// 8. Getters and Setters
	public String getId() {
		return id;
	}

	public void setId(String id) {
		this.id = id;
	}

	public String getPatientName() {
		return patientName;
	}

	public void setPatientName(String patientName) {
		this.patientName = patientName;
	}

	public Long getAppointmentId() {
		return appointmentId;
	}

	public void setAppointmentId(Long appointmentId) {
		this.appointmentId = appointmentId;
	}

	public String getMedication() {
		return medication;
	}

	public void setMedication(String medication) {
		this.medication = medication;
	}

	public String getDosage() {
		return dosage;
	}

	public void setDosage(String dosage) {
		this.dosage = dosage;
	}

	public String getDoctorNotes() {
		return doctorNotes;
	}

	public void setDoctorNotes(String doctorNotes) {
		this.doctorNotes = doctorNotes;
	}

	public String[] getTags() {
		return tags;
	}

	public void setTags(String[] tags) {
		this.tags = tags;
	}

	public PharmacyInfo getPharmacy() {
		return pharmacy;
	}

	public void setPharmacy(PharmacyInfo pharmacy) {
		this.pharmacy = pharmacy;
	}

	// 9. toString()
	@Override
	public String toString() {
		return "Prescription{" + "id='" + id + '\'' + ", patientName='" + patientName + '\'' + ", appointmentId="
				+ appointmentId + ", medication='" + medication + '\'' + ", dosage='" + dosage + '\''
				+ ", doctorNotes='" + doctorNotes + '\'' + '}';
	}
}
