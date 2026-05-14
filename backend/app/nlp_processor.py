import spacy


class NLPProcessor:
    def __init__(self):
        self.nlp = spacy.load("en_core_web_sm")

    def process(self, text: str) -> list[str]:
        doc = self.nlp(text.lower()[:100000])  # cap at 100k chars for performance
        tokens = [
            token.lemma_
            for token in doc
            if not token.is_stop
            and not token.is_punct
            and not token.is_space
            and len(token.text) > 1
        ]
        return tokens

    def get_sentences(self, text: str) -> list[str]:
        """Split text into sentences using spaCy's sentence segmenter."""
        doc = self.nlp(text[:100000])
        return [sent.text.strip() for sent in doc.sents if len(sent.text.strip()) > 5]
