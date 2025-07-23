import RESUME from "../utilities/messages.js"

export const validateResumeInput = (file, template) => {
  const errors = {};
  
  if (!file) {
    errors.file = RESUME.FILE_REQUIRED;
  } else if (file.mimetype !== 'application/pdf') {
    errors.file = RESUME.INVALID_FILE;
  }
  
  if (!template) {
    errors.template = RESUME.TEMPLATE_REQUIRED;
  }
  
  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};

