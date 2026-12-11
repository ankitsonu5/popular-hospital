import { Router } from "express";
import { getPublicPharmacyData } from "../controllers/pharmacyController.js";

const router = Router();

router.get("/", getPublicPharmacyData);

export default router;
