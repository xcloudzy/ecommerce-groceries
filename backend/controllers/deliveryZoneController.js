import deliveryZoneModel from '../models/deliveryZoneModel.js';

// Public: check if pincode is serviceable
export const checkServiceability = async (req, res) => {
  try {
    const { pincode } = req.body;
    if (!pincode) return res.json({ success: false, message: 'Pincode required' });
    const zone = await deliveryZoneModel.findOne({ pincode: String(pincode).trim(), isActive: true });
    if (!zone) return res.json({ success: false, message: 'Sorry, we do not deliver to this pincode yet.' });
    res.json({ success: true, zone: { pincode: zone.pincode, city: zone.city, deliveryFee: zone.deliveryFee, minOrder: zone.minOrder, etaMinutes: zone.etaMinutes } });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// Admin: list all zones
export const listZones = async (req, res) => {
  try {
    const zones = await deliveryZoneModel.find().sort({ pincode: 1 });
    res.json({ success: true, zones });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// Admin: create zone
export const createZone = async (req, res) => {
  try {
    const { pincode, city, state, deliveryFee, minOrder, etaMinutes } = req.body;
    const existing = await deliveryZoneModel.findOne({ pincode: String(pincode).trim() });
    if (existing) return res.json({ success: false, message: 'Pincode already exists' });
    const zone = await deliveryZoneModel.create({ pincode: String(pincode).trim(), city, state, deliveryFee: Number(deliveryFee) || 10, minOrder: Number(minOrder) || 0, etaMinutes: Number(etaMinutes) || 30 });
    res.json({ success: true, zone });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// Admin: update zone
export const updateZone = async (req, res) => {
  try {
    const { zoneId, city, state, deliveryFee, minOrder, etaMinutes, isActive } = req.body;
    const updates = {};
    if (city !== undefined) updates.city = city;
    if (state !== undefined) updates.state = state;
    if (deliveryFee !== undefined) updates.deliveryFee = Number(deliveryFee);
    if (minOrder !== undefined) updates.minOrder = Number(minOrder);
    if (etaMinutes !== undefined) updates.etaMinutes = Number(etaMinutes);
    if (isActive !== undefined) updates.isActive = isActive;
    const zone = await deliveryZoneModel.findByIdAndUpdate(zoneId, updates, { new: true });
    if (!zone) return res.json({ success: false, message: 'Zone not found' });
    res.json({ success: true, zone });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// Admin: delete zone
export const deleteZone = async (req, res) => {
  try {
    await deliveryZoneModel.findByIdAndDelete(req.body.zoneId);
    res.json({ success: true });
  } catch (e) { res.json({ success: false, message: e.message }); }
};

// Admin: bulk import pincodes
export const bulkImportZones = async (req, res) => {
  try {
    const { zones } = req.body; // array of { pincode, city, state, deliveryFee, minOrder, etaMinutes }
    if (!Array.isArray(zones) || zones.length === 0) return res.json({ success: false, message: 'No zones provided' });
    let created = 0, skipped = 0;
    for (const z of zones) {
      const exists = await deliveryZoneModel.findOne({ pincode: String(z.pincode).trim() });
      if (exists) { skipped++; continue; }
      await deliveryZoneModel.create({ pincode: String(z.pincode).trim(), city: z.city || '', state: z.state || '', deliveryFee: Number(z.deliveryFee) || 10, minOrder: Number(z.minOrder) || 0, etaMinutes: Number(z.etaMinutes) || 30 });
      created++;
    }
    res.json({ success: true, created, skipped });
  } catch (e) { res.json({ success: false, message: e.message }); }
};
