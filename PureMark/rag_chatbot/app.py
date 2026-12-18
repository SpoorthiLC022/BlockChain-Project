# RAG Chatbot implementation

"""RAG Chatbot using Python, FAISS, and OpenAI (or compatible) LLM.

Features:
- Load documents (PDF, txt, markdown) from ./knowledge_base
- Create embeddings with sentence-transformers (or OpenAI embeddings)
- Index embeddings in FAISS for semantic search
- Retrieve top 3-5 relevant chunks per query
- Pass retrieved context to LLM to generate answer
- Simple CLI for interaction
"""

import os
import sys
from pathlib import Path

# ---- Configuration ----
# Model settings – adjust as needed
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-3.5-turbo")  # default OpenAI model
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")

# Knowledge base directory (place PDFs, .txt, .md files here)
KB_DIR = Path(__file__).parent / "knowledge_base"

# Number of top documents to retrieve
TOP_K = int(os.getenv("TOP_K", 5))

# ---- Imports for Retrieval ----
try:
    from langchain.document_loaders import DirectoryLoader, TextLoader, PyPDFLoader
    from langchain.text_splitter import RecursiveCharacterTextSplitter
    from langchain.embeddings import HuggingFaceEmbeddings, OpenAIEmbeddings
    from langchain.vectorstores import FAISS
    from langchain.llms import OpenAI, AzureOpenAI, HuggingFaceHub
    from langchain.chains import RetrievalQA
except ImportError as e:
    print("Required packages not installed. Please run: pip install langchain[all] openai sentence-transformers faiss-cpu")
    sys.exit(1)

# ---- Helper Functions ----
def load_documents() -> list:
    """Load supported document types from the knowledge‑base directory."""
    if not KB_DIR.exists():
        print(f"Knowledge base directory not found: {KB_DIR}")
        sys.exit(1)
    loader = DirectoryLoader(
        str(KB_DIR),
        glob="**/*.{pdf,txt,md}",
        loader_cls=lambda path: {
            ".pdf": PyPDFLoader,
            ".txt": TextLoader,
            ".md": TextLoader,
        }[Path(path).suffix.lower()],
        show_progress=True,
    )
    docs = loader.load()
    return docs

def split_documents(docs: list) -> list:
    """Split documents into manageable chunks for embedding."""
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    return splitter.split_documents(docs)

def create_vectorstore(chunks: list):
    """Create FAISS index from document chunks using the selected embedding model."""
    if EMBEDDING_MODEL.lower().startswith("openai"):
        embedder = OpenAIEmbeddings()
    else:
        embedder = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)
    vectorstore = FAISS.from_documents(chunks, embedder)
    return vectorstore

def get_llm():
    """Instantiate the language model based on configuration."""
    if LLM_MODEL.lower().startswith("gpt"):
        return OpenAI(model_name=LLM_MODEL, temperature=0)
    else:
        # Fallback to HuggingFace Hub (requires an API token)
        return HuggingFaceHub(repo_id=LLM_MODEL, model_kwargs={"temperature": 0})

def build_qa_chain(vectorstore):
    """Build a RetrievalQA chain that retrieves relevant docs and answers the query."""
    retriever = vectorstore.as_retriever(search_kwargs={"k": TOP_K})
    llm = get_llm()
    qa = RetrievalQA.from_chain_type(llm=llm, chain_type="stuff", retriever=retriever)
    return qa

def answer_query(qa_chain, query: str) -> str:
    """Run the RAG pipeline for a single query and return the answer."""
    return qa_chain.run(query)

def main():
    print("🔎 Setting up RAG chatbot…")
    docs = load_documents()
    chunks = split_documents(docs)
    vectorstore = create_vectorstore(chunks)
    qa_chain = build_qa_chain(vectorstore)
    print("✅ Ready! Type your question (or 'exit' to quit).")
    while True:
        user_input = input("\nYou: ")
        if user_input.strip().lower() in {"exit", "quit"}:
            print("👋 Goodbye!")
            break
        answer = answer_query(qa_chain, user_input)
        print(f"\nBot: {answer}")

if __name__ == "__main__":
    main()
