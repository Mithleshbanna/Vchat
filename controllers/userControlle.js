// const User = require('../models/userModel');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');


// // Create User


// // Get All Users
// exports.filterByAge = async (req, res) => {
//   const min = parseInt(req.query.minAge);
//   const max = parseInt(req.query.maxAge);

//   if (isNaN(min) || isNaN(max)) {
//     return res.status(400).json({ error: "Invalid minAge or maxAge query parameters" });
//   }

//   try {
//     const users = await User.find({ age: { $gte: min, $lte: max } });
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// exports.countUsers = async (req, res) => {
//   try {
//     const count = await User.countDocuments();
//     res.json({ totalUsers: count });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };


// exports.searchByName = async (req, res) => {
//   const keyword = req.query.name;
//   try {
//     const users = await User.find({
//       name: { $regex: keyword, $options: 'i' }
//     });
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };



// exports.paginateUsers = async (req, res) => {
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 5;
//   const skip = (page - 1) * limit;

//   try {
//     const users = await User.find().skip(skip).limit(limit);
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// exports.getAverageAge = async (req, res) => {
//   try {
//     const result = await User.aggregate([
//       {
//         $group: {
//           _id: null,
//           averageAge: { $avg: "$age" }
//         }
//       }
//     ]);
//     res.json(result[0]);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// exports.sortUsers = async (req, res) => {
//   const field = req.query.field || 'name';                    // Defaults to 'name' if field not given
//   const order = req.query.order === 'desc' ? -1 : 1;       // 'desc' gives -1, otherwise 1 (asc)

//   try {
//     const users = await User.find().sort({ [field]: order }); // Dynamic sort
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };






const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Post=require('../models/post')

const JWT_SECRET = "6uyO09H7";

// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password, age } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, age });

    res.status(201).json({ message: "Registered successfully", userId: user._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: "Login successful",
      token,
      user: {
        name: user.name,
        email: user.email,
        age: user.age,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



exports.createPost = async (req, res) => {
  const { title, content, userId } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role !== 'admin') {
      return res.status(403).json({ message: "This user has no permission to create post" });
    }

    const post = await Post.create({ title, content, user: userId });
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.sortUsers = async (req, res) => {
  const field = req.query.field || 'name';                    // Defaults to 'name' if field not given
  const order = req.query.order === 'desc' ? -1 : 1;       // 'desc' gives -1, otherwise 1 (asc)

  try {
    const users = await User.find().sort({ [field]: order }); // Dynamic sort
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
 exports.updateUser = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

// Get User by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, age, role } = req.body;

    // Check if required fields exist
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with hashed password
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      age,
      role
    });

    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
