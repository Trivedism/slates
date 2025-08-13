interface ChatGPTResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export interface ProcessedResponse {
  text: string;
  references: string[];
}

function processUrlsToReferences(text: string): ProcessedResponse {
  const urls: string[] = [];
  
  // Regular expression to match markdown links: [text](url)
  const markdownLinkRegex = /\[([^\]]*)\]\(([^)]+)\)/g;
  
  // Replace markdown links with numbered references
  let processedText = text.replace(markdownLinkRegex, (match, linkText, url) => {
    // Add URL to our list if it's not already there
    let refNumber = urls.indexOf(url) + 1;
    if (refNumber === 0) {
      urls.push(url);
      refNumber = urls.length;
    }
    
    // Return just the reference number
    return `${refNumber}`;
  });
  
  // Also handle plain URLs that might not be in markdown format
  const plainUrlRegex = /https?:\/\/[^\s)]+/g;
  processedText = processedText.replace(plainUrlRegex, (url) => {
    // Check if this URL is already processed (avoid double-processing)
    if (urls.includes(url)) {
      return `${urls.indexOf(url) + 1}`;
    }
    
    // Add new URL
    urls.push(url);
    return `${urls.length}`;
  });
  
  // Remove parentheses from existing parenthetical references like (1), (2), etc.
  processedText = processedText.replace(/\((\d+)\)/g, '$1');
  
  return {
    text: processedText,
    references: urls
  };
}

// export async function queryChatGPT(context: string, question: string): Promise<string> {
//   try {
//     // For demo purposes, we'll simulate API calls
//     // In a real implementation, you would use the actual OpenAI API
//     console.log(`Querying ChatGPT with context: "${context}" and question: "${question}"`);
    
//     // Simulate API delay
//     await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
//     // Generate realistic responses based on the context and question
//     const responses = generateMockResponse(context, question);
    
//     return responses;
//   } catch (error) {
//     console.error('Error querying ChatGPT:', error);
//     return 'Error: Unable to generate response';
//   }
// }

// function generateMockResponse(context: string, question: string): string {
//   const company = context.toLowerCase();
  
//   // Generate responses based on the question type
//   if (question.toLowerCase().includes('capacity')) {
//     if (company.includes('agc') || company.includes('chemplast')) {
//       return '99';
//     } else if (company.includes('amvac') || company.includes('croda')) {
//       return '69';
//     } else if (company.includes('daicel')) {
//       return '86';
//     } else {
//       return 'The current manufacturing capacity utilization percentage is not available in the provided sources.';
//     }
//   }
  
//   if (question.toLowerCase().includes('expansion') || question.toLowerCase().includes('add')) {
//     if (company.includes('agc') || company.includes('american pacific') || company.includes('changzhou') || company.includes('croda')) {
//       return 'Yes, the company is expanding its manufacturing capacity with significant investments in new facilities and production lines.';
//     } else {
//       return 'No, the company is not currently looking to add manufacturing capacity.';
//     }
//   }
  
//   if (question.toLowerCase().includes('revenue')) {
//     if (company.includes('agc')) {
//       return '¥2,070.00B';
//     } else if (company.includes('amvac')) {
//       return '$563.00M';
//     } else if (company.includes('changzhou')) {
//       return '¥586.53B';
//     } else if (company.includes('chemplast')) {
//       return '₹43.46B';
//     } else {
//       return 'Revenue information is not publicly available for this company.';
//     }
//   }
  
//   // Default response
//   return `Based on the available information about ${context}, the data is not currently available in the provided sources.`;
// }

// For real implementation, you would use this function:

export async function queryChatGPT(context: string, question: string, dataType?: 'text' | 'number' | 'currency' | 'percentage' | 'boolean'): Promise<ProcessedResponse> {
  const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!API_KEY) {
    throw new Error('OpenAI API key not found. Please set VITE_OPENAI_API_KEY in your .env.local file.');
  }

  // Create system message based on data type
  let systemMessage = "You are finance researcher that provides accurate information based on the given context. Provide concise, factual responses in less than 100 words. If the question is not related to the context, say 'I don't know'."
  
  if (dataType === 'percentage') {
    systemMessage += " IMPORTANT: For percentage questions, return ONLY a number between 0-100 without any text, symbols, or explanations. Just the number."
  } else if (dataType === 'number') {
    systemMessage += " If the question can be answered with a single number, just return the number without any text or symbols."
  } else if (dataType === 'currency') {
    systemMessage += " If the question asks for monetary values, return only the number without currency symbols or text."
  } else if (dataType === 'boolean') {
    systemMessage += " If the question can be answered with Yes/No, return only 'Yes' or 'No' without any additional text."
  }

  const jsonBody = {
    body: JSON.stringify({
    model: "gpt-4o-mini-search-preview",
    messages: [
      {
        role: "system",
        content: systemMessage
      },
      {
        role: "user",
        content: `Context: ${context}\n\nQuestion: ${question}\n\nPlease provide a direct answer based on the context.`
      }
    ]
  })
  }
  console.log(jsonBody);
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`,
    },
    "body": jsonBody.body,
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }
  console.log(response);
  
      const data: ChatGPTResponse = await response.json();
    let rawContent = data.choices[0]?.message?.content || 'No response generated';
    
    // Clean up response based on data type
    if (dataType === 'percentage') {
      // Extract only numbers from percentage responses
      const numberMatch = rawContent.match(/\d+(?:\.\d+)?/)
      if (numberMatch) {
        const number = parseFloat(numberMatch[0])
        if (number >= 0 && number <= 100) {
          rawContent = number.toString()
        }
      }
    } else if (dataType === 'number') {
      // Extract only numbers from numeric responses
      const numberMatch = rawContent.match(/\d+(?:\.\d+)?/)
      if (numberMatch) {
        rawContent = numberMatch[0]
      }
    } else if (dataType === 'currency') {
      // Extract only numbers from currency responses
      const numberMatch = rawContent.match(/\d+(?:,\d{3})*(?:\.\d+)?/)
      if (numberMatch) {
        rawContent = numberMatch[0].replace(/,/g, '')
      }
    } else if (dataType === 'boolean') {
      // Clean up boolean responses
      const lowerContent = rawContent.toLowerCase()
      if (lowerContent.includes('yes') || lowerContent.includes('true')) {
        rawContent = 'Yes'
      } else if (lowerContent.includes('no') || lowerContent.includes('false')) {
        rawContent = 'No'
      }
    }
    
    // Process the content to convert URLs to numbered references
    return processUrlsToReferences(rawContent);
}
