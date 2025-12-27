
# Medical Appointment Booking System - Architecture Documentation

## Overview

This system implements a strict relational architecture where:
1. **Doctors MUST belong to Hospitals** (no independent doctors)
2. **Hospitals define which Specialties they support**
3. **Doctors practice Specialties ONLY within a Hospital context**
4. **Scheduling is linked to Doctor + Hospital + Specialty** (not directly to Doctor)

## Data Model Architecture

### Core Models

#### 1. Hospital
Base model for medical facilities (hospitals, clinics, labs, centers).

#### 2. Doctor
Base model for doctors. **Cannot exist independently** - must be linked to hospitals via `HospitalDoctor`.

#### 3. Specialty
Base model for medical specialties (Cardiology, Dermatology, etc.).

### Junction Tables

#### 4. HospitalSpecialty
Links Hospitals and Specialties.
- **Business Rule**: Hospitals define which Specialties they support
- **Fields**: `hospitalId`, `specialtyId`, `description`, `isActive`
- **Unique Constraint**: `(hospitalId, specialtyId)`

#### 5. HospitalDoctor
Links Doctors and Hospitals.
- **Business Rule**: Doctors MUST belong to Hospitals
- **Fields**: `hospitalId`, `doctorId`, `role`, `isActive`
- **Unique Constraint**: `(hospitalId, doctorId)`

#### 6. DoctorHospitalSpecialty (CORE TABLE)
Links Doctor + Hospital + Specialty.
- **Business Rule**: Doctors practice Specialties ONLY within Hospital context
- **Fields**: `hospitalId`, `doctorId`, `specialtyId`, `consultationType`, `price`, `isPrimary`, `isActive`
- **Unique Constraint**: `(hospitalId, doctorId, specialtyId)`
- **This is the foundation for all scheduling and appointment logic**

### Scheduling Models

#### 7. DoctorSchedule
Defines working schedules for doctors practicing specific specialties at hospitals.
- **Linked to**: `DoctorHospitalSpecialty` (NOT directly to Doctor)
- **Fields**: `doctorHospitalSpecialtyId`, `dayOfWeek`, `startTime`, `endTime`, `effectiveFrom`, `effectiveTo`, `isActive`

#### 8. AppointmentSlot
Individual time slots available for booking.
- **Linked to**: `DoctorSchedule`
- **Fields**: `scheduleId`, `date`, `startTime`, `endTime`, `status`, `appointmentId`

#### 9. Appointment
Patient appointments.
- **Linked to**: `AppointmentSlot` (NOT directly to Doctor)
- **Fields**: `userId`, `slotId`, `patientName`, `phone`, `email`, `status`, etc.

## Business Rules Enforcement

### Validation Rules

1. **Doctor Assignment to Hospital**
   - Before assigning a doctor to practice a specialty at a hospital:
     - Doctor must be assigned to the hospital (via `HospitalDoctor`)
     - Hospital must support the specialty (via `HospitalSpecialty`)

2. **Schedule Creation**
   - Schedules can only be created for existing `DoctorHospitalSpecialty` combinations
   - No overlapping schedules for the same `doctorHospitalSpecialtyId` and `dayOfWeek`

3. **Slot Generation**
   - Slots are generated from `DoctorSchedule`
   - Slots inherit the context: Doctor + Hospital + Specialty

4. **Appointment Booking**
   - Appointments link to `AppointmentSlot`
   - Slot status changes from `available` to `booked`
   - Slot cannot be modified once booked

## API Endpoints

### Hospital Specialties
- `GET /api/hospital-specialties/hospital/:hospitalId` - Get all specialties of a hospital
- `POST /api/hospital-specialties` - Assign specialty to hospital
- `PUT /api/hospital-specialties/:id` - Update hospital specialty
- `DELETE /api/hospital-specialties/:id` - Remove specialty from hospital

### Hospital Doctors
- `GET /api/hospital-doctors/hospital/:hospitalId` - Get all doctors of a hospital
- `GET /api/hospital-doctors/doctor/:doctorId` - Get all hospitals of a doctor
- `POST /api/hospital-doctors` - Assign doctor to hospital
- `PUT /api/hospital-doctors/:id` - Update hospital doctor relationship
- `DELETE /api/hospital-doctors/:id` - Remove doctor from hospital

### Doctor Hospital Specialties (CORE)
- `GET /api/doctor-hospital-specialties` - Get all combinations (with filters)
- `GET /api/doctor-hospital-specialties/hospital/:hospitalId/specialty/:specialtyId` - Get doctors by hospital and specialty
- `POST /api/doctor-hospital-specialties` - Assign doctor to practice specialty at hospital
- `PUT /api/doctor-hospital-specialties/:id` - Update combination
- `DELETE /api/doctor-hospital-specialties/:id` - Remove combination

### Doctor Schedules
- `GET /api/doctor-schedules/doctor-hospital-specialty/:dhsId` - Get schedules for a combination
- `POST /api/doctor-schedules` - Create schedule
- `PUT /api/doctor-schedules/:id` - Update schedule
- `DELETE /api/doctor-schedules/:id` - Delete schedule

### Appointment Slots
- `GET /api/appointment-slots/available` - Get available slots (public, with filters)
- `POST /api/appointment-slots/generate/:scheduleId` - Generate slots from schedule
- `PATCH /api/appointment-slots/:id/lock` - Lock/unlock slot

## Example Queries

### 1. Get all specialties of a hospital
```javascript
GET /api/hospital-specialties/hospital/:hospitalId
```

### 2. Get all doctors of a hospital by specialty
```javascript
GET /api/doctor-hospital-specialties/hospital/:hospitalId/specialty/:specialtyId
```

### 3. Get available appointment slots by hospital + specialty + doctor
```javascript
GET /api/appointment-slots/available?hospitalId=xxx&specialtyId=yyy&doctorId=zzz&date=2024-01-15
```

### 4. Create a doctor-hospital-specialty assignment
```javascript
POST /api/doctor-hospital-specialties
{
  "hospitalId": "hospital_id",
  "doctorId": "doctor_id",
  "specialtyId": "specialty_id",
  "consultationType": "both",
  "price": 500000,
  "isPrimary": true
}
```

## Data Integrity

### Constraints
- Compound unique indexes prevent duplicate assignments
- Foreign key relationships ensure referential integrity
- Validation logic prevents orphan records
- Cascade checks prevent deletion of referenced records

### Error Handling
- 400: Validation errors (missing required fields, business rule violations)
- 404: Resource not found
- 500: Server errors

## Future Enhancements

This architecture supports:
- AI recommendation logic (can query by hospital + specialty combinations)
- Scalable multi-hospital doctor assignments
- Flexible pricing per hospital-specialty combination
- Complex scheduling scenarios
- Analytics and reporting by hospital, specialty, or doctor

