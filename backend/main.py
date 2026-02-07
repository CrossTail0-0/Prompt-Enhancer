from fastapi import FastAPI
from openai import OpenAI
import os
from dotenv import load_dotenv
import uvicorn

# Load environment variables
load_dotenv()

app = FastAPI()

# The magic template for prompt engineering
ENHANCEMENT_TEMPLATE = """You are an expert prompt engineer. Your task is to take a raw user prompt and transform it into a highly effective, detailed prompt that will get better results from AI models.

ORIGINAL PROMPT:
{user_prompt}

ENHANCEMENT INSTRUCTIONS:
1. Add clarity and specificity - break down vague concepts
2. Include relevant context and constraints
3. Specify the desired format/structure of the response
4. Add examples if they would help
5. Include any edge cases or special considerations
6. Use techniques like:
   - Chain of thought (ask for step-by-step reasoning)
   - Role specification (give the AI a helpful role/persona)
   - Output formatting (specify exact format desired)
   - Constraint specification (what NOT to do)

ENHANCED PROMPT:
Provide ONLY the enhanced prompt text, nothing else. Make it detailed, specific, and optimized for getting the best possible AI response."""

# Initialize OpenAI client with HuggingFace router
HF_TOKEN = os.getenv('HF_API_KEY')
if not HF_TOKEN:
    print("WARNING: HF_TOKEN not found in .env file")

client = OpenAI(
    base_url="https://router.huggingface.co/v1",
    api_key=HF_TOKEN,
    timeout=30.0
)

@app.post('/enhance')
async def enhance_prompt(request: dict):
    try:
        user_prompt = request.get('text', '').strip()
        
        if not user_prompt:
            return {'success': False, 'error': 'Empty prompt', 'enhanced_prompt': None}
        
        if not HF_TOKEN:
            return {'success': False, 'error': 'HF_TOKEN not configured in .env file', 'enhanced_prompt': user_prompt}
        
        # Use the enhancement template
        enhancement_request = ENHANCEMENT_TEMPLATE.format(user_prompt=user_prompt)
        
        # Call OpenAI API through HuggingFace router
        response = client.chat.completions.create(
            model="openai/gpt-oss-safeguard-20b:groq",
            messages=[
                {"role": "system", "content": "You are an AI that improves and enhances text prompts."},
                {"role": "user", "content": enhancement_request}
            ],
            max_tokens=1000,
            temperature=0.7
        )
        
        enhanced_prompt = response.choices[0].message.content.strip()
        
        if not enhanced_prompt:
            return {'success': False, 'error': 'Model returned empty response', 'enhanced_prompt': user_prompt}
        
        return {
            'success': True,
            'enhanced_prompt': enhanced_prompt,
            'model': 'gpt-oss-safeguard-20b'
        }
    
    except Exception as e:
        return {'success': False, 'error': str(e), 'enhanced_prompt': None}

@app.get('/health')
async def health():
    return {'status': 'ok', 'hf_token_configured': bool(HF_TOKEN)}

if __name__ == '__main__':
    uvicorn.run(app, host='127.0.0.1', port=5000)