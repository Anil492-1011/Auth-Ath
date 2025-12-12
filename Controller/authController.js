const User = require('../Model/User');
const bcrypt = require('bcrypt');
const { generateToken } = require('../services/tokenService');


const buildCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 3 * 24 * 60 * 60 * 1000,
});

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});


exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;   
     console.log("Signup request received:", { name, email, role });

    if(!name || !email || !password){   
        return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      })
    }

    const existingUser =await User.findOne({ email });

    if(existingUser){
        return res.status(401).json({
            success: false,
            message:'User already exists with this email',
        });
    }
    const hashedPassword = await bcrypt.hash(password,10);

    const user = await User.create({
        name,
        email,
        password:hashedPassword,
        role,
    });
    const payload = { id: user._id, email: user.email, role: user.role };

    const token = generateToken(payload);
    res.cookie('token', token, buildCookieOptions());

    return res.status(200).json({
        success: true,
        message:'User registered successfully',
        data:{
            token,
            user: formatUser(user),
        }
    });

}catch(error){
        console.error("Signup Error:", error);
        return res.status(500).json({
            success: false,
            message:'Server Error',
        })
    }
}


exports.login = async (req, res) => {  
    try {
    const { email, password } = req.body;

    if(!email || !password){
        return res.status(400).jsson({
            success: false,
            message:'Missing required fields',
        })
    }
    const user = await User.findOne({ email });
    if(!user){
        return res.status(404).json({
            success: false,
            message:'User not found',
        });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if(!isPasswordValid){
        return res.status(401).json({
            success: false,
            message:'Invalid credentials',
        });
    }
    const payload = { id: user._id, email: user.email, role: user.role };

    const token = generateToken(payload);

    res.cookie('token', token, buildCookieOptions());
    return res.status(200).json({
        success: true,
        message:'Login successful', 
        data:{
            token,
            user: formatUser(user),
        }
    });

 }catch (error) {

    console.error("Login Error", error);
    return res.status(500).json({
        success: false,
        message:'Server Error',
    });
 }
}

exports.logout = async (req, res) => {
    try {   
    res.clearCookie('token', buildCookieOptions());
    return res.status(200).json({
        success: true,
        message:'Logout successful',
    });
 } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({   
        success: false,
        message:'Server Error',
    });
    }
};