const objectId = (value, helpers) => {
  if (!value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
    return helpers.message('"{{#label}}" must be a valid UUID');
  }
  return value;
};

const name = (value, helpers) => {
  if (!value.match(/^[A-Za-zÀ-ÿ' -]+$/)) {
    return helpers.message('"{{#label}}" must be a valid name');
  }
  return value;
};

const password = (value, helpers) => {
  if (value.length < 8) {
    return helpers.message('password must be at least 8 characters');
  }
  if (!value.match(/\d/) || !value.match(/[a-zA-Z]/)) {
    return helpers.message('password must contain at least 1 letter and 1 number');
  }
  return value;
};

const string = (value, helpers) => {
  if (!value.match(/^(?!\s*$).+/)) {
    return helpers.message('"{{#label}}" cannot be empty or only whitespace');
  }
  return value;
};

module.exports = {
  objectId,
  password,
  name,
  string,
};
