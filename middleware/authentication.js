const jwt = require('jsonwebtoken');
const User = require('../Modals/user');

const auth = async (req, res, next) =>{
    
    const token = req.cookies.token;
    console.log('Auth middleware - Token from cookies:', token);
    console.log('Auth middleware - All cookies:', req.cookies);
    
    if(!token){
        console.log('No token found in cookies');
        return res.status(401).json({ error: 'No token, authorization denied' });
    }else{
        try{
            const decode = jwt.verify(token, process.env.JWT_SEC);
            console.log('Token decoded successfully:', decode);
            req.user = await User.findById(decode.userId).select('-password');
            console.log('User found:', req.user ? req.user.userName : 'null');
            next();
        }catch(err){
            console.log('Token verification failed:', err.message);
            res.status(401).json({ error: 'Token is not valid' });
        }
    }
}

module.exports = auth;