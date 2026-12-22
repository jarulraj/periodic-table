"""Render the released prompt or generate one initial paper card with Gemini."""

import argparse
import json
import os
from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parent
SETTINGS = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))["initial_card_generation"]


def build_prompt(paper_text, paper_number):
    template = (ROOT / SETTINGS["template"]).read_text(encoding="utf-8")
    return template.replace("__PAPER_NUMBER__", str(paper_number)).replace("__PAPER_TEXT__", paper_text)


def generate_card(prompt, model, api_key):
    from google import genai
    from google.genai import types

    with genai.Client(api_key=api_key) as client:
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=SETTINGS["temperature"],
                response_mime_type=SETTINGS["response_mime_type"],
            ),
        )
    if not response.text:
        raise ValueError("Gemini returned no card.")
    text = response.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```")
    card = json.loads(text)
    if not isinstance(card, dict):
        raise ValueError("Expected a JSON object for one paper.")
    return card


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("markdown", type=Path, help="Paper text in UTF-8 Markdown")
    parser.add_argument("--paper-number", required=True, help="Identifier to insert in the prompt")
    parser.add_argument("--model", default=SETTINGS["vldb2023"]["configured_default"],
                        help="Gemini model (default: %(default)s)")
    parser.add_argument("--output", type=Path, help="Send the paper to Gemini and write a new JSON file. "
                        "Without this option, print the prompt offline.")
    args = parser.parse_args()
    text = args.markdown.read_text(encoding="utf-8")
    if not text.strip():
        parser.error("The paper is empty.")
    prompt = build_prompt(text, args.paper_number)
    if args.output is None:
        sys.stdout.write(prompt)
        return
    if args.output.exists() or not args.output.parent.is_dir():
        parser.error("Choose a new output file in an existing directory.")
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        parser.error("Set GEMINI_API_KEY to generate a card.")
    card = generate_card(prompt, args.model, key)
    with args.output.open("x", encoding="utf-8") as out:
        json.dump(card, out, indent=2, ensure_ascii=False)
        out.write("\n")


if __name__ == "__main__":
    main()
