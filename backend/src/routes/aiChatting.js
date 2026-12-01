const express = require('express');
const aiRouter =  express.Router();
const userMiddleware = require("../middlewares/userMiddleware");
const solveDoubt = require('../controllers/solveDoubt');
const explainError = require('../controllers/explainError');

aiRouter.post('/chat', userMiddleware, solveDoubt);
aiRouter.post('/explain-error', userMiddleware, explainError);

module.exports = aiRouter;