"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendError = exports.sendSuccess = void 0;
const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
    res.status(statusCode).json({ success: true, message, data });
};
exports.sendSuccess = sendSuccess;
const sendError = (res, message, statusCode = 400, errors) => {
    res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });
};
exports.sendError = sendError;
//# sourceMappingURL=apiResponse.js.map