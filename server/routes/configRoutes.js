const express = require('express');
const router = express.Router();
const {
  bloodTypes,
  cities,
  bloodCompatibility,
  eligibilityInfo,
  donorRegistrationFields,
} = require('../config/formSchema');

router.get('/form-fields', (req, res) => {
  res.json({
    donorRegistrationFields,
    bloodTypes,
    cities,
    bloodCompatibility,
    eligibilityInfo,
  });
});

module.exports = router;
