'use server';

import { ActionsResponse } from '@/lib/types/actions.type';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface GenerateEmailRequest {
  contactName: string;
  contactTitle?: string | null;
  contactDepartment?: string | null;
  agencyName: string;
  agencyState: string;
  agencyType: string;
  tone: 'professional' | 'friendly' | 'formal' | 'casual';
  purpose: 'inquiry' | 'meeting' | 'collaboration' | 'information' | 'follow-up' | 'introduction';
  context: string;
}

interface GenerateEmailResponse {
  subject: string;
  body: string;
}

/**
 * Generate a personalized email using Google Gemini AI
 * 
 * @description Generates professional, personalized emails using Google's Gemini AI model
 * based on contact information, agency details, and user context.
 */
export async function generateEmail(
  request: GenerateEmailRequest
): Promise<ActionsResponse<GenerateEmailResponse>> {
  try {
    // Validate API key and model
    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    
    if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      return {
        status: 'ERROR',
        statusCode: 500,
        message: 'AI service is not configured. Please contact support.',
        data: null,
      };
    }

    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: modelName,
    });

    // Construct the prompt
    const prompt = buildEmailPrompt(request);

    // Generate content with timeout
    const timeoutPromise = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error('Request timeout')), 30000)
    );

    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise
    ]);

    const response = result.response;
    const text = response.text();

    // Parse the response
    const emailData = parseEmailResponse(text);

    if (!emailData.subject || !emailData.body) {
      throw new Error('Invalid response format from AI');
    }

    return {
      status: 'SUCCESS',
      statusCode: 200,
      message: 'Email generated successfully',
      data: emailData,
    };
  } catch (error) {
    console.error('Error generating email:', error);
    
    // Provide user-friendly error messages
    let userMessage = 'We couldn\'t generate your email right now. Please try again in a moment.';
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        userMessage = 'AI service authentication failed. Please contact support.';
      } else if (error.message.includes('timeout')) {
        userMessage = 'The request took too long. Please try again with a shorter context.';
      } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
        userMessage = 'AI service is temporarily busy. Please wait a moment and try again.';
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        userMessage = 'Network connection issue. Please check your internet and try again.';
      }
    }

    return {
      status: 'ERROR',
      statusCode: 500,
      message: userMessage,
      data: null,
    };
  }
}

/**
 * Build a comprehensive prompt for the AI model
 */
function buildEmailPrompt(request: GenerateEmailRequest): string {
  const toneDescriptions = {
    professional: 'professional, business-appropriate, and polished',
    friendly: 'warm, approachable, and personable',
    formal: 'official, respectful, and diplomatic',
    casual: 'relaxed, conversational, and informal',
  };

  const purposeDescriptions = {
    inquiry: 'asking questions or requesting information',
    meeting: 'requesting a meeting or call',
    collaboration: 'proposing a partnership or collaboration',
    information: 'sharing information or updates',
    'follow-up': 'following up on previous communication',
    introduction: 'introducing yourself or your organization',
  };

  return `You are a professional email writer for government outreach. Generate a complete, well-structured email.

CONTACT DETAILS:
- Recipient: ${request.contactName}${request.contactTitle ? ` (${request.contactTitle})` : ''}
- Department: ${request.contactDepartment || 'Not specified'}
- Agency: ${request.agencyName}, ${request.agencyState}
- Agency Type: ${request.agencyType}

EMAIL REQUIREMENTS:
- Tone: ${toneDescriptions[request.tone]}
- Purpose: ${purposeDescriptions[request.purpose]}
- Context: ${request.context}

INSTRUCTIONS:
1. Create a clear, compelling subject line (max 60 characters)
2. Write a complete email body with:
   - Appropriate greeting
   - Strong opening paragraph
   - Main content addressing the context
   - Professional closing
   - Signature placeholder: [Your Name]\n[Your Title]\n[Your Organization]
3. Use proper email formatting
4. Keep it concise but comprehensive (200-300 words)
5. Make it specific to government/agency communication

FORMAT YOUR RESPONSE EXACTLY LIKE THIS:
SUBJECT: [Your subject line here]

BODY:
[Your complete email body here]

Provide ONLY the email content. Do not include explanations or commentary.`;
}

/**
 * Parse the AI response into subject and body
 */
function parseEmailResponse(text: string): GenerateEmailResponse {
  try {
    // Remove markdown code blocks if present
    const cleanText = text.replace(/```[\s\S]*?```/g, '').trim();
    
    // Extract subject
    const subjectMatch = cleanText.match(/SUBJECT:\s*(.+?)(?:\n|$)/i);
    const subject = subjectMatch ? subjectMatch[1].trim() : '';
    
    // Extract body
    const bodyMatch = cleanText.match(/BODY:\s*([\s\S]+)/i);
    const body = bodyMatch ? bodyMatch[1].trim() : '';
    
    // If parsing fails, try alternative format
    if (!subject || !body) {
      const lines = cleanText.split('\n');
      const subjectLine = lines.find(line => line.toLowerCase().includes('subject:'));
      const subject = subjectLine ? subjectLine.replace(/subject:/i, '').trim() : lines[0] || 'Email from GovConnect';
      
      const bodyStartIndex = lines.findIndex(line => line.toLowerCase().includes('body:'));
      const body = bodyStartIndex >= 0 
        ? lines.slice(bodyStartIndex + 1).join('\n').trim()
        : lines.slice(1).join('\n').trim();
      
      return { subject, body };
    }
    
    return { subject, body };
  } catch (error) {
    console.error('Error parsing email response:', error);
    throw new Error('Failed to parse AI response');
  }
}
