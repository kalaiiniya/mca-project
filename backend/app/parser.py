import pdfplumber
from docx import Document


def parse_resume(filepath: str) -> str:
    if filepath.endswith(".pdf"):
        return _parse_pdf(filepath)
    elif filepath.endswith(".docx"):
        return _parse_docx(filepath)
    raise ValueError("Unsupported format")


def _parse_pdf(filepath: str) -> str:
    parts = []
    with pdfplumber.open(filepath) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                parts.append(text)
    return "\n".join(parts)


def _parse_docx(filepath: str) -> str:
    doc = Document(filepath)
    parts = []
    for para in doc.paragraphs:
        if para.text.strip():
            parts.append(para.text.strip())
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    parts.append(cell.text.strip())
    return "\n".join(parts)
