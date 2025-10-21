const Joi = require("joi");

const updateMeSchema = Joi.object({
  name: Joi.string().min(2).optional(),
});

module.exports = { updateMeSchema };
