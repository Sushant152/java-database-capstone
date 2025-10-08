
## MySQL Database Design
🏥 Clinic Management System – Core Database Tables
1. patients

Stores patient account and profile details.

Column Name	Data Type	Constraints / Description
id	INT	PRIMARY KEY, AUTO_INCREMENT
first_name	VARCHAR(100)	NOT NULL
last_name	VARCHAR(100)	NOT NULL
email	VARCHAR(150)	NOT NULL, UNIQUE (validated in application)
password_hash	VARCHAR(255)	NOT NULL
phone_number	VARCHAR(20)	NULL (validated in application)
date_of_birth	DATE	NULL
created_at	DATETIME	DEFAULT CURRENT_TIMESTAMP
updated_at	DATETIME	DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Notes:

Email and password are required for authentication.

Deleting a patient should ideally cascade delete their appointments, but you might prefer soft deletes (mark as inactive) to preserve medical history.

2. doctors

Stores doctor profiles and availability.

Column Name	Data Type	Constraints / Description
id	INT	PRIMARY KEY, AUTO_INCREMENT
first_name	VARCHAR(100)	NOT NULL
last_name	VARCHAR(100)	NOT NULL
email	VARCHAR(150)	NOT NULL, UNIQUE
password_hash	VARCHAR(255)	NOT NULL
specialization	VARCHAR(150)	NOT NULL
phone_number	VARCHAR(20)	NULL
clinic_location_id	INT	FOREIGN KEY → clinic_locations(id)
availability_json	JSON	NULL (optional structured format for available slots)
created_at	DATETIME	DEFAULT CURRENT_TIMESTAMP
updated_at	DATETIME	DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Notes:

Doctor emails must be unique.

If a doctor is deleted, their appointments can be retained but reassigned or set to NULL (depending on business rules).

Overlapping appointments should be prevented at the application level by checking appointment_time conflicts.

3. appointments

Tracks appointments between doctors and patients.

Column Name	Data Type	Constraints / Description
id	INT	PRIMARY KEY, AUTO_INCREMENT
doctor_id	INT	FOREIGN KEY → doctors(id), NOT NULL
patient_id	INT	FOREIGN KEY → patients(id), NOT NULL
appointment_time	DATETIME	NOT NULL
status	INT	NOT NULL, DEFAULT 0 (0 = Scheduled, 1 = Completed, 2 = Cancelled)
created_at	DATETIME	DEFAULT CURRENT_TIMESTAMP
updated_at	DATETIME	DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Notes:

Prevent overlapping appointments by validating doctor availability before insertion.

If a patient or doctor is deleted:

Option 1: CASCADE DELETE (cleans up related appointments).

Option 2: SET NULL on doctor_id/patient_id to retain record for analytics.

4. admin

Stores admin accounts for system management.

Column Name	Data Type	Constraints / Description
id	INT	PRIMARY KEY, AUTO_INCREMENT
username	VARCHAR(100)	NOT NULL, UNIQUE
password_hash	VARCHAR(255)	NOT NULL
email	VARCHAR(150)	NOT NULL, UNIQUE
role	ENUM('super_admin', 'staff')	DEFAULT 'staff'
created_at	DATETIME	DEFAULT CURRENT_TIMESTAMP
updated_at	DATETIME	DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

Notes:

Admins manage doctors, patients, and system configurations.

Limit direct DB access to admins with “super_admin” roles only.

5. clinic_locations (Optional but Recommended)

Stores multiple clinic locations for larger setups.

Column Name	Data Type	Constraints / Description
id	INT	PRIMARY KEY, AUTO_INCREMENT
name	VARCHAR(150)	NOT NULL
address	VARCHAR(255)	NOT NULL
city	VARCHAR(100)	NOT NULL
state	VARCHAR(100)	NULL
zip_code	VARCHAR(20)	NULL
phone_number	VARCHAR(20)	NULL

Notes:

Doctors are linked to one location via clinic_location_id.

Enables filtering of doctors by location for patients.

6. payments (Optional)

Handles payments for appointments (if integrated).

Column Name	Data Type	Constraints / Description
id	INT	PRIMARY KEY, AUTO_INCREMENT
appointment_id	INT	FOREIGN KEY → appointments(id), NOT NULL
amount	DECIMAL(10,2)	NOT NULL
payment_method	ENUM('card', 'cash', 'insurance')	NOT NULL
payment_status	ENUM('pending', 'completed', 'failed')	DEFAULT 'pending'
transaction_date	DATETIME	DEFAULT CURRENT_TIMESTAMP

Notes:

Payments are tightly coupled to appointments.

If an appointment is canceled, payment status should update accordingly.

⚙️ Constraints & Behavior Summary
Rule	Handling
Email/Phone Validation	Enforced at the application level.
Password Security	Store only password hashes (e.g., bcrypt).
Delete Patient/Doctor	Prefer soft delete to preserve appointment history.
Overlapping Appointments	Prevent via business logic before insert/update.
Foreign Key Constraints	Use ON DELETE CASCADE for small setups or ON DELETE SET NULL for preserving analytics data.


## MongoDB Collection Design

Collection: prescriptions

This collection stores prescription data linked to appointments in MySQL.
It keeps doctor notes, medications, and basic pharmacy info — flexible enough to evolve as the system grows.

{
  "_id": "ObjectId('671abde83f12a1001a8cd900')",
  "appointmentId": 1245,
  "patientId": 87,
  "doctorId": 32,
  "issuedDate": "2025-10-08T10:00:00Z",
  "medications": [
    {
      "name": "Amoxicillin",
      "dosage": "500mg",
      "instructions": "Take one capsule every 8 hours after meals",
      "duration": "7 days"
    },
    {
      "name": "Ibuprofen",
      "dosage": "200mg",
      "instructions": "Take one tablet as needed for pain",
      "duration": "5 days"
    }
  ],
  "doctorNotes": "Patient has mild infection. Recommend rest and hydration.",
  "pharmacy": {
    "name": "CityCare Pharmacy",
    "location": "Downtown Clinic"
  },
  "createdAt": "2025-10-08T10:05:00Z"
}
