const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { userService } = require('../services');

const meGetUser = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.user.id, true);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  res.send(user);
});

module.exports = {
  meGetUser,
};
