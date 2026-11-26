const pdfParse = require('pdf-parse');

const extractPDFText = async (buffer) => {
  try {
    const data = await pdfParse(buffer);

    return data.text;
  } catch (error) {
    console.error('PDF extraction error:', error.message);
    throw new Error('Unable to extract text from PDF');
  }
};

module.exports = { extractPDFText };