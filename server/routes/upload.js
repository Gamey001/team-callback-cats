const aws = require('aws-sdk');
const express = require('express');
const router = express.Router();
const multer = require('multer');
const multerS3 = require('multer-s3');
const config = require('../utils/s3Config');

const s3 = new aws.S3(config);

// filter for image formats only
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/jpg') {
        cb(null, true);
    } else {
        cb(null, false);
    }
}

// config ulpoad function, apply filter
const upload = multer({
    storage: multerS3({
        s3: s3,
        bucket: 'lovingdogsitter',
        metadata: function(req, file, cb) {
            cb(null, { fieldname: file.fieldname });
        },
        key: function(req, file, cb) {
            let newFileName = Date.now() + '-' + file.originalname;
            let fullPath = 'media/images/' + newFileName;
            cb(null, fullPath);
        }
    }),
    fileFilter: fileFilter,
})

// Profile Image Upload
router.route('/profile-image').post(upload.single('profileImage'), (req, res) => {
    const image = req.file;
    try {
        res.status(200).send(image);
    } catch (err) {
        res.status(500).send('Error:', err);
    }
});

// Pet Image Upload (single) -> returns { url }
router.route('/pet-image').post(upload.single('petImage'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded (use field "petImage", jpg/png only)' });
    }
    res.status(200).json({ url: req.file.location });
});

// Check-in Images Upload (up to 4) -> returns { urls: [] }
router.route('/checkin-images').post(upload.array('checkinImages', 4), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No images uploaded (use field "checkinImages", jpg/png only)' });
    }
    res.status(200).json({ urls: req.files.map((f) => f.location) });
});

module.exports = router;
