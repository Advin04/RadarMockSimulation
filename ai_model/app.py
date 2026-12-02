import google.generativeai as genai
import os
import requests
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass
import math
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
from scipy.special import gammainc, gammaincinv

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8081")

def haversine(lat1, lon1, lat2, lon2):
    # Radius of the Earth in km
    R = 6371.0
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    return R * c

def parse_range(range_str):
    if not range_str or range_str == "Classified":
        return 200.0
    import re
    cleaned = re.sub(r'[^0-9.-]', '', str(range_str))
    if not cleaned:
        return 200.0
    parts = cleaned.split('-')
    try:
        return float(parts[-1])
    except ValueError:
        return 200.0

def pd_swerling1(npulses: int, snr: float, thred: float) -> float:
    if snr <= 0.0:
        return 0.0
    if npulses == 1:
        return float(np.exp(-thred / (1 + snr)))

    temp_sw1 = 1 + 1 / (npulses * snr)
    igf1 = float(gammainc(npulses - 1, thred))
    igf2 = float(gammainc(npulses - 1, thred / temp_sw1))
    
    pd = 1 - igf1 + (temp_sw1 ** (npulses - 1)) * igf2 * np.exp(-thred / (1 + npulses * snr))
    return min(max(float(pd), 0.0), 1.0)

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for frontend access

# Load the trained model and scaler
try:
    model = joblib.load("radar_classifier_model.joblib")
    scaler = joblib.load("radar_scaler.joblib")
    print("Successfully loaded model and scaler.")
except Exception as e:
    print(f"Error loading model/scaler: {e}")
    model = None
    scaler = None

def get_rag_context():
    try:
        # Fetch radars
        radars_res = requests.get(f"{BACKEND_URL}/api/radars", timeout=3)
        radars_data = radars_res.json() if radars_res.status_code == 200 else []
        
        # Fetch countermeasures
        ew_res = requests.get(f"{BACKEND_URL}/api/ew", timeout=3)
        ew_data = ew_res.json() if ew_res.status_code == 200 else []
        
        # Merge radars and countermeasures by name for easy RAG context
        ew_map = {item["radarName"].lower(): item for item in ew_data}
        
        context_lines = [
            "You are the AI Electronic Warfare (EW) Threat Copilot, an expert advisor for Pakistan and China radar assets.",
            "Here is the official database of deployed radars and their countermeasures in the region:",
            ""
        ]
        
        for radar in radars_data:
            name = radar.get("radarName")
            country = radar.get("country")
            r_type = radar.get("type")
            band = radar.get("frequencyBand")
            freq_range = radar.get("approxFrequencyRange")
            det_range = radar.get("detectionRangeKm")
            platform = radar.get("platform")
            threat = radar.get("threatLevel")
            lat = radar.get("latitude")
            lng = radar.get("longitude")
            status = radar.get("operationalStatus")
            
            radar_text = (
                f"- Radar: {name} | Country: {country} | Type: {r_type} | Band: {band} "
                f"| Freq Range: {freq_range} | Range: {det_range}km | Platform: {platform} "
                f"| Threat Level: {threat} | Position: ({lat}, {lng}) | Status: {status}"
            )
            
            # Append countermeasures if exists
            cm = ew_map.get(name.lower())
            if cm:
                radar_text += (
                    f"\n  * Jamming countermeasure: {cm.get('jammingTechnique')}"
                    f"\n  * Deception method: {cm.get('deceptionMethod')}"
                    f"\n  * Countermeasure effectiveness: {cm.get('effectivenessRating')}%"
                    f"\n  * Required EW equipment: {cm.get('requiredEquipment')}"
                    f"\n  * Operational briefs: {cm.get('operationalNotes')}"
                )
            context_lines.append(radar_text)
            
        context_lines.extend([
            "",
            "Answer user questions accurately, professionally, and concisely using ONLY the facts above.",
            "If the user asks about something not in this database (like radars of other countries, or generic history), use your general EW knowledge but clearly state that it is not in the active database.",
            "Keep responses formatted in clean markdown, suitable for a terminal chatbot UI.",
            "CRITICAL: Do NOT output any chain-of-thought, internal reasoning, search steps, or scratchpad explanations. Output ONLY the direct, final markdown answer to the user."
        ])
        
        return "\n".join(context_lines)
    except Exception as e:
        print(f"Error fetching RAG context: {e}")
        return "RAG Database is currently offline. Answer using general EW knowledge."

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "model_loaded": model is not None})

@app.route("/api/ml/classify", methods=["POST"])
def classify():
    if model is None or scaler is None:
        return jsonify({"error": "ML Model or Scaler not loaded on server."}), 500

    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Missing JSON request body"}), 400

        # Extract features
        freq = float(data.get("frequency", 0))
        pri = float(data.get("pri", 0))
        pw = float(data.get("pulse_width", 0))
        bw = float(data.get("beam_width", 0))
        snr = float(data.get("snr", 30.0)) # SNR in dB (e.g. -10 to 40)

        # Inputs validation
        if freq <= 0 or pri <= 0 or pw <= 0 or bw <= 0:
            return jsonify({"error": "All parameters (frequency, pri, pulse_width, beam_width) must be positive values."}), 400

        # Simulate signal measurement impairments based on SNR (inspired by torchsig channel models)
        if snr < 40.0:
            # Linear noise multiplier increases as SNR decreases
            noise_factor = 10.0 ** (-snr / 20.0)
            import random
            # Add Gaussian noise based on typical standard deviations of these parameters
            freq += random.gauss(0, 3.5 * noise_factor)
            pri += random.gauss(0, 250.0 * noise_factor)
            pw += random.gauss(0, 6.0 * noise_factor)
            bw += random.gauss(0, 2.0 * noise_factor)
            
            # Bound features to positive domains
            freq = max(freq, 0.05)
            pri = max(pri, 10.0)
            pw = max(pw, 0.01)
            bw = max(bw, 0.05)

        # Construct feature vector
        features = np.array([[freq, pri, pw, bw]])

        # Scale features
        features_scaled = scaler.transform(features)

        # Predict
        prediction = model.predict(features_scaled)[0]
        probabilities = model.predict_proba(features_scaled)[0]

        # Map classes to their probabilities
        classes = model.classes_
        prob_dict = {classes[i]: float(probabilities[i]) for i in range(len(classes))}

        # Get highest confidence
        confidence = float(np.max(probabilities))

        return jsonify({
            "predicted_radar": prediction,
            "confidence": confidence,
            "probabilities": prob_dict,
            "parameters": {
                "frequency": freq,
                "pri": pri,
                "pulse_width": pw,
                "beam_width": bw
            }
        })

    except ValueError as ve:
        return jsonify({"error": f"Invalid inputs: {ve}"}), 400
    except Exception as e:
        return jsonify({"error": f"Internal Server Error: {str(e)}"}), 500

def local_mock_rag(message):
    try:
        # Fetch radars and countermeasures from Spring Boot database
        radars_res = requests.get(f"{BACKEND_URL}/api/radars", timeout=2)
        radars = radars_res.json() if radars_res.status_code == 200 else []
        
        ew_res = requests.get(f"{BACKEND_URL}/api/ew", timeout=2)
        ew = ew_res.json() if ew_res.status_code == 200 else []
        ew_map = {item["radarName"].lower(): item for item in ew}
    except Exception as e:
        return f"⚠️ Local database is offline. Please make sure Spring Boot backend is reachable at {BACKEND_URL}."

    msg_lower = message.lower()
    
    # 1. Match specific radar names
    matched_radar = None
    for r in radars:
        if r["radarName"].lower() in msg_lower:
            matched_radar = r
            break
            
    if matched_radar:
        name = matched_radar["radarName"]
        country = matched_radar["country"]
        r_type = matched_radar["type"]
        band = matched_radar["frequencyBand"]
        status = matched_radar["operationalStatus"]
        threat = matched_radar["threatLevel"]
        
        cm = ew_map.get(name.lower())
        
        resp = [
            f"### 📡 Threat Intelligence Brief: {name}",
            f"- **Country of Origin:** {country}",
            f"- **System Type:** {r_type}",
            f"- **Frequency Band:** {band} Band",
            f"- **Operational Status:** {status}",
            f"- **Threat Level Evaluation:** {threat}",
            ""
        ]
        if cm:
            resp.extend([
                f"### 🛡️ Recommended EW Countermeasures:",
                f"- **Jamming Strategy:** {cm.get('jammingTechnique')}",
                f"- **Deception Method:** {cm.get('deceptionMethod')}",
                f"- **Equipment Required:** {cm.get('requiredEquipment')}",
                f"- **Confidence/Effectiveness:** {cm.get('effectivenessRating')}%",
                f"- **Tactical Brief:** {cm.get('operationalNotes')}"
            ])
        else:
            resp.append("⚠️ No specific countermeasures seeded for this radar profile yet.")
        return "\n".join(resp)
        
    # 2. General Queries
    if "list" in msg_lower or "all" in msg_lower or "radar" in msg_lower:
        resp = ["### Deployed Radar Systems in Region:"]
        for r in radars:
            resp.append(f"- **{r['radarName']}** ({r['country']}) - Type: {r['type']} | Band: {r['frequencyBand']} | Threat: {r['threatLevel']}")
        return "\n".join(resp)
        
    if "china" in msg_lower:
        china_radars = [r for r in radars if r["country"].lower() == "china"]
        if not china_radars:
            return "No Chinese radars found in database."
        resp = ["### Deployed Radar Systems in China:"]
        for r in china_radars:
            resp.append(f"- **{r['radarName']}** - Type: {r['type']} | Threat: {r['threatLevel']}")
        return "\n".join(resp)

    if "pakistan" in msg_lower:
        pak_radars = [r for r in radars if r["country"].lower() == "pakistan"]
        if not pak_radars:
            return "No Pakistani radars found in database."
        resp = ["### Deployed Radar Systems in Pakistan:"]
        for r in pak_radars:
            resp.append(f"- **{r['radarName']}** - Type: {r['type']} | Threat: {r['threatLevel']}")
        return "\n".join(resp)
        
    if "jam" in msg_lower or "countermeasure" in msg_lower or "ew" in msg_lower:
        resp = ["### Electronic Warfare (EW) Jamming Catalog:"]
        for item in ew:
            resp.append(f"- **{item['radarName']}:** Jam technique: *{item['jammingTechnique']}* (Using {item['requiredEquipment']}) - Eff: {item['effectivenessRating']}%")
        return "\n".join(resp)

    # 3. Default fallback
    return (
        "### 🤖 AI Threat Copilot (Local RAG Mode)\n\n"
        "I am running in local offline mode. You can ask me queries about:\n"
        "1. **Specific Radars** (e.g. *'Tell me about Saab Erieye'* or *'JY-27A specs'*)\n"
        "2. **Regional Assets** (e.g. *'Show Pakistan radars'* or *'China systems'*)\n"
        "3. **EW Countermeasures** (e.g. *'List all jamming techniques'*)\n\n"
        "*To activate full LLM conversation, set the GEMINI_API_KEY environment variable on the server.*"
    )

@app.route("/api/ml/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Missing JSON body"}), 400
            
        message = data.get("message")
        api_key = data.get("api_key") or os.environ.get("GEMINI_API_KEY")
        
        if not message:
            return jsonify({"error": "Message is required"}), 400
            
        if not api_key:
            # Fall back to local mock RAG when API key is missing
            local_reply = local_mock_rag(message)
            return jsonify({
                "response": local_reply,
                "sender": "AI THREAT COPILOT"
            })
            
        # Initialize Gemini API
        genai.configure(api_key=api_key)
        
        # Build RAG system prompt
        system_prompt = get_rag_context()
        
        # Get history (if provided) to support multi-turn conversation
        history_input = data.get("history", [])
        
        # Format history for Gemini chat
        formatted_history = []
        for turn in history_input:
            formatted_history.append({
                "role": "user" if turn.get("sender") != "AI THREAT COPILOT" else "model",
                "parts": [turn.get("content")]
            })
            
        # Initialize GenAI model with sequential fallback compatibility
        model_names = ["gemma-4-26b-a4b-it", "gemma-4-31b-it", "gemini-flash-latest", "gemini-pro-latest", "gemini-2.0-flash", "gemini-2.5-flash", "gemini-pro", "gemini-1.5-flash"]
        response = None
        last_err = None
        
        # Inject RAG system context directly in the prompt for universal model support
        contextual_msg = f"{system_prompt}\n\nUser Question: {message}"
        
        for name in model_names:
            try:
                # Instantiate model cleanly without passing system_instruction parameters
                model = genai.GenerativeModel(model_name=name)
                chat_session = model.start_chat(history=formatted_history)
                response = chat_session.send_message(contextual_msg)
                # If generation succeeds, break the loop
                break
            except Exception as ex:
                last_err = ex
                print(f"Model {name} failed: {ex}. Trying next model...")
                continue
                
        if response is None:
            # Fall back to offline RAG mode with a warning if API quota is exceeded or rate-limited
            print(f"All Gemini models failed. Last error: {last_err}. Falling back to offline RAG...")
            local_reply = local_mock_rag(message)
            warning_prefix = (
                "> [!WARNING]\n"
                "> **Gemini API Key Quota Exceeded or Rate-Limited.** Falling back to Local Offline Intelligence Mode.\n\n"
            )
            return jsonify({
                "response": warning_prefix + local_reply,
                "sender": "AI THREAT COPILOT"
            })
            
        return jsonify({
            "response": response.text,
            "sender": "AI THREAT COPILOT"
        })
        
    except Exception as e:
        return jsonify({"error": f"General Chat Error: {str(e)}"}), 500

@app.route("/api/ml/simulate", methods=["POST"])
def simulate():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Missing JSON request body"}), 400
            
        rcs = float(data.get("aircraft_rcs", 1.0))
        altitude = float(data.get("flight_altitude", 5000.0))  # in meters
        waypoints = data.get("waypoints", [])
        jammer_factor = float(data.get("jammer_factor", 0.0))
        
        # Swerling 1 Target model detection parameters
        npulses = 10
        pfa = 1e-6
        thred = float(gammaincinv(npulses, 1.0 - pfa))
        
        # Fetch radars from Spring Boot
        radars_res = requests.get(f"{BACKEND_URL}/api/radars", timeout=3)
        radars_data = radars_res.json() if radars_res.status_code == 200 else []
        
        results = []
        
        for idx, wp in enumerate(waypoints):
            wp_lat = float(wp.get("lat", 0))
            wp_lng = float(wp.get("lng", 0))
            
            radar_hits = []
            evade_prob = 1.0
            highest_threat_radar = None
            max_wp_pd = 0.0
            
            for radar in radars_data:
                r_name = radar.get("radarName")
                r_lat = radar.get("latitude")
                r_lng = radar.get("longitude")
                r_range = parse_range(radar.get("detectionRangeKm"))
                
                if r_lat is None or r_lng is None:
                    continue
                    
                # 1. Haversine ground distance
                dist = haversine(r_lat, r_lng, wp_lat, wp_lng)
                
                # 2. Radar Range Equation Effective Range Check
                # Effective Range contracts/expands with RCS ^ 0.25 and shrinks with active jamming
                jammer_divider = math.sqrt(1.0 + jammer_factor)
                r_eff = (r_range * (rcs ** 0.25)) / jammer_divider
                
                # If plane is outside the visual detection circle, probability is 0
                if dist > r_eff:
                    pd = 0.0
                else:
                    # 3. Horizon / Line-of-sight Check (due to Earth's curvature)
                    # Radar antenna height assumed at 15m
                    max_horizon_dist = 3.57 * (math.sqrt(15) + math.sqrt(altitude))
                    
                    # Compute SNR from distance ratio (proportional to d^-4)
                    # We scale by a factor of 22.4 so that at dist = r_eff, Pd is ~50%
                    snr = ((r_eff / max(dist, 0.1)) ** 4) * 22.4
                    
                    if jammer_factor > 0.0:
                        # Jammer-to-Noise ratio J/N = K_jammer * (R_max / dist)^2
                        # Adapted from FERS Electronic Jamming (one-way propagation path)
                        j_n = jammer_factor * ((r_range / max(dist, 0.1)) ** 2)
                        snr = snr / (1.0 + j_n)
                    
                    # Calculate Pd using Swerling 1 Fluctuating Target Model (Adapted from radarsimpy)
                    pd = pd_swerling1(10, snr, thred)
                    
                    # Apply soft horizon decay if beyond line-of-sight (diffraction/refraction)
                    if dist > max_horizon_dist:
                        pd *= 0.1
                        
                    # Clutter decay at extremely low altitude
                    if altitude < 50.0 and dist > 30.0:
                        pd *= 0.1
                        
                if pd > 0.01:
                    radar_hits.append({
                        "radarName": r_name,
                        "distanceKm": round(dist, 2),
                        "pd": round(pd, 4),
                        "detected": pd > 0.5
                    })
                    evade_prob *= (1.0 - pd)
                    if pd > max_wp_pd:
                        max_wp_pd = pd
                        highest_threat_radar = r_name
            
            cumulative_pd = 1.0 - evade_prob
            
            results.append({
                "waypoint_index": idx,
                "lat": wp_lat,
                "lng": wp_lng,
                "radar_hits": radar_hits,
                "cumulative_pd": round(cumulative_pd, 4),
                "detected": cumulative_pd > 0.5,
                "highest_threat_radar": highest_threat_radar
            })
            
        return jsonify({
            "simulation_results": results,
            "aircraft_rcs": rcs,
            "flight_altitude": altitude
        })
        
    except Exception as e:
        return jsonify({"error": f"Simulation Error: {str(e)}"}), 500

if __name__ == "__main__":
    # Run on port 5000
    app.run(host="0.0.0.0", port=5000, debug=False)

