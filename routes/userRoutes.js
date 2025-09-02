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
const { register, login ,updateUser,createUser, sortUsers ,getUsers,deleteUser, getUserById} = require('../controllers/userControlle');

router.post('/register', register);
router.post('/login', login);
// router.get('/:id', getUserById); 
router.post('/updateUser', updateUser);
router.get('/sort',sortUsers)

router.get('/allusers', getUsers);        // Static route
router.get('/:id', getUserById); 

router.delete('/:id', deleteUser); 


module.exports = router;
