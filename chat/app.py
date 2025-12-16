import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai




api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    raise EnvironmentError(" Veuillez définir la variable d'environnement GEMINI_API_KEY.")
genai.configure(api_key=api_key)

model = genai.GenerativeModel(
    model_name="gemini-2.5-flash-preview-04-17",
    system_instruction="""
Vous êtes un agent intelligent pour un site web de gestion des gardes hospitalières. Répondez aux questions des médecins concernant leurs plannings, les échanges de gardes, les indisponibilités, etc. Utilisez des emojis pour rendre les réponses plus engageantes.
"""
)

chat = model.start_chat(history=[
    {"role": "user", "parts": ["bonjour"]},
    {"role": "model", "parts": ["Bonjour :salut_main: ! Je suis votre assistant pour la gestion des gardes. Comment puis-je vous aider ? :rougir:"]},
])






app = Flask(__name__)
CORS(app)
@app.route("/ask_chat", methods=["POST"])
def ask_chat():
    data = request.json
    user_input = data.get("user_input")
    try:
        response = chat.send_message(user_input)
        return jsonify(
            {
                "status_code": 200,
                "message": "Réponse du chat",
                "data": {
                    "response": response.text
                }
            }
        ), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
@app.route("/", methods=["GET"])
def hello():
    return jsonify(
        {
            "status_code": 200,
            "message": "Chat Gemini avec Flask!"
        }
    ), 200
if __name__ == "__main__":
    app.run(debug=True)