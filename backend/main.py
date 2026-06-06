import os
import json
import tempfile
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pdf2image import convert_from_path
from paddleocr import PaddleOCR
from groq import Groq

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize PaddleOCR
ocr = PaddleOCR(use_angle_cls=True, lang='en')

# Initialize Groq API
# NOTE: User needs to set GROQ_API_KEY environment variable
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    temp_pdf_path = None
    temp_img_path = None

    try:
        # Save PDF temporarily
        fd_pdf, temp_pdf_path = tempfile.mkstemp(suffix=".pdf")
        with os.fdopen(fd_pdf, 'wb') as f:
            f.write(await file.read())

        # Convert up to 5 pages to images to ensure we get past the instruction page
        images = convert_from_path(temp_pdf_path)
        if not images:
            raise HTTPException(status_code=400, detail="Could not read the PDF")
            
        raw_text = ""
        for img in images[:5]:
            fd_img, temp_img_path = tempfile.mkstemp(suffix=".png")
            img.save(temp_img_path, 'PNG')
            os.close(fd_img)

            # Run PaddleOCR
            result = ocr.ocr(temp_img_path)
            if result and result[0]:
                for line in result[0]:
                    raw_text += line[1][0] + "\n"
            
            os.remove(temp_img_path)

        if not raw_text.strip():
            raise HTTPException(status_code=400, detail="No text extracted from the PDF")

        # Use Groq API to parse text with Llama-3
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert exam parser. Your job is to extract EVERY SINGLE multiple-choice question from the text. DO NOT summarize. DO NOT stop early. IGNORE all exam instructions, headers, footers, or metadata. Return a JSON object with a single key 'questions' containing an array of objects. Format: {\"questions\": [{\"id\": 1, \"question\": \"Question text...\", \"options\": [\"A) Option 1\", \"B) Option 2\"], \"correct_answer\": \"A) Option 1\"}]}. Make sure to include the correct answer based on your knowledge if it's not provided."
                },
                {
                    "role": "user",
                    "content": raw_text
                }
            ],
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        
        try:
            response_text = completion.choices[0].message.content
            parsed_json = json.loads(response_text)
            return parsed_json.get("questions", [])
        except json.JSONDecodeError:
            raise HTTPException(status_code=500, detail="Failed to parse Groq response as JSON")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup temporary files
        if temp_pdf_path and os.path.exists(temp_pdf_path):
            try:
                os.remove(temp_pdf_path)
            except:
                pass
        if temp_img_path and os.path.exists(temp_img_path):
            try:
                os.remove(temp_img_path)
            except:
                pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
