// FILE: drivingSchool.controller.js
import {
  getAllDrivingSchools,
  getDrivingSchoolById,
  updateDrivingSchool,
} from "../services/drivingSchool.service.js";

function resolveStatus(error, fallback = 500) {
  return error.statusCode || fallback;
}

export const getDrivingSchools = async (req, res) => {
  try {
    const schools = await getAllDrivingSchools();
    // { records } wrapper — your frontend expects it
    return res.status(200).json({ records: schools });
  } catch (error) {
    console.error("[DrivingSchoolController.getAll]", error);
    return res.status(500).json({
      message: "Error fetching driving schools",
      error: error.message,
    });
  }
};

export const getDrivingSchool = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const drivingSchool = await getDrivingSchoolById(id);
    return res.status(200).json(drivingSchool);
  } catch (error) {
    console.error("[DrivingSchoolController.getById]", error);
    return res.status(resolveStatus(error)).json({
      message: error.message || "Error fetching driving school",
    });
  }
};

export const updateDrivingSchoolController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    // Existence check before update — her pattern
    const existingDrivingSchool = await getDrivingSchoolById(id);
    if (!existingDrivingSchool) {
      return res.status(404).json({ message: "Driving school not found" });
    }

    const drivingSchool = await updateDrivingSchool(id, req.body);

    return res.status(200).json({
      message: "Driving school updated successfully",
      drivingSchool,
    });
  } catch (error) {
    if (error.message === "NO_DATA_TO_UPDATE") {
      return res.status(400).json({ message: "No data to update" });
    }

    console.error("[DrivingSchoolController.update]", error);
    return res.status(resolveStatus(error)).json({
      message: error.message || "Error updating driving school",
    });
  }
};