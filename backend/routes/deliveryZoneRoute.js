import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import { checkServiceability, listZones, createZone, updateZone, deleteZone, bulkImportZones } from '../controllers/deliveryZoneController.js';

const zoneRouter = express.Router();
zoneRouter.post('/check',        checkServiceability);
zoneRouter.get('/list',          adminAuth, listZones);
zoneRouter.post('/create',       adminAuth, createZone);
zoneRouter.post('/update',       adminAuth, updateZone);
zoneRouter.post('/delete',       adminAuth, deleteZone);
zoneRouter.post('/bulk-import',  adminAuth, bulkImportZones);
export default zoneRouter;
