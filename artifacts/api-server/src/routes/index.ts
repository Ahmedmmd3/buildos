import { Router, type IRouter } from "express";
import authRouter from "./auth";
import publicRouter from "./public";
import storageRouter from "./storage";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import projectsRouter from "./projects";
import tasksRouter from "./tasks";
import servicesRouter from "./services";
import materialsRouter from "./materials";
import ordersRouter from "./orders";
import suppliersRouter from "./suppliers";
import contractsRouter from "./contracts";
import invoicesRouter from "./invoices";
import activityRouter from "./activity";
import blueprintsRouter from "./blueprints";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(authRouter);
router.use(publicRouter);
router.use(storageRouter);
router.use(healthRouter);
router.use(dashboardRouter);
router.use(projectsRouter);
router.use(tasksRouter);
router.use(servicesRouter);
router.use(materialsRouter);
router.use(ordersRouter);
router.use(suppliersRouter);
router.use(contractsRouter);
router.use(invoicesRouter);
router.use(activityRouter);
router.use(blueprintsRouter);
router.use(usersRouter);

export default router;
