import Appointment from "../models/Appointment.js";
import User from "../models/User.js";

export const bookAppointment = async (req, res) => {
  try {
    const { assistant, hours, time, service, charges, details } = req.body;
    const customerId = req.user._id; // from auth middleware

    // Find the assistant by name to get their ID
    const assistantUser = await User.findOne({
      name: assistant,
      role: "assistant",
    });
    const assistantId = assistantUser ? assistantUser._id : null;

    const newAppointment = new Appointment({
      assistant,
      assistantId,
      hours,
      time,
      service,
      charges,
      details,
      customer: customerId,
    });

    await newAppointment.save();
    res.status(201).json({
      message: "Appointment booked successfully",
      appointment: newAppointment,
    });
  } catch (error) {
    console.error("Error booking appointment:", error);
    res.status(500).json({ message: "Failed to book appointment" });
  }
};

// Get appointments for a specific assistant
export const getAssistantAppointments = async (req, res) => {
  try {
    const { assistantId } = req.params;
    const appointments = await Appointment.find({ assistantId: assistantId })
      .populate("customer", "name email MobileNumber")
      .sort({ dateBooked: -1 });

    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error fetching assistant appointments:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
};

// Get all appointments (for admin/overview)
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("customer", "name email MobileNumber")
      .sort({ dateBooked: -1 });

    console.log("All appointments in database:", appointments);
    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error fetching all appointments:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
};

// Update appointment status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { status } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status },
      { new: true }
    ).populate("customer", "name email MobileNumber");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res
      .status(200)
      .json({ message: "Appointment status updated", appointment });
  } catch (error) {
    console.error("Error updating appointment status:", error);
    res.status(500).json({ message: "Failed to update appointment status" });
  }
};

// Get appointment by ID
export const getAppointmentById = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const appointment = await Appointment.findById(appointmentId).populate(
      "customer",
      "name email MobileNumber"
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.status(200).json(appointment);
  } catch (error) {
    console.error("Error fetching appointment:", error);
    res.status(500).json({ message: "Failed to fetch appointment" });
  }
};

// Get appointments for current customer
export const getCustomerAppointments = async (req, res) => {
  try {
    const customerId = req.user._id; // from auth middleware
    const appointments = await Appointment.find({ customer: customerId }).sort({
      dateBooked: -1,
    });

    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error fetching customer appointments:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
};

// Get appointments for current logged-in assistant
export const getCurrentAssistantAppointments = async (req, res) => {
  try {
    const assistantId = req.user._id; // from auth middleware
    console.log("Fetching appointments for assistant:", assistantId);
    console.log("Assistant user:", req.user);

    const appointments = await Appointment.find({ assistantId: assistantId })
      .populate("customer", "name email MobileNumber")
      .sort({ dateBooked: -1 });

    console.log("Found appointments:", appointments);
    res.status(200).json(appointments);
  } catch (error) {
    console.error("Error fetching current assistant appointments:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
};
