import { Router, type IRouter } from "express";
import healthRouter from "./health";
import symptomsRouter from "./symptoms";
import medicineRouter from "./medicine";
import historyRouter from "./history";
import dashboardRouter from "./dashboard";
import reportRouter from "./report";
import voiceRouter from "./voice";

const router: IRouter = Router();

router.use(healthRouter);
router.use(symptomsRouter);
router.use(medicineRouter);
router.use(historyRouter);
router.use(dashboardRouter);
router.use(reportRouter);
router.use(voiceRouter);

export default router;
