// const express = require('express');
// const router = express.Router();
// const {
//   createUser,
//   getUsers,
//  getUserById,
//   updateUser,
//   deleteUser,
//   filterByAge,
//   countUsers,
//   searchByName,
//   paginateUsers,
//   getAverageAge
  

// } = require('../controllers/userController');
// router.get('/average-age', getAverageAge);
// router.get('/page', paginateUsers);
// router.get('/search', searchByName);
// router.get('/usercount',countUsers)
// router.post('/', createUser); 
// router.get('/', getUsers);  
// router.get('/:id', getUserById);       
// router.put('/:id', updateUser);         
// router.delete('/:id', deleteUser);  
// router.get('/filter', filterByAge);

// module.exports = router;

const express = require('express');
const router = express.Router();
const { register, login ,updateAdmin,createUser, sortAdmins ,getAdmins,deleteAdmin, getAdminById} = require('../controllers/adminController');

router.post('/register', register);
router.post('/login', login);
// router.get('/:id', getUserById); 
router.post('/updateadmin', updateAdmin);
router.get('/sort',sortAdmins)

router.get('/alladmin', getAdmins);        // Static route
router.get('/:id', getAdminById); 

router.delete('/:id', deleteAdmin); 


module.exports = router;
