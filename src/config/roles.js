const allRoles = {
  user: [],
  admin: ['getUsers', 'manageUsers', 'getTenants', 'manageTenants'],
};

const roles = Object.keys(allRoles);
const roleRights = new Map(Object.entries(allRoles));

module.exports = {
  roles,
  roleRights,
};
