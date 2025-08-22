const allRoles = {
  user: [],
  admin: ['getUsers', 'manageUsers', 'getTenants', 'manageTenants', 'getPermissions', 'managePermissions'],
};

const roles = Object.keys(allRoles);
const roleRights = new Map(Object.entries(allRoles));

module.exports = {
  roles,
  roleRights,
};
