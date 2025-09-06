const usermodel = require('../models/User');
const jwt = require('jsonwebtoken');
const { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } = require('../config/secret');
const { promisify } = require('util');
const { generateAccessToken, generateRefreshToken } = require('../middlewares/authentication');
const { getPagination, formatPaginatedResponse } = require('../utils/pagination');

exports.getallusers = async (req, res) => {
    try {
        const pagination = getPagination(req.query, 10);
        const totalDocs = await usermodel.countDocuments();
        
        let users = await usermodel.find()
            .select('-password -refreshtoken')
            .skip(pagination.skip)
            .limit(pagination.limit)
            .sort({ createdAt: -1 });
        
        const response = formatPaginatedResponse(users, totalDocs, pagination, 'Users retrieved successfully');
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ message: "there was an error" })
    }
}

exports.getuserbyid = async (req, res) => {
    let { id } = req.params
    let users = await usermodel.findById(id).select('-password -refreshtoken')
    if (!users) { return res.status(404).json({ message: `this ${id} is not found` }) }
    try {
        res.status(200).json({ message: 'completed', data: users })
    } catch (error) {
        res.status(500).json({ message: "there was an error" })
    }
}

exports.createuser = async (req, res) => {
    let data = req.body

    try {
        let user = await usermodel.create(data)
        // Remove password from response
        user = user.toObject()
        delete user.password
        delete user.refreshtoken
        res.status(201).json({ message: "done", data: user })
    } catch (error) {
        res.status(500).json({ message: "there was an error", error })
    }
}

exports.deleteuser = async (req, res) => {
    let { id } = req.params
    let user = await usermodel.findByIdAndDelete(id)
    if (!user) { return res.status(404).json({ message: `this ${id} is not found` }) }
    try {
        res.status(200).json({ message: "done", data: user })
    } catch (error) {
        res.status(500).json({ message: "there was an error", error })
    }
}

exports.updateuser = async (req, res) => {
    let { id } = req.params
    let data = req.body
    let user = await usermodel.findByIdAndUpdate(id, { $set: data }, { new: true }).select('-password -refreshtoken')
    if (!user) { return res.status(404).json({ message: `this ${id} is not found` }) }
    try {
        res.status(200).json({ message: "done", data: user })
    } catch (error) {
        res.status(500).json({ message: "there was an error" })
    }
}

exports.login = async (req, res) => {
    let { email, password } = req.body
    if (!email || !password) {
        return res.status(400).json({ message: "please enter email and password" })
    }
    let user = await usermodel.findOne({ email: email })
    if (!user) {
        return res.status(404).json({ message: `this email does not exist` })
    }
    let pass = await user.correctPassword(password, user.password)
    if (!pass) { return res.status(400).json({ message: `this password is wrong` }) }
    let token = generateAccessToken(user.id)
    let refreshtoken = generateRefreshToken(user.id)
    await usermodel.findOneAndUpdate({ _id: user._id }, { refreshtoken: refreshtoken })
    res.status(200).json({ message: "success", token, refreshtoken })
}

exports.refreshtoken = async (req, res) => {
    let { refreshtoken } = req.body
    if (!refreshtoken) {
        return res.status(400).json({ message: "please enter refreshtoken" })
    }
    let decoded = await promisify(jwt.verify)(refreshtoken, REFRESH_TOKEN_SECRET)
    let user = await usermodel.findOne({ _id: decoded.id })
    if (!user || refreshtoken != user.refreshtoken) {
        return res.status(403).json({ message: "invalid" })
    }
    else {
        let token = generateRefreshToken(user.id)
        return res.status(200).json({ message: "success", token })
    }
}

exports.getUserReviews = async (req, res) => {
    const { id } = req.params;
    const pagination = getPagination(req.query, 10);

    try {
        const user = await usermodel.findById(id);

        if (!user) {
            return res.status(404).json({ message: `User with ID ${id} not found` });
        }

        // Get reviews with pagination
        const Review = require('../models/Review');
        const totalDocs = await Review.countDocuments({ user: id });
        
        const reviews = await Review.find({ user: id })
            .populate('movie', 'name')
            .skip(pagination.skip)
            .limit(pagination.limit)
            .sort({ createdAt: -1 });

        const response = formatPaginatedResponse(reviews, totalDocs, pagination, 'User reviews retrieved successfully');
        res.status(200).json(response);
    } catch (error) {
        console.error('Error getting user reviews:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

