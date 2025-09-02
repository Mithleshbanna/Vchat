// const Admin = require('../models/userModel');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');


// // Create Admin


// // Get All Admins
// exports.filterByAge = async (req, res) => {
//   const min = parseInt(req.query.minAge);
//   const max = parseInt(req.query.maxAge);

//   if (isNaN(min) || isNaN(max)) {
//     return res.status(400).json({ error: "Invalid minAge or maxAge query parameters" });
//   }

//   try {
//     const users = await Admin.find({ age: { $gte: min, $lte: max } });
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// exports.countAdmins = async (req, res) => {
//   try {
//     const count = await Admin.countDocuments();
//     res.json({ totalAdmins: count });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };


// exports.searchByName = async (req, res) => {
//   const keyword = req.query.name;
//   try {
//     const users = await Admin.find({
//       name: { $regex: keyword, $options: 'i' }
//     });
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };



// exports.paginateAdmins = async (req, res) => {
//   const page = parseInt(req.query.page) || 1;
//   const limit = parseInt(req.query.limit) || 5;
//   const skip = (page - 1) * limit;

//   try {
//     const users = await Admin.find().skip(skip).limit(limit);
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// exports.getAverageAge = async (req, res) => {
//   try {
//     const result = await Admin.aggregate([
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

// exports.sortAdmins = async (req, res) => {
//   const field = req.query.field || 'name';                    // Defaults to 'name' if field not given
//   const order = req.query.order === 'desc' ? -1 : 1;       // 'desc' gives -1, otherwise 1 (asc)

//   try {
//     const users = await Admin.find().sort({ [field]: order }); // Dynamic sort
//     res.json(users);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };






const Admin = require('../models/adminModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Post=require('../models/post')

const JWT_SECRET = "6uyO09H7";

// Register admin
exports.register = async (req, res) => {
  try {
    const { name, email, password, age } = req.body;

    const existing = await Admin.findOne({ email });
    if (existing) return res.status(400).json({ message: "Admin already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await Admin.create({ name, email, password: hashedPassword, age });

    res.status(201).json({ message: "Registered successfully", userId: admin._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Login admin
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: admin._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: "Login successful", token, admin: {
        name: admin.name,
        email: admin.email,
        age: admin.age,
        role: admin.role
      }});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};  


exports.createPost = async (req, res) => {
  const { title, content, userId } = req.body;

  try {
    const admin = await Admin.findById(userId);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    if (admin.role !== 'admin') {
      return res.status(403).json({ message: "This admin has no permission to create post" });
    }

    const post = await Post.create({ title, content, admin: userId });
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.sortAdmins = async (req, res) => {
  const field = req.query.field || 'name';                    // Defaults to 'name' if field not given
  const order = req.query.order === 'desc' ? -1 : 1;       // 'desc' gives -1, otherwise 1 (asc)

  try {
    const users = await Admin.find().sort({ [field]: order }); // Dynamic sort
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
 exports.updateAdmin = async (req, res) => {
  try {
    const updatedAdmin = await Admin.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedAdmin);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAdmins = async (req, res) => {
  const users = await Admin.find();
  res.json(users);
};

// Get Admin by ID
exports.getAdminById = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json(admin);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, age, role } = req.body;

    // Check if required fields exist
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin with hashed password
    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      age,
      role
    });

    res.status(201).json(admin);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete Admin
exports.deleteAdmin = async (req, res) => {
  try {
    await Admin.findByIdAndDelete(req.params.id);
    res.json({ message: 'Admin deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
