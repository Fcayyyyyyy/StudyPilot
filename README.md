# StudyPilot

StudyPilot is a local study workspace by **Weiyi Li**. Import a syllabus, read slides, and organize material into study units. With an optional AI provider, you can generate study guides and quizzes. When you miss a question, jump to the relevant passage in the guide and return to the question in one click.

## Run locally

Use Python 3.10 or newer. From the repository root, run these commands in a virtual environment.

```sh
python -m pip install -r requirements.txt
python main.py --open
```

Open [localhost on port 8765](http://127.0.0.1:8765/) if the browser does not open. On Windows, you can also use `start_windows.bat` after installing dependencies. Press Ctrl+C in the terminal to stop the server.

## First session

1. Choose **Create Course** and import a syllabus or enter the details manually.
2. In **Knowledge Base**, add slides or a textbook. Open **Classroom Studio** to read the material.
3. Create an exam in **Exam Studio**, add a study unit in **Review Space**, and link the relevant files.
4. For AI features, open **Settings** and configure an OpenAI-compatible endpoint, model, and API key. Generate a guide in **Review Space**, then create a quiz in **Test Space**.

The interface supports English and Chinese. OCR for scanned PDFs requires Windows and the relevant OCR language packs.

## Data and network access

- The server binds to `127.0.0.1` by default. Keep it on your own computer.
- Uploaded files, study records, and saved provider settings stay in `data/`. A key saved through Settings is stored in plain text in `data/llm_config.json`. Keep this folder private. You can instead set `DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`, and `DEEPSEEK_MODEL` in your environment or a local `.env` in the repository root.
- You can read and organize files without an API key. With AI enabled, requests can send material to the configured provider and search terms to DuckDuckGo. Google Drive imports contact Google. Math rendering loads KaTeX assets from jsDelivr.

## License

Copyright © 2026 Weiyi Li. All rights reserved. See [LICENSE](LICENSE) for terms.
