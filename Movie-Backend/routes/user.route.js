const express= require('express')
const router = express.Router()
const {getallusers,getuserbyid,createuser,deleteuser,updateuser,login,refreshtoken,getUserReviews} =require('../controllers/user.controller')
const { authenticate } = require('../middlewares/authentication');
const { authorize } = require('../middlewares/authorization');
router.get('/',authenticate,getallusers)
router.get('/:id',authenticate, getuserbyid)
router.post('/register',createuser)
router.delete('/:id',authenticate,authorize("admin"),deleteuser)
router.patch('/:id',authenticate,authorize("admin"),updateuser)
router.post('/login', login)
router.post('/refreshtoken', refreshtoken)
router.get('/:id/reviews', getUserReviews);
module.exports = router