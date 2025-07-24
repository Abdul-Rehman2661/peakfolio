import axios from 'axios';
import { openRouterConfig } from '../utilities/openRouter.js';
import fs from 'fs/promises';

export const convertWithOpenRouter = async (filePath, templateId) => {
  try {
    // 1. Read the file
    const fileContent = await fs.readFile(filePath);
    const base64File = fileContent.toString('base64');

    // 2. Prepare the request payload
    const payload = {
      file: base64File,
      template_id: templateId,
      options: {
        format: 'pdf',
        quality: 'high'
      }
    };

    console.log('Sending to OpenRouter:', { 
      templateId,
      fileSize: fileContent.length 
    });

    // 3. Make the API call
    const response = await axios.post(
      `${openRouterConfig.baseUrl}${openRouterConfig.endpoints.convert}`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${openRouterConfig.apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 30000 // 30 seconds timeout
      }
    );

    // 4. Verify the response
    if (!response.data?.file) {
      throw new Error('No file data in OpenRouter response');
    }

    return {
      convertedFile: Buffer.from(response.data.file, 'base64'),
      originalFormat: response.data.original_format || 'unknown',
      pages: response.data.pages || 1
    };

  } catch (error) {
    console.error('OpenRouter Conversion Error:', {
      error: error.response?.data || error.message,
      status: error.response?.status,
      headers: error.response?.headers
    });
    throw new Error(`OpenRouter conversion failed: ${error.response?.data?.message || error.message}`);
  }
};