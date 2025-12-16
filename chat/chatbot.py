import os
from google import generativeai as genai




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
    {"role": "model", "parts": ["Bonjour  ! Je suis votre assistant pour la gestion des gardes. Comment puis-je vous aider ? "]},
])

while True:
    user_input = input("Vous : ")
    if user_input.strip().lower() in ["quit", "exit", "q"]:
        print(" Merci pour votre visite. À bientôt !")
        break
    try:
        response = chat.send_message(user_input)
        print(f"Assistant  : {response.text}\n")
    except Exception as e:
        print(" Une erreur est survenue :", str(e))






