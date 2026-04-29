/**
 * Region Routes - Grosirin E-Commerce (Indoregion)
 */
const router = require('express').Router();
const RegionController = require('../controllers/regionController');

// Public routes
router.get('/regions/provinces', RegionController.getProvinces);
router.get('/regions/cities/:province', RegionController.getCities);

module.exports = router;
