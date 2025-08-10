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

export async function queryChatGPT(context: string, question: string): Promise<ProcessedResponse> {
  const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!API_KEY) {
    throw new Error('OpenAI API key not found. Please set VITE_OPENAI_API_KEY in your .env.local file.');
  }

  const jsonBody = {
    body: JSON.stringify({
    model: "gpt-4o-mini-search-preview",
    messages: [
      {
        role: "system",
        content: "You are finance researcher that provides accurate information based on the given context. Provide concise, factual responses in less than 100 words. If the question is not related to the context, say 'I don't know'. If the question can be answered within a single number or two, just return the number."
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
    const rawContent = data.choices[0]?.message?.content || 'No response generated';
    
    // Process the content to convert URLs to numbered references
    return processUrlsToReferences(rawContent);
}
